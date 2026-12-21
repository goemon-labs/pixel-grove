window.pixelBatch("311-iso",[
function(){
const potter_iso = (() => {
  // ろくろの陶工　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", P: "#ff8980",
    O: "#ca7026", H: "#733828", s: "#f39964", t: "#ffdab3",
    V: "#154336", N: "#237942", U: "#4db349", Z: "#10959a",
    T: "#ea9647", J: "#aa5128", j: "#482333", Q: "#0b5263"
  };
  const potter = { x: -8, y: -3, rows: [
    ".................KKKKKKKKK...................................",
    "..............KKKDDDDDDDDDKKK................................",
    "..K.........KKDBBBBBBBDDDDDDDKK..............................",
    ".KSK.......KDBBBBBBBBBBDDDDDDDDK.............................",
    ".KSSK.....KDBBBBBBBBBBBBDDDDDDDDK............................",
    ".KCSK....KBBBBBBBBBBBBBBBDDDDDDDDK...........................",
    "KSSCCK..KBBBBBBBBBBBBBBBBDDDDDDDDDK..........................",
    "KSSCCCKKDBBBBBBBBBBBBtttttttttDDDWWK.........................",
    ".KSSCCCDBBBBBBBBBBtttttttttttttWWWWWK........................",
    ".KSSCWWWABBBBBBBBttttDAAAAWWWWWWWWWWK........................",
    "..KSSWWWWWWWWAAAAAAWWWWWWWCCWWWWWWWWWK.......................",
    "..KSSWWWWWWWWWWWWWWWWWWWCCWWWWWWWWWWWK.......................",
    "...KSWWWWWWCCCCCWWWWWWCCWWWWWWWWWWWAAAK......................",
    "...KCAAAWWWWWWWWCCCCCCWWWWWWWWWAAAAAAAK......................",
    "..KSCAAAAAAAWWWWWWWWWWWWWWWAAAAAAAAAssHK.....................",
    "..KCCAAAAAAAAAAAAAAAAAAAAAAAAAAAAssssDsK.....................",
    ".KSCCSSDAAAAAAAAAAAAAAAAAAAAAAtttssDDssK.....................",
    ".KCCCSDDDDDDDAAAAAAAAADDDtDtttttsDDKKssK.....................",
    "KSCCSSDDDDDDDttttsDDDtttKDDDtttsssKKWKsHK....................",
    "KCSSSDDDDDDDtttttsHDtttKKWWKtttsssKKKKHHK....................",
    ".KSSSKDDDDDDtttttsHDtttKKWWKttssssKHHKHHK....................",
    "..KSKKDDDDDDttttssHttttKKKKKsssssssKKHHK.....................",
    "...K.KHDDDDDsttsssHttttKHHHKsssssssssHHK.....................",
    "......KDDDDDsssssHHtttttKKKsssssssssHHHK.....................",
    "......KHDDDDDHsHHHttPPPPPssssssssssHHHHK.....................",
    ".......KHHDDDsHHHDsPPPPPPPssssssssHHHHK......................",
    "........KHHHDDssDDssPPPPPssssHHHHHHHHKNKKKKK.................",
    ".........KHHHHssssssssssssssssssHHHHHKNNNNNNKK...............",
    "..........KHHHHHssssssssssssssHHHHHHKUUUUUUNNNKK.............",
    "...........KjjHHHssssssssssHHHHHHHKKUUUUUUUUUNNNKK...........",
    "..........KUKKjjjjHHHHHHHHHHHHHHHKUUUUUUUUUUUUUNNNKK.........",
    ".........KUUUUKKKjjjjHHHHHHHHHKKKUUUUUUUUUUUUUUUUNNNKK.......",
    "........KUUUUUUNNKKKKKKKKKKKKKVUUUUUUUUUUUUUUUUUUUUNNNKK.....",
    ".......KUUUUUUUNNNNCCCCCUUUUUNVNUUUUUUUUUUUUUUUUUUUUUNNNKK...",
    ".......KUUUUUUUNNNNCCCCCCCUUUNVVVNNNUUUUUUUUUUUUUUUUUUUNNNK..",
    ".......KUUUUUUUNNNNUCCCCCCCCNNCVVVVVVNNNNUUUUUUUUUUUUUUUNNVK.",
    "......KNUUUUUUUNNNNVUCCCCCCCCCCCCNVVVVVVVVNUUUUUUUUUUUUUUNNK.",
    "......KNUUUUUUNNNNNVNUCCCCCCCCCCNNNNNNVVVVVVNUUUUUUUUUUUUNNK.",
    "......KNUUUUUNNNNNNVNNUCCCCCCCCNNNNNNNNVVVVVVVNUUUUUUUUUUNNVK",
    "......KNNNUNNNNNNNNVNNNUCCCCCNNNNNNNNNVVVVVKVVVVNUUUUUUUNNVK.",
    "......KNNNNNNNNNNNVVNNNUCCCCNNNNNNNNNNVVVVVKKKVVVVNUUUUNNNVK.",
    ".......KNNNNNNNNNNVNNNNNUCNNNNNNNNNNNVVVVVVK..KKVVVVNNNNVVVK.",
    ".......KNNNNNNNNNVVNNNNNNUNNNNNNNNNNVVVVVVVQK...KKVVVVVVVVK..",
    ".......KNNNNNNNNVVVNNNNNNNUNNNNNNNNVVVVVVVVQVK....KKKVVKKK...",
    "........KNNNNNNVVVNNNNNNNNNUNNNNNNVVVVVVVVVQQK.......KK......",
    ".......KVVVNNVVVVNNNNNNNNNNNNNNNNVVVVVVVVVQQQVK..............",
    "......KQVVVVVVVVNNNNNNNNNNNNNNNVVVVVVVVVVVQQVVK..............",
    "......KQVVVVVNNNNNNNNNNNNNNNNVVVVVVVVVVVVVQQVVK..............",
    "......KQQVVVVVVNZZNNNNNNNVVVVVVVVVVVVVVVVVQVVVK..............",
    "......KQQQQVVVVVVVZZZZVVVVVVVVVVVVVVVVVVQQVVVVK..............",
    "......KVQQQQQVVVVVVVVVZZZZVVVVVVVVVVVQQQQVVVVK...............",
    ".......KVQQQQQQVVVVVVVVVVVZZVVVVVVQQQQQQVVVVVK...............",
    ".......KVVQQQQQQQVVVVVVVVVVVVVQQQQVQQQVVVVVVK................",
    "........KVVQQQQQQQQVVVVVVVVQQQQQQQVQVVVVVVVK.................",
    ".........KVVVQQQQQQQQVVVQQQQQQQQQQVVVVVVVKK..................",
    "..........KVVVVQQQQQQQQQQQQQQQQQQVVVVVVKK....................",
    "...........KVVVVVVQQQQQQQQQQQQQVVVVVKKK......................",
    "............KKVVVVVVVVVQQQQQVVVVVVVK.........................",
    "..............KKKVVVVVVVVVVVVVVVVKK..........................",
    ".................KKKVVVVVVVVVVVKK............................",
    "....................KKKKKKKKKKK.............................."
  ] };
  const wheel = { x: 21, y: 37, rows: [
    "............KKKKKKKKKKK............",
    "........KKKKCCCCCCCCCCCKKKK........",
    ".....KKKCCCCCAAAAAAAAACCCCCKKK.....",
    "...KKCCCAAASSSSSAAASSSSSAAACCCKK...",
    "..KCCCASSAAAAAAAAAAAAAAAAASSACCCK..",
    ".KCCCSSAAAAAAAAAAAAAAAAAAAAASSCCCK.",
    "KCCCSAAAAAAAAAAAAAAAAAAAAAAAAASCCCK",
    "KCCSAAAAAAAAAAAAAAAAAAAAAAAAAAASCCK",
    "KAASAAAAAAAAAAAAAAAAAAAAAAAAAAASAAK",
    "KAASAAAAAAAAAAAAAAAAAAAAAAAAAAASAAK",
    "KAAASAAAAAAAAAAAAAAAAAAAAAAAAASAAAK",
    "KSAAASSAAAAAAAAAAAAAAAAAAAAASSAAADK",
    "KSSAAAASSAAAAAAAAAAAAAAAAASSAAAADDK",
    "KBSAAAAAAAASSSSSAAASSSSSAAAAAABBDDK",
    "KBBAAAAAAAAAAAAAAAAAAAAAAAASBBBBDDK",
    ".KBSSAAAAAAAAAAAAAAAAAASSSSSBBDDDK.",
    "..KSSSSSAAAAAAAAAAAAAAASSSSBDDDDK..",
    "...KKSSSSSSSAAAAAAAAAAABBBBBDDKK...",
    ".....KHHSSSSSSSSSSSSSSBBBBBjjK.....",
    "......KHHHHJSSSSSSSSSSBHjjjjK......",
    ".......KHHHJJJJJJJHHHHHHjjjK.......",
    "........KKKJJJJJJJHHHHHHKKK........",
    "...........KKKKKKKKKKKKK..........."
  ] };
  const clay = { x: 25, y: 16, rows: [
    "........KKKKKKKKKKK........",
    "......KKTTTTTTTTTTTKK......",
    ".....KTTTHHHHHHHHHTTTK.....",
    "....KTTHHjjjjjjjjjHHTTK....",
    "....KTTHjjjjjjjjjjjHTTK....",
    "....KOTHHjjjjjjjjjHHTOK....",
    "....KJOTTHHHHHHHHHTTOHK....",
    "....KJOOOOTTTTTTTOOHHHK....",
    ".....KOOOOOOOOOOJJJHHK.....",
    ".....KOOOOOOOOOOJJJjHK.....",
    "......KOOOTOOOOOOJHjK......",
    ".....KOOOOOTOOOOOJjjjK.....",
    "....KOOKOOOOOOOOJJHKjjK....",
    "...KOOKOOOOTOOOOOJJHKjjK...",
    "..KOOKOOOOTOOOOOOJJJHKjjK..",
    ".KOOKOOOOOTOOOOOOOJJHjKjjK.",
    "KOOOOOOOOTTOOOOOOOJJHjjjjjK",
    "KOOOOOTTOOOOOOOOOJJJHJHjjjK",
    "KOOOOOOOTTTTTTOOOOOJJJJHjjK",
    "KOOOOOOOTTOOOOOOOOOOJJJHjjK",
    "KOOOOOOOTTOOOOOOOOOOJJJHjjK",
    "KOOOOOOOTTOOOOOOOOOOJJHjjjK",
    ".KOOOOOOOOOOOOOOOOJJJJJjjK.",
    ".KOOJJOOTTOOOOOOOOOOJJHjjK.",
    "..KOJOJJTTOOOOOOOOOJJjjjK..",
    "...KJOOOJJJJJJJJJJJJHjjK...",
    "...KOOOOHHHHHHHHHHHHjjjK...",
    "....KOHHJJJHHHHHJJHHHjK....",
    ".....KHHHHHJJJJJHHHHHK.....",
    ".....KHHHHHHHHHHHHHHHK.....",
    "......KKHHHHHHHHHHHKK......",
    "........KKKKKKKKKKK........"
  ] };
  const hands = { x: 1, y: 28, rows: [
    "...............................................KKK......",
    ".............................................KKtttKK....",
    ".....KKK....................................KttttttsK...",
    "...KKNNNKK.............KKK.................KttttttttsK..",
    "..KNUUUNNNKK.........KKtttKK..............KtttttttttssK.",
    ".KVUUUUUUNNNKK..KKKKKttttttsK.............KttttttttsssK.",
    ".KUUUUUUUUUNNNKKNNNKttttttttsK...........KtttttttsssssHK",
    ".KUUUUUUUUUUUNNNUUKtttttttttssK..........KtttttttttsssHK",
    "KVUUUUUUUUUUUUUNUUKttttttttsssK..........KsttsssttssssHK",
    ".KVUUUUUUUUUUUNUUKtttttttsssssHK..........KsttttsssssHK.",
    ".KVNUUUUUUUUUUNUUKtttttttttsssHK..........KsssssssssHHK.",
    ".KVVNUUUUUUUUNUUUKsttsssttssssHK...........KsssssssHHK..",
    "..KVVVNUUUUUUNUUUUKsttttsssssHK.............KssssHHHK...",
    "...KVVVVNUUUUUNUUUKsssssssssHHK..............KKHHHKK....",
    "....KKVVVVNUUUNUUNNKsssssssHHK.................KKK......",
    "......KKVVVVNNNNNNVVKssssHHHK...........................",
    "........KKVVVVVNVVVVVKKHHHKK............................",
    "..........KKKVVVVKKKK..KKK..............................",
    ".............KKKK......................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 12, 1, 1);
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
    const rise=(1+Math.cos(t*Math.PI/30))/2;
    paint(potter);
    paint(wheel);
    const h=11+Math.round(16*rise);
    for(let j=0;j<h;j++){
      const row=clay.rows[Math.round(j*(clay.rows.length-1)/(h-1))];
      for(let i=0;i<row.length;i++)if(row[i]!==".")dot(clay.x+i,47-h+j,row[i]);
    }
    paint(hands,0,3-Math.round(6*rise));
    const a=t*Math.PI/6;
    if(Math.sin(a)>=0){
      const x=36+Math.round(13*Math.cos(a)),y=46+Math.round(4*Math.sin(a));
      line("W",x,y,x+3,y);
    }
    return canvas;
  };
})();
return potter_iso;
},
function(){
const lanternfish_iso = (() => {
  // 深海のチョウチンアンコウ　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", C: "#daeaff", W: "#fffefd",
    R: "#f43c49", M: "#7e1933", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", b: "#2a56ae", a: "#202e63",
    c: "#258ee8", Z: "#10959a", X: "#3bd7bf", F: "#fff2ce",
    z: "#9cffe7", Q: "#0b5263"
  };
  const tail = { x: 1, y: 18, rows: [
    ".K...............",
    "KQK..............",
    "KQQK.............",
    "KQQQK............",
    "KQQQQK...........",
    ".KQZQQK..........",
    ".KQZZQQK.........",
    ".KQQZZQQK........",
    ".KQQXZZQQK.......",
    ".KQQZXZZQQKK.....",
    "..KQZXZZZQQQK....",
    "..KQQZXZZQQQQK...",
    "...KQZXZZZQQQQK..",
    "...KQQZXXZZQQQQK.",
    "....KQQZZXXXQQQK.",
    "...KQQQQZZZZZQQQK",
    "...KQQQZZZZZQQQQK",
    "..KQQQQZXXZQQQQQK",
    "..KQQXXXZZZQQQQK.",
    ".KQQQXZZZZQQQQK..",
    ".KQQXZZZZQQQKK...",
    "KQQQXZZZQQQK.....",
    "KQQXZZQQQQK......",
    "KQZZQQQQKK.......",
    "KQQQQQQK.........",
    "KQQQQQK..........",
    "KQQQKK...........",
    "KQKK.............",
    ".K..............."
  ] };
  const fish = { x: 8, y: -3, rows: [
    "....................................KKKK.........",
    "................................KKKKZZZZKK.......",
    ".............................KKKZZZZZZZZZZKK.....",
    "............................KZZZZZZZzzZZZZZZK....",
    "...........................KZZZZzzzzQQQQZZZZZK...",
    ".........................KKZZzzzQQQQQKKQQQZZZZK..",
    "........................KZZZzQQQQKKKK..KKQQZZZK..",
    ".......................KZZZzQQKKK........KKQZZZK.",
    "......................KZZzzQQK............KQZZZK.",
    "....................KKZZzQQQK..............KQZZZK",
    "...................KQZZzQQKK...............KQZZZK",
    "..................KQQZzZQK..................KZZZK",
    ".......K..........KQZZzQK........K..........KZZZK",
    "......KQK........KQQZzZQK......KKQK.........KZZZK",
    "......KQQK......KQQZZzQK.....KKQQQK.........KZZZK",
    "......KQQQK.....KQQZzZQK...KKQQQQQK.KKK.....KQZQK",
    "......KQQQK....KQQZzKKKKKKKQQQQQQQKKDDDK....KQQQK",
    ".....KQQZQQK...KQQZKDDDDKKKQQKQZKKDDDDDK.....KKK.",
    ".....KQQZZQQKKKbbZzKDDDDDDDKKYKKDDDDDDDK.........",
    ".....KQQZZQQQbcccZZKDDDDDDDDDDDDDDDDDDK..........",
    ".....KQQZZZcccccZZZQKKDDDDDDDDDDDDDDKK...........",
    ".....KQQZbccccccZZZQccKFFDDDDDDDDDKGK............",
    ".....KQQccccccccQZQccKFFFFFFDDDDKWWKGK...........",
    "....KQQcccccccccQQQcKFFFFFFFKKKKWWWKKOK..........",
    "....KQccccccccccccccKFFFFFFKKKKKWWWKKKKK.........",
    "....KbccccccccXccccKYFFFFFFKKKKKWWWKKKHKK........",
    "...KbccccccccXzXcccKYFFFFFFKKKKKKWWKKKHKaK.......",
    "..KbbcccXcccccXccccKYFFFFFFKKKKKKKKKKKHKaaK......",
    "..KbcccXzXcccccccccKGYFFFFFKKKKKKKKKKKHKaKKK.....",
    ".KbbccccXccccccccccKGYYFFFFKKKKKKKKKKKHKKKKKK....",
    ".KbbccccccccccccccccKGGYFFFKKKZZZZZKKKKKKKKCWK...",
    ".KbbccccccccccccccccKGGGGGFFKZZZZZZZKHKKKCWWWK...",
    "KbbbbccccccccccccccccKGGGGGGGKZZZZZKHKKCCWWWWK...",
    "KbbbbccccccQQQQcccccccKOOOOOOOKKKKKHKWKKCCWWWKK..",
    "KbbbbbcccQQQQQQQQQQcbbbKOOOOOOOHHHHKWWKKCCWWCKK..",
    "KbbbbbbQQQQQQQZZQQQbbbbbKHHHHHHHHHKWWCKMKCCWKKKK.",
    "KbbbbbQQQQQZZZZZQQbbbbKKCKKKKHKKKKCWWCKMKCCWKKKK.",
    "KbbbQQQZZZXXXXXQQQbbKKCWWWKCCKWCKKCCWKMMMKCCKKKK.",
    "KbQQZZXXXXZZZZZQQQKKCCWWWWKKCCWKMMKCCKMMMKCCKKK..",
    "KQZZXXZZZZZZZZZQQbKKKCCWWCKKCCCKMMKCCKMMMMKCKKK..",
    "KbQZZZZZZZZZZZQQQbbKKKCCWKMMKCCKMMMKCKMMMMMKKKK..",
    ".KbQZZZZZZZZZZQQbbbKKKCCCKMMMKCKMMMMKMMMMMMKKK...",
    ".KbbQZZZZZZZZQQQbbbbKKKCCKMMMMKRRRRMMMMMMMMKKK...",
    ".KabQQQZZZZQQQQbbbbbKKKKCKMMMRRRRRRRRRRMMMMKKK...",
    "..KbbQQQZQQQQbbbbbbbbKKKKMRRRRRRRRRRRRRMMMKKK....",
    "..KabbQQQQQbbbbbbbbbbKKKRRRRRRRRRRRRRRMMKKKKK....",
    "...KabbQQbbbbbbbbbbbbbKKKRRRRRRRRRRRRRKKKKKK.....",
    "....KaabbbbbbbbbbbbbbbKKKKMRRRRRRRRRRKKKKKK......",
    ".....KaaabbbbbbbbbbbaaaKKKKKRRRRRRRKKKKKK........",
    "......KaaaaaaaaaaaaaaaaKKKKKKKRRKKKKKKKK.........",
    ".......KaaaaaaaaaaaaaaaaaKKKKKKKKKKKKKK..........",
    "........KaaaaaaaaaaaaaaaaaaKKKKKKKKKK............",
    ".........KKaaaaaaaaaaaaaaaaaaKKKKKKK.............",
    "...........KKaaaaaaaaaaaaaaaaaaKKKK..............",
    ".............KKaaaaaaaaaaaaaaaKKK................",
    "...............KKKKKaaaaaKKKKK...................",
    "....................KKKKK........................"
  ] };
  const jaw = { x: 27, y: 32, rows: [
    "....................K.......",
    "...................KCK......",
    "...................KCCK.....",
    "...................KCCCKK...",
    "........K.....K....KCCCQQKK.",
    ".KK....KWK...KWK..KCCCCCZQQK",
    "KQQKKKKKWWK..KWWKKKCCCCZZQQK",
    "KQQQQQQKWWWK.KWWWQQCCZZZZQQK",
    ".KQZZZQWWWWKKWWWWWZZZZXZQQQK",
    ".KQQZZZWWWWWQWWWZZZZXXZZQQK.",
    ".KQQQZZZZZZZZZZZZZXXZZZQQQK.",
    ".KQQQQZXXXXZZZZZXXZZZQQQQQK.",
    "..KQQQZZZZZXXXXXZZZZQQQQQK..",
    "..KQQQQZZZZZZZZZZZQQQQQKK...",
    "...KQQQQZZZZZQQQQQQQQKK.....",
    "....KQQQQQQQQQQQQQQKK.......",
    ".....KKQQQQQQQQQKKK.........",
    ".......KQQQKKKKK............",
    "........KKK................."
  ] };
  const bulb = { x: 47, y: 6, rows: [
    ".....KKKKK.....",
    "...KKYYYGGKK...",
    "..KYYYYYYGGGK..",
    ".KGYYYYYYGGGOK.",
    ".KYYYYYYYGGGGK.",
    "KGYYYYYYGGGGGHK",
    "KGYYYYYGGGGGOHK",
    "KGGGGGGGGGGGOHK",
    "KGGGGGGGGGGOOHK",
    "KGGGGGGGGGGOHHK",
    ".KGGGGGGGOOOHK.",
    ".KOGGGGGOOOHHK.",
    "..KOOOOOOHHHK..",
    "...KKHHHHHKK...",
    ".....KKKKK....."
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
    const a=t*Math.PI/24,y=Math.round(1.6*Math.sin(a));
    turn(tail,14,32,0.24*Math.sin(2*a)*180/Math.PI,1,y,true);
    paint(fish,0,y);
    turn(jaw,29,39,(-0.32+0.58*Math.max(0,Math.cos(a)))*180/Math.PI,0,y,true);
    const dx=Math.round(Math.sin(a)*2);
    paint(bulb,dx,y);
    const light=Math.cos(2*a);
    if(light>-.6)disc("Y",54+dx,13+y,3);
    if(light>0)star(53+dx,12+y,2,"W");
    if(light>.6)star(59+dx,7+y,1,"Y","Y");
    return canvas;
  };
})();
return lanternfish_iso;
},
function(){
const redpanda_iso = (() => {
  // 木登りレッサーパンダ　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    W: "#fffefd", O: "#ca7026", H: "#733828", N: "#237942",
    U: "#4db349", T: "#ea9647", F: "#fff2ce", J: "#aa5128",
    j: "#482333"
  };
  const branch = { x: 28, y: 1, rows: [
    "..............................KK.",
    "...........................KKKNNK",
    ".........................KKNNNNNK",
    "........................KNNNNUNNK",
    "......................KKNNNUUUNNK",
    ".....................KNNNUUUUNNK.",
    "....................KNNUUUUNUNNK.",
    "...................KNNNUUUNUNNNK.",
    "...................KNNUUUNUUNNNK.",
    "...................KNNUUNUUNNNHK.",
    "...................KNUUUNNNNNHK..",
    "..................KNNUUNNNNNJHK..",
    "..................KNNNNNNNNJHK...",
    "..................KNNNNNNOJJHK...",
    ".................KONNOOOOJJHK....",
    ".................KOOOOOOOJJHK....",
    "................KOOOOOOOJJHK.....",
    "................KOOOOOOOJJHK.....",
    "...............KOOOOOOOJJHK......",
    "...............KOOOOOOOJJHK......",
    "..............KOOOOOOOJJHK.......",
    "..............KOOOOOOOJJHK.......",
    ".............KHOTOOOOJJHK........",
    ".............KOOTOOOOJJHK........",
    ".............KOTOOOOJJHK.........",
    "............KOOTOOOOJJHK.........",
    "............KOTOOOOOJJHK.........",
    "...........KHOTOOOOJJHK..........",
    "...........KOTOOOOOJJHK..........",
    "...........KOTOOOOJJHK...........",
    "..........KOTOOOOOJJHK...........",
    "..........KOTOOOOOJJHK...........",
    ".........KOTOOOOOJJHK............",
    ".........KOTOOOOOJJHK............",
    "........KHTOOOOOJJHK.............",
    "........KOTOOOOOJJHK.............",
    "........KTOOOOOJJHK..............",
    ".......KOTOOOOOJJHK..............",
    ".......KTOOOOOOJJHK..............",
    "......KOTOOOOOJJHK...............",
    "......KTOOOOOOJJHK...............",
    ".....KOTOOOOOJJHK................",
    ".....KTOOOOOOJJHK................",
    "....KOTOOOOOJJHK.................",
    "....KTOOOOOOJJHK.................",
    "...KOTOOOOOJJHK..................",
    "...KTOOOOOOJJHK..................",
    "..KOTOOOOOJJHK...................",
    "..KTOOOOOOJJHK...................",
    ".KOTOOOOOJJHK....................",
    ".KTHHHHHOJJHK....................",
    "KHHHTTTHHJHK.....................",
    "KHHTTTTTHHHK.....................",
    "KHTTOOOTTHK......................",
    "KHHTTTTTHHK......................",
    ".KHHTTTHHK.......................",
    ".KHHHHHHHK.......................",
    "..KKHHHKK........................",
    "....KKK.........................."
  ] };
  const tail = { x: -2, y: 21, rows: [
    ".......KKK.......................",
    ".....KKJJJKK.....................",
    "....KJOTOJJJK....................",
    "...KHOTTTTJJHK...................",
    "...KOTTTTTOJJK...................",
    "..KHOTTTTTOJJK...................",
    "..KOTTTTTOOJJHK..................",
    ".KHOTTTTTOOJJHK..................",
    ".KOTTTTTOOJJHK...................",
    ".KHHHHHHHjJJHK...................",
    "KjHHHHHHHHHjHK...........KKK.....",
    "KHjjHHHHHHHjK..........KKJJJKK...",
    "KHOjjjjjjjjjK.........KJOTOJJJK..",
    "KHOOTjjjjjjjK........KHOTTTOJJHK.",
    "KHOOTTTTTOJJK........KOTTTTTOJJK.",
    ".KHjHjTTTOJJHK......KHOTTTTTOJJK.",
    ".KHjHHHHTOJJHK......KOTTTTTOOJJHK",
    ".KHjHHHHHjOJJK.....KHOTTjjjOOJJHK",
    ".KHOjHHHHHjJJJK....KOTHHjjjOJJHK.",
    "..KHOjHHHHHjjjHKK.KHOHHHjjjOJJHK.",
    "..KHOOjHHHHjjjjJJKJOHHHHjjOJJHHK.",
    "..KHHOOjjjHjjjjjJOTTHHHjjjOJJHK..",
    "...KHJOOTjjjjjHjTTTHHHHjjOJJHHK..",
    "...KHHOOOTTjjjHjjTTHHHjjjOJJHK...",
    "....KHHOOOTTHHHjjTTHHjjjOJJHHK...",
    ".....KHJOOOOHHHjjTjjjjjOJJJHK....",
    ".....KHHJOOOHHHHjTjjjjOJJJHHK....",
    "......KHHHJOjHHjjOjjjJJJHHHK.....",
    ".......KHHHHJjHjjOOJJJHHHHK......",
    "........KKHHHjjjjJJJHHHHKK.......",
    "..........KKKHjjjHHHHHKK.........",
    ".............KKKjHHKKK...........",
    "................KKK.............."
  ] };
  const panda = { x: 9, y: 0, rows: [
    "....KK..........................KK....",
    "...KHHKK.....................KKKHHK...",
    "...KHFHHKK.................KKHHHFHK...",
    "..KHHFFFHHKK..KKKKKKKKKKK.KHHHFFFHHK..",
    "..KHFFFFFFHKKKOOOOOOOOOOOKKKFFFFFHHK..",
    ".KHHFFJFFKKOTTTTTTTTOOOOOOOOKKFJJHHK..",
    ".KHFFJJJKOTTTTTTTTTTTTOOOOOOOOKJJHHK..",
    "KHHFFJJKTTTTTTTTTTTTTTTOOOOOOOOKJFHHK.",
    "KHFFJKKTTTTTTTTTTTTTTTTOOOOOOOOOKKHHK.",
    "KHFFKOTTTTTTTTTTTTTTTTTOOOOWWWWWOJKHK.",
    "KHFFKOTTTTTTTWWWTTTTTTTOOOWWWWWWWJKHK.",
    ".KHKOTTTTTWWWWWWWTTTTTOOOOWWWWWWWJJK..",
    ".KKOOTTTTWWWWWWWWTTTTTOOOWWOOOOWWWJHK.",
    ".KKOOTTTWWWWWWWWWWTTTOOOOOOOOOOHOJJJK.",
    ".KKOOTTWWWTTHHTTTTTTOOOOOOOOOHHHHHJJK.",
    ".KOOOOTTTTHHHHHHHTOOOOOOOOOHHKKHHHHJHK",
    ".KOOOOOTHHHHHHHKKKHOOOOOOOHHKKWKHHHJHK",
    ".KOOOOOFFHHHHHKKWWKOOOOOOOHHKKKKHHHFFK",
    ".KOOOFFFFFHHHHKKWWKHOOOOOOHHKBBKHHHFFK",
    ".KOFFFFFFFHHHHKKKKKHOOOWWWWHHKKHHHFFHK",
    "..KOFFFFFFFHHHKBBBKHWWWWKKKWWWHHHHFFK.",
    "..KOFFFFFFFFHHHKKKHWWWWKKKKKWWWHHHFFK.",
    "..KJOFFFFFFFHHHHHHWWWWKKKKKKKWWWHFFFK.",
    "...KOFFFFFFFHHHHFWWWWWWKKHKKWWWWFFFK..",
    "..KFFFFFFFFFFHHHFWWWWWWWKHKWWWWWFFFK..",
    "...KFFFFFFFFFHHFFWWWWWWWWHWWWHWWFFK...",
    "....KFFFFFFFFHFFFWWWHWWWHHWWHWWFFK....",
    "...KJKKFFFFFFFFFFFWWWHHHWWHHWWFFK.....",
    "...KJOOKFFFFFFFFFFFWWWWWWWWWWFFK......",
    "...KJOOOKKFFFFFFFFFFFFWWWWFFFKK.......",
    "...KJOOOOOKKKKFFFFFFFFFFFKKKK.........",
    "...KJOOOODDDOOKKKKFFFKKKKHjK..........",
    "...KJJBBBBBBDDDJJJKKKJHHHHjBKKK.......",
    "...KJBBBBBBBBDDDJJJJJHHHBBBBBBDKK.....",
    "...KBBBBBBBBBDDDDJJJJHBBBBBBBBDDjK....",
    "..KBBBBBBBBBBDDDDDJJHHBBBBBBBBDDjK....",
    "..KBBBBBBBBBBDDDDDJHHHBBBBBBBDDDjK....",
    ".KDBBBBBBBBBDDDDDDjHHHDDBBDDDDDjjK....",
    ".KDBBBBBBDDDDDDDDDjHHHjDDDDDDDjjjK....",
    ".KDDBBBBBBBDDDDDDDjHHHjjjjjjjjjKK.....",
    ".KDDDDDBBBBBBDDDDjjHjjjjjKKjKKK.......",
    ".KDDDDjBBBBBBBBDDDjjjjjjjK.K..........",
    "..KDDDjBBBBBBBBBBDDDjjjjBKKK..........",
    "..KDDDjjBBBBBBBBBBBDDSSSSSBBK.........",
    "...KDDDjjBBBBBBBBBBBSSSSDSBDDK........",
    "....KDDDjjDBBBBBBBBSSSSSDSBDDDK.......",
    ".....KjjjjjjDBBBBBBBSSSSBDBDDjK.......",
    "......KKKjjjjjDBBBBBBBBBBDDDDjK.......",
    ".........KKKjjjjDBBBDBBBDDDjjK........",
    "............KKjjjjDDDDDDDjjjK.........",
    "..............KKjjjjjjjKjKKK..........",
    "................KKjjjjK.K.............",
    "..................KKKK................"
  ] };
  const arm = { x: 17, y: 26, rows: [
    "...KKKKK..............KKK.....",
    "..KDBDDDKK..........KKBBBKK...",
    ".KDBBBBDDDK.....KKKKBBBBBBBK..",
    ".KBBBBBBDDDKKKKKDBBBBSSBBBBDK.",
    "KjDBBBBBBBDDDBBBBBBBBBBSSSBDjK",
    "KjDDBBBBBBBBBBBBBBBBBBBBBBBDDK",
    "KjDDDBBBBBBBBBBBBBBBBBDDBBBDjK",
    ".KjDDDDBBBBBBBBBBBBBBBBBDDDDjK",
    ".KjjDDDDBBBBBBBBBDDBBBBBDDDjjK",
    "..KjjjDDDDBBBDDDDDDDDDDDDDjjK.",
    "...KKjjDDDDDDDDDDDDDjDDDjjjK..",
    ".....KjjjDDDDDDDjjjjjjjjjKK...",
    "......KKjjjjjjjjjjjKKKKKK.....",
    "........KKjjjjjKKKK...........",
    "..........KKKKK..............."
  ] };
  const paw = { x: 42, y: 15, rows: [
    "...KKKKK...",
    "..KSSSBBK..",
    ".KSSSSSBBK.",
    "KSSSSSSBBDK",
    "KSSSBSSBBDK",
    "KSSSSBBBBDK",
    "KBSSSBBBBDK",
    "KBBDDDBDDjK",
    "KBBBBBDDDjK",
    "KDDBDDDDjjK",
    ".KDDDDjjjK.",
    "..KjjjjjK..",
    "...KKKKK..."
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
    const a=t*Math.PI/18,climb=(1-Math.cos(a))/2;
    const x=Math.round(3*climb),y=-Math.round(5*climb);
    turn(tail,22,36,0.32*Math.sin(a)*180/Math.PI,x,y,true);
    paint(branch,2,0);
    paint(panda,x,y);
    paint(paw,x+1,y-Math.round(2*Math.sin(a)));
    turn(arm,25,30,0.17*Math.sin(a)*180/Math.PI,x+2,y,true);
    return canvas;
  };
})();
return redpanda_iso;
},
function(){
const warhorn_iso = (() => {
  // 角笛の号令　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", q: "#2e1724", T: "#ea9647",
    F: "#fff2ce", I: "#ffdf9e", J: "#aa5128", j: "#482333"
  };
  const horn = { x: -2, y: 5, rows: [
    "......................................KKKKKKKKK...............",
    ".....................................KGGGGYYGGGKKK............",
    "...................................KKGGYHHHjjjHYGGK...........",
    "..................................KOGFOHHjjjjjjjjYGKK.........",
    ".................................KOGFOFFHjjjjjjjjjjYGK........",
    ".................................KOFYOHHFFjjqqqqqjjjYGK.......",
    "................................KOGGOOHHjjFFqqqqqqqjjjGK......",
    "................................KOGYOOHHjjjjqqqqqqqqjjjGK.....",
    "...............................KHOGYOOHHjjjjqqqqqqqqqjjjGK....",
    "...............................KHOGYOOHHjjjjqqqqqqqqqqjjYGK...",
    "...............................KHOGYOOHHHjjjqqqqqqqqqqqjjYK...",
    "...............................KHOOYOOHHHjjjjqqqqqqqqqqqjjGK..",
    "..............................KFHOOGYOOHHHjjjjqqqqqqqqqqqjYK..",
    "..............................KFHHOGYOOHHHHjjjjqqqqqqqqqqjjGK.",
    "..........................K..KFFHHOOYYOOHHHjjjjjqqqqqqqqqjjGK.",
    ".........................KOKKFFFFHOOGYOOOHHHjjjjjqqqqqqqqjjYK.",
    "................KKKK....KYOOKFFFWHHOOYYOOOHHHjjjjjqqqqqqqjjYGK",
    "...............KEEEEKKKKGYGOOFFFWFHHOGYYOOOHHHHjjjjjqqqqqjjYGK",
    "..............KERREEEEEEGYYOOFFWFFHHOOGYYOOOHHHHjjjjjjjjjjHYGK",
    ".............KEREERRRREEHYYGOOWFFFFHHOOGYYOOOHHHHHjjjjjjjjHYGK",
    "..KKKKK....KKEREEEEEEERRHGYYOOFFFFFHHHOOGYYOOOHHHHHHHjjjHHHGGK",
    ".KOYOOOK..KEEREEEMMMMMTIFHYYGOOFFFFFHHHOOGYYOOOOHHHHHHHHHHYGK.",
    ".KYYYOOK.KERREEEMKKMMTFFFHYYGOOFFFFFFHHHOOGYYYOOOOHHHHHHHOYGK.",
    "KGYYYGOHKEREEEEGOOKJFFFFFWGYYOOFFFFFFFHHHOOOGYYYOOOOOOOOOYGK..",
    "KGYYYGOHEREEEMGGGOHFFFFWWFHYYGOOFFFFFFIHHHOOOGGYYYYOOOYYGGOK..",
    "KGYYYGOHHIIIIIGGGOHFWWWFFFHYYGOOFFFFFIIIIHHHOOOOGGGYYGGGGOK...",
    "KGYYYGOHFFFFFFGGGOOWFFFFFFFGYYOOFFFFIIIIIIHHHHOOOOOOOOOOKK....",
    "KGYYYGOHFFFFFFHGGGPPPPRFFFFHYYGOOFIIIIIIIIIIHHHHHHOOOHHK......",
    "KGYYYGOHFFFFFFHGGPPPPPPRFFFHGYYOOIIIIIIIIIIIIITTHHHHHKK.......",
    "KGYYYGOHIIIIIIIGPPPPPPPRRFFIHGYGOOIIIIIIIIIITTTJJJHHHK........",
    "KGYYYGOHTIIIIIIPPPPPPPPRRMIIHGYYOOIIIIIIITTTTTJJJHHHK.........",
    "KGGYGGOHJTTTTTTPPPPPPPRRRMIIIHGYYOOIIIITTTTTJJJJHHHK..........",
    "KHGGGOOHHHJJJJJPPPPPPPRRRMTTTHHGYYOOTTTTTTJJJJHHHKK...........",
    "KHOGOOOHKMHHHJJRPPPPRRRRMMTTTTHHGGYOOTTTJJJJHHHHK.............",
    ".KHHHHHKKMREEHHRRRRRRRRMMMTTTTTHHGGYOOJJJJHHHHKK..............",
    "..KHHHK.KMREPEKKRRRRRRMMMJJJJJJJHHGGGOOJHHHHHK................",
    "...KKK..KMEREPK.KRRRMMMMHHJJJJJJJHHGOOHHHHHKK.................",
    ".........KMREPMK.KMMMMMHHHHHHHHHHHHHOHHHKKK...................",
    ".........KMREEPK..KKKKKKMREEHHHHHHHHHHKK......................",
    ".........KMEREPEK......KMREEMKKKKKKKKK........................",
    "..........KMEREPPKKKKKKKEREEMK................................",
    "...........KMEREEPPPPPPEREEEMK................................",
    "............KMERRREEEERREEEMK.................................",
    ".............KMEEERRRREEEEMK..................................",
    "..............KMMMEEEEEEMMK...................................",
    "...............KMMMMMMMMMK....................................",
    "................KKKMMMMKK.....................................",
    "...................KKKK......................................."
  ] };
  const tassel = { x: 16, y: 36, rows: [
    "..KK..KK........",
    ".KMMKKRRK.......",
    "..KMRRRRRK......",
    ".KRRRRRRMK......",
    "KRRRRRMEMMK.....",
    ".KRRMMEEEMK.....",
    "..KMEEEEEMMK....",
    "..KEEREEEEMK....",
    ".KMEEREPEEMMK...",
    ".KMEEREEPEEMK...",
    ".KMEEREEEPEEMK..",
    ".KMEEREEEEPEMK..",
    ".KMEEEREEEEEEMK.",
    ".KMEEEREEMEEEMK.",
    ".KMEEMEREMMMEEMK",
    ".KMEEKMEEMMKKMMK",
    ".KMEK.KMEMK..KK.",
    "..KK...KKMK.....",
    ".........K......"
  ] };
  const wave = { x: 43, y: 0, rows: [
    "..HH.............",
    ".HYYHHH..........",
    "HOOOYYYHH........",
    ".HOOOOOYYHH......",
    "..HHOOOOOYYH.....",
    "....HHHOOOOYH....",
    ".......HHOOOYH...",
    ".........HHOOYH..",
    "...........HOYOH.",
    "...........HOOYH.",
    "............HOYOH",
    "............HOYOH",
    "............HOYOH",
    "............HOYOH",
    "............HOYOH",
    ".............HOH.",
    "..............H.."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 18, 1, 1);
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
    const lift=Math.max(0,Math.sin((t+1)*Math.PI/39));
    turn(horn,19,37,-0.19*lift*180/Math.PI,0,0,true);
    turn(tassel,19,37,0.32*Math.sin(t*Math.PI/12)*180/Math.PI,0,0,true);
    for(const start of [8,16]){
      const k=t-start;
      if(k>=0&&k<16)paint(wave,Math.round(k*0.38)-4,-Math.round(k*0.42)-3);
    }
    return canvas;
  };
})();
return warhorn_iso;
},
function(){
const omeletrice_iso = (() => {
  // 洋食屋のオムライス　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", R: "#f43c49", M: "#7e1933",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", V: "#154336", N: "#206248", U: "#4db349",
    L: "#adec55", T: "#ea9647", F: "#fff2ce", I: "#ffdf9e",
    J: "#aa5128"
  };
  const dish = { x: -4, y: 8, rows: [
    "...............................HHHHHHHHH.........................",
    "..........................HHHHHGGGYYYGGGHHHH.....................",
    ".......................HHHGGYYYYYYYYYYYYYYGGHHH..................",
    "....................HHHGYYYYYYYYYYYYYYYYYYYYGGGH.................",
    "..................HHGGYYYYYYYYYYYGGGGGGGGYYYYGGGH................",
    "................HHGYYYYYYYYYYGGGGGGGGGGGGGGGYGGGGH...............",
    ".............KKHGGYYYYFFFFFGGGGGGGGGGGGGGGGGGGGGGGHK.............",
    "...........KKHHGYYYYFFFFFFGGGGGGGGGGGGGGGGIIGGGGGGGVVV...........",
    ".........KKWHGGYYYFFFFFFFGGGGGGGGGGGGGGGGIIGYGGGGVVLLUVV.........",
    "........KWWHGYYYYFFFFFFGGGGGGGGGGGGGGGGGGYGGGGGGVULLLUUNV........",
    "......KKWWHGYYYYFFFFFGGGGGGGGGGGGGGGGGGGGGGGGGGGVLLLLUUNVKK......",
    ".....KWWWHGYYYYYYYYYGGGGGGGGGGGGGGGGGGGGGGGGGGVVLUUUUUUNVWWK.....",
    "....KWWWHGGYYYYYYYYGGGGGGGGGGGGGGGGGGGGGGGGGGVULLUUUUUNVVWWWK....",
    "...KWWWWHGYYYYYYYYYGGGGGGGGGGGGGGGGGGGGGGGGGGVLLLNUUUNVVVWWWWK...",
    "...KWWWHGGYYYYYYYYGGGGGGGGGGGGGGGGGGGGGGGGGGGVUUUUUVVVLLUVVWWK...",
    "..KWWWWHGYYYYYYYYYGGGGGGGGGGGGGGGGGGGGGGGGGGGVUUUUUNVLLLUUNVWWK..",
    ".KWWWWWHGYYYYYYYYYGGGGGGGGGGGGGGGGGGGGGGGGGGGVNUUUNVVLLLUUNVWWWK.",
    ".KWWWWHGGGYYYYYYYYYGGGGGGGGGGGGGGGGGGGGGGGGGVULLVVVLUUNUUUNVWWWK.",
    ".KWWWWHGGGYYYYYYYYYGGGGGGGGGGGGGGGGGGGGGGGGGVLLLLLLLUUNUUNVVWWWK.",
    "KWWWWWHOGGGYYYYYYYYYGGGGGGGGGGGGGGGGGGGGGGGGVUUUUUUUUUNUNVVVWWWWK",
    "KCWWWWHOGGGGIYYYYYYYYGGGGGGGGGGGGGGGGGGGGGGGVUUUUUUUUNVVVVVWWWWCK",
    "KCCWWWHOGGGGGIIIIIYYYGGGGGGGGGGGGGGGGGGGGGTTVNUUNUUUNVVVVWWWWWCCK",
    "KACWWWHJOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGTGOOVVVVVVVVVVWCWWWWWCBK",
    "KACWWWHHOOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGTTOOOOJHVVVVVVWWWWWWWWWCBK",
    "KSCCWWWHJOOGGGGGTTGGGGGGGGGGGGTTTTTTTTTOOOOJJHHSSSWWWWWWWWWWWCCBK",
    "KSACCWWHHOOOGGGGGGTTGGGGGGGGTTGGGGGGOOOOOJJHHHSSWWWWWWWWWWWWCCBBK",
    ".KAACCWCHJOOOOOGGGGGTTTTTTTTGGGGGOOOOOOJJJHHHSWWWWWWWWWWWWWCCBBK.",
    ".KSACCCWHHJJOOOOOOOGGGGGGGGGOOOOOOOOOJJJHHHSWWWWWWWWWWWWWWCCCBBK.",
    ".KSSACCCWHHHJJOOOOOOOOOOOOOOOOOOOOJJJHHHHHWWWWWWWWWWWWWWWCCCBBBK.",
    "..KSAACCCCHHHHJJJJOOOOOOOOOOOJJJJJHHHHHHWWWWWWWWWWWWWWWCCCCBBBK..",
    "...KSACCCCCCHHHHHJJJJJJJJJJJJJHHHHHHHWWWWWWWWWWWWWWWWCCCCSSBBK...",
    "...KSSCCCCCCCCHHHHHHHHHHHHHHHHHHHHHWWWWWWWWWWWWWWWWCCCCCSSSBBK...",
    "....KSSACCCCCCCCCHHHHHHHHHHHHHHWWWWWWWWWWWWWWWWWCCCCCCSSSBBBK....",
    ".....KSAACCCCCCCCCCCCWCCCWWWWWWWWWWWWWWWWWWWCCCCCCCCSSSSBBBK.....",
    "......KKAAACCCCCCCCCCCCCCCCWWWWWWWWWWWCCCCCCCCCCCAAASSBBBKK......",
    "........KAAAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAAAAABBBBK........",
    ".........KKAAAAACCCCCCCCCCCCCCCCCCCCCCCCCCAAAAAAASSSBBKK.........",
    "...........KKAAAAAAACCCCCCCCCCCCCCCCCCCCCCAAASSSSSSSKK...........",
    ".............KKKAAAAAAAAACCCCCCCCCCCCCCCASSSSSSSSKKK.............",
    "................KKKKAAAAAAAAAAAAAAAAAAAAASSSSKKKK................",
    "....................KKKKKAAAAAAAAAAAAAAAKKKKK....................",
    ".........................KKKKKKKKKKKKKKK........................."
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
    const t = frame % 60;
    paint(dish);
    const stage=(t+24)%60;
    const end=Math.min(28,Math.max(0,stage-3));
    const start=Math.max(0,(stage-45)*2);
    const points=[];
    for(let j=start;j<=end&&stage>=3;j++){
      const x=11+j,y=Math.round(25-j/4-3*Math.sin(j*Math.PI/28)-3*Math.sin(j*Math.PI/6));
      points.push([x,y]);
    }
    for(const [x,y] of points)disc("M",x,y+1,2);
    for(const [x,y] of points)disc("R",x,y,2);
    for(const [x,y] of points)if(x%6<4)dot(x,y-1,"P");
    if(stage<4)disc("R",11,stage*5+9,2);
    return canvas;
  };
})();
return omeletrice_iso;
},
function(){
const airship_iso = (() => {
  // 旅の飛行船　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", b: "#2a56ae", a: "#202e63",
    c: "#258ee8", Z: "#10959a", T: "#ea9647", d: "#64ceff",
    F: "#fff2ce", I: "#ffdf9e", J: "#aa5128", Q: "#0b5263"
  };
  const ship = { x: -1, y: -1, rows: [
    ".KKKKKKKK......................................................",
    "KadddaaaaK.......KKKKKKKKKKK...................................",
    "KaaccddddaK.KKKKKFFadddddddaKKKKK..............................",
    "KaaccccccdKKIFFFFFFFaadddddddaFFFKKKK..........................",
    ".KabcccccKFFFFFFFFFFFaddddddddaFFFFFFKKK.......................",
    ".KabcccKKIIIIFFFFFFFFFaddddddddaFFFFFFFFKK.....................",
    ".KaabcKIFFFFIIIIFFFFFFaddddddddaFFFFFFFFFFKK...................",
    ".KaabKIIFFFFFFFIIIIFFFaddddddddaFFFFFFFFFFFFKK.................",
    "..KabKIIFFFFFFFFFFIIIIaddddddddaaFFFFFFFFFFFadKK...............",
    "..KaKIIIFFFFFFFFFFFFFIadddddddddaFFFFFFFFFFFFaddKK.............",
    "..KaKIIIFFFFFFFFFFFFFFadddddddddaFFFFFFFFFFFFaddddK............",
    "..KaKIIIIFFFFFFFFFFFFFadddddddddaFFFFFFFFFFFFFaddddKK..........",
    "...KKIIIIIFFFFFFFFFFFFadddddddYdaFFFFFFFFFFFFFadddddIK.........",
    "...KKIIIIIIFFFFFFFFFFFadddddYYGYaIIIFFFFFFFFFFadddddaIK........",
    "...KKOIIIIIIFFFFFFFFFaaddddYGGbYaFFIIIIFFFFFFFadddddaIIK.......",
    "...KKOOOOIIIIIFFFFFFFadddGYGbbbbYFFFFFIIIIFFFFaddddddIIIK......",
    "....KKTOOOOOIIIFFFFFFadGYYGbbbbbGYFFFFFFFIIIIFaddddddIIIIK.....",
    "..KKcKTTIIOOOOOIIFFFaaGYGbbbbdbbbYFFFFFFFFFFIIaddddddaIIIIK....",
    ".KccccKTTIIIIOOOOOIIadHGbbbbbddbbGYFFFFFFFFFFFaddddddaIIIITK...",
    "KBBBccKTTTTIIIIIOOOaaddGGbbdddddbbGGFFFFFFFFFFaddddddaIIIITTK..",
    ".KKBBBBKTTTTIIIIIIaadddHGbbbddbbbbGGFFFFFFFFFFaddddddaIIIITTK..",
    "...KKbBBKTTTTTIIIaacccddGGbbbdbbbbbGGFFFFFIIIaddddddaIIIIIITTK.",
    "....KbbbBKTTTTTTaaccccccHGbbbbbbbbGGHIIIIIIIIaddddccaIIIIITIIK.",
    "....KbbbbbKOTTTaabcccccccHGbbbbbGGGHIIIIIIIIIaccccccaIIIITTTTTK",
    "...KbbbbbbbKaaaabbbbbcccccGbbbbGGHHIIIIIIIIIacccccccaIIITTTTTTK",
    "...KbbbbbbbbKaaaabbbbbbbccHGbGGGHIOOOOIIIIIIaccccccaIIITTTTTTTK",
    "...KbbbbbbbbaKaaaaabbbbbbbaGGGGHIIIIOOOOOIIaaccccccaITTTTTTTTOK",
    "...KbbbbbbaaaaKKaaaaaabbbaTHGHHTTIIIIIIOOOOacccccbbaTTTTTTTTTOK",
    "..KabbbbaaaaaaKKKaaaaaaaaTTTHTTTTTTTTTTTTTabbbbbbbaTTTTTTTTTOOK",
    "..KabbaaaaaKKK...KKaaaaOTTTTTTTTTTTTTTTTTTabbbbbbbaTTTTTTTTOOHK",
    "..KaaaaaaKK.......KKKHHOOOOOTTTTTTTTTTTTTabbbbbbbaOOOTTTTOOOHK.",
    ".KaaaaKKK.........KHHKKHHHOOOOOOTTTTTTTTaaaaaaaaaaTOOOOOOOOHHK.",
    ".KaaKK............KHHHKKKHHHHHOOOOOOOOOaaaaaaaaaaOOOOOOOOOOHK..",
    "..KK...............KHHHK.KKHHHHHHHHOOOaaaaaaaaaaOOOOOOHHHOKK...",
    "...................KHHHK...KKKHHHHHHaaaaaaaaaaaHHHHHHHHHHK.....",
    "...................KHHHK..KKJKKKKKaaaaaaaaaaaaHHHHHHHHHKK......",
    "...................KHHHKKKJJJJJHHKKKKKKaaaaaHHHHHHKKKKK........",
    "............KK......KHHHJJJJJJJJJKK....KKKKKKKKKKK.............",
    "...........KJJKKKK..KHJJJJJJJJJJJJJKK......KHHHK...............",
    "..........KOOJJJJJKKGJJJJJJJJJJJJJJJJKK....KHHHK...............",
    ".........KHHJOOOOJJGGGGJJJJJJJJJJJJJJJJKK.KHHHK................",
    "..........KHHHJJJOOOGGGGHJJJJJJJJJJJJJJJJKKHHHK................",
    "...........KHHHHHHJJJGGHdHGJJJJJJJJJJJJJJJJHHK.................",
    "............KKHHHHHHJOHddZHGGJJJJJJJJJJJJJJJJKK................",
    "..............KKKKHHJHZdZZQHGGHJJJJJJJJJJJJJJJJKK..............",
    "..................KKJOHZZZHGGHdHGJJJJJJJJJJJJJJJGK.............",
    "...................KJJOHQHOOHddZHGGJJJJJJJJJHJGGGGK............",
    "...................KHJOOHOOHZdZZQHGGHJJJJJJHdHGGGK.............",
    "...................KHHHTTOOOHZZZHGGHdHGJJJHddZHGOK.............",
    "....................KHHHHTTOOHQHOOHddZHGGHZdZZQHOK.............",
    ".....................KKHHHHTTOHOOHZdZZQHGGHZZZHOOK.............",
    ".......................KKHHHHTTOOOHZZZHGGGOHQHOOOK.............",
    ".........................KKHHHHTTOOHQHOOJOOOHOOOOK.............",
    "...........................KKHHHHTTOHOOOJOOOOOOOHK.............",
    ".............................KKHHHHTTOOOJOOOOOHHHK.............",
    "...............................KKHHHHTTOJOOOHHHHK..............",
    ".................................KKHHHHJJOHHHHKK...............",
    "...................................KKHHHHHHHKK.................",
    ".....................................KKHHHKK...................",
    ".......................................KKK....................."
  ] };
  const blade = { x: 5, y: 26, rows: [
    "..KK..........",
    ".KHHKKK.......",
    ".KHTHHHK......",
    ".KHTTTHK......",
    "KHTTTTTHK.....",
    "KHTTTTTHK.....",
    ".KHTTTTHK.....",
    ".KHTTTTHK.....",
    "..KHTTTTHK....",
    "..KHTTTTHK....",
    "...KHTTTHK....",
    "...KHTTTHK....",
    "....KHHHHK....",
    "....KHHHHK....",
    ".....KHHHK....",
    ".....KHHHHK...",
    ".....KHOHHK...",
    "....KHHOOHHK..",
    "....KHHOOHHK..",
    "....KHHOOOHHK.",
    "....KHHOOOOHK.",
    ".....KHOOOOHHK",
    ".....KHOOOOOHK",
    "......KHOOOHK.",
    "......KHHOHHK.",
    ".......KKHHK..",
    ".........KK..."
  ] };
  const cap = { x: 6, y: 34, rows: [
    "...KKKKK...",
    "..KYYYGGK..",
    ".KYYYYYGOK.",
    ".KYYYYYGGK.",
    "KGYYYYGGOHK",
    "KGYYYGGGOHK",
    "KGGGGGGOOHK",
    ".KGGGGOOHK.",
    ".KOOOOOHHK.",
    "..KHHHHHK..",
    "...KKKKK..."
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
    const a=t*Math.PI/24;
    const y=Math.round(2*Math.sin(a));
    paint(ship,0,y);
    const scale=Math.cos(a*8);
    each(blade,(x,v,c)=>dot(x,39+y+Math.round((v-39)*scale),c));
    paint(cap,0,y);
    return canvas;
  };
})();
return airship_iso;
},
function(){
const waterfall_iso = (() => {
  // 岩間の滝　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", W: "#fffefd", b: "#2a56ae", c: "#258ee8",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55",
    Z: "#10959a", d: "#64ceff", n: "#bcf4ff", Q: "#0b5263"
  };
  const cliff = { x: -2, y: 0, rows: [
    "..............................KKK..............................",
    "............................KKDDDKKKK.........KKK..............",
    "..........................KKDDDDDDDDDKKK....KKLUAKK............",
    "........................KKDDDDSSccDDDDDDKKKKLLULLUAKK..........",
    "......................KKDDDDSSccddcccbDDDKKLUUUUULLUAKK........",
    "....................KKDDDDSSSnnnnZZZdccccbLUUUUUUUUUUUAKK......",
    "............KKK...KKDDDDSSSnnZZdddddddddcccbbUUUUUUUUUUUBK.....",
    "..........KKLUAKKKDDDDSSSnnZZdddddddndddddcbbUUUUUUUUUUUUK.....",
    ".........KLLULLUAKKDSSSScZZdddddddWWWWWWddcbbUUUUUUUUUNNNK.....",
    ".......KKLUUUUULLUAKKScZZdddddddWWnndddddccbbUUUUUUNNNNNNK.....",
    ".....KKULUUUUUUUUUUUAZZcdddddWWWnnnddddddccbbUUUUUNNNNVNBK.....",
    "...KKULLUUUUUUUUUUUcZccddddWWnnnnndddddddccbbUUUUNNNNNNNBK.....",
    "..KUULUUUUUUUUUUUUcccdddWWWnnnnnnndddddddccbbUUNNNNSSNNNBK.....",
    "..KNUUUUUUUUUUUUUUccddWWdnnnnnnnndddddddcccbbNNNNNSSSSSBBK.....",
    "..KBNNUUUUUUUUUUUUccWWdnnnnnnnnnddddddddccbbbNNNNSSSSSBBBK.....",
    "..KBNNNUUUUUUUUUUNccddnnnnnnnnndddddddddccbbbBNNSSSSSSBBBK.....",
    "..KBNNNNNUUNUUUNNNccddnnnnnnndddddddddddccbbBBNSSSSSSSBBBK.....",
    "..KBBBDNNNNNUNNNNScccddnnnnndddddddddddcccbbBBASSSSSSSBBBK.....",
    "..KBBBBDBBBNNNNNSScccddnnnnndddddddddddcccbbBBASSSSSKKBBBK.....",
    "..KBBBBBDBBNNNNSSScccddnnnnndddddddddddcccbbBBASSSKKLUKKBK.....",
    "..KBBBBBDBBBNNSSSScccddnnnnndddddddddddcccbBBBASKKULULLUKK.....",
    "..KBBBBBDBBBNSSSSSbccdddnnnndddddddddddcccbBBBKKULLUUUULLUKK...",
    "..KBBBBBDBBBASSSSSbccdddnnnddddddddddddcccbBBKUULUUUUUUUUUUUK..",
    "..KBBBBKKBBBASSSSSbccdddnnnddddddddddddccccBBKNUUUUUUUUUUUUNK..",
    "..KBBKKAAKKBASSSSbbcccddnnndddddddddddcccccbBKBNNUUUUUUUUNNNK..",
    "..KKKAAAAAAKKKKKSbbcccddnnndddddddddddcccccbBKBNNNUUUUUNNNNBK..",
    ".KKAAAAAAAAAKLUAKbbcccdnnnndddddddddddcccccbBKBBBNNUUNNNNSNBK..",
    "KSAAAAAAAAKKLULLUbbcccdnnnndddddddddddcccccbBKBBBBDNNNNNSBBBK..",
    "KBSSAAAAKKLLUUUULbbcccdnnnndddddddddddcccccbBKBBBBBNNNNSSBBBK..",
    "KBBBAAKKULUUUUUUUbbcccdnnnndddddddddddccccccBKBBBBBDNNSSSBBBK..",
    "KBBBBKAAAAUUUUUUUbbccddnnndddddddddddddcccccbKBBBBBKKSSSBBBBK..",
    "KBBBDKNUUUUUUUUUUbcccddnnndddddddddddddcccccbKBBBKKAAKKSBBBBK..",
    "KBBBBKBNNUUUUUUUUbcccdnnnndddddddddddddcccccbKBKKAAAAAAKKBBBK..",
    "KBBBBKBNNNUUUUUUNbcccdnnnnddddddddddddddcccccbKAAAAAAAAAAKKBK..",
    "KBBBBKBBBNNNUUNNNbcccdnnnnddddddddddddddcccccbAAAAAAAAAAAABKK..",
    "KBBBBKBBBBDBNNNNNccccdnnndddddddddddddddccccccbAAAAAAAAASBBKK..",
    "KBBBBKBKKBBDNNNNbcccddnnndddddddddddddddccccccbbAAAAAASSSBBKK..",
    "KDBBBKKAAKKDBNNSbcccddnndddddddddddddddddccccccbSAAASSSSBBBKK..",
    "KDDKKAAAAAAKKNSbccccdnnndddddddddddddddddccccccbbSSSSDSBBBBKQQ.",
    ".KKSAAAAAAABBKbbccccdnnddddddddddddddddddcccccccbBASSDBBBBBKbQQ",
    ".QKBSSAAABBBBKbbccccdnndddddddddddddddddddccccbbbbASSDBBBBBKbQQ",
    ".QKBBBSBBBBBBbbbccccdnddddddddddddddddddddccbbbbDDASDBBBBBBKbQQ",
    ".QKDBBDASBBBbbbccccdddddddddddddddddddccccbbbbbBDBDDSSDDBBBKbQQ",
    "QQKDDDBDSDDBbbbccccddddddddddddccccccccbbbbbbDDDDBASDDDDKKKbQQ.",
    "QQQKDDDDDDDbbbbbbbbddddccccccccccccccbbbbbbbcKKDDDDDDDKKbbbbQQ.",
    "QQQcKKDDDKKcKKKbbbbbbbbbbbbbbccccccbbbbbbbcccccKKDDDKKbbbbbbQQ.",
    "QQQbccKKKccccccccccccbbbbbbbbbbbbbbbbbbbbccccccccKKKcbbbbbQQQ..",
    "QQQddccccccccccccccccccccccbbbbbbbbbbbbccccccccccccbbbbbQQQQ...",
    ".QQbcddccccccccccccccccccccccccccbbbbcccccccddcccbbbbbQQQQ.....",
    ".QQbbbcdddcccccccccccccccccccccccccccccccdddccbbbbbbQQQQ.......",
    "..QbbbbbccddccccccccccccccccccccccccccdddcccbbbbbbQQQQ.........",
    "..QQQbbbbbccdddddccccccccccccccccccdddcccbbbbbbbQQQQ...........",
    "...QQQQQbbbbbccccddddddcccccccdddddccccbbbbbbQQQQ..............",
    ".....QQQQQQbbbbccccccccdddddddccccccbbbbbbQQQQQ................",
    ".......QQQQQZZbbbcccccccccccccccccbbbbbQQQQQQ..................",
    "..........QQQQZZZbbbbbbbbbbbbbbbbbbQQQQQQQ.....................",
    "............QQQQQZZZbbbbbbbbbbbbQQQQQQQQ.......................",
    "..............QQQQQQZZZZZZZZZQQQQQQQQ..........................",
    ".................QQQQQQQQQQQQQQQQQQ............................",
    "...................QQQQQQQQQQQQQQ.............................."
  ] };
  const spray = { x: 7, y: 34, rows: [
    ".................................WWW.......",
    "..........................WWW..WWWWWWn.....",
    "........................WWWWWWWWWWWWWWn....",
    "....WWW..WWW.ccccccWWWWWWWWWWWWWWWWWWnn....",
    "..WWWWWWWWWWWnWWWWWWWWWWWWWWWWWWWWWWWWWW...",
    "..WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWn..",
    ".WWWWWWWWWWWWWWWWWWWWWWWWWWWWnWWWWWWWWWWnn.",
    ".WWWWWWWWWWWWWWWWWWWWWnWWWWWnnnWWnnWWWWWnn.",
    ".nWWWWWWWWWWWWWWWnWWWWnnWWnnnnnnnnnnWWnnnd.",
    "ccnnnnWWWWWWWWWWWnnnnnnnnnnnnndnnnndnnnndcc",
    ".cnnnnnWWnnnWWWWnnnnnnndnnnndnnnndddddddWc.",
    ".ccWddnWWnnnnnnnnnddddddddnnnddddddddWWWcc.",
    "...ccWWnnWWWnnnnnddddddddddddddddddWWWcc...",
    ".....ccWWdddWWWWWWWWWWWWddddddWWWWWWcc.....",
    "........cccWWWWWWWWWWWWWWWWWWWWWccc........",
    ".............ccccccWWWWWcccccc............."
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
    const t = frame % 36;
    paint(cliff);
    for(let i=0;i<6;i++){
      const top=(t*(i%2?2:3)+i*7)%36;
      for(let j=0;j<11;j++){
        const v=(top+j)%36;
        const x=19+i*3+Math.round((i-2)*v*v/1050);
        const y=14-i+Math.round(v*0.86);
        const c=i%2?"n":"W";
        dot(x,y,c);
        if(j<6)dot(x+1,y,c);
      }
    }
    each(spray,(x,y,c,i,j)=>dot(x+Math.round(Math.sin((j+t)*Math.PI/6)),y+Math.round(Math.cos(t*Math.PI/6)),c));
    for(let i=0;i<5;i++){
      const u=((t+i*7)%12)/12;
      disc("W",Math.round(12+8*i+(i-2)*3*u),38-i-Math.round(8*Math.sin(u*Math.PI)),1);
    }
    return canvas;
  };
})();
return waterfall_iso;
},
function(){
const chalkboard_iso = (() => {
  // 授業の黒板　84コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", V: "#154336", N: "#237942",
    T: "#ea9647", I: "#ffdf9e", J: "#aa5128"
  };
  const board = { x: -1, y: -3, rows: [
    ".................................................KKKK.........",
    "...............................................KKHHIIK........",
    "............................................KKKHHIIJJJK.......",
    "..........................................KKHHIIIJJJHHHK......",
    ".......................................KKKHHIIJJJJHHTTHK......",
    ".....................................KKHHIIIJJJHHHIITTHK......",
    "..................................KKKHHIIJJJJHHIIIIITTHK......",
    "................................KKHHIIIJJJHHHIIIIIHHTTHK......",
    ".............................KKKHHIIJJJJHHIIIIIHHHVHTTHK......",
    "...........................KKHHIIIJJJHHHIIIIIHHVVVVHTTHK......",
    "........................KKKHHIIJJJJHHIIIIIHHHVVVVVNHTTHK......",
    "......................KKHHIIIJJJHHHIIIIIHHVVVVVNNNNHTTHK......",
    "...................KKKHHIIJJJJHHIIIIIHHHVVVVVNNNNNNHTTHK......",
    ".................KKHHIIIJJJHHHIIIIIHHVVVVVNNNNNNNNNHTTHK......",
    "..............KKKHHIIJJJJHHIIIIIHHHVVVVVNNNNNNNNNNNHTTHK......",
    "............KKHHIIIJJJHHHIIIIIHHVVVVVNNNNNNNNNNNNNNHTTHK......",
    ".........KKKHHIIJJJJHHIIIIIHHHVVVVVNNNNNNNNNNNNNNNNHTTHK......",
    ".......KKHHIIIJJJHHHIIIIIHHVVVVVNNNNNNNNNNNNNNNNNNNHTTHK......",
    "....KKKHHIIJJJJHHIIIIIHHHVVVVVNNNNNNNNNNNNNNNNNNNNNHTTHK......",
    "..KKHHIIIJJJHHHIIIIIHHVVVVVNNNNNNNNNNNNNNNNNNNNNNNNHTTHK......",
    ".KHHIIJJJJHHIIIIIHHHVVVVVNNNNNNNNNNNNNNNNNNNNNNNNNNHTTHK......",
    "KHIIJJJHHHIIIIIHHVVVVVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNHTTHK......",
    "KHJJJHHIIIIIHHHVVVVVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNHTTHK......",
    "KHJJHIIIIIHHVVVVVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNHTTHK......",
    "KHJJHIIHHHVVVVVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNHTTHK......",
    "KHJJHIIHVVVVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNHTTHK......",
    "KHJJHIIHVVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNHTTHK......",
    "KHJJHIIHVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNHTTHK......",
    "KHJJHIIHVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNHTTHK......",
    "KHJJHIIHVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNHTTHK......",
    "KHJJHIIHVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNHTTHK......",
    "KHJJHIIHVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNHTTHK......",
    "KHJJHIIHVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNHTTHK......",
    "KHJJHIIHVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNHTTHK......",
    "KHJJHIIHVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNHTKKK......",
    "KHJJHIIHVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNKKHHK......",
    "KHJJHIIHVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNKKKHHJJHK.....",
    "KHJJHIIHVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNKKHHHJJJJHHKK...",
    "KHJJHIIHVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNKKKHHJJJJJTTJJHHK..",
    "KHJJHIIHVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNKKHHHJJJJJTTTTTTJJHK.",
    "KHJJHIIHVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNKKKHHJJJJJTTTTTTTTTTIIJK",
    "KHJJHIIHVNNNNNNNNNNNNNNNNNNNNNNNNNNNKKHHHJJJJTTTTTTTTTTTIIJHHK",
    "KHJJHIIHVNNNNNNNNNNNNNNNNNNNNNNNNKKKHHHJJJJTTTTTTTTTTIIIJHHHHK",
    "KHJJHIIHVNNNNNNNNNNNNNNNNNNNNNNKKHHHJJJJTTTTTTTTTTTIIJHHHHHHHK",
    "KHJJHIIHVNNNNNNNNNNNNNNNNNNNKKKHHHJJJJTTTTTTTTTTIIIJHHHHHHHKK.",
    "KHJJHIIHVNNNNNNNNNNNNNNNNNKKHHHJJJJTTTTTTTTTTTIIJHHHHHHHHKK...",
    "KHJJHIIHVNNNNNNNNNNNNNNKKKHHHJJJJTTTTTTTTTTIIIJHHHHHHHKKK.....",
    "KHJJHIIHVNNNNNNNNNNNNKKHHHJJJJTTTTTTTTTTTIIJHHHHHHHHKK........",
    "KHJJHIIHVNNNNNNNNNKKKHHHJJJTTTTTTTTTTTIIIJHHHHHHHKKK..........",
    "KHJJHIIHVNNNNNNNKKHHHJJJJTTTTTTTTTTTIIJHHHHHHHHKK.............",
    "KHJJHIIHVNNNNKKKHHHJJJTTTTTTTTTTTIIIJHHHHHHHKKK...............",
    "KHJJHIIHVNNKKHHHHJJJTTTTTTTTTTTIIJHHHHHHHHKK..................",
    "KHJJHIIHKKKHHHJJJTTTTTTTTTTTIIIJHHHHHHHKKK....................",
    "KHJJHIKKHHHHJJJTTTTTTTTTTTIIJHHHHHHHHKK.......................",
    "KHJJKKHHHJJJTTTTTTTTTTTIIIJHHHHHHHKKK.........................",
    "KHJKHHHJJTTTTTTTTTTTTIIJHHHHHHHHKK............................",
    "KHJKHJJTTTTTTTTTTTIIIJHHHHHHHKKK..............................",
    "KHJKJTTTTTTTTTTTIIJHHHHHHHHKK.................................",
    ".KJKHJJTTTTTTIIIJHHHHHHHKKK...................................",
    "..KKHHHJJTTIIJHHHHHHHHKK......................................",
    "...KHHHHHIIJHHHHHHHKKK........................................",
    "....KHHHHHHHHHHHHKK...........................................",
    ".....KKHHHHHHHKKK.............................................",
    ".......KKHHHKK................................................",
    ".........KKK.................................................."
  ] };
  const eraser = { x: -6, y: -12, rows: [
    "....KKKK.....",
    "..KKOOAAKK...",
    ".KOIIIOOAAKK.",
    "KIIOOOIIIOAAK",
    "KHGOOOOOOAAAK",
    "KHGYGGOOAAAAK",
    "KHGYGGGGAACAK",
    "KHGYGGGGAACAK",
    "KHGYGGGGAACAK",
    "KHGYGGGGAACAK",
    "KHGYGGGGAACAK",
    "KHGYGGGGAACAK",
    "KHGYGGGGAACAK",
    "KHGYGGGGAACAK",
    "KHGYGGGGAACAK",
    "KHGYGGGGAACAK",
    "KHGYGGGGAACAK",
    "KHGYGGGGAACAK",
    "KHGGGGGGAACDK",
    "KHGGGGGGDDDDK",
    "KHHHHGGGDDKK.",
    ".KKHHHHHKK...",
    "...KKKHHK....",
    "......KK....."
  ] };
  const chalk = { x: -2, y: -11, rows: [
    ".........KKK..",
    "........KSSSK.",
    ".......KSCSSDK",
    "......KSCSSSDK",
    ".....KSCSWSDDK",
    "....KDCSWSDDK.",
    "....KSCWSDDK..",
    "...KSCWSSDK...",
    "..KSCWSSDDK...",
    ".KSCWSSDDK....",
    "KCCCSSDDK.....",
    "KCCCSDDK......",
    "KCCCDDK.......",
    ".KDDDK........",
    "..KKK........."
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
    const t = frame % 84;
    paint(board);
    const k=(t+39)%84;
    const path=[[25,8],[33,29],[14,16],[37,16],[20,29],[25,8]];
    const swipe=Math.min(29,Math.max(0,(k-54)*2));
    for(let j=0;j<=Math.min(120,3*k);j++){
      const seg=Math.min(4,Math.floor(j/24)),u=j/24-seg;
      const x=Math.round(path[seg][0]*(1-u)+path[seg+1][0]*u);
      const y=Math.round(path[seg][1]*(1-u)+path[seg+1][1]*u);
      const v=20+y-Math.ceil(x*.4)+Math.round((x-25)*0.18);
      if(x>=swipe+12){
        dot(x+3,v,"W");dot(x+3,v+1,j%7?"W":"C");
        if(j%4===0)dot(x+4,v,"C");
      }
      if(j===3*k)paint(chalk,x+3,v);
    }
    let u=0,x=10+swipe,y=19;
    if(k<54){
      u=Math.min(1,(54-k)/5);
      x=10+Math.round(3*u);
      y+=Math.round(15*u);
    }else if(k<=69){
      y+=Math.round(3*Math.sin((k-54)*Math.PI/3));
    }else{
      u=Math.min(1,(k-69)/12);
      x=39-Math.round(26*u);
      y+=Math.round(15*u);
    }
    turn(eraser,0,0,u*68,x+3,20+y-Math.ceil(x*.4),true);
    return canvas;
  };
})();
return chalkboard_iso;
},
function(){
const levelstairs_iso = (() => {
  // 階段を上がる　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", V: "#154336",
    U: "#4db349", L: "#adec55", J: "#aa5128"
  };
  const steps = { x: -1, y: 6, rows: [
    "..........................................KK...................",
    "........................................KKWAKK.................",
    "......................................KKWWAWWAKK...............",
    "....................................KKWWAAAAAWWAKK.............",
    "..................................KKWWAAAAAAAAAWWAKK...........",
    "................................KKWWAAAAAAAAAAAAAWWAKK.........",
    "..............................KKWWAAAAAAAAAAAAAAAAAWWAKK.......",
    ".............................KWWAAAAAAAAAAAAAAAAAAAAAWWAKK.....",
    "............................KWAAAACAAAAAAAAAAAAAAAAAAACWWAKK...",
    "............................KBCCAAACCAAAAAAAAAAAAAAACCAAAWWAKK.",
    "............................KBSBCCAAACCAAAAAAAAAAACCAAAAAAAWWCK",
    "............................KBBSSBCCAAACCAAAAAAACCAAAAAAAAACBSK",
    "............................KBBBBSSBCCAAACCAAACCAAAAAAAAACBBSSK",
    "............................KKBBBBBSSBCCAAACCCAAAAAAAAACBBSSSSK",
    "..........................KKWAKKBBBBBSSBCCAAAAAAAAAAACBBSSDSSSK",
    "........................KKWWAWWAKKBBBBBSSBCCAAAAAAACBBSSSSDSSSK",
    "......................KKWWAAAAAWWAKKBBBSBSSBCCAAACBBSSSASSDSBSK",
    "....................KKWWAAAAAAAAAWWAKKBSBBBSSBCCCBSSSAASSSBBSSK",
    "..................KKWWAAAAAAAAAAAAAWWAKKBBBBBSSASSSAASSSBBDSSSK",
    "................KKWWAAAAAAAAAAAAAAAAAWWAKKBBBBBASAASSSBBSSDSSSK",
    "...............KWWAAAAAAAAAAAAAAAAAAAAAWWAKKBBBAASSSBBSSSSDSSSK",
    "..............KWAAAACAAAAAAAAAAAAAAAAAAACWWAKKBASSBBSSSSSSDSSSK",
    "..............KBCCAAACCAAAAAAAAAAAAAAACCAAAWWAKKBBSSSSSSSSDSBSK",
    "..............KBSBCCAAACCAAAAAAAAAAACCAAAAAAAWWCKSSSSSSSSSBBSSK",
    "..............KBBSSBCCAAACCAAAAAAACCAAAAAAAAACBSKSSSSSSSBBDSSSK",
    "..............KBBBBSSBCCAAACCAAACCAAAAAAAAACBBSSKSSSSSBBSSDSSSK",
    "..............KKBBBBBSSBCCAAACCCAAAAAAAAACBBSSSSKSSSBBSSSSDSSSK",
    "............KKWAKKBBBBBSSBCCAAAAAAAAAAACBBSSDSSSKSBBSSSSSSDSSSK",
    "..........KKWWAWWAKKBBBBBSSBCCAAAAAAACBBSSSSDSSSKBSSSSSSSSDSSSK",
    "........KKWWAAAAAWWAKKBBBSBSSBCCAAACBBSSSASSDSBSKSSSSSSSSSDSSSK",
    "......KKWWAAAAAAAAAWWAKKBSBBBSSBCCCBSSSAASSSBBSSKSSSSSSSSSDSSDK",
    "....KKWWAAAAAAAAAAAAAWWAKKBBBBBSSASSSAASSSBBDSSSKSSSSSSSSSDDDDK",
    "..KKWWAAAAAAAAAAAAAAAAAWWAKKBBBBBASAASSSBBSSDSSSKSSSSSSSSDDDDK.",
    ".KWWAAAAAAAAAAAAAAAAAAAAAWWAKKBBBAASSSBBSSSSDSSSKSSSSSSDDDDKK..",
    "KWAAAACAAAAAAAAAAAAAAAAAAACWWAKKBASSBBSSSSSSDSSSKSSSSDDDDKK....",
    "KBCCAAACCAAAAAAAAAAAAAAACCAAAWWAKKBBSSSSSSSSDSSSKSSDDDDKK......",
    "KBSBCCAAACCAAAAAAAAAAACCAAAAAAAWWCKSSSSSSSSSDSSSKDDDDKK........",
    "KBBSSBCCAAACCAAAAAAACCAAAAAAAAACBSKSSSSSSSSSDSSDKDDKK..........",
    "KBBBBSSBCCAAACCAAACCAAAAAAAAACBBSSKSSSSSSSSSDDDDKKK............",
    "KBBBBBBSSBCCAAACCCAAAAAAAAACBBSSSSKSSSSSSSSDDDDKK..............",
    "KBBBBBBBBSSBCCAAAAAAAAAAACBBSSDSSSKSSSSSSDDDDKK................",
    "KBBBBBBBBBBSSBCCAAAAAAACBBSSSSDSSSKSSSSDDDDKK..................",
    "KDBBBBBBBBBSBSSBCCAAACBBSSSASSDSSSKSSDDDDKK....................",
    "KDDDBBBBBBBSBBBSSBCCCBSSSAASSSDSSSKDDDDKK......................",
    ".KDDDDBBBBBSBBBBBSSASSSAASSSSSDSSDKDDKK........................",
    "..KKDDDDBBBBBBBBBBBASAASSSSSSSDDDDKKK..........................",
    "....KKDDDDBBBBBBBBBAASSSSSSSSDDDDKK............................",
    "......KKDDDDBBBBBBBASSSSSSSDDDDKK..............................",
    "........KKDDDDBBBBBASSSSSDDDDKK................................",
    "..........KKDDDDBBBASSSDDDDKK..................................",
    "............KKDDDDBASDDDDKK....................................",
    "..............KKDDDDDDDKK......................................",
    "................KKDDDKK........................................",
    "..................KKK.........................................."
  ] };
  const print = { x: 5, y: 27, rows: [
    ".......KKKKKKK.......",
    ".....KKYYYYYYYKK.....",
    "...KKYYOOOOWWOYYKK...",
    "..KYYOOGGGGWWGHOYYK..",
    "..KYOGGGGGGHHGWWOYK..",
    ".KYOGGGGWWWWGGWWGOYK.",
    ".KOGGGGWWWWWHGHHGGOK.",
    "KYOGGGWWWWWWHGGWWGOYK",
    "KGOGGHWWWWWHHGGHHGOGK",
    "KGOGGWWWWWWHGGGGGGOGK",
    "KOOGHWWWWWHHGGGGGGOHK",
    "KJGOHWWWWHHGGGGGGOGHK",
    "KJOGHHHHHHGGGGGGOGHHK",
    ".KJGGHHHGGGGGGOOGGHK.",
    ".KJGGGGOOOOOOOGGJJHK.",
    "..KOOGGGGGGGGGOOHHK..",
    "..KOOOOGGGGGGOJJHHK..",
    "...KKOOOOOOOOJJJKK...",
    ".....KKOOOOOOJKK.....",
    ".......KKKKKKK......."
  ] };
  const up = { x: 10, y: -1, rows: [
    "..............K............",
    "............KKYK...........",
    "...........KVYLYKK.........",
    "..........KVYLLUYYK........",
    ".........KVYLLLUUUYK.......",
    ".......KKYYLLLLUUUUUK......",
    "......KVYLLLLLLUUUUUUK.....",
    ".....KVYLLLLLLLUUUUUUUKK...",
    "....KVYLLLLLLLLUUUUUUUUVK..",
    "...KVVLLLLLLLLLUUUUUUUUUVK.",
    "..KVVLLLVVLLLLLUUUVVVVVVVVK",
    ".KVVVVVVVVLLLLLUUUVVVVVVVK.",
    "KVVVVVVVVVLLLLLUUUVVVVKKK..",
    ".KKKKKKVVVLLLLLUUUVVKK.....",
    "......KVVVLLLLLUUUVVK......",
    "......KVVVLLLLLUUUVVK......",
    "......KVVVLLLLLUUUVVK......",
    "......KVVVLLLLLUUUVVK......",
    "......KVVVVVVVVVVVVVK......",
    "......KVVVVVVVVVVVVVK......",
    "......KVVVVVVVVVVVVK.......",
    ".......KKKKKKKKKKKK........"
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
    paint(steps);
    const k=(t+27)%60;
    const step=Math.min(2,Math.max(0,(k-5)/12));
    const u=Math.max(0,Math.min(1,(k-43)/15));
    const x=Math.round(14*step-28*u);
    const y=Math.round(-13*step-6*Math.abs(Math.sin(step*Math.PI))+26*u-12*Math.sin(u*Math.PI));
    paint(print,x,y);
    if(k>=29&&k<=43){
      paint(up,-2,Math.round(4-7*Math.sin((k-29)*Math.PI/14)));
      if(k>31&&k<39)star(50,2,2,"W");
    }
    return canvas;
  };
})();
return levelstairs_iso;
},
function(){
const basket_iso = (() => {
  // 買い物かごに追加　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", S: "#8893b6", C: "#daeaff",
    W: "#fffefd", R: "#f43c49", E: "#bf1c39", M: "#7e1933",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", b: "#2a56ae", a: "#202e63", c: "#258ee8",
    d: "#64ceff", I: "#ffdf9e"
  };
  const back = { x: 0, y: 12, rows: [
    "...................................KKKKK.....................",
    ".................................KKEEPEEKK...................",
    "...............................KKEEPPEPPEEKK.................",
    ".............................KKEEPPEEEEEPPEEKK...............",
    "...........................KKEEPPEEEEEEEEEPPEEKK.............",
    ".........................KKEEPPEEEEEEEEEEEEEPPEEKK...........",
    ".......................KKEEPPEEEEEEEEEEEEEEEEEPPEEKK.........",
    ".....................KKEEPPEEEEEEEEEEEMEEEEEEEEEPPEEKK.......",
    "...................KKEEPPEEEEEEEEEEEMMMMMEEEEEEEEEPPEEKK.....",
    ".................KKEEPPEEEEEEEEEEEMMMMMMMMMEEEEEEEEEPPEEKK...",
    "...............KKEEPPEEEEEEEEEEEMMMMMMMMMMMMMEEEEEEEEEPPEEKK.",
    ".............KKEEPPEEEEEEEEEEEMMMMMMMMMMMMMMMMMEEEEEEEEEPPEEK",
    "...........KKEEPPEEEEEEEEEEEMMMMMMMMMMMMMMMMMMMMMEEEEEEEEEPEK",
    ".........KKEEPPEEEEEEEEEEEMMMMMMMMMMMMMMMMMMMMMMMMMEEEEEEEEMK",
    ".......KKEEPPEEEEEEEEEEEMMMMMMMMMMMMMMMMMMMMMMMMMMMMMEEEEEEK.",
    ".....KKEEPPEEEEEEEEEEEMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMEEEMK.",
    "...KKEEPPEEEEEEEEEEEMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMEMK.",
    ".KKEEPPEEEEEEEEEEEMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK.",
    "KEEPPEEEEEEEEEEEMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK..",
    "KPPEEEEEEEEEEEMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK..",
    "KMEEEEEEEEEEMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK..",
    ".KMEEEEEEEMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK..",
    ".KMEEEEEMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK..",
    ".KMMEEMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK...",
    ".KMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK...",
    ".KMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK...",
    ".KMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK...",
    "..KMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK....",
    "..KMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK....",
    "..KMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK....",
    "..KMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKK.....",
    "..KMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKK.......",
    "..KMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKK.........",
    "...KMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKK...........",
    "...KMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKK.............",
    "...KMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKK...............",
    "....KKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKK.................",
    "......KKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKK...................",
    "........KKMMMMMMMMMMMMMMMMMMMMMMMMMMMKKK.....................",
    "..........KKMMMMMMMMMMMMMMMMMMMMMMMKK........................",
    "............KKMMMMMMMMMMMMMMMMMMMKK..........................",
    "..............KKMMMMMMMMMMMMMMMKK............................",
    "................KKMMMMMMMMMMMKK..............................",
    "..................KKMMMMMMMKK................................",
    "....................KKMMMKK..................................",
    "......................KKK...................................."
  ] };
  const basket = { x: -2, y: 20, rows: [
    "............................................................KK..",
    "..........................................................KKHHK.",
    "........................................................KKHHRRHK",
    "......................................................KKHHRRPPHK",
    "....................................................KKHHRRPPRRHK",
    "..................................................KKHHRRPPRRRRHK",
    "................................................KKHHRRPPRRRRMMHK",
    "..K...........................................KKHHRRPPRRRRMMMMHK",
    ".KHKK.......................................KKHHRRPPRRRRMMMMHHK.",
    "KHRHHKK...................................KKHHRRPPRRRRMMMMHHMK..",
    "KHPRRHHKK...............................KKHHRRPPRRRRMMMMHHKRK...",
    "KHRPPRRHHKK...........................KKHHRRPPRRRRMMMMHHKKKMK...",
    "KHRRRPPRRHHKK.......................KKHHRRPPRRRRMMMMHHRRK.KMK...",
    "KHMRRRRPPRRHHKK...................KKHHRRPPRRRRMMMMHHKKRK..KMK...",
    "KHMMMRRRRPPRRHHKK...............KKHHRRPPRRRRMMMMHHRK.KRK..KMK...",
    ".KHMMMMRRRRPPRRHHKK...........KKHHRRPPRRRRMMMMHHRRRK.KRK.KMMK...",
    "..KHHMMMMRRRRPPRRHHKK.......KKHHRRPPRRRRMMMMHHKKRRK..KRK.KMK....",
    "...KMHHMMMMRRRRPPRRHHKK...KKHHRRPPRRRRMMMMHHRK.KRRK..KRK.KMK....",
    "...KMMEHHMMMMRRRRPPRRHHKKKHHRRPPRRRRMMMMHHRRRK.KRRK.KRRKKKMK....",
    "....KMEEKHHMMMMRRRRPPRRHHHRRPPRRRRMMMMHHKKRRK..KRRK.KRRRRMMK....",
    "....KMEEKKKHHMMMMRRRRPPRRRPPRRRRMMMMHHRK.KRRK..KRRK.KRRRRMMK....",
    "....KMEEK..KEHHMMMMRRRRPPPRRRRMMMMHHRRRK.KRRK.KRRRKKRRRREMK.....",
    "....KMMEK..KEEKHHMMMMRRRRRRRMMMMHHKKRRK..KRRK.KRRRRRRREMMMK.....",
    ".....KMEEK.KEEKKKHHMMMMRRRMMMMHHRK.KRRK..KRRK.KRRRRREMMMMMK.....",
    ".....KMEEK.KEEK..KEHHMMMMMMMHHRRRK.KRRK.KRRRKKRRRREMMMMMKK......",
    ".....KMEEK.KEEK..KEEKHHMMMHHKKRRK..KRRK.KRRRRRRREMMMMMKK........",
    ".....KMMEKKKEEEK.KEEKKKHHHRK.KRRK..KRRK.KRRRRREMMMMMKK..........",
    "......KMEREEEEEK.KEEK..KEPRK.KRRK.KRRRKKRRRREMMMMMKK............",
    "......KMHMRREEEK.KEEK..KEPK..KRRK.KRRRRRRREMMMMMKK..............",
    "......KMMHHMRREKKKEEEK.KEPK..KRRK.KRRRRRMMMMMMKK................",
    ".......KKMMHHMRREEEEEK.KEPK.KRRRKKRRRRMMMMMMKK..................",
    ".........KKMMHHMRREEEK.KEPK.KRRRRRRRMMMMMMKK....................",
    "...........KKMMHHMRREKKKEEK.KRRRRRMMMMMMKK......................",
    ".............KKMMHHMRREEEEKKRRRRMMMMMMKK........................",
    "...............KKMMHHMRREERRRRMMMMMMKK..........................",
    ".................KKMMHHMRRPRMMMMMMKK............................",
    "...................KKMMHHMMMMMMMKK..............................",
    ".....................KKMMMMMMMKK................................",
    ".......................KKMMMKK..................................",
    ".........................KKK...................................."
  ] };
  const pin = { x: 6, y: 26, rows: [
    ".........................................KKK....",
    "........................................KYYGK...",
    ".......................................KYYYYGK..",
    "......................................KYYYYYGOK.",
    "......................................KYYYYGGOK.",
    ".....................................KGYYYGGGOHK",
    "....KKK...............................KGGGGGOOK.",
    "...KYYGK..............................KOGGOOOHK.",
    "..KYYYYGK..............................KOOOHHK..",
    ".KYYYYYGOK..............................KHHHK...",
    ".KYYYYGGOK...............................KKK....",
    "KGYYYGGGOHK.....................................",
    ".KGGGGGOOK......................................",
    ".KOGGOOOHK......................................",
    "..KOOOHHK.......................................",
    "...KHHHK........................................",
    "....KKK........................................."
  ] };
  const parcel = { x: 17, y: 2, rows: [
    "...............K...........",
    ".............KKdKK.........",
    "...........KKdddddKK.......",
    ".........KKdddddddddKK.....",
    ".......KKCddddddddddddKK...",
    ".....KKWCCCCddddddddddddKK.",
    "...KKCCCWWCCCCddddddddddddK",
    ".KKdddCCCCWWCCCCdddddddddcK",
    "KdddddddCCCCWWCCCCdddddcccK",
    "KbddddddddCCCCWWCCCCdcccccK",
    "KbbbddddddddCCCCWCCCccccccK",
    "KbIbbbddddddddCCWCCCccccccK",
    "KbIGIbbbdddddddCWCCCccccccK",
    "KbIIGGIbbbdddccCWCCCccccccK",
    "KbIIIIGGIbbdcccCWCCCccccccK",
    "KbIIIIIIIbbdcccCWCCCccccccK",
    "KbbIIIIIIbbdcccCWCCCccccccK",
    "KbbbbIIIIbbdcccCWCCCccccccK",
    "KbbbbbbIIbbdcccCWCCCcccccaK",
    "KbbbbbbbbbbdcccCWCCCcccaaaK",
    "KabbbbbbbbbdcccCWCCCcaaaaK.",
    "KaaabbbbbbbdcccCWCCCaaaKK..",
    ".KaaaabbbbbdcccCCCCaaKK....",
    "..KKaaaabbbdcccCCaaKK......",
    "....KKaaaabdcaaaaKK........",
    "......KKaaaaaaaKK..........",
    "........KKaaaKK............",
    "..........KKK.............."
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
    const t = frame % 60;
    const k=(t+13)%60;
    const u=Math.max(0,Math.min(1,(k-9)/13));
    const lift=Math.max(0,Math.min(1,(k-42)/14));
    const y=Math.round(-6+25*u*u-25*lift);
    const fold=Math.min(1,Math.max(0,(k-20)/9),Math.max(0,(54-k)/10));
    const bounce=k>=22&&k<30?Math.round(2*Math.sin((k-22)*Math.PI/4)):0;
    paint(back,0,bounce);
    paint(parcel,0,y+1+bounce);
    paint(basket,0,bounce);
    for(const dir of [-1,1]){
      const px=dir===-1?11:48,py=(dir===-1?37:31)+bounce;
      const h=dir===-1?23:17;
      const x=29+dir*4+Math.round(0.88*dir*h*fold);
      const v=py-Math.round(h*(1-0.8*fold));
      for(let i=0;i<4;i++){
        const color=["K","D","S","C"][i],w=6-i*2;
        const radius=Math.max(0,3-i);
        for(let j=0;j<=24;j++){
          const X=Math.round(px+(x-px)*j/24),Y=Math.round(py+(v-py)*j/24);
          disc(color,X,Y-(i===3?1:0),radius);
        }
        line(color,x-radius,v-radius,x-dir*6-radius,v-radius,Math.max(1,w+1));
      }
    }
    paint(pin,0,bounce);
    return canvas;
  };
})();
return basket_iso;
}
]);
