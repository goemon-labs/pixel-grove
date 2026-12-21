window.pixelBatch("71-iso",[
function(){
const minstrel_iso = (() => {
  // 旅の吟遊詩人　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 85;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", S: "#8893b6", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", R: "#f43c49", E: "#bf1c39", M: "#7e1933",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", s: "#f39964", a: "#202e63", t: "#ffdab3",
    V: "#154336", Z: "#10959a", X: "#3bd7bf", T: "#ea9647",
    I: "#ffdf9e", J: "#aa5128", j: "#482333", z: "#9cffe7",
    n: "#bcf4ff", Q: "#0b5263"
  };
  const cloak = { x: -1, y: 27, rows: [
    "....................KKKKKKKKKKKKK............",
    "...........KKKKKKKKKMMMMMMMMMMQQQK...........",
    "..........KMMMMMMMMMMMMMMMMMMMMMQQK..........",
    "..........KMMMMMMMMMMMMMMMMMMMMMMMQK.........",
    ".........KKMMMMMMMMMEEEEEEEEMMMMMMMMK........",
    ".........KMMEEEEEEEEEEEEEEEEEEMMMMMQQK.......",
    ".........KMMMMYYYYGEEEEEEEEEEEEMMQQQQQK......",
    "........KEKKMMYYYYGEEEEEEEEEEMMQQQQQQQQK.....",
    "........KERKQGYYYGGOEEEEEEEMMMQQQQQQQQQQK....",
    ".......KEERKQZGGGGOMMMEEEMMMZQQQQQQQQQQQK....",
    ".......KERPKQZOGOOOZMMMMMMZZZQQQQQQQQQQQK....",
    "......KMERPKQZZZZZZZZZMMZZZZZQQQQQQQQQQQK....",
    "......KERPRKQZZZZZZZZZZZZZZZZQQQQQQQQQQQK....",
    ".....KMERPKQQZZZZZZZZZZZZZZZZQQQQQQQQQQQK....",
    ".....KERPRKQZZZZZZZZZZZZZZZZZZQQQQQQQQQQK....",
    "....KMERPRKQZZZZZZZZZZZZZZZZZZQQQQQQQQQQK....",
    "....KMRPREKQZZZZZZZZZZZZZZZZZZQQQQQQQQQQK....",
    "...KMERRREKQZZZZZZZZZZZZZZZZZZQQQQQQQQQQK....",
    "...KMRRREEKZZZZZZZZZZZZZZZZZZZQQQQQQQQQQK....",
    "..KMERRREKQZXZZZZZZZZZZZZZZZZZQQQQQQQQQQK....",
    "..KMRRREEKQZZXXZZZZZZZZZZZZZZZQQQQQQQQQQK....",
    "..KMEEEEEKQQQZZXXZZZZZZZZZZZZQQQQQQQQQQQK....",
    ".KMEEEEEEEKKQQQZZXXXXZZZZZZQQQQQQQQQQQKKHKK..",
    ".KMEEEEEMEEEKKQQQQZZZXXXXQQQQQQQQQKKKKJJJHHK.",
    ".KEEEEMMMEEEKjKKQQQQZZZQQQQQQQQKKKJJJJJJJJHHK",
    ".KEEMMMMMEEEKjJJKKQQQQQQQQQKKKKHJJJJJJJJJHHHK",
    "KMMMMMMMMMMMKjJJJJKKQQQKKKKMKHHHHHJJJJJHHHHK.",
    "KMMMMMMMMMMMKjHHHHHHKKKjKMKK.KKHHHHHHHHHHHHK.",
    ".KKKKKMMMMMKKjHHHHJJJJJHHKK....KKKKHHHHHKKK..",
    "......KKKKK.KjHHJOOOOOJJJHHK.......KKKKK.....",
    "............KHHJJJJJJJJJJJHHK................",
    "............KHHHJJJJJJJJJHHHK................",
    "............KHHHHHJJJJJHHHHK.................",
    ".............KKHHHHHHHHHHHHK.................",
    "...............KKKKHHHHHKKK..................",
    "...................KKKKK....................."
  ] };
  const face = { x: 0, y: 1, rows: [
    "...................KKKKKKKKKK...................",
    ".................KKOOOOOOOOOOK..................",
    "..............KKKOOOOOGGGGGOOOKK................",
    "............KKOOOGGGYYYYYYYYGOOOK...............",
    "..........KKOOOGGGYYYYYYYYGGGGGOOK..............",
    ".........KOOOGGYYYYYYYYGGGGGGGGGGOK.............",
    ".........KOGGYYYYYYYGGGGGGGGGGGGGGOK............",
    "........KOGGYYYYYYGGGGGGGGGGMMMMMMMMK...........",
    "........KOGYYYYYYGGGGGGGMMMMEEEEEEEEOK..........",
    ".......KOGGYYYYYGGGMMMEEEEEEEEEEEEEEEJK.........",
    ".......KOGYYYYGMMEEEEEEEEEEEEEEEEEEEEOKKK.......",
    "......KOGYYGGMEEEEEEEEEEEEEEEEYYYYYYYYYYYKKKK...",
    "......KOGGMMEEEEEEEEEEEMMYYYYYGGGGGGGGGGGGGGGK..",
    ".....KOGMEEEEEEEEEGYWWYYYGGGGGGGGGGGGGGGGGGGGGK.",
    "....KOMEEEEEEGGYWWWWGGGGGGGGGGGGGGGGGGGGGGGGGGK.",
    "...KOOMMEEEGGYWWGGGGGGGGGGGGGGGGGGGOOOOOOGGGGGGK",
    "..KOOGGMMGGYYGGGGGGGGGGGGGGGGGGGJJJtJJJOOOOOOOOK",
    ".KOOGGGGYYYGGGGGGGGGGGGGGGGGGJJJJtttKJJJKKKKKKK.",
    "KOOGGGYYGGGGGGGGGGGGGGGGGOOJtJJJtttKKWKJHK......",
    ".KGGYYGGGGGGGGGGGGGGGGOOOJtttJtttttKKKKtsK......",
    "..KKGGGGGGGGGGGGGGOOOOOJKKtttttttttKZZKtsHK.....",
    "....KJOGGGGGGGOOOOOOOtKKWWKtttttttttKKttsHK.....",
    ".....KJHOOOOOOsJJJJJttKKWWKttttttttttttttK......",
    ".....KJHHHHHsssJJJJtttKKKKKttttttttttPPPtK......",
    ".....KJHHHHHsssJJJttttKZZZKttttttttttPPPtK......",
    ".....KJHHHHHssssJJtttttKKKtttttttttttttttK......",
    "......KHHHHHssssJstPPPPPtttttMMMMtttttttK.......",
    "......KHHHHHsssssstPPPPPtttttMRRMttttttK........",
    "......KHHHHHHHssssttttttttttttEEttttttsK........",
    "......KHHHHHHHHHHssttttttttttttttttttsK.........",
    "......KHHKHHHHHHHHsstttttttttttttttssK..........",
    ".......KK.KKHHHHHHHssttttttttttttssKK...........",
    "...........KHHjHHHHHsssssttttttssKK.............",
    "............KKKKjjjjjjjjssssssKKK...............",
    "................KKKKKKjKKKKKKK..................",
    "......................K........................."
  ] };
  const feather = { x: -3, y: -1, rows: [
    ".KKKKKKKK...........",
    "KVVVVVVVVKK.........",
    "KVZXXXZZZVVK........",
    "KVZZnXXXXXVVK.......",
    ".KVZZnnXXXXVVKK.....",
    ".KVZZXXnnXXXZVVK....",
    ".KVZZZXXXnnXXZVVK...",
    ".KVVZZZZVXXnXXZVK...",
    "..KVZZZZZVZZnZZVVK..",
    "..KVVVVVZZVZZnZZVK..",
    "...KVVVVZZZVVZnZVVK.",
    "...KVVVVVZZZZVZZVVK.",
    "....KVVVVVVZZZVGZVK.",
    ".....KKVVVVVVYYYGOVK",
    ".......KKVVVVYYYGGVK",
    ".........KKVGYYGGOHK",
    "...........KKGGGOOK.",
    "............KOOOHHK.",
    ".............KKHKK..",
    "...............K...."
  ] };
  const lute = { x: 13, y: 15, rows: [
    "...........................................KK....",
    "......................................KK..KGGK...",
    ".....................................KGGKKHGGK...",
    ".....................................KGGHTHGGK...",
    ".....................................KGGTTTHHK...",
    ".....................................KHHTTTTTHK..",
    "....................................KHHTTTGTTTHK.",
    "....................................KHHTTGTTYTTHK",
    "...................................KHHTGGTTYTTGGK",
    "...................................KHHGTTYYTTTGGK",
    "..................................KHOGHHYTTTTHGGK",
    "................................KKHOGOHYHHHTHHKK.",
    "..............................KKHHGGOOYHHHHHHK...",
    ".............................KHHtHHOYYHHHHHHK....",
    "............................KHtttstHOHHHHHKK.....",
    "................KKKKK......KHtsttstsHHHKKK.......",
    "...........KKKKKTTTTTKKK..KHttstttssJHK..........",
    "........KKKOOTTIIIIIIITTKKKHtttsttssJHK..........",
    "......KKOOOTIIIIIIIIIIIIITHHsttstsssJHK..........",
    ".....KOOOTTIIIIIIIIIIIIIIOGOHssssssJHK...........",
    "....KOOOTTIIIIIIIIIIIIIHGGOOYHsssJJHK............",
    "...KOOOOTIIIIIIIIIIIIIHGOOOYOHHHJHHK.............",
    "..KOOOOTTIIIIIIIIIOOOOGOOYYHHHHKHKK..............",
    "..KOOOTTIIIIIIIIIOOjjGOOYOHHHHTKK................",
    ".KJOOOTTIIIIIIIIOjjGGjjYOHHHHTTK.................",
    ".KOOOOTTIIIIIIIIOjGjjjYjOHHIITTK.................",
    "KJJOOOTIIIIIIIIIOGjjYYjjOHIIIITK.................",
    "KJJOOOTTIIIIIIIIGjjYjjjjOIHIITTK.................",
    "KJJJOOTTIIHIIIGGOjYjjjjjOHIIITTK.................",
    "KJJJOOTTIHHHIGIIIYOjjjOHHIIIITTK.................",
    "KJJJJOOTTIHHGIIYYIOOOOHIIIIITTK..................",
    ".KJJJOOOTIIHHHYIIIIIIHIIIIIITOK..................",
    ".KHJJJOOTTIIHYHIIIIHHIIIIIITTK...................",
    "..KHJJOOOTTIIHHHIIHIIIIIIITTOK...................",
    "..KHHHHOOOOTIIHHHHIIIIIIITOOK....................",
    "...KHHHHOOOOOTTHIIIIIITTOOOK.....................",
    "....KHHHHHOOOOOOTTTTTOOOOjK......................",
    ".....KjjHHHHOOOOOOOOOOOjjK.......................",
    "......KKjjjjjjjjOOOjjjjKK........................",
    "........KKKjjjjjjjjjKKK..........................",
    "...........KKKKKKKKK............................."
  ] };
  const hand = { x: 7, y: 33, rows: [
    ".....KKKKK..............",
    "...KKWWWCCKK............",
    "..KWWWWWWCCCK...........",
    ".KWWWWWWWWCCAKK.........",
    "KCWWWWWWWCCYYYOKKKKKK...",
    "KCWWWWWWCCCYYYttttttsK..",
    "KCWWWWWCCCCYYttttttttsK.",
    "KCCCCCCCCCAGttttttttsssK",
    "KACCCCCCCAAGtttttttssssK",
    ".KAAAAAAAAAGstttttssssJK",
    "..KAAAAASSSGGssssssssJK.",
    "...KKSSSSSKGGOssssJJJK..",
    ".....KKKKK.KKKKKKKKKK..."
  ] };
  const note = { x: 50, y: 2, rows: [
    ".....aaa..",
    "....aXXXa.",
    "....aXzzXa",
    "....aXaXXa",
    "....aXaaa.",
    "...aaXa...",
    "..aXXXa...",
    ".aXzzXa...",
    "aXXXXa....",
    "aXXXa.....",
    ".aaa......"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 13, 1, 1);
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
    const beat = t%12;
    const strum = [0,1,2,3,2,1,0,-1,-1,-1,0,0][beat];
    const nod = Math.round(strum/4);
    paint(cloak);
    paint(face,0,nod);
    paint(feather,0,nod);
    paint(lute,0,2);
    paint(hand,0,strum+2);
    if (beat>=2) paint(note,Math.round(2*Math.sin(beat/2)),4-beat);
    return canvas;
  };
})();
return minstrel_iso;
},
function(){
const frosteye_iso = (() => {
  // 氷の一つ目　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 84;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", C: "#daeaff", W: "#fffefd", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", b: "#2a56ae",
    a: "#202e63", c: "#258ee8", d: "#64ceff", F: "#fff2ce",
    n: "#bcf4ff"
  };
  const ice = { x: -3, y: -4, rows: [
    "....................a........................................",
    "...................aWa.......................................",
    "...................aWda......................................",
    "..................acWnda.....................................",
    "..................acWnda.................a...................",
    "..................accWnda...............aWa..................",
    ".................acccWndda.............acWa..................",
    ".................acccWnddaaaaaaaaaaa..accWa..................",
    ".................acccWaaadddddddddddaaacWna..................",
    "................acccaadddddddddnndddddcaanda.................",
    "................acaadddddddccnnnnnnnddddcaaa.................",
    ".....aa........acadddnncccccnWWWWWWWnnnddcca.................",
    "....aWdaaaa....aaddnccccccnWWbbbbbbbbbbbndcca................",
    "....acWddddaaa.addncccccnnbbbbbaaaWWaaaabbbcca...............",
    "....acWnndddddaddncccccnbbbaaaWWWWaaaaaaaaaabca....aaaaaaaaa.",
    ".....acWnndddaddnncccnWbbaaWWWnaaaaaaaaaaaaaaacaaaaccccccccWa",
    ".....acWnnndaddnncccnbbbaWWaaaaaaaaaaaaaaaaaaaabacccccccccWa.",
    ".....accWnnadddnccccbbbWWaaaaaaaaaaaaaaaaaaaaaaabaccccccWWda.",
    ".....acccWnaddnccccbbbWnaaaaaaaaaaaaaaaaaaaaaaaaabcccccWnda..",
    "......accWadddnccccbbnnaaaaaaaaaaaaaaaaaaaaaaaaaaaacccWndda..",
    "......accaddddccccbbnaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaWWndda...",
    "......accadddccccbbnaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaannddda...",
    "......accaddcccccbbnaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaanddda....",
    "......acadddcccacbnaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaddda....",
    ".......aaddcccadabnaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaadda.....",
    ".......aadcccadddaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaadda.....",
    ".......aadccaddddaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaada......",
    ".......aadcaddddddaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.......",
    "......adadaddddddnaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa........",
    ".....addaadddddnnnnaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa........",
    "...aadddaddddnnnnnnaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa........",
    "..adddnadddnnnnnnnnnaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa........",
    ".adnnnadddnnnnnnnnnnaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa........",
    "aWWWWaddnnnnnnnnnncaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa........",
    ".aaaadnnnnWWnncccccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaadaca.......",
    "...annWWWWccccccccabbaaaaaaaaaaaaaaaaaaaaaaaaaaaadaaca.......",
    "..aWWWccccccccccccabbbaaaaaaaaaaaaaaaaaaaaaaaaaadbaaca.......",
    "...aaccccccccccccabbbbbaaaaaaaaaaaaaaaaaaaaaaaadbaacca.......",
    ".....aaaaccccccccabbbbbbaaaaaaaaaaaaaaaaaaaaaadbaacccca......",
    ".........aaaacccabbbbbbbbaaaaaaaaaaaaaaaaaaaadddaacccca......",
    "...........aaaaabbbbbaaabbbaaaaaaaaaaaaaaaaddddaaccccca......",
    "...........adaccbbbbacccccbbbbbaaaaaaaaddddddaaacccccca......",
    "...........addabbbbbaccccccccbbbbbbbdddbddddaaanWccccca......",
    "...........adddabbbbbacccccccnnnddddddddddaaaannnWcccca......",
    "...........addddabbbbaccccccnnnndddadddddaaaaddnnnWccca......",
    "...........adddnnaabbbacccccnnnndddabbdaaaaaddddnnWccca......",
    "...........addnnnWaaaaacccccnnndddabbbbaaaaaaaddddnWccca.....",
    "...........addnnWcccaaaaccccWnnddaaaaaaaa.....aadddnWcca.....",
    "..........addnnWcccccaaaccccWnnddaaaaaa.........aaadnWca.....",
    "..........adnWWcccaaa..accccWnddaaaa...............aadWa.....",
    "..........adWcccaa......acccWnda.....................aa......",
    "..........aWcaaa........acccWdda.............................",
    "...........aa............acWnda..............................",
    ".........................acWna...............................",
    "..........................aWda...............................",
    "..........................aWa................................",
    "...........................a................................."
  ] };
  const iris = { x: 19, y: 12, rows: [
    "...........CCWWHHHH..........",
    ".......CCWWWWHHHOOOOOH.......",
    ".....CCWWWWWHHOOOOOKKKOH.....",
    "....CCWWWWWHOOOOWGKKKKKOO....",
    "...CCWWWWWHOOOWWWWWKKKKKOO...",
    "..CCWWWWWHHOGWWWWWWWKKKKKOH..",
    ".CCWWWWWWHOOGWWWWWWWKKKKKOOH.",
    ".CCWWWWWWHOGGWWWWWWWKKKKKKOH.",
    "CCWWWWWWHOGGGGWWWWWKKKKKKKGOH",
    "CCWWWWWWHOGGGGYKWKKKKKKKKKGOH",
    "CCWWWWWWHOGGGYYKKKKKKKKKKKGOH",
    "CCWWWWWWHGGGGYYKKKKKKKKWWKGGH",
    "CCWWWWWWHGGGYYYKKKKKKKKWWKYGH",
    "CCCWWWWWHGGGYYYKKKKKKKKKKKYGH",
    "CCCWWWWWHOGGYYYYKKKKKKKKKYYOH",
    ".CCCWWWWWHGGYYYYKKKKKKKKKYYH.",
    ".CCCCWWWWHGGGGYYYKKKKKKKYYYH.",
    "..CCCCWWWHHGGGYYYYKKKKKYYYH..",
    "...CCCCWWWHOGYYYYYYKKKYYYY...",
    "....CCCCCWWHGGYYYYYYFFYYY....",
    ".....CCCCCCCHHGYYYYYYYYY.....",
    ".......CCCCCCHHHGGYYYH.......",
    "...........CCCCHHHH.........."
  ] };
  const drop = { x: 22, y: 49, rows: [
    "..b..",
    ".bdb.",
    "bdndb",
    "bnWdb",
    ".bcb."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 13, 1, 1);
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
    const t = frame % 48;
    const bob = Math.round(1.5*Math.sin(t*Math.PI/24));
    paint(ice,0,bob);
    const open = [9,5,1,0,0,4,8][t-13] ?? 12;
    each(iris,(x,y,c) => {
      const distance = Math.abs(y-23);
      const color = distance<open ? c : distance===open ? "a" : y<23 ? "c":"b";
      dot(x,y+bob,color);
    });
    if (t>=20 && t<=32) {
      const fall = Math.floor(Math.max(0,t-24)**2/7);
      paint(drop,0,bob+fall);
    }
    return canvas;
  };
})();
return frosteye_iso;
},
function(){
const hedgehog_iso = (() => {
  // ハリネズミ　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 84;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", S: "#8893b6", W: "#fffefd", P: "#ff8980",
    O: "#ca7026", H: "#733828", s: "#f39964", w: "#dec0a1",
    t: "#ffdab3", T: "#ea9647", F: "#fff2ce", I: "#ffdf9e",
    J: "#aa5128", j: "#482333"
  };
  const belly = { x: 4, y: 4, rows: [
    ".....................KKKKK.....................",
    "................KKKKKIIIIIKKKKK................",
    ".............KKKIIIIIIIIIIIIIIIKKK.............",
    "...........KKIIIIIIIIIIIIIIIIIIIIJKK...........",
    ".........KKIIIIIIIIIIIIIIIIIIIIIIIJJKK.........",
    ".......KKIIIIIIIIIIIIIIIIIIIIIIIIIIJJJKK.......",
    "......KIIIIIIIIIIIIIIIIIIIIIIIIIIIIIJJJHK......",
    ".....KIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIJJJJHK.....",
    "....KIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIJJJJJHK....",
    "...KIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIJJJJJHHK...",
    "...KIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIJJJJJHHK...",
    "..KIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIJJJJJJHHK..",
    ".KIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIJJJJJJHHjK.",
    ".KIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIJJJJJHHHHK.",
    ".KIIIIIIIIIIIIIIIIIIIIIIIIIIIIFIIIIJJJJJJHHHHK.",
    "KIIIIIIIIIIIIIIIIIIIIIIIIIIIIFFFIIJJJJJJJHHHHjK",
    "KIIIIIIIIIIIIIIIIIIIIIIIIIIIFFFFFIJJJJJJJHHHHjK",
    "KIIIIIIIIIIIIIIIIIIIIIIIIIFFFFFFFFJJJJJJHHHHjjK",
    "KIIIIIIIIIIIIIIIIIIIIIIIIFFFFFFFFFFJJJJHHHHHjjK",
    "KJIIIIIIIIIIIIIIIIIIIIIIFFFFFFFFFFFFIJJHHHHHjjK",
    "KJIIIIIIIIIIIIIIIIIIIIIFFFFFFFFFFFFFFFIHHHHjjjK",
    "KJJIIIIIIIIIIIIIIIIIIIFFFFFFFFFFFFFFFFFIIHjjjjK",
    ".KJJIIIIIIIIIIIIIIIIIFFFFFFFFFFFFFFFFFFFIIjjjK.",
    ".KJJJIIIIIIIIIIIIIIIFFFFFFFFFFFFFFFFFFFFFIIjjK.",
    ".KJJJJJJIIIIIIIIIIFFFFFFFFFFFFFFFFFFFFFFFFIjjK.",
    "..KJJJJJJJJJJJJIIFFFFFFFFFFFFFFFFFFFFFFFFFFIK..",
    "...KJJJJJJJJJJJIFFFFFFFFFFFFFFFFFFFFFFFFFFFFK..",
    "...KHHJJJJJJJJJFFFFFFFFFFFFFFFFFFFFFFFFFFFFIK..",
    "...KKHHHJJJJJJJwFFFFFFFFFFFFFFFFFFFFFFFFFIIwK..",
    "..KHHKHHHHHJJJJwIFFFFFFFFFFFFFFFFFFFFFFFIIIwK..",
    ".KHHHsKjHHHHHHHHwIFFFFFFFFFFFFFFFFFFFFIIIIwK...",
    "KHHHsssKKHHHHHHHwwIFFFFFFFFFFFFFFFFFFIIIIwwK...",
    "KHHHsssssKKjHHHHHwwwFFFFFFFFFFFFFFFIIIIwwwK....",
    "KHHHssssJssKKjjjjjwwwwIIIIIIIIIIIIIIIwwwwKKK...",
    ".KHHHsssssssKKKKjjjjwwwwwwIIIIIIIwwwwwwKKsssK..",
    "..KHHHHHHHKKHHHsKKKKKjwwwwwwwwwwwwwwwKKssIIssK.",
    "...KKKKKKK.KHHHsssssJKKKKwwwwwwwwwKKKssssJsssK.",
    "...........KHHHssssJssssKKKKKKKKKKHHssssJssssK.",
    "............KHHHsssssssK.........KHHHsssssssK..",
    ".............KHHHHHHHKK...........KHHHHHHHKK...",
    "..............KKKKKKK..............KKKKKKK....."
  ] };
  const quills = { x: -2, y: -3, rows: [
    "...........................K........................",
    "..................K.......KjKK......................",
    ".................KjKK.....KjTjK.....................",
    ".................KjIjK....KjTJjK........K...........",
    ".................KjIOjKKKKKjTJJjKK.....KjK..........",
    ".................KjIOOjjOOOjJJJHjjKK..KjjTK.........",
    "........KK....KKKOjOOOOHjjjjJJJJHjjJKKKTTJjK........",
    ".......KjjKKKKOOTTjHOOOOHjjjJJJJJHjJJJjjJJHK........",
    ".......KjTHjjOTTTTjTjOOOOHjjTjJJJHjOJJjJJJHjK.......",
    "........KHTTHjjTTTjJTJjOOHjjJTHjHHOOJjHJJJHjK....K..",
    "........KjJJJJHjjjjjTJJjjHjjHTJHjjOjjHJJJJHjK.KKKjK.",
    "........KjjJJJJJHjjjJJJJHjjjHJJJJjjjIjJJJHHHKKTTTTTK",
    "..KK...KOjIjjJJJJJHjHJJjJJHjjJJJJJHjIOHjHHjHjKjjJJK.",
    ".KjjKKKOOTHIOjjJJJHjHJJjTjJHjJJJJJJjOOOOjjHHjTjJHjK.",
    ".KjTHjjOOTjOIOHjjHHTjJJjJTjjjHJJJJJjOOOOOHjjjTJJHjK.",
    "..KHTTHjjTjHOOOOjjjTjHJJHTJHjHJJJJHjHOOOOOHjTJJHjK..",
    "..KjJJJJHjjjOOOOjTjjjHJJjJJJJjjjHHHjHOTOOOHjHJJJjjK.",
    "...KHJJJJJHjHOOOjJTHjTTTjJJJJJjTHjjjHOOOOHHjHJJJHjjK",
    "...KjJjjJJJjHOOTjHTJHjjOjHJJJJJHTTHjjOOHHHjjJJJJJHjK",
    "...KjHjTjjJJjHOOjHJJJJjjjHJJJJJjJJJJHjjjHHjjJJJJJHjK",
    ".KK.KjJHTJjjjHOOHjJJJJJHjjjjJJJJHJJJJJHjjjjHJJJJHHK.",
    "KjjKKjHjJTJHjjOOHjJJJJJJHjjIHjjHjJJJJJJJHjjHJJHHHjK.",
    "KjTJjjJjHJJJJHjjOjjjJJJJHjHHIIHjjHJJJJJJHjHHHHHHHK..",
    ".KHTJJjjjJJJJJJHjjjTHjjHHOOjOOOOHjjjJJJHHHHHHHjjK...",
    ".KjJJJJJjHjjJJJJHjHHTTHjjJJJHOOOOOHjjjHHjHHHHjjjK...",
    ".KjHJJJJjHjTHjjJHjOjJJJJHjjjjOOOOOOOHjHHHHHHHjjjK...",
    ".KjHJJJJJjHHTTHjjJJJHJJJJJHjjHOOTOOOHjHHHHHHjjjK....",
    "..KjjJJJJjHjJJJJHjjjjJJjjJJJHjOOOOOHHHHHHHHjjjjK....",
    "..KjTJjjjHjJHJJJJJHjjHJjTHjjHjHOOHHHjHHHHHjjjjK.....",
    "...KjTTJHjjjjJJjjJJJHjJJHTTHjjHHHHHHHHHHHjjjjjK.....",
    "...KjJJJJJJHjHJjTJjjjjHJjJJJJHjjjHHHHHHjjjjjjK......",
    "....KjJjjjJJJjJJjTTJHjjjjHJJJJJHjjjHHHjjjjjjK.......",
    "....KjHJTTTjjjjjjJJJJJJHjjJJJJJJJHjHjjjjjjjK........",
    ".....KjJjJJJJJHjjjJJJJJJJjHJJJJJJHjjjjjjjjK.........",
    ".....KjHJHJJJJJJJjHJJJJJJHjJJJJJHHjjjjjjKK..........",
    "......KKKjJJJJJJJHjJJJJJHHjHJJHHHjjjjjjK............",
    ".........KHJJJJJHHjHJJHHHjjjjjHHHjjjKKK.............",
    ".........KjHJJHHHjKKjjHHHjjjjjjjjKKK................",
    "..........KKKKHHHK..KKKKKKKKKKKKK...................",
    "..............KKK..................................."
  ] };
  const face = { x: 24, y: 11, rows: [
    "................KK.....................",
    "............KKKKwwKK...................",
    ".....KKKKKKKwwwwwwwwK..................",
    "....KJsssssJwwwwwwIFwKK................",
    "...KssIIIIIsswIIIFFFFwwK...............",
    "..KJsItttssssJIFFFWWFFwwK..............",
    ".KJsIssPPPPPssJFWWFFWWFwwK.............",
    "KJJIssPPPssPPsJJFFFFFFFFwwK............",
    "KJsssPPPPPPssPsJFFFFFFFFIwK............",
    "KJsssPPPPPPPsPsJFFFFFFFFFwwK...........",
    "KJsssPPPPPPPPssJFFFFKKKFFFwwK..........",
    "KJJssPPPPPPPPsJJFFFKWWWKFFFwwK.........",
    "KJJssPPPPPPPsPJJFFKKWWWKKFFFwK.........",
    "KJJJssPPPPPsPJJJFFKKWWWKKFFFFFKK.KKK...",
    ".KJJsssPPPPPsJJFFFKKKKKKKFFFFFFFKKKKK..",
    "..KJJJsssssJJJFFFFKKKKKKKFFFFFFFKSSSKK.",
    "..KIJJJJJJJJJFFFFFKKHHHKKFFFFFFKKWKKKKK",
    "..KIIJJJJJJJFFFFFFFKKKKKFFFFFFFKKKKKKKK",
    "..KwIIIIFFFFFFFFFFFFKKKFFFFFFFFKKKKKKKK",
    ".KwwIIIIFFFFFFFPPPPPFFFFFFFFFFFFKKKKKK.",
    ".KwwIIIIIFFFFFFPPPPPFFFFFFFFFFFFHKKKK..",
    ".KwwIIIIIIFFFFFFFFFFFFFFFFHFFFHHFwwK...",
    ".KwwwIIIIIIFFFFFFFFFFFFFFFFHHHFFwwK....",
    "..KwwIIIIIIIFFFFFFFFFFFFFFFFFFIwwwK....",
    "...KwwwIIIIIIFFFFFFFFFFFFFFFIIwwwK.....",
    "....KwwwwIIIIIIIIIIFFFFFFFIIwwwKK......",
    ".....KwwwwwIIIIIIIIIIIIIIIwwwwK........",
    "......KKwwwwwwwwwIIIIIIIwwwwKK.........",
    "........KKKwwwwwwwwwwwwwwwKK...........",
    "...........KKKwwwwwwwKKKKK.............",
    "..............KKKKKKK.................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 22, 1, 1);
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
    const sniff = [0,0,0,-1,-2,-1,0,-1,-2,-1,0,1,1,0][t] || 0;
    const alert = [0,1,2,3,3,3,2,2,1,1][t-5] || 0;
    paint(belly);
    paint(quills,-Math.round(alert/2),-alert);
    turn(face,32,25,sniff*.042*180/Math.PI);
    return canvas;
  };
})();
return hedgehog_iso;
},
function(){
const sunhelm_iso = (() => {
  // 太陽の兜　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 83;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", q: "#281b29",
    p: "#ff635d", i: "#ffb198", o: "#ee9627", F: "#fff2ce",
    j: "#482333"
  };
  const plume = { x: -1, y: -1, rows: [
    ".......................KKKKKKKKKKKKKK....................",
    ".....................KKMMMMMMMMMMMMMMKKKKK...............",
    "..................KKKMMMMMMpRRRRRREEMpEMMMKKK............",
    "................KKMMMMMMERRpRRRRRRRRMpRREMMMMKK..........",
    "..............KKMMMMMERiiRRpRRRRRRRRMpRRRREMMMMK.........",
    "............KKMMMMMPPiiRRRRpRRRRRRRRMpRRRRRREMMMK........",
    "..........KKMMMMMPPMpRRRRRRMpRRRRRRRpRRRRRRRRMpMMKK......",
    ".........KMMMMMPPRRRpRRRRRRRpRRRRRRRpRRRRRRRMpREEMMK.....",
    "........KMMMMMPRRRRRMpRRRRRRpRRRRRRRpRRRRRRRpRRREEMMK....",
    ".......KMMMMPPRRRRRRRpRRRRRRpRRRRRRRMRRRRRRpMRRRREMMMK...",
    "......KMMMPPRpRRRRRRRMpRRRRRMRRRRRRRMRRRRRRMRRRRREMMpK...",
    "......KMMPRRRMpRRRRRRRpRRRRRRMRRRRRRMRREEEEMRRRRRRppMMK..",
    ".....KMMERRRRRpRRRRRRRMRRRRRRMRRRRREMEEEEEMEEEEERpREMMK..",
    "....KMMMERRRRRRpRRRRRRRMRRRRRMREEEEEMEEEEEMMMMMMMEEEEMMK.",
    "...KMMMERRRRRRRRpRRRRRRMRREEEMEEEEEEMEEMMMMMMMMMMMMMMMMK.",
    "...KMMpMRRRRRRRRMRRRREEEMEEEEEMEEEEMMMMMMMMMMMMMMMMMMMMMK",
    "..KMMMEppRRRRRRRRMEEEEEEMEEEEEMEMMMMMMMMMMMMMKKKKKKMMMMMK",
    "..KMMERRRppRRRRRREMEEEEEEMEEEEMMMMMMMMMMMMKKK......KKKKK.",
    "..KMEERRRRRpRRREEEEMEEEEEMEEEMMMMMMMMMKKKK...............",
    ".KMMERRRRRRRMREEEEEMEEEEEEMMMMMMMMMKKK...................",
    ".KMEEERRRRRRRMMEEEEEMEEEEEMMMMMMMKK......................",
    ".KMEEEERRRREEEEMEEEEEMEEMMMMMMMKK........................",
    "KMMEEEEEEREEEEEEMMEEEEMMMMMMMKK..........................",
    "KMMEEEEEEEEEEEEEEEMEMMMMMMMKK............................",
    "KMMEEEEEEEEEEEEEEEMMMMMMMKK..............................",
    "KMMMMEEEEEEEEEEEMMMMMMMKK................................",
    "KMEppppppMMEEEMMMMMMMKK..................................",
    "KMEEEEEEEEEMMMMMMMMKK....................................",
    "KMEEEEEEEEEMMMMMMKK......................................",
    "KMEEEEEEEEMMMMMMK........................................",
    "KMEEEEEEEMMMMMMK.........................................",
    "KMMEEEEEMMMMMKK..........................................",
    "KMMMEEEMMMMMK............................................",
    "KMMMMEMMMMKK.............................................",
    ".KMMMMMMMK...............................................",
    ".KMMMMMMK................................................",
    ".KMMMMMK.................................................",
    ".KMMMMK..................................................",
    "..KMMK...................................................",
    "..KMK....................................................",
    "...K....................................................."
  ] };
  const helm = { x: 2, y: 11, rows: [
    "....................................KKK.................",
    "................................KKKKOOOKKK..............",
    ".......................KKKKKKKKKOOOOOOOOOOKK............",
    "....................KKKGYYYYGOOOOOOOOOOOOOOOK...........",
    "..................KKYYYYYYYWWWOOOOOOOOOOOOOOOK..........",
    "................KKYYYYWWWWWOOOOOYYYYYYYOOOOOOOK.........",
    "..............KKYYYYWWYOOOOOOOYYOOOOGGGOOOOOOK..........",
    ".............KGYYYWWYYOOOOOYYYOOYYGYYYGGGGOOK...........",
    "............KYYYWWYYYOOOOYYOOYYYYFYYYGGGGGooK...........",
    "...........KYYYWYYYYOOOOYOOYYYYYFYYYYGGGGGGooK..........",
    "..........KYYYWYYYYOOOOYOYYYYYYFYYYYGGGGGGGGoOK.........",
    ".........KGYYYWYYYOOOOYYYYYYYYFYYYYYGGGGGGGGooOK........",
    ".........KYYYWYYYOOOOYYYYYYYYFYYYYYYGGGGGGGGoooK........",
    "........KYYYWYYYYOOOYOYYYYYYFYYYYYYYGGGGGGGGGooOK.......",
    ".......KGYYYYYYOOOOYOYYYYYYFYYYYYYYYGGGGGGGGGooOOK......",
    ".......KYYYYYOOOOOYOYYYYYYFYYYYYYYYGGGGGGGGGGooOOK......",
    "......KGYYYOOOOOYYOYYYYYYYYYYYYYYYYGGGGGGGGGGoooOOK.....",
    "......KGYOOOOOYYOOYYYYYYYYYYYYYYYYYGGGGGGGGGGoooOOKK....",
    "......KOOOOOYYOOOYYYYYYYYYYYYYYYYYGGGGGjjjjjGGjjjjjjK...",
    ".....KOOOOYYOOOYYYYYYYYYYYYYYYYYYYGGGjjjjGGGjjjjjjjjK...",
    "....KOOOOOOOOYYYYYYYYYYYYYYYYYYYYGjjjjGGGjKKKKKjjjjjjK..",
    ".....KOOOOOYYYYYYYYYYYYYYYYYYYYjjjjGGGjKKKKKKKKKKKKKjK..",
    ".....KGOOGGGYYYYYYYYYHHHYYYYYjjjGGGjjKKKKKKKKKKKKKKKjjK.",
    "....KGGGYYYYGGGGYHHHHHHHHGGGGGGGjjKKKKKKKKKKKKKKKKKKjjK.",
    "....KGGGYYYYHHHHGGGGGGGGGYYjjjjKKKKKKKKKKKKKKKKKKKKKjjK.",
    "....KGGGHHHHHHHHHGGGHHHHHHYjjKKKKKKKKKKKKKKKKKKKKKKKjjjK",
    "....KHOOOOOOHGGGGGGGHHHHHHYjjKKKKKKKKKKKKKKKKKKKKKKKjjjK",
    "....KHOOOGGGGGGGGGGGHHHHHHHjjKKKKKKKKKKKKKKKKKKKKKKKKjjK",
    "....KOGGGGGGGGGGGGGGHHHHHHHjjjKKKKKKKKKKKKKKKKKKKKKKKjjK",
    "...KHOGYGGGGGGGGGGGGGHHHHHHHjjKKKKKKKKKKKKKKKKKKKKKKKjK.",
    "...KHOGYGGGGGGGGGGGGGHHHHHHHjjKKKKKKKKKKKKKKKKKKKKKKKjK.",
    "...KHOGYGGGGGGGGGGGGGHHHHHHHjjKKKKKKKKKKKKKKKKKKKKKKKjK.",
    "...KOGGYGGGGGGGGGGGGGHHHHHHHjjjKKKKKKKKKKKKKKKKKKKKKKjK.",
    "..KHOGGYGGGGGYGGGGGGGOHHHHHHjjjKKKKKKKKKKKKKKKKKKKKKKjK.",
    "..KHOGYGGGGYYGGGGGGGOOOHHHHHjjjKKKKKKKKKKKKKKKKKKKKKjjK.",
    "..KHOGYGGYYGGGGGGGOOOOOHHHHHjjjKKKKKKKKKKKKKKKKKKKKKjK..",
    "..KOOGYYYGGGGGGGOOOOOOOOHHHHjjjKKKKKKKKKKKKKKDDDKKKjjK..",
    ".KHOOGYGGGGGGGOOOOOOOOOOHHHHjjjjKKKKKKKKKDDDDDDKKKKjjK..",
    ".KHOGGGGGGGGOOHHOOOOOOOOOHHHjjjjKKKKKKDDDDDDDDKKKKjjK...",
    ".KHOGGGGGOHHHHOOHHOOOOOOOOHHHjjjKKKKDDDDDDDDKKKKKKjK....",
    ".KOOGGOHHHOOOOOOOOHOOOOOOOHHHjjjKKDDDDDKKKKKKKKKKjK.....",
    "KHOOOOOOOOOOOOOOOOOHHOOOOOOHHjjjjKKKKKKKKKKKKKKKjK......",
    "KHHHGGGOOOOOOOOOOOOOOHOOOOOOHjjjjKKKKKKKKKKKKKjjK.......",
    "KHHHHHHGGGGGGOOOOOOOOOHHOOOOHjjjjKKKKKKKKKKKjjjK........",
    ".KKHHHHHHHHHOGGGGOOOOOOOHHOOOjjjjjjKKKKKKKjjjjK.........",
    "...KKKKHHHHHHHHHOGGGOOOOOOHOOOjjjjjjjjKKjjjjKK..........",
    ".......KKKKHHHHHHHHOGGGOOOOHHOOHjjjjjjjjjjKK............",
    "...........KKKKHHHHHHHHGGOOOOHOOHHjjjjjjKK..............",
    "...............KKKKHHHHHHGGGOOOOOHHHjjKK................",
    "...................KKKHHHHHHGGGOOOHHKK..................",
    "......................KKKHHHHHHGGOOK....................",
    ".........................KKKKHHHHHHK....................",
    ".............................KKHHHHK....................",
    "...............................KKKK....................."
  ] };
  const visor = { x: 22, y: 27, rows: [
    "..........................KKKKKKKKK...",
    "................KKKKKKKKKKHHHHHHHHHK..",
    "..............KKHHHHHHHHHYYYYYYYYYOHK.",
    "...........KKKHYYYYYYYYYWWWWWYYYYYOHK.",
    "........KKKHYYYYYWWWWWWWYYYYYYYYYYYOHK",
    "......KKHHYYYYYWWYYYYYYYYYYYYYYYYYYOHK",
    "...KKKHYYYYYWWWYYYYYYYYYYYYYYYYOOGOjjK",
    ".KKHYYYYYYWWYYYYYYYYYYYYYYYYOOOGYjjqjK",
    "KHYYYYYYYYYYYYYYYYYYYYYYYOOOGGjjYjjqjK",
    "KHOYYYYYYYYYYYYYYYYYYYOOOjjYjjqjYjjqjK",
    "KHOGYYYYYYYYYYYYYYOOOOYjjqjYjjqjYjjqjK",
    "KHOOGYYYYYYYYYYOOOGGjjYjjqjYjjqjYjqjK.",
    "KHOOGGYYYYYYOOOGGYjjqjYjjqjYjjqjYjqjK.",
    "KHHOGGGYYOOOGGGjjYjjqjYjjqjYjqjGYjqjK.",
    ".KHOGGGOOGjjYjjqjYjjqjYjjqjYjqjGYjjjK.",
    ".KHOOGGYjjqjYjjqjYjjqjYjqjGYjqjGOjjK..",
    ".KHOOGGYjjqjYjjqjYjjqjYjqjGYjqjGOOHK..",
    ".KHOOGGYjjqjYjjqjYjqjGYjqjGYjjjOOHHK..",
    ".KHHOGGYjjqjYjjqjYjqjGYjqjGGjjGOOHK...",
    ".KHHOOGYjqjGYjqjGYjqjGYjjjGGGGOOOHK...",
    ".KHHOOGYjqjGYjqjGYjqjGGjjGGGGOOOHHK...",
    "..KHHOGYjqjGYjqjGYjqjGGGGGGOOGHHHK....",
    "..KHHOGYjqjGYjqjGYjjjGGGGOOGGHHHK.....",
    "..KHHHOYjjjGYjjjGGjjGGGOOGGOHHKK......",
    "...KHHOGjjGGGjjGGGGGGGOOGOHHHK........",
    "...KHHOOOGGGGGGGGGGGOOGGOHHHK.........",
    "...KHHHOGGOGGGGGGGOOOGOOHHKK..........",
    "....KHHOOOGGOOGGOOOGGOHHHK............",
    "....KHHHHOOOGGGOOGGOOHHHK.............",
    ".....KKHHHHHOOOGGOOOHHKK..............",
    ".......KKKHHHHHHOOHHHK................",
    "..........KKKHHHHHHHK.................",
    ".............KKKHHKK..................",
    "................KK...................."
  ] };
  const rivet = { x: 13, y: 30, rows: [
    "......jjjjjjj......",
    "....jjGGGYYYGjj....",
    "...jGGYYYYYGGGGj...",
    "..jGGYYYYYYYGOGGj..",
    ".jHGYYWWWYYYGGOGHj.",
    ".jGYYYWWWYYYGGOGGj.",
    "jHYOYYYYYYYGGGOOGHj",
    "jHGOYYYYYYYGGGOOGHj",
    "jHGOGYYYYGGGGOOOGHj",
    "jHGOGGGGGGGGOOOOGHj",
    "jHGOOGGGGGGOOOOOGHj",
    "jHGGOOOGGOOOOOOGGHj",
    "jHHGOOOOOOOOOOOGHHj",
    ".jHGGOOOOOOOOOGGHj.",
    ".jHHGGGOOOOOGGGHHj.",
    "..jHHHGGGGGGGHHHj..",
    "...jHHHHHHHHHHHj...",
    "....jjHHHHHHHjj....",
    "......jjjjjjj......"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 9, 1, 1);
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
    const raise = Math.min(1,Math.max(0,(t-6)/8),Math.max(0,(38-t)/8));
    paint(plume);
    paint(helm);
    turn(visor,22,39,-.91*raise*180/Math.PI,0,0,true);
    paint(rivet);
    return canvas;
  };
})();
return sunhelm_iso;
},
function(){
const wateringcan_iso = (() => {
  // ブリキのじょうろ　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 84;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", b: "#2a56ae", a: "#202e63",
    c: "#258ee8", d: "#64ceff", n: "#bcf4ff", Q: "#0b5263"
  };
  const can = { x: -1, y: -2, rows: [
    "................................................KKKKK.........",
    "...............................................KOOOOOK........",
    ".............................................KKOWWWGGOK.......",
    "............................................KOYYYGGYYGOK......",
    "...........................................KOOGGGGHHGYGOKK....",
    "......................KKKKK................KHOOGGGGGGGYYGOK...",
    "..................KKKKnnnnnKKKK...........KHYYYOOGGGGHHGYGOK..",
    "...............KKKnnnWWWWWnnnnnKKK........KHGYYYOOGGGGGGGGGOK.",
    "..............KnnnnWWbbbbbbbnnnnnnK.......KHOGGYYOOGGGGGHHGGOK",
    "............KKnnnWWbbbbbbbbbbbbnnnnKK.....KHOGGGYYYOOGGGGGGGOK",
    "...........KnnnWWbbbbQQQQQQQbbbbbnnnnK.....KHOGGGGYYOOGGGGHHGK",
    "...........KnWWbbbQQQQQQQQQQQQQbbbnnnK.....KHOGGGGGYYOOOGGGGGK",
    ".........KKnnnbbQQQQQQQQQQQQQQQQQbbnnnK....KHOOGGGGGGYYOOOGGGK",
    ".......KKddnnnbQQQQQQQQQQQQQQQQQQQbnnnK....KHOOOGGGGGGGGGOOOOK",
    "......KcdddnnnQQQQQQQQQQQQQQQQQQQQQnnnK....KKHOOOOGGGOOOOOHHK.",
    ".....KcddnndnnnQQQQQQQQQQQQQQQQQQQnnndK....KaKKOOOOOOOOOOHHK..",
    "....KcddnddbnnnnQQQQQQQQQQQQQQQQQnnnnbK...KadddKHOOOOHHHHHK...",
    "...KcdnndbbcddnnnnQQQQQQQQQQQQQnnnnddcK..KaddnddKKHHHHKKKK....",
    "..KadnddbbbcbddWWnnnnQQQQQQQnnnnnnddbcK.KabdnddccbKKKK........",
    "..KcdnddbKKcbbbddWWWnnnnnnnnnnndddbbbcK.KaddnddccbaaK.........",
    ".KacnddbbKKdbbbbbdddWWWWWWWWddddbbbbbdKKaddnddccbbaaK.........",
    ".KcdnddbK.KbdbccbbbbdddddddddbbbbcbbdbKaddnddcccbaaK..........",
    ".KcnddbK...KbdccdddbbbbbbbbbbbdcccbdbKKbdndddccbbaaK..........",
    "KacnddbK...KbbdcdddnnnnnbddddddcccdbbKaddnddcccbaaK...........",
    "KacdddbK...KbbbddddnnnnndddddddcddbbKaddndddccbbaaK...........",
    "KacdddbK...KbbcbbdddnnnnddddddddbbbKaddndddcccbbaK............",
    "KacdddbK...KbbccdbbbdddddddddbbbccbKbdndddcccbbaaK............",
    "KacdddbK...KbbccdddWWbbbbbbbbddcccKaddndddcccbbaK.............",
    "KaccddbK...KbbccdddWWnnndddddddccKaddndddcccbbbaK.............",
    "KaccdddK...KbbccdddWWnnndddddddcKaddndddccccbbaK..............",
    ".KacdddK...KbbccdddWWnnndddddddcKbdndddccccbbbaK..............",
    ".KaccdddK.KcbbccdddWWnnndddddddKadndddccccbbbaK...............",
    ".KaaccddbKKcbbccdddWWnnndddddddKdnddddcccbbbbaK...............",
    "..KacccddKKcbbccdddWWnnndddddddKdddddcccbbbbaK................",
    "..KaacccddddbbccdddWWnnndddddddKcbddcccbbbbaaK................",
    "...KaacccddbdbccdddWWnnndddddddcKbdcccbbbbaaK.................",
    "....KaacccccbdccdddnnnnndddddddcKbcccbbbbaaK..................",
    ".....KaaacccbbdcdddnnnnndddddddccKbcbbbaaaK...................",
    "......KaaaacbbbddddWWnnndddddddcdKbbbbaaaK....................",
    ".......KKaadbbcbbddWWnnnddddddddbKbbbaaKK.....................",
    ".........KKbdbccdbbbdddddddddbbbcKabaaK.......................",
    "...........KbdccdddnbbbbbbbbbddcccKaaK........................",
    "...........KcbdndddnnnnndddddddcccKaKK........................",
    "...........KccbdnndnnnnndddddddcddbKaK........................",
    "............KccbbdnnnnnnddddddddbbaaK.........................",
    ".............KcccbbbnnnndddddbbbaaaK..........................",
    "..............KccccdbbbbnbbbbbbbaaK...........................",
    "...............KKccddddddccccbbbKK............................",
    ".................KKKKddddcccKKKK..............................",
    ".....................KKKKKKK.................................."
  ] };
  const drop = { x: 56, y: 34, rows: [
    "..b..",
    ".bdb.",
    "bdndb",
    "bWddb",
    ".bcb."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 16, 1, 1);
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
    const pour = Math.min(1,Math.max(0,(t-4)/9),Math.max(0,(37-t)/9));
    turn(can,23,27,.57*pour*180/Math.PI,0,0,true);
    for (const start of [13,18,23,27]) {
      const age = t-start;
      if (age>=0 && age<9) paint(drop,Math.round(.65*age),Math.floor(age*age/4)-2);
    }
    return canvas;
  };
})();
return wateringcan_iso;
},
function(){
const observatory_iso = (() => {
  // 星見の天文台　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 85;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", b: "#2a56ae",
    a: "#202e63", c: "#258ee8", T: "#ea9647", d: "#64ceff",
    J: "#aa5128"
  };
  const dome = { x: -1, y: 0, rows: [
    "....................KKKKKKKKKKKKK....................",
    ".................KKKbbbbbbAAAKKKKKKK.................",
    "...............KKbbbbbbbbbbAAKKKKKDDKK...............",
    ".............KKbbbbbccccccbWAKKKKKDDDSKK.............",
    "............KbbbbccdddddcccWAKKKKKKDDSSbK............",
    "...........KbbbcddddddddcccWAKKKKKKDDDSSbK...........",
    "..........KbbccddCddddddcccWAKKKKKKKDDSSbbK..........",
    ".........KbbcddCCddddccccccAWKKKKKKKDDDSSbbK.........",
    "........KbbcddCdddcccccccccAWKKKKKKKKDDSSbbbK........",
    ".......KbbcdCCdddccccccccccAWAKKKKKKKDDDSSbbbK.......",
    "......KbbcdCdddcccccccccccccWAKKKKKKKKDDSSbbbbK......",
    ".....KbbccddddccccccccccccccWAKKKKKKKKDDDSSbbbbK.....",
    ".....KbccddddcccccccccccccccWAKKKKKKKKKDDSSbbbbK.....",
    "....KbccdddddcccccccccccccccWAKKKKKKKKKDDDSSbbabK....",
    "....KbccddddcccccccccddcccccAWKKKKKKKKKKDDSSbbbbK....",
    "...KbccddddccccccddddccbbcccAWKKKKKKKKKKDDDSSbbabK...",
    "...KbccddddccddddcccbbbcccccAWKKKKKKKKKKKDDSSbbabK...",
    "..KbcccdddcddcccbbbbccccccccAAAKKKKKKKKKKDDDSSbaabK..",
    "..KbccccccdccbbbcccccccccccccAAKKKKKKKKKKKDDSSbaabK..",
    "..KbcccccdcbbccccccccccccccccAAKKKKKKKKKKKDDDSSaabK..",
    ".KCcccccdcbccccccccccccccccccAAKKKKKKKKKKKKDDSSaaaCK.",
    ".KbccccdcbcccccccccccccccccccAAKKKKKKKKKKKKDDDSSaabK.",
    "KCbcccdcbccccccccccccccccccccAAKKKKKKKKKKKKKDDSSaabCK",
    "KcbccdcbccccccccccccccccccccbAAKKKKKKKKKKKKKDDDSSabcK",
    "KcbcccbcccccccccccccccccccccbAAKKKKKKKKKKKKKKDDSSabcK",
    "KbbccbcccccccccccccccccccccbbAAAKKKKKKKKKKKKKDDDSSbaK",
    "KbccbcccccccccccccccccccccbbbAAAKKKKKKKKKKKKKKDDSScaK",
    "KabcccccccccccccccccccccccbbbbAAKKKKKKKKKKKKKKDDDcaaK",
    "KabbcccccccccccccccccccccbbbbbAAKKKKKKKKKKKKKKKDcaaaK",
    ".KabbcacccccccccccccccccbbbbbbAAKKKKKKKKKKKKKKaaaaaK.",
    ".KaabcccaacccccccccccccbbbbbbbAAKKKKKKKKKKKaaaaaaaaK.",
    "..KaabcccccaaaccccccccbbbbbbbbAAKKKKKKKaaaaaaaaaaaK..",
    "...KabbbccccccaaaaaaaaabbbbbbbaaaaaaaaabbbaaaaaaaK...",
    "...KSSbbbbbccccccccccaaaaaaaaaaaccbbbbbbbbaaaaaSSK...",
    "...KSSSSbbbbbbbcccccccccccccccccccbbbbaaaaaaaSSSSK...",
    "...KBSSSSSSbbbbbbbbbbcccccccccccbbaaaaaaaaSSSSSSBK...",
    "...KSBSAASSSSSSbbbbbbbbbbbbbbbbbbbaaaaSBSSSSSBSBSK...",
    "...KSSBAAAASSSSSSSSSSbbbbbbbbbbbSSSSBBBDBSSSSBBSSK...",
    "...KSSSSSAACACSSAAASSSSSSSSSSSSSSBBBDDDDDBBSBBSSSK...",
    "...KSSSSASSCACAAaaaAASSSSSSSSSSSBDDDHHHHHDDBSSSSSK...",
    "...KBSSSAAAAAAaadbdCaAWCWWCCCCCCBDHHJJJJHHOBSSSSBK...",
    "...KSBSSAAACAabWWbCdbaACWWCCCCCBDHJJJJHOJHODBSSBSK...",
    "...KSSBSAAACAadWWbdddaACCCAAAABDHJJHOJHOJHODBSBSSK...",
    "...KSSSSSAAAadddCbddddaAWWCCCBDHHOJHOJHOJHODBBSSSK...",
    "...KSSSAASSAabbbbbbbbbaAWWCCCBDHHOJHOJHOJHODBBSSSK...",
    "...KBSSAAAAAadCddbddddaAWWCCCBDHHOJHOJHOJHODBBSSBK...",
    "...KSBSAAAAAabdddbdddbaAWWCCBDHJHOJHOJHYGGODBBSBSK...",
    "...KSSBAAAAAabbddbddbbaACCAABDHJHOJHOJHGGGODBBBSSK...",
    "..KWSSSSSAACAabbdbdbbaACWWCCBDHJHOJHOJHYGGODBBSSSWK..",
    "..KWSSSSASSCAabbbbbbbaACWWCCBDHJHOJHOJHGGHODBSSSSWK..",
    "..KACSSSSAACCCCWWWCWWWWWWWCCBDHJHOJHOJHOJHHDBBSSCBK..",
    "..KSACSAASSCCCCWWWCWWWWWWWCCBDHJHOJHOJHJJHCCBBSCBBK..",
    "..KSSACSSAAAAACWWWCWWWWWWWCCBDHJHOJHJJHCCCBBBBCBBBK..",
    "...KSSCCCSSCACACCCCWWWWWWWCCBDHJHJJHCCCBBBBBBBSBBK...",
    "....KSSACCCSSSCWWWWCCCCCCCAABDHJHCCCBBBBBBBBBBBBK....",
    ".....KSAAAACCCSSSSSWWWWCWWCCBDCCCBBBBBBBBBBBBBBK.....",
    "......KKAAAAAACCCCCSSSSSSSSSBCBBBBBBBBBSSBBBBKK......",
    "........KKKAAAAAAAACCCCCCCCCBBBBBBBBSSSSSBKKK........",
    "...........KKKAAAAAAAAAAAAAABBBBBSSSSSSKKK...........",
    "..............KKKKKAAAAAAAAAABAAASKKKKK..............",
    "...................KKKKKKKKKKKKKKK..................."
  ] };
  const scope = { x: 26, y: 3, rows: [
    "....................KKK.KK....",
    "...................KHHYKHGK...",
    "...................KHHYHGGGK..",
    "...................KHHHYGGGK..",
    "..................KHOHHYHGGGK.",
    "...............KKKHOGHHHYGGK..",
    "..............KHHHGYYGHHYHTTK.",
    ".............KHHGGYGGGHHHYTTK.",
    ".............KHHHGGGGGGHHYHTTK",
    "............KHGHHGGGGGTHHYHTK.",
    "..........KKHGYGHHGGTTTTHHYHK.",
    ".........KHHGYGGHHHGTTTTHHYHK.",
    "........KHGGYGGGGHHGTTTOOHHYHK",
    ".......KHGYYGGGGTTHHGOOOOHHYHK",
    "......KHGYGGGGGTTTHHHGOOOOHHHK",
    "....KKGGYGGGGGTTTTOHHGOOOKHHHK",
    "...KHGYYGGGGTTTTTOOHHHGKK.KKK.",
    "..KHGYGGGGGTTTTOOOOOHHHK......",
    ".KHTYGGGGGTTTTOOOOOHKHK.......",
    "KHOOTGGGTTTTOOOOOHKK.K........",
    ".KHOOTGTTTOOOOOHKK............",
    "..KOOTTTTOOOOHKK..............",
    "...KOOTOOOOHHK................",
    "...KOOOOOHHKK.................",
    "....KOOHHKK...................",
    ".....KHKK.....................",
    "......K......................."
  ] };
  const lens = { x: 47, y: -1, rows: [
    "........KKKK.....",
    "......KKYYYYK....",
    "....KKYYYGGGKK...",
    "...KOYGGaaaaaGK..",
    "..KOGYGadddcaaGK.",
    "..KOYGadWWddcaaK.",
    ".KOYGGadWWddccaGK",
    ".KOGGGadddddccaGK",
    "KOOGGabcdddcccbaK",
    "KOOGGabcccccccbaK",
    "KOOGGabcccccccbaK",
    "KOOGGGabcccccbaGK",
    "KOOGGGabbcccbbaGK",
    ".KOOGGaabbbbbaaK.",
    ".KOOGGGaabbbaaGK.",
    "..KOOGGGaaaaaGK..",
    "..KOOOOGGGGGOOK..",
    "...KOOOOOOOOOK...",
    "....KKOOOOOKK....",
    "......KKKKK......"
  ] };
  const joint = { x: 21, y: 17, rows: [
    "......KKK......",
    "....KKASSKK....",
    "...KAAAAASSK...",
    "..KAAAYYGSSBK..",
    ".KAAAWWYYGSSBK.",
    ".KAAYWWYGGOSBK.",
    ".KAAGYYGGOHBBK.",
    "KSSAGGGGOOHBBDK",
    ".KSSSOOOOHBBDK.",
    ".KSSSSHHHBBBDK.",
    ".KBSSSSBBBBDDK.",
    "..KBBBBBBDDDK..",
    "...KDBDDDDDK...",
    "....KKDDDKK....",
    "......KKK......"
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
    const aim = (1-Math.cos(t*Math.PI/32))/2;
    paint(dome);
    const angle = .13-.48*aim;
    turn(scope,28,24,angle*180/Math.PI,-1,3,true);
    const dx = Math.round(28*Math.cos(angle)+16*Math.sin(angle))-29;
    const dy = Math.round(28*Math.sin(angle)-16*Math.cos(angle))+19;
    paint(lens,dx,dy);
    paint(joint,-1,3);
    return canvas;
  };
})();
return observatory_iso;
},
function(){
const willow_iso = (() => {
  // しだれ柳　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", O: "#ca7026", H: "#733828", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", l: "#cef58a",
    T: "#ea9647", J: "#aa5128", j: "#482333"
  };
  const trunk = { x: -1, y: 0, rows: [
    "......................VVVVVVVVVVVVV........................",
    "...................VVVUUUUUUUUUUUUUVVV.....................",
    ".................VVUULLLLLLUUUUUUUUUUNVVVVVVVV.............",
    "..............VVVUULLLLLLUUULLLLUUUUUUUUUUUUUUVV...........",
    "...........VVVUUUUUUULLLLLLLUUUUUUUUULLLUUUUUUUNV..........",
    ".........VVUULLLUUUUUULLLLUULUUUUUUUULLLLUUUUUUUNVV........",
    "........VUULLLLLLUUULLLLUUULLLLLUULUUUULLLUUUUUUUNNV.......",
    ".......VULLLLLLLLLLLULUULLLULLUUULLUUUUUULUUUUUUUNNV.......",
    "......VUULLLLLUULLUULLUUULLUUULLUULLLUULUUUUUUUUUNNNV......",
    "......VULLLUUULLUUUUUULLUUUUUUUUULLUUULLUUUUUUUUUNNNVV.....",
    ".....VUULLUULLULLLUULUUUUUUUUUUUUUULLUUULLLUULUUUNNNVV.....",
    ".....VUUULUUUULLUUULLUUUUUUUUUUUUUUUUUULLUUULLUUNNNNVV.....",
    "....VUUUUUULLLUULLUUUUUUUUUUUUUUUUNNUUUUULLUUUUUNNNNVVV....",
    "....VUUUUULLUUULLLLLUUUUUUUUUUUUUUUNNNUUUUUUUUUUUUUNVVV....",
    "....VUUUUUUULLLULLLLLLLLLLUUUUUUUUUUNNNUUUUUUUULLLUULNV....",
    "...VULLUUUUUULLLLLLLLLLLLLUUUUUUUUUUNNNNULLLLLLLUUULLNNV...",
    "..VULLUUUUUUULLLLLLLLLLLLUUUUUUUUUUUNNNULLLLLLUULLUUUUNNV..",
    "..VULUULLLUULULLLLLLLLLUUUUUUUUUUUUNNNUULLLLLLLUUUUUUUNNVV.",
    ".VUULLLLUUULLUULLLLLUUUUUUUUUUUUUUUNNNUULLLLLLLUUUUUUUNNNV.",
    ".VUUULUULLUUUUUUUUUUUUUUUUUUUUUUUUNNNUUUULLLLUUUUUUUUNNNNVV",
    "VUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNNNUUUUUUUUUUUUUUUUNNNNVV",
    "VUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNNNNNUUUUUUUUUUUUUUUNNNNVVV",
    "VNUUUUUUUNUUUUUUUUUUUUUUUUUUUNNNNNNNNNUUUUUUUUUUUUUNNNNNVVV",
    ".VUUUUUUUUNUUUUUUUUUUUUUUUUNNNNNNNNNNNUUUUUUUUUUUNNNNNNVVVV",
    ".VNNUUUUUUNNNNUUUUUUUUUNNNNNNNNNNNNVVVNUUUUUUUUNNNNNNNVVVV.",
    "..VNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVVVVVNNNNNNNNNNNNNNNVVVVV.",
    "..VNNNNNNNNNNNNNNNNNNNNNNNNNNNNVVVVVVVVNNNNNNNNNNNNVVVVVV..",
    "...VVNNNNNNNVVNNNNNNNNNNNNNNVVVVVVVVVVVVVNNNNNNNNVVVVVVV...",
    "....VVVVVVVVVVVVVVVNNNVVVVVVVVVVVVVVVVjjVVVVVVVVVVVVVVV....",
    "......VVVVVVVVVVVVVVVVVVVVVVVVVVVVVVjjjHHVVVVVVVVVVVVV.....",
    "........VVVVVVVHOVVVVVVVVVVVVVVVVVjjjHHHHjjjVVVVVVV........",
    "...........KjjHHJOOJJVVVVVVVVVjjjjjJJHHHHjjjK..............",
    "............KjjHHJJOOJJJjjHHHHjjJJJJHHHHjjjK...............",
    "............KjjjHHJJJOOJJJHHHJJJJJJHHHHjjjK................",
    ".............KKjjjHHJJJOOJJJJJJJJJHHHHjjjK.................",
    "...............KKjjjHHJJJOJJJHHHHHHHHjjjK..................",
    ".................KKjjjHHJOJJHJJHHHHjjjjK...................",
    "...................KKjjjHJOHJJHHHHjjjjK....................",
    ".....................KjjHJOJJHHHHjjjKK.....................",
    ".....................KjjJJOJJHHjjjjK.......................",
    ".....................KjHJJOJHHHjjKK........................",
    ".....................KjHJOJJHHHjjK.........................",
    ".....................KjHTOJJHHHjjK.........................",
    ".....................KjJTOJJHHHjjK.........................",
    "....................KjHJTOJHHJjjK..........................",
    "....................KjHTTJJHHJjjK..........................",
    "...................KjHHTOJJHHJjjK..........................",
    "...................KjHJTJJJHHJjjK..........................",
    "..................KjjHTOJJHHJHHjjK.........................",
    "..................KjHJTJJJHHJHHjjK.........................",
    ".................KjjJTJJJHHHJHHHjjK........................",
    ".................KjJTJJJHjHHHOHHjjKK.......................",
    "...............KKjjTJJJjjHHHHHOHHjjjKKK....................",
    ".............KKjjHTJJJjHHHOHHHOJJjjjjjjKKK.................",
    "...........KKjjjHJJJJJjHHHOHHHHOOJHjjjjjjjKK...............",
    "..........KjjjjHJJJJjjHHHOHHjHHHHOOOHHHjjjjjK..............",
    ".........KjjjHJJJjjjjjHHHOHjjjjHHHHHJJJHHHjjjK.............",
    ".........KjJJJjjjjjjjjjHOHHjjjKjjjHHHHHjjjjjjK.............",
    "........KjjjjjjKKKKKjjjjOHHjjK.KKjjjjjjjjjjjjjK............",
    ".........KKKKKK.....KjjjHHjjjK...KKKKKKKKKKKKK.............",
    ".....................KjjjHjjK..............................",
    "......................KKKjjjK..............................",
    ".........................KKK..............................."
  ] };
  const f0 = { x: -1, y: 15, rows: [
    ".....VVVVVVV.",
    "....VLUUUUNNV",
    "....VLLLUUNNV",
    "...VLLLlLNUUU",
    "...VLLLlUUUUN",
    "..VLLLULULUUN",
    "..VLLLLLLLUUU",
    "..VLLLLLLUUUU",
    "..VLLLLUUNUUU",
    "..VLLLLlLUUUU",
    ".VLLLLUlLUUUN",
    ".VLLLUULLUUNU",
    ".VLLULLLUUUUU",
    ".VLLLUUNUUUVV",
    ".VLLLUUUUUNV.",
    ".VLLULLUUNNV.",
    ".VLUULUUUNNV.",
    "VUUUULUUNNNV.",
    ".VUULUUNNNNV.",
    ".VUUUUNNNNNV.",
    ".VUUUNNNNNVV.",
    ".VUUNLUNNVVV.",
    "VUUNNLNNVVVV.",
    ".VVNNUNNVVV..",
    "...VUNNNVVVV.",
    "...VUNNVVVVV.",
    "..VUVNNVVVV..",
    ".VUVVNLUNVV..",
    "..V..VLNVV...",
    ".....VUNVV...",
    "....VUNVV....",
    ".....VNV.....",
    "......V......"
  ] };
  const f1 = { x: 6, y: 9, rows: [
    "......VVVVVVV",
    ".....VLLLLUUN",
    ".....VLLLLUUU",
    "....VLLLlLNUU",
    "...VLLLLlULUU",
    "...VLLLLLLUUN",
    "...VLLLLLLUUU",
    "...VLLLLLUUUU",
    "..VLLLUUNUUUV",
    "..VLLLlLUUUNV",
    "..VLLUlUUUUNV",
    ".VLUUULUUNNNV",
    ".VLUULUUNNNV.",
    ".VUUUUUNNNNV.",
    ".VUUUUNNNNNV.",
    ".VUUULLNNNVV.",
    ".VUUNLNNNVVV.",
    "VUUNNLNNVVVV.",
    ".VUNLUNNVVVV.",
    ".VNUUNNVVNVV.",
    ".VUUNNVNNVVV.",
    ".VUUNLLNNVVV.",
    "VUVUNLNNNVVVV",
    ".VVNNLUNNVVVV",
    "...VLUNNVVVV.",
    "...VUUNVVVVV.",
    "..VUUNNNNNVN.",
    ".VUVVNLUNVVV.",
    "..VVUULNVV...",
    "....VUUVV....",
    "...VUUNVNV...",
    "...VUUNNNV...",
    "..VUVVUVV....",
    "...V.VLV.....",
    "......V......"
  ] };
  const f2 = { x: 13, y: 8, rows: [
    ".....VVVVVVV.",
    "....VLLLLUUUV",
    "...VLLLLUUUV.",
    "..VLLLlLNUUUV",
    "..VLLLlUUUUNV",
    ".VLLUULUUNNV.",
    ".VLUULUUNNNNV",
    ".VUUUUUNNNNV.",
    ".VUUUUNNNNNV.",
    ".VUUUlLNNNVV.",
    ".VUUNlNNNVVV.",
    ".VUNNLNNNVVV.",
    "VUUNLNNNVVVV.",
    ".VVNNUUNNVVVV",
    "..VUUUNNVNNVV",
    "..VUUNLLNNNVV",
    "..VUUNLNNNVNV",
    ".VUVUULUNNVV.",
    "..VUULUNNNV..",
    "...VLUNNNV...",
    "...VLUNNNV...",
    "..VUUUNVVNV..",
    ".VUVLUNV.V...",
    "..V.VLV......",
    ".....V......."
  ] };
  const f3 = { x: 22, y: 6, rows: [
    "...VVVVVVV...",
    "..VLLLLUUNV..",
    ".VLLLLLUUUUV.",
    "VLLLLlLNUUUUV",
    "VLLLLlUUUUUNV",
    "LLLUULUUUNNV.",
    "LLUULUUUNNNNV",
    "LUUUUUUNNNNV.",
    "UUUUUNNNNNNV.",
    "UUUULLNNNNVV.",
    "UUUNLNNNNVVV.",
    "UVUNLNNNVVVV.",
    "VVNLNNNNVVVV.",
    "..VNNNUNNVVVV",
    "...VUUNNVVVV.",
    "...VUUNNNNVV.",
    "..VUUNNNVVVN.",
    ".VUVVUUNV..V.",
    "..V..VUV.....",
    "......V......"
  ] };
  const f4 = { x: 30, y: 8, rows: [
    "...VVVVVVV...",
    "..VLUUUUNNV..",
    "..VULUUNNNV..",
    ".VUUUlLNNNNV.",
    "VUUUUlNNNNV..",
    "VLUUNLNNNVV..",
    "VUUNLUNNVVNV.",
    "VUNUUNNVVNV..",
    "VUUUUNNNNNV..",
    ".VUUUlLNNNVV.",
    ".VUUNlNNNVVV.",
    "VUUUNLNNNVVV.",
    "UVUNLNNNVVVV.",
    "V.VUUUUNNVNNV",
    "..VUUUNNNNNNV",
    "..VUUULLNNNVV",
    "..VLUULUUNNVV",
    ".VUUUULUUNNNV",
    ".VUUULUNNNNV.",
    ".VULLUUNNUNV.",
    "..VLLUUUUNV..",
    ".VULULUUUNNV.",
    ".UVLULUUNNV..",
    ".VVLUUNNVV...",
    "..VLUUNNV....",
    "..VULUNNV....",
    "..VUUUNNV....",
    ".VUVVLVV.....",
    "..V..VLV.....",
    "......V......"
  ] };
  const f5 = { x: 38, y: 11, rows: [
    ".VVVVVVV.....",
    "VUUUUNNVV....",
    "VUUUNNVVV....",
    "UUUlLNNNNV...",
    "UUUlNNNNVVV..",
    "UUULNNNNNVVV.",
    "UULNNNNNVVNV.",
    "UUNNUNNNNNNV.",
    "UUUUUNNNNNVV.",
    "UUUUlLNNNNVV.",
    "VUUUlNNNNNVVV",
    "UUUULNUUNNVNV",
    "VLULUUUNNNNNV",
    "VUUUUUUNNNNNV",
    "VUUUUUNNNNNNV",
    "VULLULLUUNNNV",
    "VLLUULUUUNNNV",
    "UVLUULUUNNNV.",
    "VVLULUUNNNUV.",
    ".VLLLUUUUUUV.",
    ".VLLLUUUUUNV.",
    ".VLLULLUUUNV.",
    "VULLULUUUNNV.",
    "VLLLULNNNUV..",
    "VLLLLUUUUUV..",
    ".LLLUUUUUNV..",
    ".ULUUUUUNNV..",
    ".VLULUUNNV...",
    "..VULUNNV....",
    "..VLUUNNV....",
    "..VUVUNVV....",
    "..VUVUNNV....",
    ".VUVVUNNV....",
    "..V..VUV.....",
    ".....VUV.....",
    "......V......"
  ] };
  const f6 = { x: 46, y: 15, rows: [
    ".VVVVVVV....",
    "VUUUUUNNV...",
    "VLLUUNNNVV..",
    "VLLLlLNUUNV.",
    "VLLLlUUUUNV.",
    "VLLULUUUUNV.",
    "VLLLLLUUNNV.",
    "UVLLLLLUUUUV",
    "VVLLLUUNUUUV",
    ".VLLLlLUUUUV",
    "VLLLUlUUUNV.",
    "VLLUULUUUNNV",
    "VLLLLLUUNUV.",
    "VLLLUUNUUUV.",
    "VLLLUUUUUNV.",
    "VLLULLUUNNV.",
    "VLUULUUNNNV.",
    "UUUULUNNNNV.",
    "VUULUNNNNNV.",
    ".VUUUUNNNNNV",
    ".VUUUNNNNVV.",
    ".UVUNLUNNVV.",
    ".VVNNLNNVVV.",
    "...VVUUNNVV.",
    "...VUUNNVVV.",
    "....VUNVVNV.",
    "....VUNVVNV.",
    "...VUVVUVV..",
    "....VVUV....",
    "......V....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 8, 1, 1);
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
    const t = frame % 56;
    paint(trunk);
    const wind = t*Math.PI/28;
    [f0,f1,f2,f3,f4,f5,f6].forEach((frond,index) => {
      each(frond,(x,y,c,i,j) => {
        const distance = j/frond.rows.length;
        const gust = (1+Math.sin(wind-.3*index-distance*1.5))/2;
        dot(x+Math.round(5*distance*distance*gust),y,c);
      });
    });
    return canvas;
  };
})();
return willow_iso;
},
function(){
const checkpoint_iso = (() => {
  // 通過地点の旗　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 85;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", b: "#2a56ae", a: "#202e63",
    c: "#258ee8", g: "#ffdb56", d: "#64ceff"
  };
  const pole = { x: -16, y: -2, rows: [
    "..............KKKKK..............",
    ".............KYYYGGK.............",
    "............KYYYYYGGK............",
    "...........KYYWWYYGGOK...........",
    "...........KYYWWYYGGOK...........",
    "..........KGYYYYYGGGOHK..........",
    "..........KGYYYYGGGOOHK..........",
    "..........KGGGGGGGGOOHK..........",
    "...........KGGGGGOOOHK...........",
    "...........KOOOOOOOHHK...........",
    "...........KGOOOOHHHGK...........",
    "...........KOGHHHHHGHK...........",
    "...........KOOGGGOOHHK...........",
    "............KOGGGOOHK............",
    "............KSWWAABBK............",
    "............KSWWAABBK............",
    "............KSWWAABBK............",
    "............KSWWAABBK............",
    "............KSWWAABBK............",
    "............KSWWAABBK............",
    "............KSWWAABBK............",
    "............KSWWAABBK............",
    "............KSWWAABBK............",
    "............KSWWAABBK............",
    "............KSWWAABBK............",
    "............KSWWAABBK............",
    "............KSWWAABBK............",
    "............KSWWAABBK............",
    "............KSWWAABBK............",
    "............KSWWAABBK............",
    "............KSWWAABBK............",
    "............KSWWAABBK............",
    "............KSWWAABBK............",
    "............KSWWAABBK............",
    "............KSWWAABBK............",
    "............KSWWAABBK............",
    "............KSWWAABBK............",
    "............KSWWAABBK............",
    "............KSWWAABBK............",
    "............KSWWAABBK............",
    "............KSWWAABBK............",
    "............KSWWAABBK............",
    "............KSWWAABBK............",
    "............KSWWAABBK............",
    "............KSWWAABBK............",
    "............KSWWAABBK............",
    "............KSWWAABBK............",
    "............KSYYgYYBK............",
    "...........KYgggggggYK...........",
    "...........KgggggggggK...........",
    "..........KKgggggggggKK..........",
    "........KKWWOGgggggHHWWK.........",
    "......KKCWCCOGGGGGOHHCCWKK.......",
    "....KKCWWCCCBSGGGGOBBCCCACKK.....",
    "..KKCWWWWCCCBBBBBBBBBCCCCAACKK...",
    ".KCWWWWWWACCCBBBBBBBCCCBCCCACCKK.",
    "KCCCCWWWWACCCCCCCCCCCSSBCCCCCCCCK",
    "KBSCCCCCWSCCCCCCCCCAASSBCCCCCCSBK",
    "KBSSSCCCCSAACCCCCCCAABBBCCCCSSSBK",
    "KBSSSSSCCCAAAAAAAAASSBBCCCSSSSSBK",
    "KBSSSSSBSCCCAAAAAAASSCCSSSSSSSSBK",
    "KBBBSSSSBBSCCCCCCCCCCCSSSSSSSBBBK",
    ".KBBBBSSSBSSSSSSSSSSSSSSSSSBBBBK.",
    "..KKBBBBSBSAAAAAAAAAASSSBBBBBKK..",
    "....KKBBBBSAAAAAAAAAASBBBBBKK....",
    "......KKBBBAAAAAAAAAABBBBKK......",
    "........KKBBBBBBBBBBBBBKK........",
    "..........KKKKKKKKKKKKK.........."
  ] };
  const flag = { x: 3, y: 10, rows: [
    "HHHddd......................................",
    "GGHdddddd...................................",
    "YGHddddddddd................................",
    "YGHdddddddddddd.............................",
    "YGHddddddddddddddd..........................",
    "YGHddddddddddWddddddd.......................",
    "YGHddddddddccWWcccddcddd....................",
    "YGHddddddcccWWWcccccdddcddd.................",
    "YGHdddddccccWWWWcccccccddcbddd..............",
    "YGHdddccccccWWWWcccccccccddcbaddd...........",
    "YGHdddcccccWWWWWWccccccccccddccaaddd........",
    "YGHdCWWWWWWWWWWWWWWWWWWccbcccddcccaaddd.....",
    "YGHddCWWWWWWWWWWWWWWWWcccbcccccddddcccbddd..",
    "YGHdddCCWWWWWWWWWWWWCccccbcccccccccdddccaadd",
    "YGHdddccCCWWWWWWWWCcccccbccccccccccccaaaaa..",
    "YGHdddcccCWWWWWWWWccccccbccccccbbbaaaaaa....",
    "YGHdddcccWWWWWWWWWccccccbcbbbbbbaaaaa.......",
    "YGHdddccCWWWWCWWWWCccccbbbbbbaaaaa..........",
    "YGHdddccWWWCCCCWWWCcbbbbbbaaaaaa............",
    "YGHdddccWCCCCcCCCWCbbbbaaaaaa...............",
    "YGHdddcCCCCcccbbCCCCbaaaaaa.................",
    "YGHdddcCCccbbbbbbbCaaaaa....................",
    "YGHdddccbbbbbbbaaaaaa.......................",
    "YGHddbbbbbbbaaaaaaa.........................",
    "YGHbbbbbbaaaaaaa............................",
    "GGHbbbbaaaaaaa..............................",
    "GGHbaaaaaaa.................................",
    "GGHaaaaa....................................",
    "HHHaaa......................................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 27, y + 10, 1, 1);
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
    paint(pole);
    const stage = (t+30)%60;
    const rise = Math.max(0,1-stage/23);
    const dy = Math.round(13*rise*rise);
    const width = flag.rows[0].length;
    for (let i=0;i<width;i++) {
      const x = flag.x+i;
      const wave = i/16*Math.sin(t*Math.PI/10-i/7);
      const spread = Math.max(0,(x-7)/39);
      const top = Math.round(10+13*spread+wave);
      const bottom = Math.round(38-15*spread+wave);
      line("K",x,top-1+dy,x,bottom+1+dy);
      if (i===width-1) continue;
      for (let y=top;y<=bottom;y++) {
        const row = flag.rows[y-Math.round(wave)-flag.y];
        const c = row && row[i]!== "." ? row[i] : y<23?"d":"a";
        dot(x,y+dy,i>2 && y===top?"d":c);
      }
    }
    return canvas;
  };
})();
return checkpoint_iso;
},
function(){
const windchime_iso = (() => {
  // 金魚の風鈴　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", b: "#2a56ae", a: "#202e63",
    c: "#258ee8", d: "#64ceff", F: "#fff2ce", n: "#bcf4ff"
  };
  const glass = { x: -21, y: -2, rows: [
    "....................aaa....................",
    "...................aHOHa...................",
    "...................aHOHa...................",
    "...................aHOHa...................",
    "...................aHOHa...................",
    "..................aYYYYGa..................",
    ".................aYYYYYGGa.................",
    "................aYYYYYGGGOa................",
    "...............aaGYYYGGGOHa................",
    "............aaadnnnnnnnnndbaaa.............",
    "..........aannnnnnnnnnnnnCCnnbaa...........",
    "........aannnnnnnnnWWWWWnnnnCCnbaa.........",
    ".......adnnnnnnWWWWnnnnnWWWnnnCCdba........",
    "......annnnnnnnnnnnnnnnnnnnnnnnnCnbaa......",
    ".....annnnnnnnnnnnnnnnnnnnnnnnnnnnnbba.....",
    "....annnnWWWWWWWWWnnnnnnnnnnnnnnnncnbba....",
    "...annnWWWWWWWWWWWWWWWWWWnnnnnnncdnCnba....",
    "..adnnWWWWWWWWWWWWWWWWWWWWWnnnnnndddCdba...",
    "..annWWWWWWWWWWWWWWWWWWWWWWWWnnWWdddddbba..",
    ".adnnWWWWWWWWWWWWWWWWWWWWWWWWWWWdWdddddba..",
    ".annWWWnnWWWWWWWWWWWWWWWWWWWWWWWWddddddbba.",
    "adnnWnnnnWWWWWWWWWWWWWWWWWWWWWWWWWddddddba.",
    "adnnnnnnWWWWWWWWWWWWWWWWWWWWWWWWWWWdddddba.",
    "adnnnnnnWWWWWWWWWWWWWWWWWWWWWWWWWWWCddddbba",
    "adnnnnnnWWWWWWWWWWWWWWWWWWWWWWWWWWWCCdndbba",
    "adnnnnnnWWWWWWWWWWWWWWWWWWWWWWWWWWWCCdnddba",
    "adnnnnnWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCddndba",
    "adnnnnnWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCddndba",
    "adnnnnnnWWWWWWWWWWWWWWWWWWWWWWWWWWWCdddndba",
    "adnnnnnnnWWWWWWWWWWWWWWWWWWWWWWWWWCCddndbba",
    ".adnnnnnbbbbbbbbbbbbbbbbbbbbbbbbbWCCddndba.",
    ".addnnnbbbbbbaaaaaaaaaaaaaaaaabbbbbCdndbba.",
    ".abdnnbbbaaacccccccccccccccccccaaabbbndbba.",
    "..addbbaacccccccccccccccccccccccccaabbbba..",
    "..abbaacccccccnnnnnnnnnnnnnnncccccccaabba..",
    "...aaaccccnnnnnnnnnnnnnnnnnnnnnnnccccaaa...",
    "...aacccnnnnnndddddddddddddddnnnnnncccaa...",
    "...aaaWWnndddddddddddddddddddddddnnncaaa...",
    "....aaacWWddddddddddddddddddddddddncaaa....",
    ".....aaaacWWWWdddddddddddddddddddcaaaa.....",
    ".......aaaaaccWWWddddddddddddccaaaaa.......",
    ".........aabbaaaaaaaaaaaaaaaaabbaa.........",
    "...........aabbbbbbbbbbbbbbbbbaa...........",
    ".............aaabbbbbbbbbbbaaa.............",
    "................aaaaaaaaaaa................"
  ] };
  const fish = { x: -12, y: 15, rows: [
    "............E............",
    "..........EEEE...........",
    "E.........EREE...........",
    "EEE.......ERRREEEEEE.....",
    "EREE......ERRRPPPPPPPE...",
    ".EPRE....EERPPPWWPPWKKFE.",
    ".EEPRRE.EEPPWWWPPPFKKKFF.",
    ".EERPRRREPPPPPPPPFFPKPFFE",
    "..EERRRRRRPPRRRRRRFFFFFEE",
    "....ERRRRRRPRRRRRFFFFFFFE",
    "...ERRRREERRRRRRRFRRRRRE.",
    "..ERRREE..ERRRRRRREEEE...",
    ".ERREEE...RRRRREEEEE.....",
    "EEEEE.....RRR............"
  ] };
  const paper = { x: -7, y: 30, rows: [
    "......KKK.....",
    ".....KHHHK....",
    ".....KYYGK....",
    "....KYYYYGK...",
    "...KYYYYYGOK..",
    "...KYYYYGGOK..",
    "...KGYYGGGOK..",
    "...KGGGGGOHK..",
    "...KOGGOOHHK..",
    "....KOOOHHK...",
    ".....KHOHK....",
    ".KKK.KHOHK....",
    "KaaaKKHOHK....",
    "KaccbaaaaaKKK.",
    "KadcccGGbaaaaK",
    "KadcccGGbbbbaK",
    "KadcccbbbbbbaK",
    "KadcccbbbbbbaK",
    "KadcccbbbbbbaK",
    "KadcccdbbbbbaK",
    "KadcccnbbbbbaK",
    "KadccnWnbbbbaK",
    "KadcdnWndbbbaK",
    "KadccnWnbbbbaK",
    "KadcccnbbbbbaK",
    "KadcccdbbbbbaK",
    "KadcccbbbbbbaK",
    "KaccccbbbbbbaK",
    "KabbccbbbbbbaK",
    "KaaaaaabbbbbaK",
    ".KKKaaaaaaaaaK",
    "....KKKKKKaaaK",
    "..........KKK."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 10, 1, 1);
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
    const t = frame % 56;
    const angle = t*Math.PI/28;
    paint(glass);
    paint(fish);
    each(paper,(x,y,c,i,j) => {
      dot(x+Math.round(j*.44*Math.sin(angle-j/25)),y,c);
    });
    if (t>6 && t<23) {
      const x = t-11;
      const y = 10+Math.round(x*x/31);
      star(x,y,Math.min(2,t-7,22-t),"W");
    }
    return canvas;
  };
})();
return windchime_iso;
},
function(){
const headphones_iso = (() => {
  // 音声ガイド　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 84;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", q: "#363047", b: "#2a56ae",
    s: "#7182a5", a: "#202e63", c: "#258ee8", X: "#3bd7bf",
    d: "#64ceff", n: "#bcf4ff"
  };
  const arch = { x: -30, y: -32, rows: [
    "........................KKKKKKKKKKKKK........................",
    ".....................KKKSAAAAAAAAAAASKKK.....................",
    "...................KKSSSSAAAAAAAAAAASSSSKK...................",
    ".................KKSSSSSWWWWWWAAAAAASSSSSSKK.................",
    "...............KKsSSSWWWWWWAAAAAAAASSSSSSSSsKK...............",
    "..............KssssWWWWSSSAaaaaaaaASSSSSSSssssK..............",
    "............KKsssWWWSSSaaaaaaaaaaaaaaaSSSSsssssKK............",
    "...........KsssWWWssaaaaaaaaaaaaaaaaaaaaassssssssK...........",
    "..........KbbsWWWsaaaaaaaaqqqqqqqqqaaaaaaaasssssbbK..........",
    ".........KbbbWWssaaaaaaqqqqqqqqqqqqqqqaaaaaassssbbbK.........",
    "........KbbbWWssaaaaaqqqqKKKKKKKKKKKqqqqaaaaassbbbbbK........",
    ".......KbbbSWbaaaaaqqqqKK...........KKqqqqaaaaabbbbbbK.......",
    ".......KbbSSbaaaaaqqqKK...............KKqqqaaaaabbbbbK.......",
    "......KbbSSbaaaaaqqKK...................KKqqaaaaabbbbbK......",
    ".....KbbSSbaaaaqqqK.......................KqqqaaaabbbbbK.....",
    ".....KbbSSbaaaaqqK.........................KqqaaaabbbbbK.....",
    "....KbbSSbaaaaqqK...........................KqqaaaabbbbbK....",
    "....KbbSbaaaaqqK.............................KqqaaaabbbbK....",
    "...KbbSSbaaaqqK...............................KqqaaabbbbbK...",
    "...KbbSbaaaaqqK...............................KqqaaaabbbbK...",
    "..KbbSSbaaaqqK.................................KqqaaabbbbbK..",
    "..KbbSbaaaaqqK.................................KqqaaaabbbbK..",
    "..KbSSbaaaqqK...................................KqqaaabbbbK..",
    ".KbbSSbaaaqqK...................................KqqaaabbbbbK.",
    ".KbbSbaaaaqK.....................................KqaaaabbbbK.",
    ".KbbSbaaaqqK.....................................KqqaaabbbbK.",
    ".KbSSbaaaqqK.....................................KqqaaabbbbK.",
    "KbbSSbaaaqqK.....................................KqqaaabbbbbK",
    "KbbSSaaaaqK.......................................KqaaaabbbbK",
    "KbbSbaaaaqK.......................................KqaaaabbbbK",
    "KBBBBBBBBBK.......................................KBBBBBBBBBK",
    "KBSSSSSSSBK.......................................KBSSSSSSSBK",
    "KBSCCCCSSBK.......................................KBSCCCCSSBK",
    "KBSWCCCSSBK.......................................KBSWCCCSSBK",
    "KBSWCCCSSBK.......................................KBSWCCCSSBK",
    "KBSWCCCSSBK.......................................KBSWCCCSSBK",
    "KBSWCCCSSBK.......................................KBSWCCCSSBK",
    "KBSWCCCSSBK.......................................KBSWCCCSSBK",
    "KBSWCCCSSBK.......................................KBSWCCCSSBK",
    "KBSCCCCSSBK.......................................KBSCCCCSSBK",
    "KBSCCCCSSBK.......................................KBSCCCCSSBK",
    "KBSCCCCSSBK.......................................KBSCCCCSSBK",
    "KBSSSSSSSBK.......................................KBSSSSSSSBK",
    "KBSSSSSSSBK.......................................KBSSSSSSSBK",
    "KBBBBBBBBBK.......................................KBBBBBBBBBK",
    ".KKKKKKKKK.........................................KKKKKKKKK."
  ] };
  const near = { x: -33, y: 0, rows: [
    "..........KKKKK.........",
    "........KKaaaaaKKK......",
    ".......KaabbbddddnKK....",
    "......KaabbcdddnnnnnK...",
    ".....aaaaaadddnnnnWnnK..",
    "....abbbbbaaddnnWWnWnK..",
    "...abbcbbbbaannWnnddWnK.",
    "..abddnddbbbaanWndddddK.",
    "..acnndnncbbaaanndddcdK.",
    ".abdndddddbbbaannddcacK.",
    ".acndbcbddcbbaaadddaaadK",
    "abdnbcccbddbbbaaddcaaacK",
    "acndcccccddcbbaaddcaaacK",
    "acnbcccccbdcbbaaadcaaacK",
    "acdbcccccbdcbbaaadcaaacK",
    "acdbcccccbdcbbaaadcaaacK",
    "acdbcccccbdcbbaaadcaaacK",
    "acdbcccccbdcbbaaadcaaacK",
    "accbcccccbccbbaaadcaaacK",
    "accbbcccbbccbbaaadcaaacK",
    "acccbbcbbcccbbaaadcaaacK",
    "abccbbbbbccbbbaaadcaaacK",
    ".acccbbbcccbbaaadddaaadK",
    ".abcdcccccbbbaaanddcacK.",
    ".aaccddcccbbaaaandddcdK.",
    "..abcccdddbbaaanndddddK.",
    "..aabbcbbbbaaaaddndddK..",
    "...aabbbbbaaaaddddddK...",
    "....aaaaaaaaacddddccK...",
    ".....aaaaaaaccccccKK....",
    "......aaaaabbbcaaK......",
    "........KKaaaaaKK.......",
    "..........KKKKK........."
  ] };
  const far = { x: 10, y: 0, rows: [
    ".........KKKKK..........",
    "......KKKaaaaaKK........",
    "....KKnddddbbbaaK.......",
    "...KnnnnndddcbbaaK......",
    "..KnnWnnnndddaaaaaa.....",
    "..KnWnWWnnddaabbbbba....",
    ".KnWddnnWnnaabbbbcbba...",
    ".KdddddnWnaabbbdcnccba..",
    ".Kdcdddnnaaabbcnncnnca..",
    ".Kcacddnnaabbbddcccncba.",
    "Kdaaadddaaabbcddbcbcnca.",
    "Kcaaacddaabbbddbcccbncba",
    "Kcaaacddaabbcddccccccnca",
    "Kcaaacdaaabbcdbcccccbnca",
    "Kcaaacdaaabbcdbcccccbcca",
    "Kcaaacdaaabbcdbcccccbcca",
    "Kcaaacdaaabbcdbcccccbcca",
    "Kcaaacdaaabbcdbcccccbcca",
    "Kcaaacdaaabbccbcccccbcca",
    "Kcaaacdaaabbccbbcccbbcca",
    "Kcaaacdaaabbcccbbcbbccca",
    "Kcaaacdaaabbbccbbbbbccba",
    "Kdaaadddaaabbcccbbbccca.",
    ".Kcacddnaaabbbcccccccba.",
    ".Kdcdddnaaaabbcccccccaa.",
    ".Kdddddnnaaabbddccccba..",
    "..Kdddnddaaaabbbbcbbaa..",
    "...Kddddddaaaabbbbbaa...",
    "...Kccddddcaaaaaaaaa....",
    "....KKccccccaaaaaaa.....",
    "......Kaacbbbaaaaa......",
    ".......KKaaaaaKK........",
    ".........KKKKK.........."
  ] };
  const tip = { x: -1, y: -2, rows: [
    ".b.",
    "bnb",
    "bdb",
    "bbb"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 41, y + 41, 1, 1);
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
    const t = frame % 36;
    paint(arch);
    paint(near);
    paint(far);
    for (let i=0;i<3;i++) {
      const wave = t*Math.PI*(i+2)/18+2*i;
      const height = 3+Math.round(6+5*Math.sin(wave));
      const x = (i-1)*6;
      for (let j=0;j<height;j++) {
        line("b",x-1,16-j,x+1,16-j);
        dot(x,16-j,i===1?"X":"d");
      }
      line("b",x-1,17,x+1,17);
      paint(tip,x,16-height);
    }
    return canvas;
  };
})();
return headphones_iso;
}
]);
