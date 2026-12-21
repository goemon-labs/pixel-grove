window.pixelBatch("171-iso",[
function(){
const violinist_iso = (() => {
  // バイオリン奏者　40コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 88;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    C: "#daeaff", W: "#fffefd", R: "#f43c49", M: "#7e1933",
    P: "#ff8980", O: "#ca7026", H: "#733828", s: "#f39964",
    t: "#ffdab3", h: "#512531", I: "#ffdf9e", J: "#aa5128",
    j: "#482333"
  };
  const player = { x: -2, y: -2, rows: [
    "..................KKKKKKK.................................",
    "................KKDDDDJJJKK....KKKKKKK....................",
    "..........KKKKKKDDDDDDDJJJHKKKKDDDDJJJKK..................",
    "........KKDDDDJDDDDDDDJDDJJJJDDDDDDDJJJHK.................",
    ".......KDDDDDDJDDDDDDDDDDDDJJJHDDDDDJJJHHK................",
    "......KDDDDDDDJDDDDDDDDDDDDJJJJHDDDDJJJHHHK...............",
    ".....KJDDDDDDHJJJJJDDDDDDDDJJJJHHDDJJJJHHHK...............",
    ".....KJDDDDDDJJJJJDDDDDDDDDJJJJHHHJJJJHHHHjK..............",
    "....KHJDDDDJJHJJJJDDDDDDDDJJJJHHHHJJJHHHHHjK..............",
    "....KHJJJJJJJJHJHJDOOOOOOOJJJJHHHHjJHHHHHjjK..............",
    "...KKHJJJJJJJJHHHOOJJJJJJJJJJHHHHHjHHHHHHjK...............",
    "..KDDDHJJJJJJHHHHJJJJJJJJJJJHHHHHjjHHHHHjjK...............",
    ".KJDDDHHHHHHHHHHHHJJJJJJJJHHHHHHHHHHHHjjjK................",
    ".KDDDDDHHHHHHHHHHHHHHJHHHHHHHHHHHjHHjjjjK.................",
    "KHJDDDDDHHHHHHHjjjHHHHHHHHHHHHHjjjjjjjjjK.................",
    "KHJJJJJJJJjjjjjjjjjHHHHHHHHHHjjjjjjjjjjjK.................",
    "KHJJJJJJJJHHHHjjjjjjHHHHHHHjjjjjjjjjttjjKK................",
    ".KHJJJJJHHHHHHjjjjjjjjjjjjjjjjjjtttttttjKK................",
    ".KHHHHHHHHHHHjjjjjjjjjjjjjjjjjttttttttttKK................",
    "..KHHHHHHHHjjjjjjjjjjjjjjtjjjtttttttttttKK................",
    "...KJjHHjjjjjjjjjjjjjjjjtjjjtttttttKKtttKK................",
    "...KJJjjjjjjjjjjjjjjjjtttjttttttttKKWKtttK................",
    "...KJJjjjjjjjjjjjjjjjttKKKttttttttKKKKtttK................",
    "...KHJJjjjjjssjjjjjjttKKWWKtttttttKDDKtttK................",
    "...KHJJjjJJssssjjjjjttKKWWKttttttttKKttttK................",
    "...KHHJJJJssssssjjjjttKKKKKttttttttttttttK................",
    "...KHHHJJJssssssjjjtttKDDDKtttttttttttttsK................",
    "....KHHHHJsssssssjjttttKKKttttttttttttttsK................",
    "....KHHHHHssssssssjttttttttttttHttttttttK.................",
    ".....KHHHHssssssssstPPPPPtttHHHttttttttsK.................",
    ".....KjHHHHsssssssttPPPPPtttttttttttttsK..................",
    "......KjjHHHHsssstttttttttttttttttttttsK..................",
    ".......KjjjHHHHssstttttttttttttttttttsK...........KKKKK...",
    "........KjjjjjjjsssttttttttttttKttttsK...........KDDDDDK..",
    "........KKjjjjjjjsssstttttttttKMKtssK...........KBBBBBDDK.",
    "........KDKKjjjjjjKKssstttttKKMMKsKK...........KBBBBBBDDK.",
    "........KBBKKKKKjKRRKKKKKKKKMRRMMKKDKKK.......KBBBBBBBDDDK",
    "........KBBBBKKKKKRRRRRRPPPRRRRMMKDDDDDKK....KBBBBBBBBDDDK",
    ".......KDBBBBBKKKKMRRRRRPPPRRRRMMKBBBBDDDK..KBBBBBBBBBDDDK",
    ".......KBBBBBBBBKKMRRRRRRRRRRRRMMKBBBBBBDDKKKBBBBBBBBDDDK.",
    ".......KBBBBBBBBKKKRRRRRRRMMMMMMMMKBBBBBBDDDBBBBBBBBDDDDK.",
    ".......KBBBBBBBBKKKMRRRRMMKKKKMMMMKBBBBBBBBBBBBBBBBDDDDK..",
    ".......KBBBBBBBBKKKMRRMMKKWWWWKKKKBBBBBBBBBBBBBBBBDDDDK...",
    ".......KBBBBBBBBKKKMMMKKCWWWWWWKKDBBBBBBBBBBBBBBBBDDDK....",
    "......KDBBBBBBBBKKKMKKKCCWDDWWCKKDDDBBBBBBBBBBBBBDDDK.....",
    "......KBBBBBBBBBBKKKKKKCCWDDWWCKKKDDDBBBBBBBBBBBDDDDK.....",
    "......KBBBBBBBBBBBKKKKKKCCWWWWKKKKKDDDDBBBBBBBBDDDDK......",
    "......KBBBBBBBBBBBBKKKKKCCWWWWKKKKDDDDDDDBBBBBDDDDK.......",
    "......KBBBBBBBBBBBBBKKKKKCCDDWKKKKDDDDDDDDDDDDDDDK........",
    "......KBBBBBBBBBBBBBDKKKKCCDDCKKKDDDDDDDKDDDDDDDK.........",
    "......KBBBBBBBBBBBBBDDKKKKCCWCKKKDDDDDDDDKKDDDKK..........",
    ".....KBBBBBBBBBBBBBBBDKKKKCCWCKKDDDDDDDDDK.KKK............",
    ".....KBBBBBBBBBBBBBBBDDKKKKCCKKKDDDDDDDDDDK...............",
    ".....KBBBBBBBBBBBBBBBDDDKKKCCKKDDDDDDDDDDDK...............",
    ".....KDBBBBBBBBBBBBBBBDDDKKKCKKDDDDDDDDDDK................",
    ".....KDDBBBBBBBBBBBBBBDDDKKKKKDDDDDDDDDDK.................",
    ".....KDDDDBBBBBBBBBDDDDDK.KKKKKDDDDDDDDKK.................",
    "....KDDDDDDBBBDDDDDDDDDK.KSKKKBKKKKDDDKBSK................",
    "....KDDDDDDDDDDDDDDDDDDK.KBBKBBBBBBKKKBBBK................",
    "....KDDDDDDDDDDDDDDDDDK..KBBBBBBBBBBBBBBBK................",
    "....KDDDDDDDDDDDDDDDDKSK.KBBBBBBBBBBBBBBDK................",
    ".....KKKKKKKDDDDDDDDKBBSKKDBBBBBBBBBBBDDDK................",
    "........KBBBKKKKKKKKBBBBKKDBBBBBBBBBBBDDDK................",
    "........KBBBBBBBBBBBBBBBK.KBBBBBBBBBDDDDK.................",
    "........KBBBBBBBBBBBBBBDK..KKBBBBBBBDDKK..................",
    "........KDBBBBBBBBBBBDDDK....KKKKKKKKK....................",
    "........KDBBBBBBBBBBBDDDK.................................",
    ".........KBBBBBBBBBDDDDK..................................",
    "..........KKBBBBBBBDDKK...................................",
    "............KKKKKKKKK....................................."
  ] };
  const violin = { x: 23, y: 22, rows: [
    ".................................KK......",
    "...................KKKKK........KHHK.....",
    ".................KKOOOOOKK....KKKHHKKKKK.",
    "................KOOOOOOOOJK..KJJJHHJJJJJK",
    "........KKKKKKKKOOOOOOOOOOJKKKJJJHHJJJJJK",
    ".....KKKOOOOOOJOOOOOOOOOOOJHDDJJJJJJJJJJK",
    "....KOOOOOOOJOOOOOOOOOOODDDDIIJJJJJJjjJJK",
    "...KOOOIIIIOOOOOOOOODDDDDIIIDDJJJJJJjjJJK",
    "..KOOOIOOOOOOOOODDDDDDIIIDttttttDDKKjjKK.",
    ".KOOIIOOHOOOODDDDDIIIIDDDDtttttttK.KjjK..",
    "KOOIOOOOOOOODDDIIIDDDDDDHttttttttsK.KK...",
    "KOOOOOOOHOOIIIIDIDDDHHHHHttttttttsK......",
    "KOOOOOOOHIIODDDIHHHHJHHHHtttttttssK......",
    "KJOOOOOOHHJOHHHHHHHHHHhhhttttttssHK......",
    "KJJOOOOOOjHHHIHHHHHhhhhhKsttttssHHK......",
    ".KJJJJJJJJjjjjjHHHHjjKKK.KsssssHHK.......",
    "..KJJJJJJJJJJHHHHjjjK.....KHHHHHK........",
    "...KHHHHHHHHHHHjjjjK.......KKKKK.........",
    "....KjHHHHHHjjjjjjK......................",
    ".....KKKjjjjjjjKKK.......................",
    "........KKKKKKK.........................."
  ] };
  const bow = { x: 5, y: 10, rows: [
    "............................................K....",
    "...........................................KHK...",
    "..........................................KHHHK..",
    ".........................................KHHHHHK.",
    "........................................KHHHKHHHK",
    "........................................KHHHKIHK.",
    ".......................................KHHHKIKK..",
    "......................................KHHHKKIK...",
    ".....................................KHHHKKIK....",
    "....................................KHHHKKIK.....",
    "....................................KHHHKIK......",
    "...................................KHHHKIK.......",
    "..................................KHHHKKIK.......",
    ".................................KHHHKKIK........",
    "................................KHHHKKIK.........",
    "................................KHHHKIK..........",
    "...............................KHHHKIK...........",
    "..............................KHHHKIK............",
    ".............................KHHHKKIK............",
    ".............................KHHHKIK.............",
    "............................KHHHKIK..............",
    "...........................KHHHKIK...............",
    "..........................KHHHKIK................",
    ".........................KHHHKKIK................",
    ".........................KHHHKIK.................",
    "........................KHHHKIK..................",
    ".......................KHHHKIK...................",
    "...KKKKK..............KHHHKIK....................",
    "..KBBBBBK............KHHHKKIK....................",
    ".KBBBBBBBK........KKKKHHHKIK.....................",
    "KBBBBBBBBBK...KKKKttttsHKIK......................",
    "KBBBBBBBBBBKKKCCCttttttsIK.......................",
    "KBBBBBBBBBBDBWWWtttttttssK.......................",
    "KDBBBBBBBBBBSWWWtttttttssK.......................",
    "KDDBBBBBBBBBSWWWttttttsssK.......................",
    ".KDBBBBBBBBBSWWWsttttsssHK.......................",
    "..KDBBBBBBBBSWWWsssssssHHK.......................",
    "..KDDBBBBBBBSWWWCsssssHHK........................",
    "...KDDBBBBBBSWWWCCHHHHHK.........................",
    "....KDDBBBBBSSCCCSSDDKK..........................",
    ".....KDDDDDDDSSSSSDDK............................",
    "......KDDDDDDDSSSKKK.............................",
    ".......KKKKKDKKKK................................",
    "............K...................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 11, 1, 1);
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
    const t = frame % 40;
    const stroke = Math.sin(t*Math.PI/10);
    paint(player);
    paint(violin);
    paint(bow,Math.round(5*stroke),-Math.round(4*stroke));
    return canvas;
  };
})();
return violinist_iso;
},
function(){
const sandworm_iso = (() => {
  // 砂漠の大口虫　44コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 86;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", E: "#bf1c39", M: "#7e1933", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", q: "#2d1425",
    m: "#981859", h: "#512531", T: "#ea9647", F: "#fff2ce",
    I: "#ffdf9e", J: "#aa5128"
  };
  const body = { x: -1, y: 6, rows: [
    ".....................KKKKKKKKK................",
    ".................KKKKHHHHHHHHHKKKK............",
    "..............KKKHHHHTTTTTTTOOHHHHKKK.........",
    "............KKHHHTTGGGGGTTTTTTTOOOHHHKK.......",
    "...........KHHTTGGGGGGGGGGTTTTTTTOOOJHHK......",
    "..........KHTTGGGGGGGGGGGGGTTTTTTTOOOJJHK.....",
    ".........KHTGGGGGGGGGGGGGGGTTTTTTTOOOOJJHK....",
    "........KHTGTTGGTTTTTTTGGGGTTTTTTTOOOOJJJHK...",
    ".......KHTTGGGTTTTTTTTTTTGGTTTTTTTOOOOJJJHHK..",
    "......KHTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOJJJHHHK.",
    "......KHTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOJJJHHHK.",
    ".....KHOTTTTTTTTTTTTTTTTTTTTTTTTOOOOOJJJJHHhHK",
    ".....KHOTTTTTTTTTTTTTTTTTTTTTTTOOOOOOJJJHHHhHK",
    ".....KHOTTTTTTTTTTTTTTTTTTTTTTOOOOOOJJJJHHHhHK",
    ".....KHOOTTTTTTTTTTTTTTTTTTTTOOOOOJJJJJHHHhhHK",
    ".....KHJOOOTTTTJTTTTTTTTTTTTTOOOOJJJJJHHHhhhHK",
    "....KHTHOOOOOOTJTTTTOOOTTOOOOOOJJJJJJHHHhhhHK.",
    "...KHTGHJOOOOOOJOOOOOHOOOOOOOJJJJJJHHHHhhhhHK.",
    "..KHTTGGHJJOOOJOOOOOOHOOOOJJJJJJJJHHHHhhhhHK..",
    ".KHTTTTTTHJJJJJJOOOOOHJJJJJJJJJHHHHHhhhhhHK...",
    ".KHTTTTTTTHHJJJJJJJJHJJJJJJJHHHHHHHhhhhhHK....",
    "KHOTTTTTTTTHHHHJJJJJHJJJHHHHHHHHhhhhhhhHK.....",
    "KHOTTTTTTTTTHHhHHHHHHHHHHHHHHhhhhhhhhHHHK.....",
    "KHOTTTTTTTTTTTHHHhhhhhhhhhhhhhhhhhHHHHhHK.....",
    "KHOOTTTTTTTTTTTTTHHHHhhhhhhhhhHHHHHHHhhHK.....",
    "KHJOOOTTTTJTTTTTTTTTTHHHHHHHHHJJJHHHhhhHK.....",
    ".KHOOOOOOTJTTTTOOOTTOOOOOOJJJJJJHHHhhhHK......",
    ".KHJOOOOOOJOOOOOHOOOOOOOJJJJJJHHHHhhhhHK......",
    "..KHJJOOOJOOOOOOHOOOOJJJJJJJJHHHHhhhhHHK......",
    "...KHJJJJJJOOOOOHJJJJJJJJJHHHHHhhhhhHHHK......",
    "..KHOHHJJJJJJJJHJJJJJJJHHHHHHHhhhhhHHHhHK.....",
    "..KHOTHHHHJJJJJHJJJHHHHHHHHhhhhhhhHJHHhHK.....",
    "..KHOTTHHhHHHHHHHHHHHHHHhhhhhhhhHHJHHHhHK.....",
    "..KHOOTTTHHHhhhhhhhhhhhhhhhhhHHHJJHHHhhHK.....",
    "..KHJOOOTTTJHHHHhhhhhhhhhHHHHJJJJHHHHhhHHK....",
    "...KHOOOOOOJTTTTHHHHHHHHHOOJJJJJHHHHhhHJHHK...",
    "...KHJOOOOOJOOOOOHOOOOOOOJJJJJJHHHHhhhHJHHHK..",
    "....KHJJOOJOOOOOOHOOOOJJJJJJJHHHHhhhhHJJHHHK..",
    ".....KHJJJJJOOOOOHJJJJJJJJJHHHHHhhhhHJJJHHhHK.",
    "......KHHJJJJJJJHJJJJJJJHHHHHHhhhhhHJJJJHHhHK.",
    ".......KHHHHJJJJHJJJHHHHHHHHhhhhhhHOJJJHHHhHK.",
    "........KHHHHHHHHHHHHHHHHhhhhhhhHHJJJJJHHhhHK.",
    "........KHJHHhhhhhhhhhhhhhhhhhHHOJJJJJHHHhhHK.",
    ".........KHOOHHHHhhhhhhhhhHHHHOOJJJJJHHHhhHK..",
    ".........KHJOOOOJHHHHHHHHHOOOOJJJJJHHHHhhhHK..",
    "..........KHJJOJOOOOOOHOOOOJJJJJJJHHHHhhhHK...",
    "...........KHJJJJJOOOOHJJJJJJJJJHHHHhhhhHK....",
    "............KHJJJJJJJHJJJJJJJHHHHHHhhhhHK.....",
    ".............KHHHHJJJHJJJHHHHHHHhhhhhhHK......",
    "..............KHHHHHHHHHHHHHHhhhhhhhHHK.......",
    "...............KKHHhhhhhhhhhhhhhhhHHKK........",
    ".................KKHHHhhhhhhhhhHHHKK..........",
    "...................KKKHHHHHHHHHKKK............",
    "......................KKKKKKKKK..............."
  ] };
  const gullet = { x: 9, y: -2, rows: [
    "...................KKKKKKKKKKK.......................",
    "................KKKTTTTTTTTTTTKKK....................",
    ".............KKKTTTTTTTTTTTTTTTTTKKK.................",
    "...........KKTTTGGGGGGGTTTTTTTTTTTTTKK...............",
    "..........KTTGGGGGGGGGGGGTTTHHHHHHHHTOK..............",
    "........KKTGGGGGGGGGGGGGGHHHHHHHHHHHHHHKK............",
    ".......KTTGGGGGGGIIIGGGHHHHHEEEEEEEEEEHHHKK..........",
    "......KTTGGGGIIIIGGGGHHHHEEEEEEIIEFFEEEEEHHK.........",
    ".....KTTGGGGIGGGGGGGHHHHEEEEEFIIIMFFFFEEEEEHKK.......",
    "....KTTGGGGIGGGGGGGHHHEEEEMFFFIIIMMFFFIIEEEEHHK......",
    "....KTGGGIIGGGGGGGHHHEEEEIMMFFFIIqqFFFIMMFEEEHHK.....",
    "...KTTGGIGGGGGGGGHHHEEEFIIMqFFFIIqqFFFIMMFFFEEHK.....",
    "..KTTTGIGGGGGGGGHHHEEEFFFIIqqFFIqqqFFIqqFFFIIEEHK....",
    "..KTTTGGGGGGGGGGHHEEEFFFFFIqqqFIqqqqFIqqFFFIIIEEHK...",
    ".KTTTTGGGGGGGGGHHHEEEMMFFFFIqqFFqqqqFqqqFFIIIMEEEHK..",
    ".KTTTTGGGGGGGGGHHEEEIMMqqqFFqqqFqqqqqqqqFIIqMMFEEHK..",
    ".KTTTTGGGGGGGGHHHEEMIIqqqqqqqqqqqqqqqqqFFIqqMFFFEEHK.",
    "KTTTTTTGGGGGGGHHEEEFIIIqqqqqqqqqqqqqqqqFqqqqFFFFEEHK.",
    "KTTTTTTTTGGGGHHHEEEFFFIIqqqqqqqqqqqqqqqqqqqqFFFIIEEK.",
    "KTTTTTTTTTTTGHHHEEFFFFFFIqqqqqqqqqqqqqqqqqqFFIIIIEEHK",
    "KTTTTTTTTTTTTHHHEEMMqqFFFFqqqqqqqqqqqqqqqqFIIIMMMEEHK",
    "KTTTTTTTTTTTTHHEEEMMqqqqqqqqqqqqqqqqqqqqqqqqqqqMMEEHK",
    "KTTTTTTTTTTTTHHEEIIMqqqqqqqqqqqqqqqqqqqqqqqqqqqMFFEEK",
    "KTTTTTTTTTTTTHHEEIIIIIqqqqqqqqqqqqqqqqqqqqqqFFFFFFEEK",
    "KTTTTTTTTTTTTHHEEFFFFFFFqqqqqqqqqqqqqqqqqqFFFFFFFFEEK",
    "KOTTTTTTTTTTTHHEEFFFFFqqqqqqqqqqqqqqqqqqqqqqIIIIIIEEK",
    ".KTTTTTTTTTTTHHEEFFMqqqqqqqqqqmmmmmmmqqqqqqqqqqMIIEEK",
    ".KOTTTTTTTTTTHHHEEMMqqqqqqqmmmMMMMMmmmmmqqqqqqqMMEEEK",
    ".KOOTTTTTTTTTHHHEEMMMqIIIFmmMMMMMMMMMmmmmqqqqqqMMEEHK",
    "..KOOTTTTTTTTHHHEEIIIIIFFmmMMMMMMMMMMMmmmmFFFFFFFEEHK",
    "..KOOOTTTTTTTTHHEEEIIFFFmmmmMMMMMMMMMmmmmmmIFFFFFEEHK",
    "...KOOOOTTTTTTHHHEEFFFFqmmmmmmMMMMMmmmFmmmmqIIFFEEEK.",
    "....KOOOOOOOOTHHHEEEFFMqmmFmmmmmmmmmmmIFFmmqqIIIEEHK.",
    "....KJOOOOOOOOOHHHEEFMMqIFFmmmmFmmmmmmmIFFFqMMIEEEK..",
    ".....KJJOOOOOOOHHHEEEMIIIFFmmmIFmmmmmmmIIFFFFMEEEHK..",
    "......KJJJOOOOOOHHHEEIIIFFFmmmFFmmmFmmmmIFFFFFEEEK...",
    ".......KHJJJJJJOOHHHEEIIFFMqqIFFmmmFFqqqIIFFFEEEHK...",
    "........KKJJJJJJJJHHHEEFFFMMIIFFFqqIFFqqMIIFEEEHK....",
    "..........KHJJJJJJHHHHEEFFMMIIFFFqqIFFFMMIEEEEHK.....",
    "...........KKHHHHHHHHHHEEEEIIFFFFMIIIFFFMEEEEHK......",
    ".............KKKHHHHHHHHEEEEEFFFFMIIIFFEEEEHHK.......",
    "................KKKHHHHHHHEEEEEFFEIIEEEEEEHHK........",
    "...................KKKKKHHHHHEEEEEEEEEEHHHKK.........",
    "........................KKHHHHHHHHHHHHHHKK...........",
    "..........................KKKHHHHHHHHKKK.............",
    ".............................KKKKKKKK................"
  ] };
  const dune = { x: -1, y: 47, rows: [
    ".......................KKKKKKKKKKKKKKKKKKKKKK............",
    "......KKKKKKKKK.KKKKKKKOOOOOOOOOOOOOOOOOYYYGGKKKKKKK.....",
    "...KKKGYYGGGGGGKOOOOOOOOOOOOOOOOOOOOYYYYYYYYYGGGGYYGKK...",
    "..KYYYYYYYYGGGGYYGGOOOOOOOYYYGGGOOYYYYYYYYYYYGGYYYYYGGK..",
    ".KYYYYYYYYYYYYYYYYYGGGYYYIIIIIYGGGYYYYYYYYYYGGYYYYYYGGGK.",
    "KGYYYYYYYYYYYYYYYYYGYYYYYYYYYYIIGGGYYYYYYYGGGGYYYYYYGGGOK",
    "KGGYYYYYGGYYYYYYYYGGYYYYYYYYYYGGGGGYYGGGGGGGGGYYYYGGGGGOK",
    "KGGGGGGGGGGYYYYYGGGGYYGYYYYYGGGYYYYYYYYGGGGGGGGGGGGGGGGOK",
    ".KGGGGGGGGGGGGGGGGYYYYYGGGGGGGYYYYYYYYYGOGGGOOGGGGGGGOOK.",
    ".KOOGGGGGGGGGGGGGOOYYYYGGGGGGGYYYYYYYYGGGGGOOGGGGGGOOOK..",
    ".KOOOOOOOOOOGGGGGYYYYYYGGGOGGGGYYYYYGGGGGGGOGGGGGOOOKK...",
    "..KOOOOOOOGGGGOOGYYYYGGGGGOOOGGGGGGGGGGGGGOOGGOOOOKK.....",
    "...KOOOOOOOOOOOGGGGGGGGGGGOGGGGGGGGGGGGGOOOOOOOOKK.......",
    "....KKOOOOOOOOOOOGGGGGGGOOGGGGGOGGGGGGOOOOOOOKKK.........",
    "......KKKOOOOOOOOOGGGGOOOOOOOOOOOOOOOOOOOKKKK............",
    ".........KKKKKKOOOOOOOOOOOOOOOOOOOKKKKKKK................",
    "...............KKKKKKKKKKKKKKKKKKK......................."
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
    const t = frame % 44;
    const rear = Math.max(0,Math.sin(t*Math.PI/22));
    each(body,(x,y,c)=>dot(x-Math.round((48-y)*rear/5),y,c));
    turn(gullet,32,22,-0.27*rear*180/Math.PI,-Math.round(5*rear),-Math.round(rear*2),true);
    paint(dune);
    if (t>12 && t<29) {
      const k = t-12;
      for (let i=0;i<7;i++) {
        const height = Math.round(k*(17-k)*(i%3+1)/19);
        const x = 10+5*i+Math.round((i-3)*k/7);
        disc(i%2 ? "T" : "G",x,52-height,i%2+1);
      }
    }
    return canvas;
  };
})();
return sandworm_iso;
},
function(){
const koala_iso = (() => {
  // ユーカリのコアラ　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 90;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", P: "#ff8980",
    O: "#ca7026", H: "#733828", i: "#ffb198", h: "#512531",
    V: "#154336", U: "#4db349", L: "#adec55", T: "#ea9647",
    J: "#aa5128"
  };
  const branch = { x: 4, y: -2, rows: [
    ".....................................................KKK.........",
    "...................................................KKUUUK........",
    ".................................................KKUUUUUUK.......",
    "................................................KUUUUUUUVK.......",
    "............................................KKKKUUUUUUUUVK.......",
    "..........................................KKHHUUUUULUUUVVKK......",
    ".........................................KOOTUUUULLUUUVVHHHK.....",
    "........................................KhOTUUUULUUUUVVHHHHK.....",
    "........................................KJTUUULLUUUVVVHHHHHK.....",
    ".......................................KhJVUULUVUUUUUUHHKKK......",
    ".......................................KhJUUUUUVVLLUUUUUKK.......",
    ".......................................KhJVUUUVVVUULLUUUUVK......",
    ".......................................KhOVVVVVVVVUUULLUUUVK.....",
    ".......................................KhOTVVHHHHVVUUUULUUUUK....",
    ".......................................KJTTTHHHHHHVVVUUULLUUUK...",
    "......................................KhJTTTHHHJHHhVVVUUUULUUUK..",
    "......................................KhJTTTTTJHHhhKVVVUUUUUUUVK.",
    "......................................KhJTTTTTJHHhK.KVVVVUUUUUUK.",
    "......................................KhJTTTTTJHHhK..KKVVVVVUUVVK",
    "......................................KhJTTTTTJHHhK....KKVVVVVVVK",
    "......................................KhJTTTTTJHHhK......KKKVVKK.",
    "......................................KhJTTTTTJHHhK.........KK...",
    "......................................KhJTTTTTJHHhK..............",
    "......................................KhOTTTTTJHHhK..............",
    "......................................KhOTTTTTJHHhK..............",
    "......................................KJTTTTTOJHHhK..............",
    ".....................................KhJTTTTTOJHHhK..............",
    ".....................................KhJTTTTTJHHhhK..............",
    ".....................................KhJTTTTTJHHhK...............",
    ".....................................KhJTTTTJJHHhK...............",
    ".....................................KhJTTTTJJHHhK...............",
    ".....................................KhOTTTTJJHHhK...............",
    ".....................................KhOTTTTJJHHhK...............",
    ".....................................KJTTTTTJJHHhK...............",
    "....................................KhJTTTTJOJHHhK...............",
    "....................................KhOTTTTJJHHhhK...............",
    "....................................KhOTTTTJJHHhK................",
    "....................................KJTTTTTJJHHhK................",
    "...................................KhJTTTTTJJHHhK................",
    "...................................KhJTTTTTJHHhhK................",
    "...................................KhOTTTTJJHHhK.................",
    "...................................KhOTTTTJJHHhK.................",
    "...................................KJTTTTTJJHHhK.................",
    "..................................KhJTTTTJOJHHhK....KKK..........",
    "..................................KhOTTTTJJHHhhK..KKHHHK.........",
    "..................................KhOTTTJTJHHhK.KKHOOOHHK........",
    "..................................KJTTTTJOJHHhKKHOOOOOJHHK.......",
    ".................................KhJTTTTTOJHHhHOOOOOOOJHHK.......",
    ".................................KhJTTTTTJHHhOOOOOOOOJJHHhK......",
    ".................................KhOTTTTTJHHOOOOOOOJJJHHhK.......",
    ".................................KhOTTTTTHOOOOOOOJJJJHHhhK.......",
    ".................................KJTTTTHOOOOOOOJJJJHHHhhK........",
    "................................KhJTTHOOOOOOOOJJJHHHhhhK.........",
    ".............................KKKKHHHOOOOOOOOJJJHHHhhhKK..........",
    ".........................KKKKHHHOOOOOOOOOOJJJJHHhhhKK............",
    "......................KKKHHHOOOOOOOOOOOOJJJJHHHhhKK..............",
    "..................KKKKHHOOOOOOOOOOOOOOJJJJHHHhhhK................",
    "..............KKKKHHHOOOOOOOOOOOOOJJJJJJHHHhhhKK.................",
    "..........KKKKHHHOOOOOOOTTTOOOJJJJJJJJHHHhhhKK...................",
    "......KKKKHHHOOOOOOTTTTTOOJJJJJJJJHHHHHhhhhK.....................",
    "...KKKHHHOOOOOOOTTTOOOOJJJJJJJHHHHHhhhhhHhhK.....................",
    "..KOOOOOOOOOOOTTOOOJJJJJJJHHHHHhhhhhhhHHHhK......................",
    ".KOOTOOHOOOOOOOJJJJJJJJHHHHhhhhhhhhhHHHhhhK......................",
    "KOOTTTOOHOOJJJJJJJJHHHHHhhhhhhKKKKhhhhhhhK.......................",
    "KOOTTTOOHHJJJJJHHHHHhhhhhhKKKK....KKhhhKK........................",
    "KOOTTTOOHHJHHHHHhhhhhhhKKK..........KKK..........................",
    "KHOOTOOHHHHHhhhhhhhKKKK..........................................",
    ".KHOOOHHHhhhhhhKKKK..............................................",
    "..KHHHHHhhhKKKK..................................................",
    "...KKHhKKKK......................................................",
    ".....KK.........................................................."
  ] };
  const body = { x: 7, y: 25, rows: [
    "..............KKKKKKKKK..........................",
    "...........KKKAAAAAAAAAKKK.......................",
    ".........KKAAAAAAAAAAAAAAAKK.....................",
    "........KAACCCCCCCAAAAAAAAASK....................",
    "......KKACCCCCCCCCCAAAAAAAAAAKK..................",
    ".....KAACCCCCCCCCCKKKKKKACCCASSK.................",
    "....KAACCCCCCCCCCKBBBBBBKKCCCCSSK................",
    "....KACCCCCCCCCCKACCCCABBBKKKCCCK....KKKKKKK.....",
    "...KACCCCCCCCCCKACCCCCCCABBBBKKKKKKKKBBBBBBBK....",
    "..KAACCCCCCCCCKSCCCCCCCCCCCABBBBBBBBACCCAAAASK...",
    "..KAACCCCCCCCCKSCCCCCCCCCCCCCAACCCCCCCCAAAAAASK..",
    ".KAACCCCCCCCCKDSCCCCCCCCCCCCCCCCCCCCCCAAAABAASSK.",
    ".KAAACCCCCCCCKDSACCCCCCCCCCCCCCCCCCCCAAAAAABBSSBK",
    "KAAAACCCCCCCCKDSSACCCCCCCCCCCCCCCCCCCAAAAAAASBBBK",
    "KAAAAACCCCCCCCKDSSSACCCCCCCCCCCCCCCCCAAAAAABSSSBK",
    "KAAAAAACCACCAAKDDSSSSACCCCCCCCCCCCCCCSAAAASSBBBBK",
    "KAAAAAACCCCCCCAKDDBSSSSSACCCCCCCCCCCCSSSSSSSSBBBK",
    "KAAAAACCCCCCCCAAKDDDBSSSSSACCCCCCASSSSSSSSSSBBBK.",
    "KAAAACCCCCCCCCAAAKKDDDBBSSSSSSSSSSSSSSSBSBBBBBK..",
    "KAAACCCCCCCCCCAAAAAKKDDDDBSSSSSSSSBBBBBBBBBBBK...",
    "KAAACCCCCCCCCCAAAAAASKKDDDDBBBBBBBBDDDDDDDDKK....",
    "KSAACCCCCCCCCAAAAAKKKKCKKKDDDDDDDDDDDDDDKKK......",
    ".KAACCCCCCCCAAAAAKBBBBKKKCKKDDDDDDKKKKKKASK......",
    ".KSAACCCCCCAAAAAKAAAABBBBKKKKKKKKKACAAAAAASK.....",
    "..KAAAAAAAAAAAAKACCCCAAABBBBBKBAACCAAAAAADSSK....",
    "..KASAAAAAAAAAKSACCCCCCCAAAABAACCCAAAAAAAADSBK...",
    "..KAASAAAAAAAAKSACCCCCCCCCCCACCCCCSAAAAAASSDBK...",
    "..KAAASAAAAAAAKSSAACCCCCCCCCCCCCCCSSAAASDSSBBK...",
    "..KSAAASAAAAAAKDSSSAAACCCCCCCCCCCAASSSSSSDBBK....",
    "...KAAAASSSSAAKDDSSSSSAAAACCCCCAASSSSSSBBBDK.....",
    "....KSAAAAAASSSKDDBSSSSSSSAAAAASSSSBBBBBBBK......",
    ".....KSSSSSSSSSBKDDDBBSSSSSSSSSSSBBBDDDKKK.......",
    "......KBSSSSBBBBBKKDDDDBBBSSSSSBBBDDDKK..........",
    ".......KKBBBBBBBDDDKKKDDDDDBBBBBDDDKK............",
    ".........KKKKKKKKKKKKKKKKKDDDDDDDKK..............",
    "..........................KKKKKKK................"
  ] };
  const head = { x: -4, y: -1, rows: [
    "..............................................KKKKK............",
    "............................................KKKKKKKKK..........",
    ".........................................KKKKKCCCCAKKKKK.......",
    ".......................................KKKKKACCCCCAASKKKKK.....",
    ".............................K.......KKKKCCCCCCCCCCCCCCAKKK....",
    "...........................KKAKKKKKKKAKACCCCCCCCCCCCCCCAASKK...",
    "............KKKKK.......KKKAAAAAAAAAAAKCCCCCCWWCCCCCCCCAASKK...",
    "..........KKKKKKKKK....KAACCCAAAAAAAAAAACCCWWCCCCCCCCCCCASSKK..",
    ".......KKKKKCCCCAKKKKKKAAAACAAAAAAAAAAAAAAWCCCiiiiiPPCCCCSSKK..",
    ".....KKKKKACCCCCAASKKACAAAAAAAAAAAAAAAAAAAAACiiiiiiiPPCCCSBKK..",
    "....KKKCCCCCCCCCCCCCCCAAAAAAAAAAAAAAAAAAAAAAAiiiiiiiiPPCCCBSKK.",
    "...KKACCCCCCCCCCCCCCCAAAAAAAAACCCCCCAAAAAAAAAAiiiiiiiiPCCCBSKK.",
    "...KKCCCCCCWWCCCCCCCCCCCCCCCCCCCCCCCAAAAAAAAAASiiiiiiiPPCCASSKK",
    "..KKCCCCCWWCCCCCCACCCCCCCCCCCCCCCCCCAAAAAAAAAAASiiiiiiPPCCASSKK",
    "..KKCCCCWCCCiiiiACCCCCCCCCCCCCCCCCCCAAAAAAAAAAASSiiiiiPPCCASBKK",
    "..KKACCCWCCiiiiiACCCCCCCCCCCCCCCCCCAAAAAAAAAAAASSiiiiiPPCCSSBKK",
    ".KKAACCWCCiiiiiAACCCCCCCCCCCCCCCCCCCCCCCCCAAAAASSBiiiPPPCCSBBKK",
    ".KKCSCCWCiiiiiiAACCCCCCCCCCCCCCCCCCCCCCCCCCCCAASSSiiPPPCCCSBKK.",
    "KKCCCCWCCiiiiiiAACCCCCCCCCCCCCCCCCCCCCCDCCCCCCASSSiPPPPCCCSBKK.",
    "KKCCCCCCCiiiiiAAACCCCCCCCCCCCCCCCCCCDDDDDDCCCCCCSSBPPPCCCSBKK..",
    "KKACCCCCCiiiiiAAAACCCCCCCCCCCCCCCCCDDCCCDDDCCCCCCSBPPCCCCSBKK..",
    "KKAAACCCCiiiiiAAAAAACCCCCCCCCCCCCCCDBBBBBDDDCCCCCSBCCCCCSBBKK..",
    "KKSAACCCCPiiiiAAAAAAAAAAACCCCCCCCCDBBBBBBBDDCCCCCCBCCCCSBBKK...",
    ".KKSACCCCCPiiiAAAAAAAAAAACCCCCCCCCDDBBBBBDDDDCCCCCBCCBSBBBKK...",
    ".KKBSCCCCCPPiiAAAAAAAAAACCCCCCCCCCDDDBBBDDDDDCCCCCCBBBBBKKK....",
    "..KKABCCCCCPPPAAAAAAAAAACCCCCCCCCWDDDDDDDDDDDWCPPPPBBKKKKK.....",
    "..KKAACCCCCCPPPAAAAAAAAACCCCCCCCWWDDDDDDDDDDDWWPPPPKKKKK.......",
    "..KKSAACCCCCCCCAAAAAAAAACCCCCCCWWWDDDDDDDDDDDWWWCCCKK..........",
    "...KKSAACCCCCCCAAAAAAAAAPPPPPCWWWWWDDDDDDDDDDWWWWCCK...........",
    "...KKBSSSSCCCCCCAAAAAAAAPPPPPCWWWWWDDDDDDDDDWWWWWCK............",
    "....KKKBBBBBCCCCSAAAAAAAACCCCCWWWWWWDDDDDDDDWWWWWCK............",
    ".....KKKKKBSSSSSBSAAAAAAAACCCCWWWWWWWDDDDDDWWWWWWK.............",
    ".......KKKKKBBBBBKSSAAAAAACCCCWWWWWWWWWHWWWWWWWWWK.............",
    "..........KKKKKKKKKSSSSSSAACCCCWWWWWWWWHWWWHWWWWK..............",
    "............KKKKK..KSSSSSSSSSCCCWWWWWWWWHHHWWWWK...............",
    "....................KBSSSSSSSSCCCWWWWWWWWWWWWWK................",
    ".....................KKBBSSSSSSBBCCWWWWWWWWWKK.................",
    ".......................KKBBBBBBBBBBBBBBBKKKK...................",
    ".........................KKBBBBBBBBBBBKK.......................",
    "...........................KKKKKKKKKKK........................."
  ] };
  const eyes = { x: 24, y: 17, rows: [
    "..................KK.",
    ".................KKWK",
    ".................KKKK",
    ".KK..............KBBK",
    "KKWK..............KK.",
    "KKKK.................",
    "KBBK.................",
    ".KK.................."
  ] };
  const nap = { x: 22, y: 19, rows: [
    "..................D.....D",
    "..................DD...DD",
    "...................DDDDD.",
    "D......D............DDD..",
    "DD....DD.................",
    ".DDDDDD..................",
    "..DDDD..................."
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const doze = Math.max(0,Math.sin((t-8)*Math.PI/48));
    const y = Math.round(3*doze);
    const angle = 0.14*doze*180/Math.PI;
    paint(branch);
    paint(body);
    turn(head,28,26,angle,0,y,true);
    turn(doze>0.3 ? nap : eyes,28,26,angle,0,y);
    return canvas;
  };
})();
return koala_iso;
},
function(){
const drum_iso = (() => {
  // 祭り太鼓　24コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 83;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", T: "#ea9647",
    F: "#fff2ce", I: "#ffdf9e"
  };
  const barrel = { x: -29, y: 8, rows: [
    ".....................KKKKKKKKKKKKKKKKK.....................",
    "................KKKKKIIIIIIIIIIIIIIIIIKKKKK................",
    ".............KKKIIIIIIFWWWWWWWFFFFFFFIIIIIIKKK.............",
    "..........KKKIIIIWWWWWWWWWWWWWWWWWWWFFFFFFIIIIKKK..........",
    "........KKIIIWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFFIIIIKK........",
    ".......KIIIWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFFFIIIK.......",
    "......KIIWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFFFIIK......",
    ".....KIIWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFFFIIK.....",
    "....KIIWWWWWWWWWWWWWWWWWWWWFFFFFFFFFFFFFFFWWWWFFFFFFIIK....",
    "...KIIFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFFFFFWFFFFFFFIIK...",
    "..KIIFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFFFFFFFFFFFIIK..",
    "..KIIFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFFFFFFFFFFIIK..",
    "..KIIFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFFFFFFFFFIIK..",
    "..KIIFFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFFFFFFFFIIK..",
    "..KIIFFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFFFFFFFFIIK..",
    "..KHIIFFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFFFFFFFIIHK..",
    "..KHTIIFFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFFFFFFFIIHHK..",
    ".KRHHTTIFFFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFFFFFFFIIHHHEK.",
    ".KRYIGHTIFFFFWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFFFFFFFIITYIGEK.",
    ".KRYGGHHTTIFFFFFFWWWWWWWWWWWWWWWWWWWWFFFFFFFFFFFIITTHYGGEK.",
    ".KROOHHHHHTTIIFFFFFFFFFWWWWFFFFFFFFFFFFFFFFFFIIITTHDHOOHEK.",
    "KRRRDHHHHHHHTTTIIFFFFFFFFFFFFFFFFFFFFFFFFFIIIITTHDDDHHHEEEK",
    "KRRRDDYIGHHHHHHTTTTIIIFFFFFFFFFFFFFFFIIIIITTTTHDDDYIGHHEEEK",
    "KRRRRDYGGHHHHHHHHHHTTTTTTTTIIIIIIIIITTTTTTHHHHDDDDYGGHEEEEK",
    "KRRREROOHHHHHHHHHHHHHHHHHHHTTTTTTTTTHHHHHHHHHHDDDHOOHEEEEEK",
    "KRRREPRRHHHHYIGHHHHHHHHHHHHHHHHHHHHHHHHHHHHHYIGHHHHEEEEPEEK",
    "KRRREPRRRRHHYGGHHHHHHHHHHHHHHHHHHHHHHHHHHHHHYGGHHRRREEEPEEK",
    "KRREPRRRRRRROOHHHHHYIGHHHHHHYIGHHHHHHYIGDDDDOOHRRRRRREEEPEK",
    "KRREPRRRRRERRRRHHHHYGGHHHHHHYGGHHHHHHYGGDDDDRRRRERRRRREEPEK",
    "KRRPRRRRRREPRRRRRRROOHHHHHHHOOHHHHHHHOOHRRRRRRRREPRRRREEEPK",
    "KRRPRRRRRREPRRRRRRRERRRRRRRRRRRRRRRRRRRERRRRRRRREPRRRREEEPK",
    "KRERRRRRRERPRRRRRRREPRRRRRRRRERRRRRRRRREPRRRRRRRRPRRRRREEEK",
    "KRERRRRRREPRRRRRRRREPRRRRRRRREPRRRRRRRREPRRRRRRRREPRRRREEEK",
    "KRERRRRRREPRRRRRRRREPRRRRRRRREPRRRRRRRREPRRRRRRRREPRRRREEEK",
    "KRERRRRRREPRRRRRRRRPRRRRRRRRREPRRRRRRRRERPRRRRRRREPRRRREEEK",
    ".KRERRRRERRRRRRRRREPRRRRRRRRREPRRRRRRRRREPRRRRRRRRERRRREEK.",
    ".KRERRRRERRRRRRRRREPRRRRRRRRREPRRRRRRRRREPRRRRRRRRERRRREEK.",
    ".KRERRRRERRRRRRRRRERRRRRRRRRREPRRRRRRRRRERRRRRRRRRERRREEEK.",
    ".KRERRRRERRRRRRRRRERRRRRRRRRRERRRRRRRRRRERRRRRRRRRERRREEEK.",
    "..KRERRRRERRRRRRRRERRRRRRRRRRERRRRRRRRRRERRRRRRRRERRRREEK..",
    "..KHERRRRERRRRRRRRERRRRRRRRRRERRRRRRRRRRERRRRRRRRERRREEKK..",
    "..KHRRRRRERRRRRRRRERRRRRRRRRRERRRRRRRRRRERRRRRRRRERRREEKK..",
    "..KYIGRRRERRRRRRRRERRRRRRRRRRERRRRRRRRRRERRRRRRRRERREYIGK..",
    "..KYGGHRRRERRRRRRRRERRRRRRRRRERRRRRRRRRERRRRRRRRERRRDYGGK..",
    "..KOOHHHHRERRRRRRRRERRRRRRRRRERRRRRRRRRERRRRRRRRERDDDOOHK..",
    "...KKHHHHHHRRRRRRRRERRRRRRRRRERRRRRRRRRERRRRRRRRDDDDDDKK...",
    ".....KYIGHHHHHRRRRRERRRRRRRRRERRRRRRRRRERRRRRHHHDDYIGK.....",
    ".....KYGGHHHHHHHHHRRRRRRRRRRRERRRRRRRRRRRHHHHHHHDDYGGK.....",
    ".....KOOHHHHHHHHHHHHHHHHHHRRRRRRRHHHHHHHHHHHHHHHDDOOHK.....",
    "......KKKKHHYIGHHHHHHHHHHHHHHHHHHHHHHHHHHHHHYIGDDKKKK......",
    "..........KKYGGHHHHHHHHHHHHHHHHHHHHHHHHHHHHHYGGKK..........",
    "...........KOOHHHHHYIGHHHHHHYIGHHHHHHYIGHHHHOOHK...........",
    "............KKKKKKHYGGHHHHHHYGGHHHHHHYGGHKKKKKK............",
    "..................KOOHKKKKHHOOHHHKKKKOOHK..................",
    "...................KKK....KKKKKKK....KKK..................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 41, y + 10, 1, 1);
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
    const t = frame % 24;
    const strike = t%12;
    const hit = strike===3 || strike===9;
    paint(barrel,0,hit ? 1 : 0);
    for (const side of [1,-1]) {
      const swing = (1+side*Math.sin(t*Math.PI/6))/2;
      const angle = 0.81*swing-0.05;
      const grip = side===1 ? -28 : 27;
      const y = 2+Math.round(3*swing)+(side===1 ? 2 : -1);
      for (const [radius,color] of [[3,"K"],[2,"H"],[1,"T"],[0,"I"]]) {
        for (let i=0;i<=25;i++) {
          const x = grip+side*Math.round(i*Math.cos(angle));
          const v = y+Math.round(i*Math.sin(angle));
          if (radius===0) {
            if (i>6) dot(x,v-1,color);
          } else {
            const tone = i<6 && radius===1 ? "M" : color;
            const d = radius-1;
            for (let k=-d;k<=d;k++) line(tone,x-d,v+k,x+d,v+k);
          }
        }
      }
    }
    return canvas;
  };
})();
return drum_iso;
},
function(){
const watermelon_iso = (() => {
  // すいかの一切れ　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 89;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55", F: "#fff2ce"
  };
  const slice = { x: -30, y: -6, rows: [
    "........................................K..............................",
    "......................................KKRK.............................",
    "....................................KKRRRK.............................",
    "..................................KKRRRRMMK............................",
    "................................KKRRRRMMMMMK...........................",
    "..............................KKRRRREEEMMMMMK..........................",
    ".............................KPRRREEEEEEMMMMMK.........................",
    ".............................KPREEEEEEEEEMMMMMK........................",
    "............................KPREEEEEEEEEEEMMMMK........................",
    "............................KRREEEEEEEEEEEEMMMMK.......................",
    "...........................KPRRREEEEEEEEEEEMMMMMK......................",
    "..........................KPRRRRREEEEEEEEEEEMMMMMK.....................",
    "..........................KPRRRRRREEEEEEEEEEEMMMMMK....................",
    ".........................KPRRRRRRRREEEEEEEEEEEMMMMMK...................",
    "........................KPRRRRKRRRRREEEEEEEEEEEMMMMK...................",
    "........................KPRRRKKKRRRREEEEEEEEEEEEMMMMK..................",
    ".......................KPRRRRKKKRRRRREEEEEEEEEEEMMMMMK.................",
    ".......................KRRRRRKDKRRRRRREEEEEEEEEEEMMMMMK................",
    "......................KPRRRRRRKRRRRRRRREEEEEEEEEEEMMMMMK...............",
    ".....................KPRRRRRRRRRRRRRRRRREEEEEEEEEEEMMMMMK..............",
    ".....................KPRRRRRRRRRRRRRRRRRREEEEEEEEEEEMMMMK..............",
    "....................KPRRRRRRRRRRRRRRRRRRREEEEEEEEEEEEMMMMK.............",
    "...................KPRRRRRRRRRRRRRRKRRRRRREEEEEEEEEEEMMMMMK............",
    "...................KPRRRRKRRRRRRRRKKKRRRRRREEEEEEEEEEEMMMMMK...........",
    "..................KPRRRRKKKRRRRRRRKKKRRRRRRREEEEEEEEEEEMMMMMK..........",
    ".................KPRRRRRKKKRRRRRRRKDKRRRRRRRREEEEEEEEEEEMMMMMK.........",
    ".................KPRRRRRKDKRRRRRRRRKRRRRRRRRRREEEEEEEEEEEMMMMK.........",
    "................KPRRRRRRRKRRRRRRRRRRRRRRKKRRRREEEEEEEEEEEEMMMMK........",
    "................KRRRRRRRRRRRRRRRRRRRRRRRKKRRRRREEEEEEEEEEEMMMMRK.......",
    "...............KPRRRRRRRRRRRRRRRRRRRRRRRKKKRRRRREEEEEEEEEEEMRRRRK......",
    "..............KPRRRRRRRRRRRRRRRRRRRRRRRRRDKRRRRRREEEEEEEEERRRRRLLK.....",
    "..............KPRRRRKKRRRRRRRRKRRRRRRRRRRKKRRRRRRREEEEEERRRRRLLLLLK....",
    ".............KPRRRRRKKRRRRRRRKKKRRRRRRRRRRRRRRRRRRREEERRRRRLLLLLLNK....",
    "............KPRRRRRKKKRRRRRRRKKKRRRRRRRRRRRRRKRRRRREPRRRRLLLLLLNNNNK...",
    "............KPRRRRRKDRRRRRRRRKDKRRRRRRRRRRRRRKKRRRRPPPRLLLLLLVVNNNNNK..",
    "...........KPRRRRRRKKRRRRRRRRRKRRRRRRRRRRRRRRKKKRRPPPFFLLLLVVVVVNNNNNK.",
    "..........KPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRDKRPPPFFFFLVVVVVVVVNNNNNK",
    "..........KPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRKPPFFFFFLVVVVVVVVVVNNNNK",
    ".........KPRRRRRRRRRRRRRRRRRRRRRRRKRRRRRRRRRRRPPPFFFFLLLUVVVVVVVVVVNNNK",
    ".........KRRRRRRKRRRRRRRRRRRRRRRRKKKRRRRRRRRPPPFFFFFLLLUUUVVVVVVVVVNNK.",
    "........KPRRRRRKKRRRRRRRRRRRRRRRRKKKRRRRRRPPPPFFFFFLLLUUUNNVVVVVVVVNK..",
    ".......KPRRRRRKKKRRRRRRKRRRRRRRRRKDKRRRRPPPPFFFFFLLLLUUUNNNNVVVVVVNK...",
    ".......KPPRRRRKDRRRRRRRKKRRRRRRRRRKRRRPPPPFFFFFFLLLUUUNNNNNVVVVVVKK....",
    "......KPPPPPPRKRRRRRRRKKKRRRRRRRRRRPPPPPFFFFFFLLLLUUUNNNNVVVVVVNK......",
    ".....KFFFPPPPPPPPRRRRRKDRRRRRRRPPPPPPPFFFFFFLLLLUUUUNNNNVVVVVVKK.......",
    ".....KFFFFFFPPPPPPPPPPPKPPPPPPPPPPPFFFFFFFFLLLLUUUNNNNNVVVVVNK.........",
    "....KLFFFFFFFFFFPPPPPPPPPPPPPPPFFFFFFFFFLLLLLUUUNNNNNNVVVVVKK..........",
    "....KLLLFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFLLLLLUUUUNNNNNVVVVVNK............",
    "...KULLLLLLFFFFFFFFFFFFFFFFFFFFFFFFLLLLLUUUUUNNNNNNVVVVVKK.............",
    "..KUUUULLLLLLLLFFFFFFFFFFFFFFFFLLLLLLLUUUUUNNNNNNVVVVVKK...............",
    "..KNUUUUUULLLLLLLLLLLLLLLLLLLLLLLLLUUUUUUNNNNNNVVVVVKK.................",
    ".KNNNNNUUUUUUULLLLLLLLLLLLLLLLLUUUUUUUNNNNNNNVVVVVKK...................",
    "KNNNNNNNNUUUUUUUUUUUUUUUUUUUUUUUUUUNNNNNNNNVVVVVKK.....................",
    "KVVNNNNNNNNNNUUUUUUUUUUUUUUUUUUNNNNNNNNNNVVVVVKK.......................",
    "KVVVVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVVVVVVKK.........................",
    ".KKVVVVVNNNNNNNNNNNNNNNNNNNNNNNNNNNVVVVVVKKK...........................",
    "...KKVVVVVVVNNNNNNNNNNNNNNNNNNNVVVVVVVKKK..............................",
    ".....KKKVVVVVVVVVVVVVVVVVVVVVVVVVVVKKK.................................",
    "........KKKKKVVVVVVVVVVVVVVVVVKKKKK....................................",
    ".............KKKKKKKKKKKKKKKKK........................................."
  ] };
  const nibble = { x: -30, y: -6, rows: [
    "........................................K..............................",
    "......................................KKRK.............................",
    "....................................KKRRRK.............................",
    "..................................KKRRRRMMK............................",
    "................................KKRRRRMMMMMK...........................",
    "..............................KKRRRREEEMMMMMK..........................",
    ".............................KPRRREEEEEEMMMMMK.........................",
    ".............................KPREEEEEEEEEMMMMMK........................",
    "............................KPREEEEEEEEEEEMMMMK........................",
    "............................KRREEEEEEEEEEEEMMMMK.......................",
    "...........................KPRRREEEEEEEEEEEMMMMRK......................",
    "..........................KPRRRRREEEEEEEEEEEMRRRK......................",
    "..........................KPRRRRRREEEEEEEEERRRRRK......................",
    ".........................KPRRRRRRRREEEEEERRRRRRRK......................",
    "........................KPRRRRKRRRRREEERRRRRRRRRK......................",
    "........................KPRRRKKKRRRREPRRRRRRRRRRK......................",
    ".......................KPRRRRKKKRRRRRPRRRRRRRRRRK......................",
    ".......................KRRRRRKDKRRRRPPRRRRRRRRRRRK.....................",
    "......................KPRRRRRRKRRRRRPPRRRRRRRRRRRRKKKKKK...............",
    ".....................KPRRRRRRRRRRRRRPPRRRRRRRRRRRRRRRRRRK..............",
    ".....................KPRRRRRRRRRRRRRPPRRRRRRRRRRRRRRRRRMK..............",
    "....................KPRRRRRRRRRRRRRRPPRRRRRRRRRRRRRRRMMMMK.............",
    "...................KPRRRRRRRRRRRRRRKRPPRRRRRRRRRRRREEMMMMMK............",
    "...................KPRRRRKRRRRRRRRKKKPPPRRRRRRRRREEEEEMMMMMK...........",
    "..................KPRRRRKKKRRRRRRRKKKRPPPPPPPPREEEEEEEEMMMMMK..........",
    ".................KPRRRRRKKKRRRRRRRKDKRRRRPPPREEEEEEEEEEEMMMMMK.........",
    ".................KPRRRRRKDKRRRRRRRRKRRRRRRRRRREEEEEEEEEEEMMMMK.........",
    "................KPRRRRRRRKRRRRRRRRRRRRRRKKRRRREEEEEEEEEEEEMMMMK........",
    "................KRRRRRRRRRRRRRRRRRRRRRRRKKRRRRREEEEEEEEEEEMMMMRK.......",
    "...............KPRRRRRRRRRRRRRRRRRRRRRRRKKKRRRRREEEEEEEEEEEMRRRRK......",
    "..............KPRRRRRRRRRRRRRRRRRRRRRRRRRDKRRRRRREEEEEEEEERRRRRLLK.....",
    "..............KPRRRRKKRRRRRRRRKRRRRRRRRRRKKRRRRRRREEEEEERRRRRLLLLLK....",
    ".............KPRRRRRKKRRRRRRRKKKRRRRRRRRRRRRRRRRRRREEERRRRRLLLLLLNK....",
    "............KPRRRRRKKKRRRRRRRKKKRRRRRRRRRRRRRKRRRRREPRRRRLLLLLLNNNNK...",
    "............KPRRRRRKDRRRRRRRRKDKRRRRRRRRRRRRRKKRRRRPPPRLLLLLLVVNNNNNK..",
    "...........KPRRRRRRKKRRRRRRRRRKRRRRRRRRRRRRRRKKKRRPPPFFLLLLVVVVVNNNNNK.",
    "..........KPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRDKRPPPFFFFLVVVVVVVVNNNNNK",
    "..........KPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRKPPFFFFFLVVVVVVVVVVNNNNK",
    ".........KPRRRRRRRRRRRRRRRRRRRRRRRKRRRRRRRRRRRPPPFFFFLLLUVVVVVVVVVVNNNK",
    ".........KRRRRRRKRRRRRRRRRRRRRRRRKKKRRRRRRRRPPPFFFFFLLLUUUVVVVVVVVVNNK.",
    "........KPRRRRRKKRRRRRRRRRRRRRRRRKKKRRRRRRPPPPFFFFFLLLUUUNNVVVVVVVVNK..",
    ".......KPRRRRRKKKRRRRRRKRRRRRRRRRKDKRRRRPPPPFFFFFLLLLUUUNNNNVVVVVVNK...",
    ".......KPPRRRRKDRRRRRRRKKRRRRRRRRRKRRRPPPPFFFFFFLLLUUUNNNNNVVVVVVKK....",
    "......KPPPPPPRKRRRRRRRKKKRRRRRRRRRRPPPPPFFFFFFLLLLUUUNNNNVVVVVVNK......",
    ".....KFFFPPPPPPPPRRRRRKDRRRRRRRPPPPPPPFFFFFFLLLLUUUUNNNNVVVVVVKK.......",
    ".....KFFFFFFPPPPPPPPPPPKPPPPPPPPPPPFFFFFFFFLLLLUUUNNNNNVVVVVNK.........",
    "....KLFFFFFFFFFFPPPPPPPPPPPPPPPFFFFFFFFFLLLLLUUUNNNNNNVVVVVKK..........",
    "....KLLLFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFLLLLLUUUUNNNNNVVVVVNK............",
    "...KULLLLLLFFFFFFFFFFFFFFFFFFFFFFFFLLLLLUUUUUNNNNNNVVVVVKK.............",
    "..KUUUULLLLLLLLFFFFFFFFFFFFFFFFLLLLLLLUUUUUNNNNNNVVVVVKK...............",
    "..KNUUUUUULLLLLLLLLLLLLLLLLLLLLLLLLUUUUUUNNNNNNVVVVVKK.................",
    ".KNNNNNUUUUUUULLLLLLLLLLLLLLLLLUUUUUUUNNNNNNNVVVVVKK...................",
    "KNNNNNNNNUUUUUUUUUUUUUUUUUUUUUUUUUUNNNNNNNNVVVVVKK.....................",
    "KVVNNNNNNNNNNUUUUUUUUUUUUUUUUUUNNNNNNNNNNVVVVVKK.......................",
    "KVVVVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVVVVVVKK.........................",
    ".KKVVVVVNNNNNNNNNNNNNNNNNNNNNNNNNNNVVVVVVKKK...........................",
    "...KKVVVVVVVNNNNNNNNNNNNNNNNNNNVVVVVVVKKK..............................",
    ".....KKKVVVVVVVVVVVVVVVVVVVVVVVVVVVKKK.................................",
    "........KKKKKVVVVVVVVVVVVVVVVVKKKKK....................................",
    ".............KKKKKKKKKKKKKKKKK........................................."
  ] };
  const bitten = { x: -30, y: -6, rows: [
    "........................................K..............................",
    "......................................KKRK.............................",
    "....................................KKRRRK.............................",
    "..................................KKRRRRMMK............................",
    "................................KKRRRRMMMMMK...........................",
    "..............................KKRRRREEEMMMMMK..........................",
    ".............................KPRRREEEEEEMMMMMK.........................",
    ".............................KPREEEEEEEEEMMMRRK........................",
    "............................KPREEEEEEEEEEERRRK.........................",
    "............................KRREEEEEEEEERRRRK..........................",
    "...........................KPRRREEEEEERRRRRRK..........................",
    "..........................KPRRRRREEERRRRRRRRK..........................",
    "..........................KPRRRRRRPPRRRRRRRK...........................",
    ".........................KPRRRRRRPPRRRRRRRRK...........................",
    "........................KPRRRRKRRPRRRRRRRRRK...........................",
    "........................KPRRRKKKPPRRRRRRRRRK...........................",
    ".......................KPRRRRKKKPPRRRRRRRRRK...........................",
    ".......................KRRRRRKDKPRRRRRRRRRRK...........................",
    "......................KPRRRRRRKRPRRRRRRRRRRRK..........................",
    ".....................KPRRRRRRRRRPRRRRRRRRRRRK..........................",
    ".....................KPRRRRRRRRRPRRRRRRRRRRRRK.........................",
    "....................KPRRRRRRRRRRPRRRRRRRRRRRRRK.........KK.............",
    "...................KPRRRRRRRRRRRPRRRRRRRRRRRRRRKKK...KKKRRK............",
    "...................KPRRRRKRRRRRRPPRRRRRRRRRRRRRRRRKKKRRRRRMK...........",
    "..................KPRRRRKKKRRRRRPPRRRRRRRRRRRRRRRRRRRRRRMMMMK..........",
    ".................KPRRRRRKKKRRRRRRPPRRRRRRRRRRRRRRRRRRREEMMMMMK.........",
    ".................KPRRRRRKDKRRRRRRRPPRRRRRRRRRRRRRRRREEEEEMMMMK.........",
    "................KPRRRRRRRKRRRRRRRRPPPRRRRRRRRRPPRREEEEEEEEMMMMK........",
    "................KRRRRRRRRRRRRRRRRRRRPPPPRRRPPPPPEEEEEEEEEEMMMMRK.......",
    "...............KPRRRRRRRRRRRRRRRRRRRRPPPPPPPPRRREEEEEEEEEEEMRRRRK......",
    "..............KPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEEEERRRRRLLK.....",
    "..............KPRRRRKKRRRRRRRRKRRRRRRRRRRRRRRRRRRREEEEEERRRRRLLLLLK....",
    ".............KPRRRRRKKRRRRRRRKKKRRRRRRRRRRRRRRRRRRREEERRRRRLLLLLLNK....",
    "............KPRRRRRKKKRRRRRRRKKKRRRRRRRRRRRRRKRRRRREPRRRRLLLLLLNNNNK...",
    "............KPRRRRRKDRRRRRRRRKDKRRRRRRRRRRRRRKKRRRRPPPRLLLLLLVVNNNNNK..",
    "...........KPRRRRRRKKRRRRRRRRRKRRRRRRRRRRRRRRKKKRRPPPFFLLLLVVVVVNNNNNK.",
    "..........KPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRDKRPPPFFFFLVVVVVVVVNNNNNK",
    "..........KPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRKPPFFFFFLVVVVVVVVVVNNNNK",
    ".........KPRRRRRRRRRRRRRRRRRRRRRRRKRRRRRRRRRRRPPPFFFFLLLUVVVVVVVVVVNNNK",
    ".........KRRRRRRKRRRRRRRRRRRRRRRRKKKRRRRRRRRPPPFFFFFLLLUUUVVVVVVVVVNNK.",
    "........KPRRRRRKKRRRRRRRRRRRRRRRRKKKRRRRRRPPPPFFFFFLLLUUUNNVVVVVVVVNK..",
    ".......KPRRRRRKKKRRRRRRKRRRRRRRRRKDKRRRRPPPPFFFFFLLLLUUUNNNNVVVVVVNK...",
    ".......KPPRRRRKDRRRRRRRKKRRRRRRRRRKRRRPPPPFFFFFFLLLUUUNNNNNVVVVVVKK....",
    "......KPPPPPPRKRRRRRRRKKKRRRRRRRRRRPPPPPFFFFFFLLLLUUUNNNNVVVVVVNK......",
    ".....KFFFPPPPPPPPRRRRRKDRRRRRRRPPPPPPPFFFFFFLLLLUUUUNNNNVVVVVVKK.......",
    ".....KFFFFFFPPPPPPPPPPPKPPPPPPPPPPPFFFFFFFFLLLLUUUNNNNNVVVVVNK.........",
    "....KLFFFFFFFFFFPPPPPPPPPPPPPPPFFFFFFFFFLLLLLUUUNNNNNNVVVVVKK..........",
    "....KLLLFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFLLLLLUUUUNNNNNVVVVVNK............",
    "...KULLLLLLFFFFFFFFFFFFFFFFFFFFFFFFLLLLLUUUUUNNNNNNVVVVVKK.............",
    "..KUUUULLLLLLLLFFFFFFFFFFFFFFFFLLLLLLLUUUUUNNNNNNVVVVVKK...............",
    "..KNUUUUUULLLLLLLLLLLLLLLLLLLLLLLLLUUUUUUNNNNNNVVVVVKK.................",
    ".KNNNNNUUUUUUULLLLLLLLLLLLLLLLLUUUUUUUNNNNNNNVVVVVKK...................",
    "KNNNNNNNNUUUUUUUUUUUUUUUUUUUUUUUUUUNNNNNNNNVVVVVKK.....................",
    "KVVNNNNNNNNNNUUUUUUUUUUUUUUUUUUNNNNNNNNNNVVVVVKK.......................",
    "KVVVVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVVVVVVKK.........................",
    ".KKVVVVVNNNNNNNNNNNNNNNNNNNNNNNNNNNVVVVVVKKK...........................",
    "...KKVVVVVVVNNNNNNNNNNNNNNNNNNNVVVVVVVKKK..............................",
    ".....KKKVVVVVVVVVVVVVVVVVVVVVVVVVVVKKK.................................",
    "........KKKKKVVVVVVVVVVVVVVVVVKKKKK....................................",
    ".............KKKKKKKKKKKKKKKKK........................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 19, 1, 1);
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
    const cut = t<14 || t>41 ? slice : t===14 ? nibble : bitten;
    const bounce = [0,1,3,2,0,-1,0][t-14] || 0;
    paint(cut,0,bounce);
    if (t>=16 && t<23) {
      const k = t-16;
      disc("R",17+k,11-Math.round(k*(6-k)/2),1);
      disc("P",12+k,6-Math.round(k*(6-k)/3),1);
    }
    return canvas;
  };
})();
return watermelon_iso;
},
function(){
const rocket_iso = (() => {
  // 打ち上げロケット　32コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 86;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", b: "#2a56ae", a: "#202e63", c: "#258ee8",
    m: "#571e33", o: "#ff6b22", d: "#64ceff"
  };
  const hull = { x: -1, y: 1, rows: [
    "..............................................KKKKKKKKKKKK....",
    "..........................................KKKKRRRRRRRRRRRRK...",
    ".......................................KKKRRRRRRRRPPPPPPPPPK..",
    ".....................................KKRRRRRRRRPPPPPPPPPRRRRK.",
    "...................................KKRRRRRRRPPPPPPPPPRRRRRRRMK",
    ".................................KKBBRRRRRPPPPPPPPPRRRRRRRRRmK",
    "...............................KKWWWBBBRPPPPPPPPPPRRRRRRRRREmK",
    ".............................KKWWWWWWWBBBPPPPPPPRRRRRRRRRRREMK",
    "....................KKKK....KWWWWWWWWWWWBBPPPPRRRRRRRRRRRREmMK",
    "................KKKKMMMMKKKKWWWWWWWWWWWWWBBBRRRRRRRRRRRRRREmMK",
    "............KKKKMMMMRRRMMMKWWWWWWWWWWWWWWWWBBRRRRRRRRRRRREmMMK",
    "..........KKMMMMMRRRPPRRKKWWWWWWWWWWWWWWWWWWBBRRRRRRRRRREEmMK.",
    ".........KMMMRRRRPPPRRRKWWWWWWWWWWWWWAAAAAWWWBBRRRRRRRRREmmMK.",
    "........KMMRRRPPPRRRRRKWWWWWWWWWWWWAAaaaaaAAAWBRRRRRRRREEmMMK.",
    ".......KMMRRPPRRRRRRRKWWWWWWWWWWWWAaaadccaaaAABBRRRRRREEmMMK..",
    "......KMMMRPRRRRRRRRRKWWWWWWWWWWWAaaddWWdccaaAABBRRRREEmmMMK..",
    "......KMMRPRRRRRRRRRKWWWWWWWWWWWAaadWWWWdcccaaAWBRRREEEmMMK...",
    ".....KMMRPRRRRRRRRRKWWWWWWWWWWWWAadWWWWWdcccbaAABBREEEmmMMK...",
    "....KMMRPRRRRRRRRRKWWWWWWWWWWWWAacdWWWWddcccbaaACBEEEmmMMK....",
    "...KMMMPRRRRRRRRRKWWWWWWWWWWWWWAacdWWdddccccbaaACBEEmmMMMK....",
    "..KMMMRRRRRRRRRRKWWWWWWWWWWWWWWAacdddddccccbbaaADBBmmMMMK.....",
    "..KMMRRRRRRRMMMKCWWWWWWWWWWWWWDAacccccccccbbbaaADABmmMMK......",
    ".KMMRRRRRRMMMMMKCCWWWWWWWWWWWWDAabcccccccddbaaaAASBmMMMK......",
    ".KMMRRRMMMMMMMKCCCCWWWWWWWWWWWWAAabccccbbddaaaADSSBBMMK.......",
    ".KMRRMMMMMMMKKCCCCCWWWWWWWWWWWWDAaabbbbbbaaaaaADSSBBMK........",
    "KMMMMMMMKKKKKCCCCCCCWWWWWWWWWWWDAAaaabbaaaaaaADSSBBBK.........",
    "KMMMKKKK....KCCCCCCCAWWWWWWWWWKKKAAaaaaaaaaaADDSBBDBK.........",
    ".KKK.........KCCCCCAAAWWWWWKKKRRMKAAAaaaaaAADDSBBDDK..........",
    "..............KCCCAAAAWWKKKRRPRMMKDDDAAAAADDDSBBDDK...........",
    "..............KCCAAAAAAKMRRRPRMMKWCDDDDDDDDSSBBDDK............",
    ".............KDKAAAAAAKMRRRPRRMMKCCCCAAASSSSBBDDK.............",
    "............KDDSKAAAAKMRRPPRRMMMKCCAAAASSSBBBDDK..............",
    "............KDSSSKAAAKMRPRRRMMMKCCAAASSSSBBBDDKK..............",
    "...........KBBBBBKAAKMRPRRRMMMMKAAAASSSBBBDDKKMMK.............",
    "..........KBBBBBBBKKMRRRRRMMMMKAAASSSBBBBDDKRRMMMK............",
    "..........KBBDDBBBKMRRRRRMMMMKAASSSSBBBDDKKRRRRMMMK...........",
    "..........KBDDDDDKMRRRRRRMMMKAASSSBBBDDDKPPPRRRMMMK...........",
    "..........KBDMMMKMMRRRRRMMMKBSSSBBBDDDKKRRRRRRMMMK............",
    "...........KDMMMKMRRRRRMMKKBBBBBBDDDKKPRRRRRRRMMMK............",
    "...........KDDMKMRRRMMMMKBBBBBBDDDKKRPRRRRRRRMMMK.............",
    "............KDKMMMMMMMMKBBBBBBBBKKRRPRRRRRRRRMMMK.............",
    ".............KMMMMMKKKKBKBBBBBKKMRRRPRRRRRRRMMMK..............",
    "..............KKKKKMMMMDKBBKKKDMMRRPRRRRRRRRMMMK..............",
    "...............KDMMMMMMDDKKBDDKMMRPRRRRRRRRMMMK...............",
    "................KDMMMMMMDBBBDKKMRRPRRRRRRRRMMMK...............",
    ".................KDDMMMMDBBBK.KMRPRRRRRRRRMMMK................",
    "..................KKDDDDDBBBK.KMRRRRRRRRRMMMMK................",
    "....................KKDDBBBK..KMRRRRRRRMMMMMK.................",
    "......................KKKKK...KMRRRRRRMMMMMK..................",
    ".............................KMMRRRRRMMMMMK...................",
    ".............................KMRRRRMMMMMMK....................",
    ".............................KMRRRMMMMMKK.....................",
    ".............................KMRMMMMMMK.......................",
    ".............................KMMMMMMMK........................",
    ".............................KMMMMKKK.........................",
    "..............................KKKK............................"
  ] };
  const flame = { x: -1, y: 34, rows: [
    "..............K...........",
    ".............KMK..........",
    "...........KKMoMK.........",
    "..........KMooooGKK.......",
    ".........KMooooGYGGK......",
    ".......KKMoooooYYYWGK.....",
    "......KMooooooGYYWYGGKK...",
    ".....KMooooooGYYWYYYGGGK..",
    "....KMMMMMoooGYYWYYYYGGGK.",
    ".....KKKMoooGYYWYYYYYYGK..",
    ".......KMooGYYWYYYYYGGoK..",
    "......KMoooGYYYYYGGGGoooK.",
    ".....KMoooGYYGGGGGGGoooMMK",
    ".....KMooGGGGGGGGGoooMMMK.",
    "....KMoooGGGGGooooooMMKK..",
    "...KMoooGGooooMooooMMK....",
    "...KMoooooooMMoooMMKK.....",
    "..KMooooooMMMMooMMK.......",
    ".KMMoooMMMMKMoMMMK........",
    ".KMooMMKKKKKMMMKK.........",
    "KMMKKKK...KMMMK...........",
    ".KK.......KMKK............",
    "...........K.............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 14, 1, 1);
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
    const t = frame % 32;
    const thrust = Math.sin(t*Math.PI/32)**2;
    const x = Math.round(3*thrust);
    const trail = Math.round(6*thrust)+(t%4===1 ? 1 : 0);
    for (let j=0;j<flame.rows.length+trail;j++) {
      for (let i=-trail;i<flame.rows[0].length;i++) {
        const depth = Math.max(0,(flame.y+j-flame.x-i-24)/2);
        const inset = Math.round(depth*trail/(15+trail));
        const c = flame.rows[j-inset]?.[i+inset];
        if (c && c!==".") dot(flame.x+i+x,flame.y+j-x,c);
      }
    }
    paint(hull,x,-x);
    return canvas;
  };
})();
return rocket_iso;
},
function(){
const seashell_iso = (() => {
  // 真珠の貝　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", C: "#daeaff", W: "#fffefd", Y: "#fff28a",
    m: "#981859", p: "#ff90b5", i: "#cbb7ff", h: "#9c6cfa",
    g: "#7241b1", u: "#ffcedc", d: "#64ceff", F: "#fff2ce",
    z: "#9cffe7", n: "#bcf4ff", r: "#de4180", f: "#49266a"
  };
  const lid = { x: -32, y: -2, rows: [
    "..............................KKKKK..............................",
    "......................KK.....KmmmmmK.....KK......................",
    "...................KKKmmKKKKKmpupppmKKKKKmmKKK...................",
    "..................KmmmppmmmmmFFFFFppmmmmmppmmmK..................",
    ".................KmruFFFFpmrFFFFFFFpprmFFFupprmK.................",
    "................KmruFFFFFFmuFFFFFFFuppmFFFFupprmK................",
    "...............KmruuFFFFFmpFFFFFFFFFpppmFFFuupprmK...............",
    "............KKKKmpuFFFFFmruFFFFFFFFFupprmFFFupppmKKKK............",
    "...........KmmmmrpuFFFFFmruFFFFFFFFFupprmFFFuppprmmmmK...........",
    "..........KmpuFmrpuFFFFFmpuuFFFFFFFuupppmFFFuppprmpppmK..........",
    ".........KmuuFFmrpuuFFFmrpuuFFFFFFFuuppprmFuuppprmuuppmK.........",
    "........KmuuFFFmrpuuFFFmrpuuuFFFFFuuuppprmFuuppprmFuuppmK........",
    ".......KmpuuFFFmrpuuuuFmrpuuuuuuuuuuuppprmuuuppprmFuupppmK.......",
    "......KmrpuuFFFmrpuuuuumrpuuuuuuuuuuuppprmuuuppprmFuuppprmK......",
    "......KmrpuuFFFmrppuuuumrppuuuuuuuuupppprmuupppprmFuuppprmK......",
    ".....KmmrpuuuFFmrppuuuumrppuuuuuuuuupppprmuupppprmuuuppprmKK.....",
    "....KmumrpuuuuFmrrppuuumrrppuuuuuuupprprrmupppprrmuuuppprmmmK....",
    "...KmuumrppuuuummrpppuummrppuuuuuuppprprmuppprprmuuupppprmppmK...",
    "..KmuuumrppuuuuumrrpupuumrppuppuupppprprmppprprrmuuupppprmuppmK..",
    ".KmpuuumrrppuuuumrrppuppmrrpupppupppprrrmppprprrmuupppprrmupppmK.",
    "KmrpuuuFmrpppuuuumrrpuppmmrrupppuppprrrmppprprrmuuppppprmuuppprmK",
    "KmrpuuuumrrpppuuummrrpupmmmrupppuppprrmmppprrrmuuppppprrmuuppprmK",
    "KmrpuuuumrrppppuuummrrupmmmrurppupprrrmmpprrrmuupppprprrmuuppprmK",
    "KmrppuuuumrrpupppummmrrummmppurrurrrrmmmrrrrmuppppprprrmuupppprmK",
    "KmrpppuuuumrrpuppppmmmrurmmppuprurpprmmrrrrmmppppprprrmuuppppprmK",
    "KmrrppuuuumrrrpupppmmmppummppuppuppprmmrprmmppppprprrrmuupppprrmK",
    ".KmrpppuuuumrrrpupppmmmpummmpuppupprpmmprmmmpppprprrrmuuppppprmK.",
    ".KmrrppppuuummrrruupmmmppmmmpuppupprpmmprmmpppprrrrmmupppppprrmK.",
    "..KmrrpppppuuumrrrrurmmmpmmmpuppupprmmmrpmmrrrrrrrmuppppprprrmK..",
    "...KmrrpuupppppmmmrrummmmpmmpuppupprmmmrmmmrrrrmmmppppprrprrmK...",
    "...KmrrrppuuppppmmmmpummmpmmmuppupprmmmpmmpprmmuppppprrpprrrmK...",
    "....KmrrrrppuuuppmmmmpmmmmmmmuppupprmmmmmmrrmmppppprrpprrrrmK....",
    ".....KmmrrrrpppuupmmmmpmmmmmmuppuprpmmpmmrpmmrrpprrpprrrrmmK.....",
    "......KKmrrrrrrrruummmmmmmmmmpupuprpmmmmmpmmprrrrrrrrrrrmKK......",
    "........KmmmrrrrrrpummmmmmmmmpupuprmmmmmpmmmprrrrrrrrmmmK........",
    ".........KKKmmmmmmmmpmmmmmmmmmupuprmmmmmmmmrrmmmmmmmmKKK.........",
    "............KKKKmmmmmmmmmmmmmmupuprmmmmmmmrmmmKKKKKKK............",
    "................KKmmmmmmmmmmmmupuprmmmmmmpmmmK...................",
    "..................KmmmmmmmmmmmupurpmmmmmmmmKK....................",
    "...................KKmmmmmmmmmmpprpmmmmmmmK......................",
    ".....................KmmmmmmmmmpprmmmmmmKK.......................",
    "......................KKmmmmmmmpppmmmmmK.........................",
    "........................KKmmmmmmppmmmmK..........................",
    "..........................KmmmmmmmmmKK...........................",
    "...........................KKmmmmKKK.............................",
    ".............................KKKK................................"
  ] };
  const bowl = { x: -26, y: 31, rows: [
    "....................KKKKKKKKKKKKKKKKK....................",
    "...............KKKKKrppppppppppppppprKKKKK...............",
    "...........KKKKpppppppppfffffffffpppppppppKKKK...........",
    ".........KKpppppfffffffffffffffffffffffffpppppKK.........",
    "......KKKppppfffffffffffffffffffffffffffffffppppKKK......",
    ".....KrpppfffffffffgggggggggggggggggggfffffffffppprK.....",
    "....KpppffffffgggggggggggggggggggggggggggggffffffpppK....",
    "..KKppfffffgggggggggggggggggggggggggggggggggggfffffppKK..",
    ".KrppffffgggggggggggggggggggggggggggggggggggggggffffpprK.",
    ".KppffffgggggggggggggggghhhhhhhhhggggggggggggggggffffppK.",
    "KrppfffggggggggghhhhhhhhhhhhhhhhhhhhhhhhhgggggggggfffpprK",
    "KrppffgggggghhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhggggggffpprK",
    "KrppffgggghhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhggggffpprK",
    "KrppffggghhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhgggffpprK",
    "KrrppffgghhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhggffpprrK",
    "KrrrppffghhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhgffpprrfK",
    "KrrrrpppfghhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhgfppprrrfK",
    "KrrrrrrpppfghhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhgfppprrrfffK",
    ".KrrrrrrrppppfgghhhhhhhhhhhhhhhhhhhhhhhhhggfpppprrrrfffK.",
    ".KrrrrrrrrrpppppfffggggghhhhhhhhhgggggfffppppprrrrrffffK.",
    "..KrrrrrrrrrrrrpppppppppfffffffffppppppppprrrrrrffffffK..",
    "...KmrrrrrrrrrrrrrrrrppppppppppppppprrrrrrrrrrfffffffK...",
    "....KKmmrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrmffffffffKK....",
    "......KmmmmmmrrrrrrrrrrrrrrrrrrrrrrrrmmmffffffffffK......",
    ".......KKfmmmmmmmmmmmmmmmmmmmmmmmmmmffffffffffffKK.......",
    ".........KKKffmmmmmmmmmmmmmmmmfffffffffffffffKKK.........",
    "............KKKfffffffffffffffffffffffffffKKK............",
    "...............KKKKKKfffffffffffffffKKKKKK...............",
    ".....................KKKKKKKKKKKKKKK....................."
  ] };
  const pearl = { x: -11, y: 23, rows: [
    "...........fffffff...........",
    "........fffWWWWWWCfff........",
    ".......fWWWWWWWWWWWCnf.......",
    "......fWWWWWWWWWWWWWCnf......",
    ".....fWWWWWWWWWWWWWWCCnf.....",
    "....fWWWWWWWWWWWWWWWWCnnf....",
    "...fWWWFFFFFWWWWWWWWWCCnif...",
    "..fWWWFWWWWFFWWWWWWWWCCniif..",
    "..fWWFFWWWWFFFWWWWWWWCCnnif..",
    ".fWWWFFFFFFFFFWWWWWWWCCCnihf.",
    ".fWWWFFFFFFFFFWWWWWWWWCCCihf.",
    "fCWWWWFFFFFFFWWWWWWWWWCCCChff",
    "fCWWWWWFFFFFWWWWWWWWWCCCCChgf",
    "fCWWWWWWWWWWWWWWWWWWWCCCCCCgf",
    "fCWWWWWWWWWWWWWWWWWWWCCCCCCff",
    "fCWWWWWWWWWWWWWWWWWWCCCCCCCff",
    "fnCWzWWWWWWWWWWWWWWWCCCCCCCff",
    "fnCCCzWWWWWWWWWWWWWCCCCCCCCff",
    ".fnCCzCWWWWWWWWWWWCCCCCCCCCf.",
    ".fnnCCzCWWWWWWWWCCCCCCCCCCff.",
    "..fnnnzCCCCCCCCCCCCCCCCpCCf..",
    "..fiinnzzCCCCCCCCCCCCCpCCff..",
    "...fiiipnzzCCCCCCCCCppCCff...",
    "....fhiippizzzzzzCCpCCCff....",
    ".....fhhhhpppppppppCCfff.....",
    "......fgghhhhgggggfffff......",
    ".......ffggggggfffffff.......",
    "........fffffffffffff........",
    "...........fffffff..........."
  ] };
  const lip = { x: -28, y: 37, rows: [
    "....KKKKK...........................................KKKKK....",
    "...KppuupK.........................................KppuupK...",
    "..KpuuppuuK.......................................KpuuppuuK..",
    ".KpupppppppK.....................................KpupppppppK.",
    ".KpppppppppK.....................................KpppppppppK.",
    ".KpppppppppKKKKKK...........................KKKKKKpppppppppK.",
    "KrppppppppprppuupK.........................KppuuprppppppppprK",
    "KrppppppppppuuppuuK.......................KpuuppurppppppppprK",
    "KrrppppppppupppppppKKKKKK...........KKKKKKpuppppprrppppppprrK",
    "KmrrppppprpppppppppKppuupK..KKKKK..KppuupKpppppppmrrppppprrmK",
    "KmrrrrrrrrppppppppppuuppuuKKppuupKKpuuppuupppppppmrrrrrrrrrmK",
    ".KmrrrrrrrpppppppppuppppppppuuppuupuppppprppppppppmrrrrrrrmK.",
    ".KmrrrrrrrpppppppppppppppppuppppppppppppprppppppppmrrrrrrrmK.",
    "..KmmmrmmrrpppppppppppppppppppppppppppppprrppppppprmmmrmmmK..",
    "...KmmmmmmrrppppprppppppppppppppprpppppppmrrppppprrmmmmmmK...",
    "....KmmmmmrrrrrrrrppppppprppppppprpppppppmrrrrrrrrrmmmKKK....",
    ".....KmmmmmrrrrrrrrpppppprppppppprrpppppppmrrrrrrrmmmK.......",
    "......KKmmmrrrrrrmrrppppprrppppppmrrppppprmrrrrrrrmKK........",
    "........KmmmmmrmmmrrrrrrrmrrpppppmrrrrrrrrrmmmrmmmK..........",
    ".........KKmmmmmmmmrrrrrrmrrrrrrrrmrrrrrrrmmmmmmmK...........",
    "...........KmmmmmmmrrrrrrrmrrrrrrrmrrrrrrrmmmmmKK............",
    "............KKmmmmmmmmrmmmmrrrrrrrmmmmrmmmmmmKK..............",
    "..............KKKmmmmmmmmmmmmmrmmmmmmmmmmmKKK................",
    ".................KKKKmmmmmmmmmmmmmmmmKKKKK...................",
    ".....................KKKKKmmmmmKKKKKK........................",
    "..........................KKKKK.............................."
  ] };
  const cap = { x: -26, y: 29, rows: [
    "...................KKKKKKKKKKKKKKKKKKK...................",
    "..............KKKKKuuuuFFFFFFFFFuuupppKKKKK..............",
    "...........KKKppppppuuuuFFFFFFFFuuuppppppppKKK...........",
    "........KKKuuppppppppuuuFFFFFFFuuuppppppppppppKKK........",
    "......KKFFuuupppppppppuuuFFFFFFuuupppppppppppppppKK......",
    ".....KFFFFFuupppppppppuuuFFFFFFuupppppprrpppppppppuK.....",
    "...KKFFFFFFuuupppppppppuuuFFFFuuuppppprrrppppppppuuuKK...",
    "..KFFFFFFFFFuupppppppppuuuuFFuuuppppprrrrpppppppppppppK..",
    ".KFFFFFFFFFFuuppppppppppuuuuuuuuppppprrrrppppppppppppppK.",
    ".KuuFFFFFFFFuuupppppppppuuuuuuuupppprrrrrppppppppppppprK.",
    "KpuuuFFFFFFFFuuppppppppppuuuuuupppprrrrrppppppppppppprrrK",
    "KpppuuuFFFFFFuuppppppppppuuuuuupppprrrrrpppppppppppprrmmK",
    "KpppppuuuFFFFFuuppppppppppuuuuuppprrrrrppppppppppprrrmmmK",
    "KpppppppuuuFFFuuppppppppppuuuupppprrrrrpppppppppprrmmmmmK",
    "KpppppppppuuFFFuupppprpppppuuuppprrrrrppppppppprrrmmmmmmK",
    ".KpppppppppuuuuuupppprrppppuuuppprrrrrpppppppprrmmmmmmrK.",
    ".KuppppppppppuuuuuppprrrppppuppprrrrrpppppppprrmmmmmmrrK.",
    "..KuupppppppppuuuuupprrrrpppuppprrmrrpppppprrmmmmmmrrpK..",
    "...KKuppppppppppuuuppprrrppppppprmmrpppppprrmmmmmrrpKK...",
    ".....KuupppprrpppuuupprrrrppppprmmrrppppprmmmmmrrppK.....",
    "......KKuuppprrrpppuppprrrppppprmmrppppprmmmmrrppKK......",
    "........KKKupprrrrppppprrrpppprmmrpppprmmmmrrpKKK........",
    "...........KKKpprrrppppprmrppprmmrppprmmmrrKKK...........",
    "..............KKKKKrrppprmrppprmrppprmKKKKK..............",
    "...................KKKKKKKKKKKKKKKKKKK..................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 8, 1, 1);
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
    const age = (t+27)%60;
    const openness = Math.min(1,Math.max(0,Math.min(age-5,54-age)/11));
    const height = Math.round(10+30*openness);
    for (let y=0;y<height;y++) {
      const row = lid.rows[Math.round(y*(lid.rows.length-1)/(height-1))];
      for (let i=0;i<row.length;i++) {
        if (row[i]!=="." && openness>0.18) dot(lid.x+i,41-height+y,row[i]);
      }
    }
    paint(bowl);
    const cover = 51-Math.round(23*openness);
    each(cap,(x,y,c)=>{ if (y<=cover) dot(x,y,c); });
    const rise = Math.round(21*(1-openness));
    each(pearl,(x,y,c)=>{ if (y+rise<=48 && openness>0.1) dot(x,y+rise,c); });
    paint(lip);
    if (age>=18 && age<=40) {
      const colors = ["p","Y","z","d","i"];
      const step = age-18;
      const x = -5+Math.round(step*16/22);
      star(x,32,3,colors[Math.floor(step/5)]);
      star(x,32,1,"W");
      if (step>5 && step<15) star(7,39,2,"W");
    }
    return canvas;
  };
})();
return seashell_iso;
},
function(){
const trap_iso = (() => {
  // 床のとげ罠　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 88;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", Y: "#fff28a"
  };
  const stone = { x: -1, y: 22, rows: [
    "...................KK...............................................",
    ".................KKAAKK.............................................",
    "...............KKAAAAAAKK...........................................",
    ".............KKAAAASSAAAAKK.........................................",
    "...........KKAAAASSAASSAAAAKK.......................................",
    ".........KKAABBBBBBBAAASSAAAAKK.....................................",
    ".......KKABBKKKDDDDKKBBAASSAAAAKK...................................",
    ".....KKAABKDDDDKKKKDDKKBAAASSAAAAKK.................................",
    "...KKAAABKKKKKKKKKKKKDDKBAAAASSAAAAKK...............................",
    ".KKAAAASBKKKKKKKKKKKKKKKBAAAAAASSAAAAKK.............................",
    "KCAAWSSABKKKKKKKKKKKKKKKBAAAAAAAASSAAAAKK...........................",
    "KBCCAWWSCBKKKKKKKKKKKKKBCAAAAAAAAAASSAAAAKK.........................",
    "KBBBCCAWWCBBKKKKKKKKKBBCAAAAAAAAAAAAASSAAAAKK.......................",
    "KBBBBBCCAWCCCBBBBBBBCCCAAAAAAAAAAAAAAAASSAAAAKK.....................",
    "KBBBBBBBCCAWWCCCCCCCAAAAAAAAAABBBBBBBAAAASSAAAAKK...................",
    "KBBBBBBBBBCCAWWSAAAAAAAAAAABBKKKDDDDKKBBAAASSAAAAKK.................",
    "KBBBBBBBBBBBCCAWWSAAAAAAAABKDDDDKKKKDDKKBAAAASSAAAAKK...............",
    "KBBBBBBBBBBBBBCCAWWSAAAAABKKKKKKKKKKKKDDKBAAAAASSAAAAKK.............",
    "KBBBBBBBBBBBBBBBCCAWWSAAABKKKKKKKKKKKKKKKBAAAAAAASSAAAAKK...........",
    "KBBBBBBBBBBBBBBBBBCCAWWSABKKKKKKKKKKKKKKKBAAAAAAAAASSAAAAKK.........",
    "KDBBBBBBBBBBDBBBBBBBCCAWWCBKKKKKKKKKKKKKBCAAAAAAAAAAASSAAAAKK.......",
    "KDDDBBBBBBBBDDDBBBBBBBCCAWCBBKKKKKKKKKBBCAAAAAAAAAAAAAASSAAAAKK.....",
    ".KDDDDBBBBBBDDDDDBBBBBBBCCACCCBBBBBBBCCCAAAAAAABBBBBBBAAASSAAAAKK...",
    "..KKDDDBBBBBDDMDDDDBBBBBBBCCAWCCCCCCCAAAAAAABBKKKDDDDKKBBAASSAAAAKK.",
    "....KKDBDDBBDDMMMDDDDBBBBBBBCCAWWSAAAAAAAAABKDDDDKKKKDDKKBAAASSAACCK",
    "......KKDDDDDDMMMMMDDDDBBBBBBBCCAWWSAAAAAABKKKKKKKKKKKKDDKBSSAACCSSK",
    "........KKDDDDMMMMMMMDDDDBBBBBBBCCAWWSAAAABKKKKKKKKKKKKKKKBAACCSSSSK",
    "..........KKDDMMMMMMMMMDDDDBBBBBBBCCAWWSAABKKKKKKKKKKKKKKKBCCSSSSSSK",
    "............KDDMMMMMMMMMMDDBBBBBBBBBCCAWWSCBKKKKKKKKKKKKKBCSSSSSSSSK",
    ".............KKDDMMMMMMMMDDBBBBBBBBBBBCBAWWCBBKKKKKKKKKBBCSSSSSSSSSK",
    "...............KKDDMMMMMMDDBBBBBBBBBBBBBBCAWCCCBBBBBBBCCCSSSSSSSSSSK",
    ".................KKDDMMMMDDBBBBBBBBBBBBBBBCCAWWCCCCCCCSSSSSSSSSSSSSK",
    "...................KKDDMMDDBBBBBBBBBBBBBBBBBCCAAACCSSSSSSSSSSSSSSSSK",
    ".....................KKDDDDDBBBBBBBBBBBBBBBBBBCCCSSSSSSCSSSSSSSSSSSK",
    ".......................KKDDDDDBBBBBBBBBBBBBBBBBASSSSSSSCSSSCSSSSSDDK",
    ".........................KKKDDDDBBBBBBBBBBBBBBBASSSSSSSCSCCSSSSDDDDK",
    "............................KKDDDDBBBBBBBBBBBBBASSSSSSSCCSSSSDDDDKK.",
    "..............................KKDDDDBBBBBBBBBBBASSSSSSSSSSSDDDDKK...",
    "................................KKDDDDBBBBBBBBBASSSSSSSSSDDDDKK.....",
    "..................................KKDDDDBBBBBBBASSSSSSSDDDDKK.......",
    "....................................KKDDDBBBBBBASSSSSDDDDKK.........",
    "......................................KKDDDDBBBASSSDDDDKK...........",
    "........................................KKDDDDBASDDDDKK.............",
    "..........................................KKDDDDDDDKK...............",
    "............................................KKDDDKK.................",
    "..............................................KKK..................."
  ] };
  const spike = { x: -7, y: -33, rows: [
    ".......K.......",
    "......KSK......",
    "......KWK......",
    "......KWK......",
    ".....KSABK.....",
    ".....KSABK.....",
    ".....KWCBK.....",
    ".....KWCBK.....",
    ".....KWCAK.....",
    ".....KWCAK.....",
    "....KSWCABK....",
    "....KSWCABK....",
    "....KWWCABK....",
    "....KWWCABK....",
    "....KWWCABK....",
    "...KSWWCABBK...",
    "...KSWWCAABK...",
    "...KSWWCAABK...",
    "...KWWWCAABK...",
    "...KWWWCAABK...",
    "..KSWWACAABK...",
    "..KSWWACAABBK..",
    "..KSWWACAABBK..",
    "..KSWWACAAABK..",
    "..KWWWACAAABK..",
    "..KWWWACAAABK..",
    ".KSWWWACAAABBK.",
    ".KSWWWACAAABBK.",
    ".KSWWWACAAABBK.",
    ".KSWWWACAAABBK.",
    ".KWWWWACAAABBK.",
    "KSWWWSACAAAABK.",
    "KSWWSSACAAAABBK",
    "KSWSSSACAAAABBK",
    "KBBSSSAAAAAABBK",
    "KBBBBBBAAAABBK.",
    ".KKBBBBBABBKK..",
    "...KKKKBBKK....",
    ".......KK......"
  ] };
  const lamp = { x: 13, y: 45, rows: [
    ".R.........",
    "ERYY.......",
    "ERYYYY.....",
    "EERRYRRR...",
    "..EERRRRRR.",
    "....EERRRR.",
    "......EERRE",
    "........EEE",
    "..........E"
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
    const age = (t+24)%48;
    paint(stone);
    const lift = age<18 ? 0 : age<22 ? (age-17)*8 : Math.max(0,32-Math.max(age-31,0)*4);
    if ((age<18 && age%6<3) || (age>=18 && age<31)) paint(lamp);
    if (lift) {
      for (let i=0;i<3;i++) {
        const cx = 15+17*i, cy = 31+Math.round(8.5*i);
        each(spike,(x,y,c)=>{
          const h = y+32-lift;
          if (h<=3-Math.floor(Math.abs(x)/3)) dot(cx+x,cy+h,c);
        });
      }
    }
    return canvas;
  };
})();
return trap_iso;
},
function(){
const postbox_iso = (() => {
  // 街角の郵便ポスト　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 89;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", F: "#fff2ce"
  };
  const box = { x: -1, y: -2, rows: [
    "....................KKKKK....................",
    "..................KKPPPPPKK..................",
    ".............KKKKKPPPPPPPPPKKKKK.............",
    "...........KKRRRPPPPPPPPPPPRRRRRKK...........",
    ".........KKRPPPPPPPPPPPPPPPRRRRRRRKK.........",
    ".......KKRPPPPPPPPERPPPPPMMRRRRRRRREKK.......",
    "......KRRPPPPPPPPPERRRRREMMRRRRRRRRREEK......",
    ".....KRRPPPPPPFFFFFPRRRRERRRRRRRRRRREEEK.....",
    "....KRRPPPPFFFPPPPPPPPPRRRRRRRRRRRRREEEEK....",
    "...KRRRPPPPPPPPPPPPPPRRRRRRRRRRRRRRREEEEEK...",
    "...KRRRRPPPPPPPPPPRRRRRRRRRRRRRRRRRRRREEEK...",
    "..KRRRRRRPPPPPPRRRRRRRRRRRRRRRRRRRRRRRRREMK..",
    ".KRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMRK.",
    ".KRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRK.",
    "KRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRK",
    "KRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRK",
    "KRRPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRK",
    "KMRRPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMK",
    "KMRRRPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMK",
    "KMMRERRPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMRMMK",
    "KMMMREERRPPPRRRRRRRRRRRRRRRRRRRRRPPPRRMMRMMMK",
    ".KMMMMEEERRRPPPRRRRRRRRRRRRRRPPPPRRRMMMMMMMK.",
    "..KMMMMEEEEERRRPPPPPPPPPPPPPPRRRRMMMMMMMMMK..",
    "...KMMMMMEEEEEEEEEERRRRRRREEEMMMMMMMMMMMMK...",
    "...KRRMMMMMEEEEEEEEEEEEEEMMMMMMMMMMMMKKKMK...",
    "...KRRRPMMMMMMMMMMMMMMMMMMMMMMMMMMKKKKKKMK...",
    "...KRRRPPPPMMMMMMMMMMMMMMMMMMMMKKKKKKKKKMK...",
    "...KRRRPPPPPPPPPMMMMMMMMMMMMKKKKKKKKKKKKMK...",
    "...KRRRPPPPPPPPPPPPPPMMMKKKKKKKKKKKKKKKKMK...",
    "...KRRRPPPPPPPPPPPMMMKKKKKKKKKKKKKKKKKKKMK...",
    "...KRRRPPPPPPPPMMMKKKKKKKKKKKKKKKKKKKKKKMK...",
    "...KRRRPPPPPPPMKKKKKKKKKKKKKKKKKKKKKKMMMMK...",
    "...KRRRPPPPPPPMKKKKKKKKKKKKKKKKKKKMMMMMMMK...",
    "...KRRRPPPPPPPMKKKKKKKKKKKKKKKKMMMMMMPPPMK...",
    "...KRRRPPPPPPPMKKKKKKKKKKKKKMMMMMMPPPEMMMK...",
    "...KRRRPPPPPPPMKKKKKKKKKMMMMMMMPPPEEEEMMMK...",
    "...KRRRPPPPPPPMKKKKKKMMMMMMMPPPEEEEEEEMMMK...",
    "...KRRRPPPPPPPMKKKMMMMMMPPPPRRREEEEEEMMMMK...",
    "...KRRRPPPPPPPMMMMMMMPPPPPPPRRREEEMMMMMMMK...",
    "...KRRRPPPPPPPMMMMPPPPPPPPPPRRRMMMRREMMMMK...",
    "...KRRRPPPPPPPMPPPPPPPPPPPPPMMMRRRRREMMMMK...",
    "...KRRRPPPPPPPPPRRRRRRRRMMMMRRRRRRRREMMMMK...",
    "...KRRRPPPPPPRRRRRRRRMMMRRRRRRRRRRDREMMMMK...",
    "...KRRRPPPRPPRRRRRRRMERRPRRRRRRRRDDREMMMMK...",
    "...KRRRRRPRPPRRRRRRRMERPPRRRRRRRRDDREMMMMK...",
    "...KRRRRRPRPPRRRRRRRMERPPRRRRRRRRDRREMMMMK...",
    "...KRRRRRPRPPRRRRRRRMERPPRRRRRRRRRRREMMMMK...",
    "...KRRRRRPRRRRRRRRRRMERPPRRRRRRRRREEEMMMMK...",
    "...KRRRRRRPRRRRRRRRRMERPRRRRRRREEEMMMEMMMK...",
    "...KRRRRRRPRRRRRRRRRMERRRRRREEEMMMEEEEMMMK...",
    "...KRRRRRRRRRRRRRRRRMERREEEEMMMEEEEEEEMMMK...",
    "...KRRRRRRRRRRRRRRRRMEEEMMMMRREEEEEEEEMMMK...",
    "...KERRRRRRRRRRRRRRRMMMMRRRRRREEEEEEEEMMEK...",
    "...KEERRRRRRRRRRRRRRMRRRRRRRRREEEEEEEEMEEK...",
    "...KEEERRRRRRRRRRRRRRRRRRRRRRREEEEEEEEEEMK...",
    "....KEEEERRRRRRRRRRRRRRRRRRRRREEEEEEEEEMK....",
    ".....KEEEEEERRRRRRRRRRRRRRRRRREEEEEEEEMK.....",
    "......KRREEEEEEERRRRRRRRRRREEEEEEEEEMMK......",
    ".......KKRRREEEEEEEEEEEEEEEEEEEEEEMMKK.......",
    ".......KSSBBRRRREEEEEEEEEEEEEEEEEBBSSK.......",
    ".......KBBBBBBSAARRRRRRRRRRRBBDBBBBBBK.......",
    ".......KBBBBBBBAAAAAAAAAASSSBBDBBBBBBK.......",
    ".......KBBBBBBBSSAAAAAAAASSSDDDBBBBBDK.......",
    ".......KDBBBBBBSSSSSSSSSSBBBDDBBBBBBDK.......",
    ".......KDBBBBBBBBSSSSSSSSBBBBBBBBBDDDK.......",
    "........KDBBBBBBBBBBBBBBBBBBBBBBDDDDK........",
    "........KDBBBBBBBBBBBBBBBBBBBBBBDDDDK........",
    ".........KKBBBBBBBBBBBBBBBBBBDDDDDKK.........",
    "...........KKBBBBBBBBBBBBBBDDDDDKK...........",
    ".............KKKBBBBBBBBBBBDDKKK.............",
    "................KKKKKKKKKKKKK................"
  ] };
  const letter = { x: 14, y: 28, rows: [
    ".KKKKKKKKKKKKKKKKKKKKKKKKK.",
    "KWWWWWWWWWWWWWWWWWWWWWWWWWK",
    "KAWWWWWWWWWWWWWWWWWWWWWWWAK",
    "KACWWWWWWWWWWWWWWWWWWWWWCAK",
    "KACCSWWWWWWWWWWWWWWWWWSCCAK",
    "KACCCSWWWWWWWWWWWWWWWSCCCAK",
    "KACCCCSWWWWWWWWWWWWWSCCCCAK",
    "KACCCCCSSWWWWWWWWWSSCCCCCAK",
    "KACCCCCCCSWWRRRWWSCCCCCCCAK",
    "KACCCCCCCSSRRRRESCCCCCCCCAK",
    "KACCCCCCSCCRRRRECSCCCCCCCAK",
    "KACCCCSSCCCRRREMCCSSCCCCCAK",
    "KACCCSCCCCCCEEMCCCCCSCCCCAK",
    "KACCSCCCCCCCCCCCCCCCCSCCCAK",
    "KACSCCCCCCCCCCCCCCCCCCSSCAK",
    "KASCCCCCCCCCCCCCCCCCCCCCSAK",
    "KSAAAAAAAAAAAAAAAAAAAAAAASK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKK."
  ] };
  const flap = { x: 12, y: 19, rows: [
    "...........................M.",
    "........................MMMMM",
    ".....................MMMPPPMM",
    "..................MMMPPPRREMM",
    "...............MMMPPPRRRRREMM",
    "...........MMMMPPPRRRRRREEEMM",
    "........MMMPPPPRRRRRREEEMMMM.",
    ".....MMMPPPRRRRRRREEEMMMMMM..",
    "..MMMPPPRRRRRRREEEMMMMMM.....",
    ".MPPPRRRRRREEEEMMMMMM........",
    "MMERRRRREEEMMMMMMM...........",
    "MMERREEEMMMMMMM..............",
    "MMEEEMMMMMM..................",
    "MMMMMMMM.....................",
    "MMMMM........................",
    ".M..........................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 18, y + 11, 1, 1);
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    paint(box);
    const slide = Math.max(0,Math.min(15,Math.round((t-11)*1.1)));
    if (t<25) {
      const dy = Math.max(0,5-t);
      each(letter,(x,y,c)=>{
        const v = y-slide+dy;
        const u = x+Math.round(0.38*(v-29));
        if (v>28) dot(u+dy,v+Math.floor((26-u)*0.32),c);
      });
    }
    const open = Math.min(3,Math.max(0,Math.min(t-1,27-t)));
    paint(flap,0,-open);
    if (!open) line("P",15,34,38,27);
    return canvas;
  };
})();
return postbox_iso;
},
function(){
const calculator_iso = (() => {
  // 電卓　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 86;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", G: "#ffbf2f",
    Y: "#fff28a", H: "#733828", b: "#2a56ae", a: "#202e63",
    c: "#258ee8", V: "#154336", N: "#237942", U: "#4db349",
    L: "#adec55", T: "#ea9647", d: "#64ceff", J: "#aa5128",
    n: "#bcf4ff"
  };
  const pad = { x: -1, y: -1, rows: [
    "......................................KKK............................",
    "...................................KKKBBBKK..........................",
    "..................................KBAAAAABBKK........................",
    ".................................KBAAWWWWWABBKK......................",
    "................................KBAAWAAAAAWWABBKK....................",
    "...............................KBAAWADDAAAAAWWABBKK..................",
    "...............................KBAWADVVDDAAAAAWWABBKKK...............",
    "..............................KBAAWDVNNVVDDAAAAAWWABBBKK.............",
    ".............................KBAAWDVNUUNNVVDDAAAAAWWAABBKK...........",
    "............................KBAAWDDNUULUUNNVVDDAAAAAWWAABBKK.........",
    "...........................KBAAWDDNUULLLLUUNNNVDDAAAAAWWAABBKK.......",
    "..........................KBAAWADVUULLLLLLLUUNNNVDDDAAAAWWAABBKK.....",
    ".........................KBAAWADVNULLLLLLLLLLUUNNNVVDDAAAAWWAABBKK...",
    "........................KBAAWADVNULLLLLLLLLLLLLUUUNNVVDDAAAAWWAABBK..",
    "........................KBAWADDNULLLLLLLLLLLLLLLLUUUNNNVDDAAAAWWAABK.",
    ".......................KBAAWDDNULLLLLLLLLLLLLLLLLLLUUUNNNVDDAAAAAABK.",
    "......................KBAAWDDVVVNULLLLLLLLLLLLLLLLUUUUUUNNNVDDAAAAABK",
    ".....................KBAAWAAADDVVVNULLLLLLLLLLLLUUUUUUUUUUNNNVDDAAABK",
    "....................KBAAWSSAAAADDVVVNULLLLLLLLLUUUUUUUUUUUUUVDDAAABBK",
    "...................KBAAWSSSSSAAAADDVVVVULLLLLLUUUUUUUUUUUUUVDDAAABBBK",
    "..................KBAAWSSSSSSSSAAAADDVVVVULLUUUUUUUUUUUUUUVVDAAABBBBK",
    ".................KBAAWSSSSSSSSSSSSAAADDVVVVNUUUUUUUUUUUUUNVDAAAABBBBK",
    ".................KBAAWSSSSSSSSSSSSSSAAADDVVVVNUUUUUUUUUUUVDAAAABBBBBK",
    "................KBAAWSSSSSSSSSSSSSSSSSAAAADDVVVVUUUUUUUUVDDAAABBBBBDK",
    "...............KBAAWSSSSSSSSSSSSSSSSSSSSAAAADDVVVVUUUUUVDDAAABBBBBDBK",
    "..............KBAAWSSSSSSSSSSSSSSSSSSSSSSSSAAADDVVVVUUVVDAAABBBBBBBK.",
    ".............KBAAWSSSSSSSSSSSSSSSSSSSSSSSSSSSAAADDVVVVVDAAABBBBBBDK..",
    "............KBAAWSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAAADDVVDAAAABBBBBDBK..",
    "...........KBAAWSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAADDAAAABBBBBDBK...",
    "..........KBAAWSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAAAAABBBBBDBK....",
    "..........KBAAWSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAABBBBBDBK.....",
    ".........KBAAWSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBBBBK......",
    "........KBAAWSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBBBDK.......",
    ".......KBAAWSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBBBDBK.......",
    "......KBAAWSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBBBDBK........",
    ".....KBAAWSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBBDBK.........",
    "....KBAAWSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBBBBK..........",
    "...KBAAWSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBBBDK...........",
    "...KBAAWSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBBBDBK...........",
    "..KBAAWSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBBBDBK............",
    ".KBAAWSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBBBDBK.............",
    "KBAAWSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBBBDBK..............",
    "KSAAAAASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBBBBBK...............",
    "KSBAAAAAASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBBBDK................",
    "KSSAAAAAAAASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBBBDBK................",
    "KSSBBAAAAAAAAASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBBBDBK.................",
    "KSSSSBBAAAAAAAAASSSSSSSSSSSSSSSSSSSSSSSSSSSBBBBBDBK..................",
    "KDSSSSSBBBAAAAAAAASSSSSSSSSSSSSSSSSSSSSSSSBBBBBDBK...................",
    "KSSSSSSSSBBBAAAAAAAASSSSSSSSSSSSSSSSSSSSSBBBBBBBK....................",
    ".KDSSSSSSSSSBBBAAAAAAAASSSSSSSSSSSSSSSSSBBBBBBDK.....................",
    ".KSSSSSSSSSSSSBBBAAAAAAAASSSSSSSSSSSSSSBBBBBBDBK.....................",
    "..KDDSSSSSSSSSSSBBBBAAAAAAASSSSSSSSSSSSBBBBBDBK......................",
    "..KSSDDSSSSSSSSSSSSBBBBAAAAAAASSSSSSSSBBBBBDBK.......................",
    "...KKSSDDSSSSSSSSSSSSBBBBAAAAAAASSSSSBBBBBBBK........................",
    ".....KKSSDDDSSSSSSSSSSSBBBBBAAAAAASSBBBBBBDK.........................",
    ".......KKSSSDDSSSSSSSSSSSSBBBBAAAAABBBBBBDBK.........................",
    ".........KKKSSDDSSSSSSSSSSSSBBBBBBBBBBBBDBK..........................",
    "............KKSSDDDSSSSSSSSSSSBBBBBBBBBDBK...........................",
    "..............KKSSSDDSSSSSSSSSSSBBBBBBDBK............................",
    "................KKKSSDDSSSSSSSSSBBBBBBBK.............................",
    "...................KKSSDDDSSSSSSBBBBBDK..............................",
    ".....................KKSSSDDSSSSBBBBDBK..............................",
    ".......................KKKSSDDSSBBDDBK...............................",
    "..........................KKSSDDDDBBK................................",
    "............................KKSSBBKK.................................",
    "..............................KKKK..................................."
  ] };
  const key = { x: -5, y: -4, rows: [
    "......DD....",
    "....DDWWDD..",
    "...DCWCCWWD.",
    "..DCWCCCCCCD",
    ".DCWCCCCCCBD",
    "DCWCCCCCCCBD",
    "DBBCCCCCCBD.",
    "DBBBBCCCBBD.",
    ".DDBBBBBBD..",
    "...DDBBBD...",
    ".....DDD...."
  ] };
  const blue = { x: -5, y: -4, rows: [
    "......aa....",
    "....aannaa..",
    "...adnddnna.",
    "..adndddddca",
    ".acndddddcba",
    "acndddddccba",
    "abbcdddccba.",
    "abbbbcccbba.",
    ".aabbbbbba..",
    "...aabbba...",
    ".....aaa...."
  ] };
  const enter = { x: -10, y: -4, rows: [
    "...........HH....",
    ".........HHYYHH..",
    "........HGYGGYYH.",
    ".......HGYGGGGGTH",
    "......HGYGGGGGTJH",
    ".....HGYGGGGGTJJH",
    "....HGYGGGGGTJJH.",
    "...HTYGGGGGTJJH..",
    "..HTYGGGGGTTJH...",
    ".HTYGGGGGTTJH....",
    "HTYGGGGGTTJJH....",
    "HJJTGGGTTJJH.....",
    "HJJJJTTTJJH......",
    ".HHJJJJJJH.......",
    "...HHJJJH........",
    ".....HHH........."
  ] };
  const readout = { x: 30, y: 7, rows: [
    "......LL.....................",
    ".....LLLLL...................",
    "....LLLLLLLL.................",
    "...LLLLLLLLYYL...............",
    "...LLLLLLYYYYYYY.............",
    "..LLLLLYYYYYYYYYYYL..........",
    ".LLLLYYYYYYYYYYYYLLLL........",
    "LLLYYYYYYYYYYYYLLLLLLYL......",
    "..YYYYYYYYYYYLLLLLLYYYYYL....",
    "....YYYYYYYLLLLLLYYYYYYLLLL..",
    "......LYYLLLLLLYYYYYYLLLLLLLL",
    "........LLLLLYYYYYYLLLLLLLLL.",
    "..........LLYYYYYLLLLLLLLLL..",
    ".............YYLLLLLLLLLLL...",
    "...............LLLLLLLLLLL...",
    ".................LLLLLLLL....",
    "...................LLLLL.....",
    ".....................LL......"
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    paint(pad);
    const step = Math.floor(t/8);
    const selected = [1,9,7,6,11,-1][step];
    for (let row=0;row<4;row++) {
      for (let col=0;col<4;col++) {
        if (row===3 && col===3) continue;
        const down = selected===row*4+col && t%8<4;
        const x = 23+col*8-row*5;
        const y = 21+col*4+row*6;
        const face = col===3 && row===2 ? enter : col===3 || row===0 ? blue : key;
        paint(face,x,y+(down ? 1 : 0));
      }
    }
    if (step===4 || (step<4 && t%8===3)) paint(readout);
    return canvas;
  };
})();
return calculator_iso;
}
]);
