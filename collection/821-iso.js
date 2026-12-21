window.pixelBatch("821-iso",[
function(){
const villager_iso = (() => {
  // 村人　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", P: "#ff8980", Y: "#fff28a",
    O: "#ca7026", H: "#733828", s: "#f39964", w: "#dec0a1",
    t: "#ffdab3", y: "#9b7d71", V: "#154336", N: "#237942",
    U: "#4db349", T: "#ea9647", F: "#fff2ce", I: "#ffdf9e",
    J: "#aa5128", j: "#482333"
  };
  const legs = { x: 2, y: 40, rows: [
    "........................KKKKKKK.......",
    "............KKKKKKKKKKKKjjjjjjjK......",
    ".....KKKKKKKjjjjjjjjjjHHHHHjjjjK......",
    "....KjjjjjjjHHHHHHHHHHHHHHHjjjjK......",
    "....KjHHHHHHHHHHHHHHHHHHHHHHjjjK......",
    "....KjHHHHHHHHHHHHHHHHHHHHHHjjjjK.....",
    "....KjHHHHHHHHHHHHHHHHHHHHHHjjjjK.....",
    "....KjHHHHHHHHHHHHHHHHHHKKKKHjjjK.....",
    "....KjHHHHHHHHHHHHHHHKKKjJjjKKKjK.....",
    "....KjjJHHHHHHHHHHHHKJJJJJJJJJJKKK....",
    "....KjjHJHHHHHHHHHjKJJJJJJJOOJJJJKK...",
    "....KjjKKKKHHHHHHjKjJJJJJJJJJOOOJJKK..",
    "...KKKKjJjjKKKJHHjKjJHHJJJJJJJJJOJJKK.",
    "..KKJJJJJJJJJJKKjjKjjJJHHJJJJJJJJOJjKK",
    ".KKJJJJJJJOOJJJJKjKKjjJJJHHHHHJJJJJjKK",
    "KKjJJJJJJJJJOOOJJKKKKjjjJJJJJJHHHHjjKK",
    "KKjJHHJJJJJJJJJOJJKKKKjjjjjjjJjjjjjKK.",
    "KKjjJJHHJJJJJJJJOJjKKKKKjjjjjjjjjjKK..",
    ".KKjjJJJHHHHHJJJJJjKK.KKKKKjjjjKKKK...",
    "..KKjjjJJJJJJHHHHjjKK...KKKKKKKKKK....",
    "...KKjjjjjjjJjjjjjKK.......KKKK.......",
    "....KKKjjjjjjjjjjKK...................",
    ".....KKKKKjjjjKKKK....................",
    ".......KKKKKKKKKK.....................",
    "..........KKKK........................"
  ] };
  const shirt = { x: 0, y: 24, rows: [
    "........................KKKK......KKK........",
    "..................KKKKKKVVVVK...KKIIIKK......",
    "............KKKKKKVVVVVVVVVVVKKKFFFFFIIK.....",
    ".......KKKKKVVVVVVVVVVVNNNNNVVVFFFFFFIIwK....",
    ".....KKKKKKKVVNNNNNNNNNNNNNNwwwwFFFFFFIIwK...",
    "....KKKIFFIIKKNNNNNNNwwwwwwwFFFwVFFFFIIIwK...",
    "...KKFFFFFFIIIKNNwwwwwwFFFFFFFFwVVVFFIIIwK...",
    "..KKFFFFFFFFIIIKUUwwFFFFFFFFFFwUVVVVFIIIwyK..",
    ".KKFFFFFFFFFIIIwKUwwwFFFFFFFFFwUNVVVIIIwwyK..",
    "KKFFFFFFFFFFIIIwwKUwwFFFFFFFFFwUUNVVIIIwwyK..",
    "KKFFFFFFFFFIIIIwwKUwwwFFFFFFFwwUUNNVIIwwwyK..",
    "KKFFFFFFFFIIIIwwwKUUwwFFFFFFFwUVUNNVIIwwyyK..",
    "KKIFFFFFFIIIIIwwyKUUwwwFFFFFFwUVUUNVFFFttK...",
    "KKIIIIIIIIIIIwwwyKNUUwwFFFFFFwVUUUNVFFFFttK..",
    "KKIIIIFFFFFFFwwyyKUNUwwwFFFFwwVUUUNVFFFFttsK.",
    "KKwIIFFFFFFFFFyyyKUUNUwwFFFFwUVUUUNVFFFFttsHK",
    ".KKwFFFFFFFFFFFyKUUUUNwwwFFFwVUUUUNVFFFtttsHK",
    "..KKwFFFFFttFFHKjUUUUNUwHHHHHHUjjjNVFFtttssHK",
    "..KKwFFFFFFttyHKjjjjjUNHYYYYYYHjjjNVtttttssHK",
    "..KKyFFFFFFttsHKHHjjjjjHYYYYYYHHHjjVttttssHHK",
    "..KKtFFFFFFttsHKjjHHHjjHOHHHHOHjjjjVtssssHHK.",
    "..KKtFFFFFtstsHKjjjjjHHHOHHHHOHjjNNVsssHHHK..",
    "..KKtFFFFtttssHKjjjjjjjHOOOOOOHUUNNVHHHHHK...",
    "..KKttttttttssHKUUjjjjjjHHHHHHUNNNVVKKKKK....",
    "..KKstttttssssHKNUUUUUUUNUUUNVNNVVVK.........",
    "...KKssssssssHKVNNNUUUNNNVVVVVVVVKK..........",
    "....KKssssHHHKVVVVVVNNNVVVKKVVVKK............",
    ".....KKHHHHHKKKVVVVVVVVVVK..KKK..............",
    "......KKKKKKK..KKKKKVVVKK....................",
    ".......KKKKK........KKK......................"
  ] };
  const head = { x: -2, y: 0, rows: [
    "........................KKK....................",
    "...........K.....KKKKKKKjjjKKKK................",
    "..........KjKKKKKJJJJJjjjHHjjjjKKKK............",
    "..........KjjjJJJJJJjjjHJJJHHHjjjjjKK..........",
    ".........KjjHHjjJJjjjHJJJJJJJJJHHjjjjK.........",
    ".........KjjHHHHjjjHHJJJJJOOOOOJJJHHjjKK.......",
    "........KjjHHHHHHHHJJJOOOOOOOOOOOOOJHHjjK......",
    ".......KJjjHHJJJJJJJOOTTTTOOOOOJJJJJJJHjjK.....",
    "......KJjjHHJJJJJJOOTTOOOOOJJJJJJJJJJJJHjjKK...",
    ".....KjjjjJJJJJJJOTTOOOOOOOJJJHHHHJJJJJJHHjjK..",
    "....KjjjHJJJJJJOTTOOOOOOOOJJJHJJJJJJJJJJJHHjjK.",
    "..KKjjHHJJJJJOOOOOOOJJJJJJJJHJHJJJJJHJJJJHHHjK.",
    ".KjjHHHHHHHJOOOOOOOOJJJJJJJHJHHHHJJJJHHHJJHHjK.",
    "KjjHHHHHHHJJOOOJJOOJJJJJJJHJHHHHHHHJJHHHHHHHjK.",
    ".KjjjHHHHJJOOOJJJJJJHJJJJHHHHHHHHHHHjjHHHHHHHjK",
    "..KKjjHHHJJOJJJJJJJHHJJJJHHHHjHHHHHFjjjjHHHHHjK",
    "..KHjjHHJJOJJJJHJHHHHHHHHHHHjFjjHjFFFFFjjjjHHjK",
    "..KjjHHJJJJJJJHHHHHHHHjHHHjjFFFjjjFFFFFFFFjjjjK",
    "..KjHHJJJJJJJHHHHHHHHHjjHjjFFFFFjFFFFFFFFFFjjjK",
    ".KjjHHHJHJJJHHHjHHHHHjjjjFFFFFFFFFFFFFFFFFFtKK.",
    ".KjjjHJHHHHHHjjjjjHHjFFjFFFFFFFFFFFFFFFFFFFtK..",
    "..KjjHJHHHHHjjjtjjjjjFFFFFFFFFFFFFFFFFFFFFFtK..",
    "..KjjHHJHHjjjjtttjjjjFFFFFFFFFFFFFFFFFFFFFFtK..",
    "...KjjHJHjjjtttPtsjjFFFFFFFFFFFFFFFFFFFFFFFtK..",
    "....KjHjJjjjttPtPssjFFFFFFFFFFFFFFFFFFFFFFFtK..",
    "....KjjjjjjjtttssPHHFFFFFFFFFFFFFFFFFFFPPPPtK..",
    ".....KjjjjjjssssssHHtFFFFFFFFFFFFFFFFFFPPPPK...",
    "......KjjjjjssssHHHtPPPPPFFFFFFFFFFFFFFFFttK...",
    ".......KKjjjHHHHHHttPPPPPFFFFFFHFFFHHFFFttK....",
    ".........KjjjjjsssttttttFFFFFFFFHHHFFFFttsK....",
    "..........KKjjjjsssttttttFFFFFFFFFFFFFttsK.....",
    "............KKjjjsssttttttttFFFFFFFttttsK......",
    "..............KKKjjssstttttttttttttttsKK.......",
    ".................KKKsssstttttttttttssK.........",
    "....................KKKsssssssssssKKK..........",
    ".......................KKKKKKKKKKK............."
  ] };
  const eyes = { x: 22, y: 18, rows: [
    "..............KKK.",
    ".............KKWWK",
    ".KKK.........KKWWK",
    "KKWWK........KKKKK",
    "KKWWK........KHHHK",
    "KKKKK.........KKK.",
    "KHHHK.............",
    ".KKK.............."
  ] };
  const blink = { x: 21, y: 21, rows: [
    ".............K....K",
    "..............KKKK.",
    "K....K.............",
    ".KKKK.............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 19, y + 8, 1, 1);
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
    const t = frame % 60;
    const lift=Math.round(Math.sin(t*Math.PI/15));
    paint(legs);
    paint(shirt,0,lift);
    paint(head,0,lift+1);
    paint(t===14||t===15||t===48||t===49?blink:eyes,0,lift+1);
    return canvas;
  };
})();
return villager_iso;
},
function(){
const child_iso = (() => {
  // 子ども　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#b6643f", H: "#572c29", b: "#2a56ae", s: "#f39964",
    c: "#258ee8", t: "#ffdab3", T: "#eca270", F: "#fff2ce",
    J: "#7e402b", j: "#352034"
  };
  const shoes = { x: 6, y: 38, rows: [
    "......................KKK........",
    ".....................KsssK.......",
    "....................KtttssK......",
    "......KKK..........KtttttssK.....",
    ".....KsssK........KHtttttssHK....",
    "....KtttssK.......KHtttttssHK....",
    "...KtttttssK......KHtttttssHK....",
    "..KHtttttssHK.....KHtttttssHK....",
    "..KHtttttssHK.....KHtttttssHK....",
    "..KHtttttssHK.....KHtttttssHK....",
    "..KHtttttssHK.....KHRRRRRRRRRK...",
    "..KHtttttssHK....KEERRRPPPPPRRK..",
    "..KHtttttssHK....KEERRRRRRRRPRRK.",
    "..KHRRRRRRRRRK..KMEEERRRRRRRRRRK.",
    ".KEERRRPPPPPRRK.KMFEEERRRRRRRRRMK",
    ".KEERRRRRRRRPRRK.KMFEEEEEEEEEEEMK",
    "KMEEERRRRRRRRRRK.KMMFFFEEEEEEFFK.",
    "KMFEEERRRRRRRRRMK.KKMMFFFFFFFMMK.",
    ".KMFEEEEEEEEEEEMK...KKMMMMMMMKK..",
    ".KMMFFFEEEEEEFFK......KKKKKKK....",
    "..KKMMFFFFFFFMMK.................",
    "....KKMMMMMMMKK..................",
    "......KKKKKKK...................."
  ] };
  const toes = { x: 6, y: 35, rows: [
    ".....................KKK.........",
    "....................KsssK........",
    "...................KtttssK.......",
    ".....KKK..........KtttttssK......",
    "....KsssK.........KtttttssK......",
    "...KtttssK.......KHtttttssHK.....",
    "..KtttttssK......KHtttttssHK.....",
    "..KtttttssK......KHtttttssHK.....",
    ".KHtttttssHK.....KHtttttssHK.....",
    ".KHtttttssHK.....KHtMMMMssHK.....",
    ".KHtttttssHK.....KMRRRRRRRMK.....",
    ".KHtttttssHK....KMFRRRRRRRRRK....",
    ".KHtMMMMssHK....KMFRRRRPRRRRRK...",
    ".KMRRRRRRRMK....KMFRRRRRPPRRRRK..",
    "KMFRRRRRRRRRK...KMFFRRRRRRPPRRRK.",
    "KMFRRRRPRRRRRK...KMFFRRRRRRRPRRRK",
    "KMFRRRRRPPRRRRK..KMFFFRRRRRRRPRRK",
    "KMFFRRRRRRPPRRRK..KMFFFRRRRRRRRRK",
    ".KMFFRRRRRRRPRRRK..KMFFFFRRRRRRRK",
    ".KMFFFRRRRRRRPRRK...KMMFFFFFFFFMK",
    "..KMFFFRRRRRRRRRK....KMMMFFFFMMK.",
    "...KMFFFFRRRRRRRK.....KKKMMMMKK..",
    "....KMMFFFFFFFFMK........KKKK....",
    ".....KMMMFFFFMMK.................",
    "......KKKMMMMKK..................",
    ".........KKKK...................."
  ] };
  const jumper = { x: -2, y: 26, rows: [
    "..............KKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "........KKKKKKJJJJJJJJJJJJJJJJJJJJYYYYYGGKK.....",
    "......KKKKKKKJJJJJJJJJJJJJJJJJJJJJYYYYYYGGGK....",
    "....KKKKYYYGGKKGGGGGGGGGGGGGGGGGGGJYYYYYGGGGK...",
    "...KKKYYYYYYYGGKKGGGGGGGGGGGGGGGGGJYYYYYGGGGK...",
    "..KKGYYYYYYYYGGGGKGGGGGGGGGGGGGGGGGYYYYGGGGGJK..",
    "..KKYYYYYYYYYGGGGKGGGYYYYYYYYYYYYYYJYYGGGGGGJK..",
    ".KKGYYYYYYYYGGGGGGKGGYYYYYYYYYYYYYYJYGGGGGGGJK..",
    ".KKGYYYYYYYGGGGGGJKGGYYYYYYYYYYYYYYGJGGGGGGGJK..",
    ".KKGYYYYYYGGGGGGGJKGGGYYYYYYYYYYYYYGJGGGGGGJJK..",
    ".KKGGGGGGGGGGGGGGJKGGGYYYYYYYYYYYYYYJGGGGGJJsK..",
    ".KKGJJGGGGGGGGGGJJKGGGYYYYYYYYYYYYYYGJGGJJJJtsK.",
    ".KKHGGJJGGGGGGGJJJKGGGYYYYYYYYYYYYYYGJJJJJJttsK.",
    ".KKtJGGGJJGGGJJJJKGGGGYYYYYYYYYYYYYYGJJJJFtttsHK",
    ".KKFFFJGGGJJJJJKKGGGGGGYYYYYYYYYYYYYJFFFFtttssHK",
    "KKHFFFFFJJJJJKKGGGGGGGGYYYYYYYYYYYGGJttttttssHHK",
    "KKtFFFFFttssHKJGGGGGGGGYYYYYYYYYGGGJbtttttsssHK.",
    "KKtFFFFtttssHKJJJJJJJJGGGGGGGGJJJJJJcsssssssHHK.",
    "KKttttttttssHKcJJJJJJJJJJJJJJJJJJJcccbHssHHHHK..",
    ".KKtttttsssHKccccccccccJJJJJJJccccbbbbKKHHHKK...",
    ".KKsssssssHHKcccccccccbbbbccccbbbbbbKK..KKK.....",
    "..KKHssHHHHKbbbbcccccbbbbbbbbbbbbKKK............",
    "...KKKKHKKKbbbbbbbbbbbbKKKbbbKKKK...............",
    "....KKKKKKKKKKKKbbbbbbbK..KKK...................",
    ".......K........KKKKKKK........................."
  ] };
  const bob = { x: -1, y: 1, rows: [
    "......................KKKKK......................",
    ".................KKKKKHHHHHKKKKK.................",
    "..............KKKJJJJJHHHHHHHHHHKKK..............",
    "............KKJJJJHHHHHHHJJJHHHHHHHKK............",
    "..........KKJJHHHHHHHJJJJJJJJJJJHHHHHKK..........",
    ".........KJJHHHHHJJJJJJJJJJJJJJJJJJHHHHK.........",
    "........KJJHHHJJJJJJJJJJJJOOOOOJJJJJJHHHK........",
    ".......KJJHHHJJJJJJJJJOOOOJJJJJOOOJJJJHHHK.......",
    "......KJJHHHJJJJOTTJJJJJJJJJJJJJJJJJJJJHHHK......",
    ".....KJJHHJJJOTTTJOOJJJJJJJJJJJJJJJJJJJJJHHK.....",
    "....KHJHHJJJOJJJJJJJJJJHHHHHHJJJJJJJJJHJJJHjK....",
    "....KJHHJJJOJJJJJJJJJJHHHHHHHJJJHHHJJJJHHHHHK....",
    "...KHJHHJJOJJJJJHJJJJJHHHHHHHHJJHHHHHJJHHHHHHK...",
    "...KHHHJJOJJJJJHHHJJJHHHHHHHHHJHHHHHHHHHHHHHHK...",
    "..KHHHHJJJJJJJJHHHJJJHHHHHHHHHHHHHHHHHHHHHHHHHK..",
    "..KHHHHJJJHHJJHHHHHJHHHHHHHHHHHHHHHHHHHHHHHHHHK..",
    "..KHHHJJJHHHJHHHHHHHHHHHHjFHHHHHHHHHHHHHHHHHHHHK.",
    ".KjHHHJJJHHHHHHHHHHHHHHHHjFHHHHHHHHHHFHHHHHHHHHK.",
    ".KjHHHJJHHHHHHHHHHHHHHHHjFFjjjjjjjjHHFFFFFFFtjjK.",
    ".KjHHJJHHHHHHHHHHjjjjjjjjFFFFFFFFFFFFFKKKFFFtjjK.",
    ".KjHHJHHHHHHHHHHHHHHHHFFFFFFFFFFFFFFFKKWWKFFFtjK.",
    ".KjHHHHHHHHHHHHHHHHFFFFFFKKKFFFFFFFFFKKWWKFFFtjK.",
    ".KjHHHHHHHHHHttHHHHFFFFFKKWWKFFFFFFFFKKKKKFFFtjK.",
    ".KjHHJHHHHtttsttHHHFFFFFKKWWKFFFFFFFFKHHHKFFFtjK.",
    "KjjHHJHHHHttststHHHFFFFFKKKKKFFFFFFFFFKKKFFFFtjjK",
    "KjjjHJHHHHtstttsHHFFFFFFKHHHKFFFFFFFFFPPPPPFFjjjK",
    "KjjjHJHHHHttttttHHFFFFFFFKKKFFFFFFFFFPPPPPPPFjjjK",
    "KjjjHJHHHHtttttttHPPPPPPPFFFFFFMMMFFFFPPPPPFsjjjK",
    "KjjjHJHHHHHttttttHPPPPPPPFFFFFMMMMMFFFFFFFFFjjjjK",
    "KjjjHJHHHHHtttttttPPPPPPPFFFFFFPPPFFFFFFFFFjjjjjK",
    "KjjjHJHHHHHHHHsssttttFFFFFFFFFFFFFFFFFFFFFsjjjjjK",
    ".KjjjJHHHHHjHHHssstttttFFFFFFFFFFFFFFFFFtsjjjjjjK",
    "..KjjjJHHHHjjjjjsssttttttFFFFFFFFFFFFFttsjjjjjKK.",
    "...KKjjJjHHjjjjjjjssstttttttFFFFFFFtttsjjjKKKK...",
    ".....KKKjjjjjjjjjjjjsssstttttttttttssKKKKK.......",
    "........KKKKKKjjjjjjKKjsssssssssssKKK............",
    "..............KKKKKK..KKKKKKKKKKKK..............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 18, y + 12, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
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
    const t = frame % 48;
    const rise=pulse(t,6,10,19,25);
    const y=Math.round(-3*rise+pulse(t,24,26,27,30));
    const bounce=pulse(t,8,11,12,16)+pulse(t,23,28,29,34);
    paint(rise<.5?shoes:toes);
    paint(jumper,0,y);
    bend(bob,(j,row)=>row>25&&row<34?-bounce:0,y-1-Math.round(bounce));
    return canvas;
  };
})();
return child_iso;
},
function(){
const farmer_iso = (() => {
  // 農家　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", b: "#2a56ae",
    s: "#df8d56", a: "#202e63", c: "#258ee8", t: "#ffbd83",
    T: "#ea9647", d: "#64ceff", F: "#fff2cd", J: "#aa5128",
    j: "#482333"
  };
  const farmer = { x: 2, y: 7, rows: [
    "......................KKKKK...................",
    ".................KKKKKKKKKKKKKKK..............",
    "..............KKKKKKKKJJJJHKKKKKKKK...........",
    "............KKKKKJJJJJJJJJJJJJHHKKKKK.........",
    "...........KKKJJJJJJJJJJJJJJJJJHHHHKKK........",
    "..........KKJJJJJJJJJJJJJJJJJJJJHHHHHKK.......",
    ".........KKJJJJJJJJJJJJJJJJJJJJJJHHHHHKKK.....",
    "........KKJJJJJJJJJJJJJJJJJJJJJJJHHHHHHKKK....",
    ".......KKJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJKK...",
    "......KKJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJKK...",
    ".....KKJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJKK..",
    ".....KKJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJKK..",
    "....KKHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJjKK.",
    "....KKJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJtJJJJKK.",
    "....KKHJJJJJJJJJJJJJJJJJJJJJJtttJJJJtttttJJKK.",
    "....KKHJJJJJJJJJJJJJJJJtttJJJtttttttKKttttsKK.",
    "....KKHHJJJttttJJJJJtttKKKtJtttttttKKWKttttHKK",
    "....KKHHHJttttttJJJtttKKWWKttttttttKKKKttttHKK",
    "....KKHHHHttttttJJJtttKKWWKttttttttKHHKttttHKK",
    ".....KKHHHtttttssJHtttKKKKKtttttttttKKtttttHKK",
    ".....KKHHHstttssssHtttKHHHKttttttttttPPPPttHKK",
    "......KKHHssssssHHHttttKKKtttttttttttPPPPtHKK.",
    "......KKKHHHsssHHHPPPPPtttttttttttttttttttHKK.",
    "....KKKKCKjHHHHHttPPPPPtttttHtttHHtttttttHKK..",
    "...KKKWWWWKjjHHHsttttttttttttHHHttttttttHKK...",
    "..KKCWWWWWWKjjjjjsstttttttttttttttttttHHKK....",
    "..KKWWWWWWWCKKjjjjjHstttttttttttttttHHKKK.....",
    ".KKWWWWWWWWCCCKKKjjjjHHHHtttttttHHHHKKKK......",
    ".KKWWWWWWWCCCAASKKKKKKjjHHHHHHHHHKKKbaK.......",
    "KKCCWWWWWCCCCAASBKYGccKKKKKKKKKKKGcbbbK.......",
    "KKCCCCCCCCCCAAASBKGOccccccccddddGOcbbbK.......",
    "KKACCCCWWWWWCASSBKcccaddddddcccccaccbbK.......",
    ".KKACWWWWWWWWWCBKccccacccccccccccaccbbK.......",
    ".KKAWWWWWWWWWWWBKcccccaccccccccccaccbbK.......",
    "..KKWWFFFFtWWWWKccccccacccccccccaacccbK.......",
    "..KKWFFFFFttWSSKccccccaaacccccaacccccbaK......",
    "..KKFFFFFFttsBBKcccccccccaaaaacccccbbbaK......",
    ".KKFFFFFFFstssBKccccccccbbbccccbbbbbbaaK......",
    ".KKtFFFFFttsssKbbbbcccbbbbbbbbbbbbbbaaaK......",
    ".KKtFFFFttttsHKbbbbbbbbbbbaaaabbbbaaaaaK......",
    ".KKttttttttssHKbbbbbbbbbKJaaaaaaaaaaJJHKK.....",
    ".KKsttttttssHHKaaaabbbaaKJJJaaaaJJJJOOJHKK....",
    "..KKsttsssssHKaaaaaaaaaKKJJJJJJJJJJJJJHHjKK...",
    "...KKsssssHHKJJJJJaaaajKKHJJJJJJJJJJJJHHjKK...",
    "....KKHHHHHKJJJJJOOOOJJHKHjjJJJJJJJJHHHjjKK...",
    ".....KKKKKKJJJOOOJJJJOOJHKJHjjJJJHHjjjjjKK....",
    "......KKKKJJJJJJJJJJJJJHHjKKHHjjjjjjjjjKK.....",
    "........KKHJJJJJJJJJJJJHHjKKKKKjjjjjKKKK......",
    "........KKHjjJJJJJJJJHHHjjKKKKKKKKKKKKK.......",
    ".........KKJHjjJJJHHjjjjjKK....KKKKK..........",
    "..........KKKHHjjjjjjjjjKK....................",
    "...........KKKKKjjjjjKKKK.....................",
    ".............KKKKKKKKKKK......................",
    "................KKKKK........................."
  ] };
  const hat = { x: -1, y: 2, rows: [
    ".....................KKKKKKKKKKK.....................",
    "..................KKKGFFFFFFGGGGKKK..................",
    "...............KKKYYFFYYYYYYYYGGGGGKKK...............",
    "..............KYYYFFYYYYYYYYYYYGGGGGGGK..............",
    ".............KYYFFYYYYYYYYYYYYYGGGGGGGGK.............",
    ".........KKKKYYYYYYYYYYYYYYYYYYGGGTTTGGGKKKK.........",
    "......KKKYGGYYYYYYYYYYYYYYYYYYYTTTGGGTTGGGGYKKK......",
    "....KKYGGGGGYYYYYYYYYYYYYYYYYGGGGGGGGGGGGTGGGGYKK....",
    "...KYGGGGGYGYYYYYYYYYYYYYYYYGGGGGGGGGGGGGTGGGGGGYK...",
    "..KGGGGGYYGGGYYYYYYYYYYYYGGGGGGGGGGGGGGGTTGGGGGGGGK..",
    ".KGGGGYYGGGGGGGYYGGGGGGGGGGGGGGGGGGGGGGTTTGGGGGGGGGK.",
    "KYGGYYGGGFFGGOGGGYYYYYGGGGGGGGGYYYYYGGTTOOGGGGGGGGGYK",
    "KGGYGGGFFGGOGGOOGGGGGGYYYYYYYYYGGGGGGTOOTOGGGGGGGGGGK",
    "KTGGGGGGGGGGGGGGOOOOOGGGGGGGGGGGGGGOOOGGGGGGGGGGGGGTK",
    "KJGGGGGGGGGGGGGGGGGGGOOOOOOOOOOOOOOGGGGGGGGGGGGGTTGHK",
    ".KJGGTTTGTTGTTGGTTGGTTGGGGGGGGGGGGGGGGGGGGGOOTTTGGHK.",
    "..KJTGGGTTTOOOOGGGGGGGGGGGGGGGGGGGGGGGGOOOOTGGGGTHK..",
    "...KJOTGGGGGTTTOOOOOOOOGGGGGGGGGGOOOOOOTGGGGGGTHHK...",
    "....KKOOOTGGGGGGGGTTTTTOOOOOOOOOOTTGGGGGGGGTHHHKK....",
    "......KKKOOOOTTGGGGGGGGGTTTTTTGGGGGGGGTTJJHHKKK......",
    ".........KKKKOOOOOOOTTTTTTTTTTTTTOJJJJJJKKKK.........",
    ".............KKKKKKKOOOOOOOOOOOOOKKKKKKK.............",
    "....................KKKKKKKKKKKKK...................."
  ] };
  const rest = { x: 36, y: 29, rows: [
    "....KKKKKKK....",
    "...KCWWWCCAK...",
    "..KWWWWWWCCAK..",
    ".KCWWWWWWCCASK.",
    ".KWWWWWWWCCASK.",
    ".KWWWWWWCCCASK.",
    "KCCWWWWCCCAASBK",
    "KCCCCCCCCCAASBK",
    "KACCCCCCCAASSBK",
    ".KACFFFFtAASBK.",
    ".KFFFFFFttsSBK.",
    ".KFFFFFFttsBBK.",
    "KtFFFFFtttsHK..",
    "KtFFFFtttssHK..",
    "KsttttttssHHK..",
    ".KtttttsssHK...",
    ".KssssssHHHK...",
    "..KKHHHHHKK....",
    "....KKKKK......"
  ] };
  const elbow = { x: 36, y: 27, rows: [
    "..............KKK.....",
    "............KKFFtKK...",
    "....KKKKK..KFFFFFttK..",
    "..KKCCCSSKKFFFFFFttsK.",
    ".KBCWWWCCStFFFFFFttsHK",
    ".KCWWWWWWCtFFFFFtttssK",
    "KACWWWWWWWtFFFFttttsHK",
    "KACWWWWWWWttttttttssHK",
    "KAACWWWWWWstttttsssHHK",
    "KBAACWWWWWWsssssssHHK.",
    "KBBAACCWWWCAssssHHHK..",
    ".KBBAAACCCAASSHHHKK...",
    ".KBBBAAAAAASSBBKK.....",
    "..KBBBBAAASSBBK.......",
    "...KKBBBBBBBBBK.......",
    ".....KKBBBBBKK........",
    ".......KKKKK.........."
  ] };
  const reach = { x: 39, y: 11, rows: [
    "......KKKKK.....",
    ".....KKKKKKK....",
    "....KKFFFttKK...",
    "...KKFFFFFttKK..",
    "..KKFFFFFFttsKK.",
    ".KKtFssFFFttsHKK",
    ".KKtFFFsssttsHKK",
    ".KKtFFFFttttsHKK",
    ".KKttssttttssHKK",
    ".KKstttsssssHHKK",
    "..KKsssssssHHKK.",
    "...KKssssHHHHKK.",
    "....KKHHHHHsHKK.",
    "....KKHtttssHKK.",
    "....KKHtttssHKK.",
    "....KKHtttssHKK.",
    "....KKHtttssHKK.",
    "....KKHtttssHKK.",
    "...KKKHtttssHKK.",
    "..KSWKHtttssHKK.",
    ".KAWWKHtttssHKK.",
    ".KWWWKHtttssHKK.",
    "KAWWWKHtttssHKBK",
    "KAWWWKHtttssHKSK",
    "KAAWWKHtttssHKBK",
    "KBAAWKHHsssHHKBK",
    "KBAAAAKHHHHHKSBK",
    ".KBSAAAKHHHKSBK.",
    ".KBBBBSSKKKBBBK.",
    "..KKBBBBBBBBKK..",
    "....KKKKKKKK...."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 11, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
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
    const t = frame % 60;
    const tip=pulse(t,13,18,28,34);
    paint(farmer);
    if(t<9||t>=39)paint(rest);
    else if(t<12||t>=35)paint(elbow);
    turn(hat,9,16,-.105*tip*180/Math.PI,0,-3,true);
    if(t>=12&&t<35)bend(reach,(j,y)=>(35-y)*tip*.025,-Math.round(3*tip));
    return canvas;
  };
})();
return farmer_iso;
},
function(){
const merchant_iso = (() => {
  // 商人　50コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#d58041", H: "#733828", s: "#ffad64", t: "#ffdab3",
    i: "#cbb7ff", h: "#9c6cfa", g: "#7241b1", J: "#ac5734",
    j: "#482333", f: "#49266a"
  };
  const feet = { x: 7, y: 42, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "..KjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjK....",
    "..KjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjK....",
    "..KjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjK....",
    "..KjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjK....",
    "..KjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjK....",
    "..KjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjK....",
    "..KjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjK....",
    "..KjjjjjjjjjjjjjjjjjjjjjJJJJJJJHHKK...",
    "..KjjjjjjjjjjjjjjjjjjjJJJJJJJJJJHHHK..",
    "..KjjjjjjjjjjjjjjjjjjJJJJJJJOOOJHHHHK.",
    "..KjjJJJJJJJJHjjjjjjJJJJJOOOJJJOOOHHjK",
    "..KJJJJJJJOOOOHHKKKKHJJJJJJJJJHHHHGjjK",
    ".KJJJJJOOOJJJHOOHK.KHHJJJJJHHHHHHHjjjK",
    "KHJJJJJJJJJJJHHHGjK.KHHHHHHHHHHHjjjjK.",
    "KHJJJJJJJJJHHHHHjjK..KjHHHHHHjjjjjjK..",
    "KHHJJJJJJHHHHHHjjjK...KKjjjjjjjjjKK...",
    ".KHHHHHHHHHHHjjjjK......KKKKKKKKK.....",
    "..KHHHHHHHHjjjjjK.....................",
    "...KKjjjjjjjjjKK......................",
    ".....KKKKKKKKK........................"
  ] };
  const coat = { x: 4, y: 24, rows: [
    "...............................KKK........",
    ".........................KKKKKKfffK.......",
    "....................KKKKKfffffffffK.......",
    "..............KKKKKKfffffffffffffffK......",
    "........KKKKKKfffffffffffffffffffffK......",
    ".....KKKffffffffffffggggggggggggggfK......",
    "....KfggggggggggggggggggggggggggggfK......",
    "....KfggggggggggggggggggggggggggggffK.....",
    "....KfgggggggggggggghhhhhggggggggggfK.....",
    "...KffgggggghhhhhhhhhhhhhggggggggggfK.....",
    "...KfgghhhhhhhhhhhhhhhhhhggggggggggffK....",
    "...KfgghhhhhhhhhhhhhhhhhhggggggggggffK....",
    "...KfgghhihhhhhhhhhhhhhhgggggggggggffK....",
    "...KfgghhihhhhhhhhhhhhhhggggggggggggffK...",
    "..KffgghhhihhhhhhhhhhhhhggggggggggggffK...",
    "..KffgghhhihhhhhhhhhhhhhggggggggggggffK...",
    "..KfggghhhihhhhhhhhhhhhhgggggggggggGGfK...",
    "..KfggGGGhihhhhhhhhhhhhhgHHHHHgGGGGGGffK..",
    "..KfggGGGGGGGGhhhhhhhhhgHYYYGGHGGGGGGGfK..",
    ".KffggGGGYYYGGGGGGGhhhhHYYYPPRGHYYYGGGfK..",
    ".KffggGGGGGGYYYYYYGGGGHYYYPPYPROHGGGGGffK.",
    ".KffggGGGGGGGGGGGGYYYHGYYPPPPRREHHGGOOffK.",
    ".KfgggGGGGGGGGGGGGGGGHGYYRPPRREMHHOOOOffK.",
    ".KfgggOOOOOGGGGGGGGGGHOGGRRRREEMHHOOggffK.",
    "KffggggghOOOOOOOOOOGGGHOGGEEEEMHHgggggfffK",
    "KffGGggggggghhhOOOOOOOOHOOOMMMHHggggGGfffK",
    "KffffGGGgggggggghhhhhOOOHHHHHHHgggGGffffK.",
    ".KffffffGGGggggggggghhgggHHHHHgGGGfffffK..",
    "..KffffffffGGGGggggggggggggggGGffffffKK...",
    "...KKffffffffffGGGggggggGGGGGfffffffK.....",
    ".....KKKffffffffffGGGGGGgffffffffKKK......",
    "........KKKKKfffffffffffffffKKKKK.........",
    ".............KKKKKfffffKKKKK..............",
    "..................KKKKK..................."
  ] };
  const merchant = { x: 6, y: 10, rows: [
    ".............KKKKKKKKKKKKK...............",
    "..........KKKOssssssOOOOOOKKK............",
    "........KKsssssssssssssssssOOKK..........",
    ".......KsssssssssssssssssssssssKK........",
    ".....KKssssssssssssssssssssssssssKK......",
    "....KssssssssssssssssstttttttssssssK.....",
    "...KssssssssssssssstttttttttttttssssK....",
    "..KOssssssssssssstttttttttttttttKKKssK...",
    ".KOssssssssssssttKKKttttttttttKKtttKKsK..",
    ".KOssssssssssstKKtttKKKttttttttttttttssK.",
    "KOsssssssssssstttttttttttttttttttttttssK.",
    "KOssttssssssstttttttttttttttttttttttttssK",
    "KOtttttsOsssstttttttttttttttttttttttttssK",
    "KstttttssJssstttttttttttttttttttttttttssK",
    "KtttYYGssOsssttttHHHHHHHHHHHttttttttttssK",
    "KstYYYYGOJsssHHHHHHHHHHHttttsHKKKKKtttssK",
    "KssYYYYGOJsHHHHHHHHHHHHttttssOHHHHHKKKssK",
    "KOsYYYGGJJHHHHHKHHHHHHHtttsssOHHHHHHKKKsK",
    "KJOGGGGOJHHHHHKHHHHHHHHssssOOJHHHHHKKKKK.",
    ".KJGGGOOHHHHHHKKHHHHHHHHOOOJJKKKKKKKKKKK.",
    ".KJJOOOHHHHHHHKKKKKHHHKKKKKKKKKKKKKKKKjK.",
    "..KJJJHHHHHHHHHKKKKKKKKKKKHHHHKKKKKHHjjK.",
    "...KJJHHHHHJHHHHHHHKKKHHHtHHHtHHHHHHjjjK.",
    "....KJHHHHHHJHHHHHHHHHHHHHtttHHHHHHHjjjK.",
    ".....KHHHHHHHJJHHHHHHHHHHHHHHHHHHHHjjjjK.",
    ".....KHHHHHHHHHJJJHHHHHHHHHHHHHHHHjjjjjK.",
    ".....KHHHHHHHHHHHHJJJHHHHHHHHHHHjjjjjjjK.",
    "......KHHHHHHHHHHHHHHHHHHHHHHHjjjjjjjjK..",
    ".......KHHHHHHHHHHHHHHHHHHHHjjjjjjjjjK...",
    "........KjHHHHHHHHHjjjHHHjjjjjjjjjjjK....",
    ".........KKjjjjjHHjjjjjjjjjjjjjjjjKK.....",
    "...........KKjjjjjjjjjjjjjjjjjjjKK.......",
    ".............KKKKjjjjjjjjjjjKKKK.........",
    ".................KKKKKKKKKKK............."
  ] };
  const turban = { x: 0, y: 2, rows: [
    "...............KKKKKKKKKKKKKKKKK...............",
    "...........KKKKWWWWWWWWWWWWWWCCCKKKK...........",
    "........KKKWWWWCWWWWWWWWWWWWWWWWCCCAKKK........",
    "......KKWWWCCWWWWWWWWWWWWWWWWWWWWCCCCAAKK......",
    ".....KWWWCCWWWWWWWWWWWWWWWWWWHHHWWCCCCAASK.....",
    "....KWWCCCWWWWWWWWWWWWWWWWWHHGGGHHMMMMMMMAK....",
    "...KWCCCWWWWWWWWWWWWWWWWWWHYYYYYGGHRRRRRRMSK...",
    "..KWCCCCWWWWWWWWWWWWWWWWWHYYYYPPRGOHRRRRRRMSK..",
    ".KWCCCCWWWWWWWWWWWWWWWWWWHYYYYYPPROHRRRRRRRSSK.",
    "KMMCCCWWWWWWWWWWWWWWWWWMHYYYPYYPPREOHRRRRMMMSBK",
    "KMRRMMMWWWWWWWWWWWWMMMMRHYYYPPPPRREOHRRMMMMMMBK",
    "KMRRRRRRMMMWWWWMMMMMRRRRHGYYPPPRRREHHMMMMMMSBBK",
    "KMRRRPPPPPRRMMMMRRRPPPPPHGGGRRRRREMHHMMMMSSABBK",
    "KMRRRRRRRRPPPPPPPPPRRRRRHGGGRRRREEMHHMMSSAABBBK",
    "KMMMRRRRRRRRRRRRRRRRRRRRRHOGGEEEEMHHMSSAASBBBK.",
    ".KMMMMRRRRRRRRRRRRRRRRMMMHOOOOMMMHHHSAASBBBBK..",
    "..KKMMMMMMMMMMMMMMMMMMMMMMHHHHHHHHHAASBBBBBK...",
    "....KAAAAAAAAMMMMMMMMMMAAAAHHHHHHHASBBBBBBK....",
    ".....KSSAAAAAAAAAAAAAAAAAAAAAHHHSSBBBBBBBK.....",
    "......KKSSSSSSSSSSSAAAAAAASSSSBBBBBBBBBKK......",
    "........KKKBSSSSSSSSSSSSSBBBBBBBBBBBKKK........",
    "...........KKKKBBBBBBBBBBBBBBBBBKKKK...........",
    "...............KKKKKKKKKKKKKKKKK..............."
  ] };
  const look = { x: 23, y: 19, rows: [
    "...............KK.",
    ".KK...........KKWK",
    "KKWK..........KKKK",
    "KKKK..........KHHK",
    "KHHK...........KK.",
    ".KK..............."
  ] };
  const smile = { x: 22, y: 21, rows: [
    "...............KKKK.",
    ".KKKK.........KK..KK",
    "KK..KK.............."
  ] };
  const hands = { x: 2, y: 23, rows: [
    "........K......................................",
    ".....KKKfKKK...................................",
    "....KfffgfffK..................................",
    "...KfiiiiiggfK.................................",
    "..KfiiiiiiiggfK......................KKKKK.....",
    ".KfiiiiiiiiiggfK....................KgggggK....",
    "KffiiiiiiiiiiggfK...........KKKKKK.KhhhhhggK...",
    "KfhiiiiiiiiiiggffK........KKHHHHHHKhhhhhhhggK..",
    "KfhiiiiiiiiiiiggfK.......KHHssssssHHhhhhhhggK..",
    "KfhiiiiiiiiiiiggffKK....KHsssssstsssHhhhhhggfK.",
    "KffhiiiiiiiiiiiggfffKKKKHsstttssOtsssHhhhhhggK.",
    "KffhiiiiiiiiiiiiiiggfffHsstsssHsstsssOHOhhhggK.",
    "KfffhiiiiiiiiiiiiiiiigHssstsssHssstsssHOOhhggfK",
    ".KffhiiiiiiiiiiiYYYYYHOsstsssssHsstsssHOOhhggfK",
    ".KfffhiiiiiiiiiYYYYYYHOstssssssHOsstssOHOHhggfK",
    "..KffhiiiiiiiiYYYYYYYHssssssJssHOsssssOHOHhggfK",
    "..KfffhiiiiiiHYYYYYYYHssssJJssssHsssssOHOHhggfK",
    "...KffhhiiiiiGYYYYYYYHsssJsssssOHsssssOHHhggfK.",
    "...KfffhhiiiiHGYYYYYYHOsssssssOOOssssOHHHggffK.",
    "....KfffhhhiiHGGYYYYYHOssssssOOOOOOOOOHHgfffK..",
    ".....KfffghhhHHGGGGGGHOOOssOOOHHHOOOOHgfffKK...",
    "......KffffghhHHOGGGOOHOOOOOOHKKfHHHHfffKK.....",
    ".......KffffffgHHHHHHHHHHHHHHK..KKffffKK.......",
    "........KfffffffHHHHHHHggfffK.....KKKK.........",
    ".........KKfffffffffggfffffK...................",
    "...........KKKffffffffffffK....................",
    "..............KKKffffffffK.....................",
    ".................KKKKKKKK......................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 10, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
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
    const t = frame % 50;
    const bow=pulse(t,8,17,22,34),nod=Math.round(3*bow);
    paint(feet);
    bend(coat,(j,y)=>bow*(48-y)/7);
    paint(merchant,nod,nod+2);
    paint(turban,nod,nod-4);
    paint(bow>.38?smile:look,nod,nod+2);
    paint(hands,Math.round(2*bow),3-Math.round(pulse(t,3,10,28,38)));
    return canvas;
  };
})();
return merchant_iso;
},
function(){
const soldier_iso = (() => {
  // 兵士　54コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", P: "#ff8980",
    G: "#ffbf2f", Y: "#fff28a", O: "#ca7026", H: "#733828",
    b: "#2a56ae", s: "#f39964", a: "#202e63", c: "#258ee8",
    t: "#ffdab3", T: "#ea9647", J: "#aa5128", j: "#482333"
  };
  const boots = { x: 6, y: 38, rows: [
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKK........",
    ".KaaaaaaaaaaaaaaaaaaaaaaaaaaaK.......",
    ".KaaaaaaaaaaaaaaaaaaaaaaaaaaaK.......",
    ".KaaaaaaaaaaaaaaaaaaaKKKKKKKKKK......",
    ".KaaaaaaaaaaaaaaaaaaKJJOOOOOJJKK.....",
    ".KaabbbbbbbbbbbbbbbKJOOOOOOOOOJKK....",
    ".KaabbbbbbbbbbbbbbKOOOOOOOOOOOOOKK...",
    ".KaaKKKKKKKKKbbbbbKJOOOOOOOOOOOjKK...",
    ".KaKJJOOOOOJJKbbbbKJOOOOOOOOOOHjKK...",
    ".KKJOOOOOOOOOJKbbbKJOOGGOOOJJHHjKK...",
    "KKOOOOOOOOOOOOOKbbKJjjGGOJJJJHjjKK...",
    "KKJOOOOOOOOOOOjKaaKJOOJOOOOOOJJHHKK..",
    "KKJOOOOOOOOOOHjKaaKJOOOOOOTTTTTJHHKK.",
    "KKJOOGGOOOJJHHjKKKKHJOOOOOOOJJJHHHjKK",
    "KKJjjGGOJJJJHjjKKKKHJJJJJJJJJJHHHHjKK",
    "KKJOOJOOOOOOJJHHKKKKHJJJJJJJHHHHHjjKK",
    "KKJOOOOOOTTTTTJHHKKKKjjjHHHHHHjjjjKK.",
    "KKHJOOOOOOOJJJHHHjKKKKHHjjjjjjjjjKK..",
    "KKHJJJJJJJJJJHHHHjKK.KKKKjjjjjKKKK...",
    ".KKHJJJJJJJHHHHHjjKK..KKKKKKKKKKK....",
    "..KKjjjHHHHHHjjjjKK......KKKKK.......",
    "...KKHHjjjjjjjjjKK...................",
    "....KKKKjjjjjKKKK....................",
    ".....KKKKKKKKKKK.....................",
    "........KKKKK........................"
  ] };
  const guard = { x: -4, y: -1, rows: [
    "...................KKKKKKKKKKKKK...................",
    "................KKKKKKKKKKKKKKKKKKK................",
    "..............KKKKKDDDDDDDDDDDDDKKKKK..............",
    "............KKKKDDDAAAAAAAAAAAAADDDKKKK............",
    "..........KKKKDDAAACCCCACCCCCCCCAAADDKKKK..........",
    ".........KKKDDACCCCCCCWWWCCCCCCCCAAAADDKKK.........",
    "........KKDDACCCCCWWWWCCCCCCCCCCCCAAAAADDKK........",
    ".......KKDAACCCCWWCCCCCCCCCCCCCCCCAAAAAAADKK.......",
    "......KKDAACCCWWCCCCCCCCCCCCCCCCCAAAAAAAAADKK......",
    ".....KKDAACCCWCCCCCCCCCCCCCCCCCCAAAAAAAAAASDKK.....",
    "....KKDAACCCCCCCCCCCCCCCCCCCCCCAAAAAAAAAAAASDKK....",
    "....KKDAACCCCCCCCCCCCCCCCCCCCAAAAAAAAAAAAAASDKK....",
    "...KKDAACCCCCCCCCCCCCCCCCCCAAAAYYGAAAAAAAAAASDKK...",
    "..KKDAAACCCCCCCCCCCCCCCCCCAAAAYYYYGDDDDDDDDDDSDKK..",
    ".KKDDDDAACCCCCCCCCCCCCCCCADDDYYYYYGObbbbbbbbbDDKK..",
    ".KKDDbbbDDDDDCCCCCCCDDDDDbbccYYYYGGObbbbbbbbbDDKK..",
    ".KKDDbbbccccbbDDDDDccccccccbbYYYGGGObbbbbbbbbbDDKK.",
    ".KKDDbbbbbbbcccccccbbbbbbbbbbGGGGGOHbbbbbbbbbbDDKK.",
    ".KKDDbbbbbbbbbbbbbbbbbbbbbbbbOGGOOOHbbbbbbDDDDDDDKK",
    ".KKDDbbbbbbbbbbbbbbbbbbbbbbbbbOOOHHDDDDDDDDDDDDDKK.",
    ".KKDDDDDbbbbbbbbbbbbbbbbbbbDDDDHHHDDDDDDDDDDDsDKK..",
    "..KKDDDDDDDDDbbbbbbDDDDDDDDDDDDDDDADDDDDttttttDKK..",
    "...KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDtttttKKKtttsKK..",
    "....KKKKBDDDDDDDDDDDDDDDDDDDtttttttttttKKWWKtttKK..",
    "......KKBDBBAWDDDDDDDDttttttKKKttttttttKKWWKtttKK..",
    "......KKBDBBAAAAABDBDDtttttKKWWKtttttttKKKKKtttKK..",
    "......KKBDBBABBBBDBBDDtttttKKWWKtttttttKBBBKtttKK..",
    ".......KKDBBAADDDBBBDDtttttKKKKKttttttttKKKttttKK..",
    "......KKKKKKKKKAABBBDDtttttKBBBKtttttttttPPPPtsKK..",
    ".....KKKDDDDDDDKKBBBDDPPPPPtKKKttttttttttPPPPtKK...",
    "....KKDDCCCCCCADDKBBDDPPPPPttttttttttttttttttsKK...",
    "...KKDCWWWWWCCCAADKBDDstttttttttttHHHHHtttttsKK....",
    "..KKDCWWWCCCCCCAAADKDDsstttttttttttttttttttsKK.....",
    ".KKDCWWWCWWWCCCAAASDKDssstttttttttttttttttsKK......",
    ".KKDCWCCWWWWCCCAAAADKDDssstttttttttttttttsKBK......",
    "KKDACCWWWWWCCCCAAAABDKDDDsssstttttttttssKKSBK......",
    "KKDCCCWWWCCCCCAAAASBDKDDDDDDsssssssssKKKWWBBK......",
    "KKDACCCCCCCCCAAAAASBDKDDDDDDDDDDDDKKKWWWWSBBK......",
    "KKDACCCCCCCCAAAAASSBDKKKKKKKKKKKKKWWWWWWWBBBK......",
    "KKDASSCCCAAAAAAAASBBDKCCWWWWWWWWWWWWWWWWBCBK.......",
    ".KKDAASSAAAAAASSSSBDKCAAWWWWWWWWWWWWWWSCCBBK.......",
    ".KKDSBBASSSSSSSSBBBDKACCAWWWWWWWWWWSSCCBjjK........",
    "..KKDSABBAAABBBBBBDKjjAACCAWHHHHHHHCjjjjjjK........",
    "...KKDBSSBBBSBBBBDKHjjjjjjjHYYYYYYYHjjjjjjjK.......",
    "....KKDDBBBBBBBDDSKjHHHHjjjHYYYYYYYHjjjHHHjK.......",
    ".....KKSDDDDDDDJBBKjjjjjHHHHOHHHHHOHHHHjjjjK.......",
    ".....KKSJJJJJJJJHBKjjjjjjjjHOHHHHHOHjjjjjbbK.......",
    ".....KKJJJJJJHHJHHKbbbjjjjjHOOOOOOOHjbbbbbbaK......",
    ".....KKJJJJJJJJHHHKbbbbbbbbbHHHHHHHbbbbbbaaaK......",
    ".....KKJJJJJJJJJHjKbbbbbbbbaaaaaaabbbaaaaaKK.......",
    ".....KKJJJJJJJJHHjKaabbbbaaaaKKaaaaaaaaKKK.........",
    ".....KKHJJJJJJHHjjKaaaaaaaaaK..KKaaaKKK............",
    "......KKHHJHHHHjjKKKKKKaaaKK.....KKK...............",
    ".......KKHHHHjjjKK.....KKK.........................",
    "........KKjjjjjKK..................................",
    ".........KKKKKKK...................................",
    "..........KKKKK...................................."
  ] };
  const rest = { x: 35, y: 28, rows: [
    ".......KKK.......",
    "....KKKDDDKKK....",
    "...KDDDCCCDDDK...",
    "..KDCWWWWCCCSDK..",
    ".KDCWWWWWWCCASDK.",
    ".KDWWWWWWWCCAADK.",
    "KDCWWWWWWCCCAASDK",
    "KDCWWWWWCCCCAASDK",
    "KDCCCCCCCCCAASSDK",
    "KDCCCCCCCCAASSBDK",
    "KDASSCCCAAAASSBDK",
    ".KDAASSAAASSSBDK.",
    ".KDSSAASSSSBBBDK.",
    "..KDBSSSSBBBBDK..",
    "...KDDDBBBDDDK...",
    "...KJJJDDDJHjK...",
    "...KJJJJJJJHHK...",
    "...KJJJJJJHHHK...",
    "...KJJJJJHHHjK...",
    "...KHJJJHHHHjK...",
    "...KHHHHHHHjjK...",
    "...KHHHHHHjjjK...",
    "....KjHHjjjjK....",
    ".....KjjjjjK.....",
    "......KKKKK......"
  ] };
  const out = { x: 35, y: 24, rows: [
    "..................KKKKK...",
    ".................KJJJJHK..",
    "................KJJJJJJHK.",
    "...............KJJJJJJJHHK",
    ".......KKK.....KJJJJJJJHHK",
    "....KKKDDDKKK..KJJJJJJHHHK",
    "...KDDDCCCDDDKKcJJJJJHHHjK",
    "..KDCWWWWCCCSDKAHJJJHHHHjK",
    ".KDCWWWWWWCCASDAHHHHHHHjjK",
    ".KDWWWWWWWCCAADAHHHHHHjjjK",
    "KDCWWWWWWCCCAASDAjHHjjjjK.",
    "KDCWWWWWCCCCAASDSSjjjjjK..",
    "KDCCCCCCCCCAASSDSSBBDaK...",
    "KDCCCCCCCCAASSBDBBBDDaK...",
    "KDASSCCCAAAASSBDBDDDaK....",
    ".KDAASSAAASSSBDDDDbaaK....",
    ".KDSSAASSSSBBBDaaaaaK.....",
    "..KDBSSSSBBBBDaaaaKK......",
    "...KDDDBBBDDDKKKKK........",
    "....KKKDDDKKK.............",
    ".......KKK................"
  ] };
  const salute = { x: 35, y: 12, rows: [
    "......KKKKK..............",
    ".....KKKKKKKKK...........",
    "....KKDDDDDKKKKK.........",
    "....KKDDHHDDDDKKKKK......",
    ".....KKDJJHHHDDDKKKKK....",
    ".....KKDHHJJHHHDDDDKKK...",
    ".....KKDHHHHJJJHHHDDDKK..",
    "......KKDHHHHHHJJJJHDKK..",
    ".......KKDHHHHHHHHHHDKK..",
    "........KKDHHHHHHHHDDKK..",
    ".........KKDDHHHHHHDDKK..",
    "..........KKDDHHHDDDDKK..",
    "..........KCKDDDDKKKKCK..",
    "..........KACKKKKCCCSBK..",
    "..........KACCCCCCAASBK..",
    "..........KACCCCCCAASBK..",
    ".......KKKKSACCCCCAABBaK.",
    "....KKKDDDKSAAAAAASSBBaK.",
    "...KDDDCCCDDDAAAAASScbaK.",
    "..KDCWWWWCCCSDcccccccbaK.",
    ".KDCWWWWWWCCASDccccccbbK.",
    ".KDWWWWWWWCCAADccccccbbaK",
    "KDCWWWWWWCCCAASDccccccbaK",
    "KDCWWWWWCCCCAASDccccccbaK",
    "KDCCCCCCCCCAASSDccccccbaK",
    "KDCCCCCCCCAASSBDcccccbbaK",
    "KDASSCCCAAAASSBDcccccbbaK",
    ".KDAASSAAASSSBDccccbbbaaK",
    ".KDSSAASSSSBBBDaaaaaaaaK.",
    "..KDBSSSSBBBBDaaaaaaaaK..",
    "...KDDDBBBDDDKKKKKKKKK...",
    "....KKKDDDKKK............",
    ".......KKK..............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 10, 1, 1);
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
    const t = frame % 54;
    const stand=pulse(t,5,9,30,37),dy=-Math.round(stand);
    paint(boots);
    paint(guard,0,dy);
    if(t<7||t>34)paint(rest,0,dy);
    else if(t<10||t>31)paint(out,0,dy);
    else paint(salute,0,dy);
    return canvas;
  };
})();
return soldier_iso;
},
function(){
const swordsman_iso = (() => {
  // 剣士　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#da712d", H: "#733828", s: "#f39964",
    t: "#ffdab3", V: "#154336", Z: "#10959a", T: "#ffb964",
    F: "#fff2ce", J: "#aa4923", j: "#482333", Q: "#0b5263"
  };
  const scarf = { x: -5, y: 26, rows: [
    "............KKK.........",
    "........KKKKMMMKK.......",
    ".......KMMMEEEEMMKK.....",
    "......KMEEPPPPREEMMKK...",
    "....KKMEERRREEERREEEMKK.",
    "...KMMERREEEEEEEERREEEMK",
    "..KMMRREEEEEEEEEEEEEEEMK",
    ".KMMMEEEEEEEEEEEEEEEEEMK",
    "KMMMEEEMMEEEEEEEEEEEEEMK",
    ".KKEEMMMMEEEEEMMEEEEEEK.",
    "...KKMMMEEEEMMMMMMMMEEK.",
    "...KMMMMEEEMMKKKKKMMMMK.",
    "...KMMMMEMMKK.....KKKK..",
    "..KMMMMMMKK.............",
    "..KMMMKKK...............",
    ".KMMKK..................",
    "..KK...................."
  ] };
  const lower = { x: -6, y: 38, rows: [
    "................................KKKKKK.........",
    ".....................KKKKKKKKKKKDDDDDDK........",
    "...............KKKKKKDKKKDDDDDDDDDDDDDK........",
    "..............KDDDDDKKBDDKDDDDDDDDDDDDDK.......",
    "..............KDDDKKBBBBDjKDDDDDDDDDDDDK.......",
    ".............KDBKKBBBBBDDjKDDDDDBKKKKKKKKK.....",
    "............KKKKBBBBBBDDjjKDBBBKKJOOOOOJKKK....",
    "..........KKKKKKKKKKDDjjjKDDDBKJOOOOOOOOOJKK...",
    "........KKKKKJOOOOOJKKjjKDDDDDKOOOOOOOOOOOKK...",
    "......KKKKKJOOOOOOOOOJKKDDDDDDKOOOOOOOOOOOKK...",
    "....KKKKBBKOOOOOOOOOOOKDKDDDDDKJGGGGGGGGGjKK...",
    "...KKKBBBBKOOOOOOOOOOOKDKKKDDDKJGGGGGGGGGjKK...",
    "..KKBBBBBSKJGGGGGGGGGjKK...KDDKJOOOOOJJJHjKKK..",
    ".KKBYYGBSDKJGGGGGGGGGjKK....KKKJOOOOOOOOJJJKKK.",
    "KKBYYYGOjjKJOOOOOJJJHjKKK....KKJJOOOOOOOOJJHHKK",
    "KKjGYGGOjjKJOOOOOOOOJJJKKK...KKJOOOOOOOOJOOHHKK",
    "KKjGGGOHKKKJJOOOOOOOOJJHHKK..KKHJOOOOOJJJJHHHKK",
    ".KKjOOHKKKKJOOOOOOOOJOOHHKK..KKHjjJJJJJJJHHHjKK",
    "..KKKKKK.KKHJOOOOOJJJJHHHKK...KKHHjjJJHHHjjjjKK",
    "...KKKK..KKHjjJJJJJJJHHHjKK....KKKHHjjjjjjjKKK.",
    "..........KKHHjjJJHHHjjjjKK.....KKKKKjjjKKKKK..",
    "...........KKKHHjjjjjjjKKK........KKKKKKKKK....",
    "............KKKKKjjjKKKKK............KKK.......",
    "..............KKKKKKKKK........................",
    ".................KKK..........................."
  ] };
  const hero = { x: -5, y: -1, rows: [
    "...........................K....................",
    "..........................KKK.......KK..........",
    "..............K..........KKjKK....KKKKK.........",
    ".............KKKK....KKKKKjjKK..KKKKjjKK........",
    "............KKjKKKKKKKKKKjHjKKKKKKjjjjKK........",
    "............KKjjjKKKKJJjjHHjjKKKjjjHjjKK........",
    "............KKjjjjJJJJjjjHHjjJjjjHHHjjKK........",
    ".....KK....KKKjHjjjjJjjjHJHjjjjHHJHjjKKKKKKKK...",
    "....KKKKKKKKKJjHJHjjjjjHJJHjjHHJJHHjjKKKKKKKKK..",
    "...KKjjKKKKJJJjHJJHjjjHHJOHHHHJOJHHjjjjjjjjjjKK.",
    "....KKjjjjJJJJjHHJJHHjHJJOHHJJOJHHjjjjHHHHjjKK..",
    "....KKjjHHjjjJjjHJJJHHJJOJJJOOJJHHJJJJHHHjjKK...",
    ".....KKjjHHHjjjjHHJJJHJJOJJOJJJJJJJJHHHjjjKK....",
    ".....KKjjjHJJHHjHHJJJJJOJJJJHJJJJJHHHjjjjKK.....",
    ".....KKJjjjHJJJJJHHJOJJJJJJJHJJjHHHHHHHjjjKK....",
    "....KKKJjjjHHHJJJJTTJJJJJJJHHjjHHHHjjHHHjjjKK...",
    "..KKKKKJjjjjHHHHTTJJJHHJJJHHjjjHHFFFjjjHHHjjKK..",
    ".KKKjjjjjjjHHOOOHHJHHHjjHHHjFFjjFFFFFFjjjHHjKK..",
    "KKjjjjjHHOOOOHHHjjHHHjjjHjjFFFjFFFFFFFKHHjjjjKK.",
    ".KKjjjjjjjHHHHjjjjHHjjjHHjFFFFFFFFFFFHHWWKFKjjKK",
    "..KKKjjjjjjjjjjjjjHjjFjjjHHKFFFFFFFFFKKWWKFtKKK.",
    "...KKKjjjjjjjtttjjjjjFjjKKWHHFFFFFFFFKKKKKFtKK..",
    ".....KKHjjjJtttttjjjFFjFKKWWKFFFFFFFFKQQQKFtKK..",
    ".....KKjjjjttttttjjjFFFFKKKKKFFFFFFFFFKKKFFKK...",
    "....KKjjjjHtttttssjHFFFFKQQQKFFFFFFFFFFFFFFKK...",
    "...KKjjjjjHstttsssHHFFFFFKKKFFFFFFFFFFFFFFFKK...",
    "....KKKjjjHHsssssHHtPPPPPFFFFFFFFFFFFFFFFFKK....",
    ".....KKKKjHHHsssHHHtPPPPPFFFFFFFFFHHFFFFFFKK....",
    ".......KKKjHHHHHHsssttFFFFFFFFFHHHFFFFFFFKK.....",
    ".........KKjjjHHHssssttFFFFFFFFFFFFFFFFFKMK.....",
    ".........KKKKjjjjjsssstttFFFFFFFFFFFFFtKRMMK....",
    "........KKZZMKKjjjjssssstttFFFFFFFFFtsKRMMMQK...",
    ".......KKZZZMRRKKjjjjssssstttttttttsKKRMMMMQQK..",
    "......KKZZZZZMRRRKKKKjjjsssssssssKKKRRMMMMZZQQK.",
    ".....KKZZZZZZMEERRRRRKKKKKKKKKKKKRRRRMMMMMZZQQK.",
    ".....KKZZZZZZZMMEEEERRRRPPPPPPPRRRRRMMMMMZZQQQVK",
    ".....KKZZZZZZZZZMMEEEEERRRRRRRRRRRMMMMMZZZZQQQVK",
    "....KKZZZZZZZZZZZQMMMMMMMMRRRRMMMMMMMHZZZZQQQQVK",
    ".....KKZZZZZZZZZZQQVKMMMMMMMMMMMMMOOHHZZQQQQQVVK",
    ".....KKZZZZJJOJJQQQVKHJJJOOOJJJOOOJJJHHQQQQQVVVK",
    ".....KKQJOOOOOOOOOJVKHJJJJJJOOOJJJJJJHHQQQQVVVK.",
    "......KKOOOOOOOOOOOKHHJJJJJJJJJJJJJJHHHjjQVVVVK.",
    "......KKOOOOOOOOOOOKjjHHJJJJJJJJJJJjjjjjjVVVVK..",
    "......KKOOOFFFttJHHKjjjjjjjHYYYYHjjjjjjjjVVVK...",
    "......KKOOFFFFFttHHKjjjjjjjOGHHGOjjjjjjjjVVK....",
    "......KKOFFFFFFttsHKjjjjjjjOGHHGOjjjjjjZVVVK....",
    "......KKtFFFFFFtssHKjjjjjjjHOOOOHjjjjZZZVVVK....",
    "......KKtFFFFFttssHKjjjjjjjjjjjjjjjZZZZZZVVK....",
    "......KKtFFFFttttsHKVVVVVVVZjjjjjZZZZZZZZVVVK...",
    "......KKttttttttssHKVVVVVVVVVZZZZZZZVVVVVVVVK...",
    "......KKstttttsssHHKVVVKKKVVVVVVVVVVVVVVVKKK....",
    ".......KKsssssssHHKKKKK...KKVVVVVVVVVKKKK.......",
    "........KKssssHHHKK.........KKVVVKKKK...........",
    ".........KKHHHHHKK............KKK...............",
    "..........KKKKKKK...............................",
    "...........KKKKK................................"
  ] };
  const weapon = { x: 28, y: 5, rows: [
    "...........................K.",
    "..........................KDK",
    ".........................KDDK",
    "........................KDWDK",
    ".......................KDWWDK",
    "......................KDWWCDK",
    ".....................KDWWCSDK",
    "....................KDWWWCSDK",
    "...................KDWWWCSSDK",
    "...................KDWWWCSSDK",
    "..................KDWWWCSSSDK",
    "..................KDWWWCSSADK",
    ".................KDWWWCSSADK.",
    ".................KDWWWCSSADK.",
    "................KDWWWCSSADK..",
    "...............KDWWWWCSSADK..",
    "...............KDWWWCSSADK...",
    "..............KDWWWWCSADDK...",
    "..............KDWWWCSSADK....",
    ".............KDWWWCSSADDK....",
    ".............KDWWWCSSADK.....",
    "............KDWWWCSSADDK.....",
    ".....KKK...KDWWWWCSSADK......",
    "....KGGGKK.KDWWWCSSADDK......",
    "...KHYGGGGKDWWWWCSASDK.......",
    "...KHGYYGGGGWWWCSSADDK.......",
    "...KHHGGYYGGYYGGSASDK........",
    "....KHHHGGYYYYYGSADDK........",
    ".....KHHHHYYYYGGGSDK.........",
    "......KKHHGYYGGGHGGKK........",
    ".....KHHHHHGGGGGHGGGGK.......",
    "....KHFFFFtHGGGHGYYGGGK......",
    "...KHFFFFFttHHHHHGGYGGHK.....",
    "..KHFFFFFFttsHKHHHHGGGHK.....",
    "..KHFFFFFttssHKKKHHHHHHK.....",
    "..KHtFFFtttssHK..KKHHHK......",
    "..KHttttttssHHK....KKK.......",
    "..KHsttttsssHHK..............",
    "..KYHsssssHHHK...............",
    ".KYYYHHHHHHHK................",
    "KYYYYYHHHHHK.................",
    "KGYYYGGHHKK..................",
    "KGGGGGHHK....................",
    ".KGGGHHK.....................",
    "..KHHHK......................",
    "...KKK......................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 10, 1, 1);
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
    const breath=Math.sin(t*Math.PI/24),y=Math.round(breath);
    turn(scarf,13,31,.14*Math.sin(t*Math.PI/12)*180/Math.PI,0,y-3,true);
    paint(lower);
    paint(hero,0,y);
    turn(weapon,36,40,.072*breath*180/Math.PI,0,y,true);
    return canvas;
  };
})();
return swordsman_iso;
},
function(){
const wizard_iso = (() => {
  // 魔法使い　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#7866bc", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", H: "#733828", b: "#394589", s: "#f39964",
    a: "#211d53", t: "#ffdab3", i: "#cbb7ff", h: "#9c6cfa",
    g: "#7241b1", Z: "#10959a", X: "#3bd7bf", F: "#fff2ce",
    J: "#aa5128", j: "#482333", f: "#49266a", Q: "#0b5263"
  };
  const robe = { x: 1, y: 14, rows: [
    ".....................KKKKKKKKKKK.....KKKK.......",
    "...................KKKKKKKKKKKKKKKKKKKKKKK......",
    "..............KKKKKKKtttttttttttKKKKKAAAAKK.....",
    ".....KKKKKKKKKKKKKKttttttttttAAAAWWWWAAAAKK.....",
    "....KKKKKKKKKKSSSttttAAAAAWWWWWWWWWWWAAAAAKK....",
    "...KKSSSSSSSSAAAAAAAWWWWWWWWWWWWWWWWAAAAAAKK....",
    "...KKSSSAAAAAWWWWWWWWWWWWWWWWWWWWWWWAAAAAAKK....",
    "...KKSSSAWWWWWWWWWWWWWWWWWWWWAAAWWWAAAAAAAKK....",
    "...KKSSSAWWWWWWWWWWWWWWWWWWWAAAAAAAAAAAAAAAKK...",
    "...KKSSSAWWWWWWWWWWWWWWWWWWAAAAAAAAAAAAAAAAKK...",
    "..KKSSSSAWWWWWWWWWWWAAAAAtAAAAAAtAAAAssAAAAKK...",
    "..KKSSAAAWWWWWWWWCWAAAAAttttAAAtttAAKKKsAAAKK...",
    "..KKSSAAAAWWWWWWWCAAAAAtttttttAttttKKWWKHAAAKK..",
    "..KKSSAAAAWWWWWWCAAAAAtKKKtttttttttKKWWKHHKAKK..",
    "..KKSSAAAAWWWWWWCAAtttKKWWKttttttttKKKKKHHKKK...",
    "..KKSSAAAAWWAWWCAAAtttKKWWKtttttttsKZZZKHHKK....",
    "..KKSAAAAAWAAWAACAAtttKKKKKttttttsssKKKHHSKK....",
    "..KKSAAAAAAAAAAAACAAttKZZZKtttttssssssHHHSKK....",
    ".KKSSAAAAAAAAAAAAAAAtttKKKttttsssssssHHHHSKK....",
    ".KKSSAAASSAAAAAttAPPPPPtttttssssssssHHHHSSKK....",
    ".KKSSSSSSAAAAAssttPPPPPtttsssHHHHssHHHHHSKK.....",
    ".KKSSSKSSAAAAAsssssssssssssssssssHHHHHHSKK......",
    "..KKKKKSAAAAAAAsssssssssssssssssHHHHHHSKK.......",
    "...KKKSSAAAAASSSsssssssssssssHHHHHHHHSKKK.......",
    "....KKSAAAASSSSKKHHsssssssHHHHHHHHHHKKaaKK......",
    "...KKKSAASSSSKKggKKHHHHHHHHHHHHHHHSKffaaKK......",
    "...KKKSSSSSKKhggggfKKHHHHHHHHHHHSSKgfffaKK......",
    "..KKKSSSSKKhhhggggfffKKKKKKKKKKKKKggfffaaKK.....",
    "..KKKSSKKhhhhggggfffffhYYXXXZZGHGgggffffaKK.....",
    "..KKfKKhhhhhgggggfffffhGYZZZZQHHGggggfffaaKK....",
    ".KKffGGhhhggggggffffffhhGZZZQQHYGggggfffaaKK....",
    ".KKfGGGGGGggggggffffffhhHGQQQHHhYGgggffffaKK....",
    ".KKffGGFFFFtGGfffffffhhhhhHHHgghYGgggffffaaKK...",
    ".KKffgFFFFFttGGGfffffhhhhhhhgghhYGggggffffaKK...",
    "KKffftFFFFFttsGGGfffhhhhhhhhgghhhYggggffffaaKK..",
    "KKfffFFFFFttssGGfffhhhhhhhhhgghhhYGgggffffaaKK..",
    "KKffftFFFtttsHffffhhhhhhhhhhhghhhYGgggfffffaKK..",
    ".KKffttttttssHfffhhhhhhhhhhhhghhhYGggggffffaaKK.",
    "..KKfsttttssHHffhhhhhhhhhhhhhghhhhYggggfffGGaKK.",
    ".KKaafsssssHHffhhhhhhhhhhhhhhhhhhhYGgYYGGGffaaKK",
    ".KKafGfHHHHHffhhhhhhhhhhhhhhhhhhhhYGYGGfffaaaaKK",
    "KKaaffffffffgghhhhhhhhhhhhhhhYYYYYGGffaaaaaKKKK.",
    "KKaaaaafffffGGGGgYYYYYYYYYYYYGGGGffaaaaKKKKKKK..",
    ".KKKKKKaaaafffffGGGGGGGGGffffffaaaaKKKKHjjK.....",
    "..KKKKKKKKKKKKKaffffffffaaKKKKKKKKKHHHHjjK......",
    ".......KJJJJJJJKKKKKKKKKKKKKKHHHHHHHjjjjK.......",
    "........KHJJJJJHHHHHjjKKKK...KKKjjjjjKKK........",
    ".........KHHHHHHHjjjjK..........KKKKK...........",
    "..........KKKjjjjjKKK...........................",
    ".............KKKKK.............................."
  ] };
  const sleeve = { x: 32, y: 33, rows: [
    "....KKKK.................",
    "...KffffKKKK.............",
    "...KgggfffffKK...........",
    "..KfghhggggfffKK.........",
    "..KfghhhhhgggfffK........",
    "..KfghhhhhhhggfffKK......",
    ".KffhhhhhhhhhgggGGGKK....",
    ".KffhhhhhhhhhhgGYFttfK...",
    "KfffhhhhhhhhhhGFFFFFttK..",
    "KffffghhhhhhhGFFFFFFttsK.",
    ".KfffggghhhhhYFFFFFFttsK.",
    ".KfffggggghhYtFFFFFtttsHK",
    "..KffggggggYGtFFFFtttssHK",
    "...KfgggggYGGtttttttsssHK",
    "....KfgggGGGGGttttssssHK.",
    "....KfffgGGGGgsssssssHHK.",
    ".....KfffGGGgggHssHHHHK..",
    "......KfffggggfffHHHKK...",
    ".......KKfffgfffffKK.....",
    ".........KKfffffKK.......",
    "...........KKfKK.........",
    ".............K..........."
  ] };
  const hat = { x: -4, y: 0, rows: [
    "...................................KK....................",
    "...............................KKKKaaK...................",
    "...........................KKKKaaabbaaK..................",
    ".........................KKaaaaabbbaaaK..................",
    "........................KaaaabbbggaaaaaK.................",
    ".......................KaaabbbgggbaaaaaK.................",
    ".....................KKaabbggggbbaaaaaaaK................",
    "....................KaaabghhggbbaaaaaaaaK................",
    "...................KaaaghhgggbbbaaaaaaaaaK...............",
    "..................KaabghgggbbbbbbaaaaaaaaaK..............",
    ".................KaabghggggbbbbbbaaaaaaaaaK..............",
    "................KaabgghgggbbbbbbbaaaaaaaaaaKKKKKKK.......",
    "...............KaabbghggggbbbbbbbbaaaaaaGGGaggggggKKK....",
    "..............KaabbghgggYYYbbbbbbbaaGGGGGGGGBggggggggKK..",
    "...........KKKaabbghgggYYYYGbbbGGGGGGYYYGGGGaBBggggggggK.",
    "........KKKgBHGGGGGgggYYiihYGGGGYYYYYGGGGGGGGaBBggggggggK",
    ".....KKKgBBBBHGYYYYGGYYiiihhGHYYGGGGGGGGGGHHHaBBggggggggK",
    "....KggBBBBBHGGGGGGYYYYiiihhGHGGGGGGGGHHHHHaaaaggggggggaK",
    "..KKgBBBBBBaHGGGGGGGGYhiihhgfHGGGGHHHHHaaaaaaBgggggggaaK.",
    ".KggBBBBBhaHGGGGGGGGGGYhhhggGHHHHHHHaaaaaBBBggggggggaaK..",
    "KggBBBhhhaaHHHHHHHHHHGGghggfHHHHHaaaaaBBBBgaaaaaaaaaaaaK.",
    "KggBhhBBBBBBaaaaaaaHHHGGgffHHaaaaaBBBBBaaaagggaaaaKKKKK..",
    "KaggBBBBBBBBBBBBaaaaaaaHHHHHaaBBBBBaaaagggaaaaaaKK.......",
    ".KaaggBBBBBBBBBBBBBBBBBBHHHaaaaaaaaggaaaaaaaKKKK.........",
    "..KaaaaggggBBBBBBBBBaaaaaaaggaaaaaaaaaaaKKKK.............",
    "...KKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKKKK.................",
    "......KKKKKaaaaaaaaaaaaaaaKKKKKKKKK......................",
    "...........KKKKKKKKKKKKKKK..............................."
  ] };
  const tip = { x: 22, y: 0, rows: [
    ".......aaaaaaaaaaaaa.............",
    ".....aaaaaaaaaaaaaaaaa...........",
    "...aaaaabbgggbbbbbbaaaaa.........",
    ".aaabbbbggggggggbbbbbbbaaa.......",
    "aabbbbgggggggggggbbbbbbbbaa......",
    ".aaaabbbbbbbbggggggbbbbbbbaa.....",
    "...aaaaaaaaaabbbbgggbbbbbbbaaa...",
    "......aaaaaaaaaaaaaaaaabbbbbaaa..",
    "......aaaaaaaaaaaaaaaaaaaaaaaaaa.",
    ".......aaaaa...........aaaaaaaaaa",
    ".............................aaa."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 9, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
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
    const t = frame % 56;
    const cast=pulse(t,7,16,23,36),sway=Math.sin(t*Math.PI/14);
    paint(robe);
    turn(sleeve,36,37,-.82*cast*180/Math.PI,Math.round(2*cast),1,true);
    paint(hat,0,-1);
    bend(tip,(j,y)=>Math.max(0,y)*sway*.21,-1);
    return canvas;
  };
})();
return wizard_iso;
},
function(){
const healer_iso = (() => {
  // 治癒師　68コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", H: "#733828", s: "#f39964", t: "#ffdab3",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55",
    T: "#ea9647", F: "#fff2ce", I: "#ffdf9e", J: "#aa5128"
  };
  const robe = { x: -1, y: 24, rows: [
    "..................................KKKK..........",
    "...........................KKKKKKKKKKKK.........",
    "............KKKKKKKKKKKKKKKKKKKKKKUUUUKK........",
    "...........KKKKKKKKKKKKKKKKUUUUUUUUUUUKK........",
    ".........KKKBBBBBBBBUUUUUUUUUUUUUUUUUUKK........",
    "........KKKKBUUUUUUUUUUUUUUUUUUUUUUUUUUKK.......",
    ".......KKUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUKK.......",
    "........KKUUUUUUUUUUUUUUUUUUUUUUUUUUUUUKK.......",
    "........KKUUUUUUUUUUUUUUUUUUUUUUUUUUUUUKK.......",
    "........KKBUUUUUUUUUUUUUUUUUUUUUUUUUUUUBKK......",
    "........KKBUUUUUUUUUUUUUUUUUUUUUUUUUUUUUKK......",
    ".......KKBBAUUUUUUUUUUUUUUUUUUUUUUUUUUUUKK......",
    ".......KKBAAUUUUUUUUUUUUUUUUYYGUUUUUUUUUBKK.....",
    ".......KKBAAAUUUUUUUUUUUUUUYYYYGUUUUUUUNBKK.....",
    "......KKBBAAANNNUUUUUUUUUUYYYYYGHUUUUNNABKK.....",
    "......KKBAAAAAACNNNNNNUUUUYYYYGGHUUNNCAAABKK....",
    ".....KKBBAAAAAACCCCCCWNNNNGGGGGHHNNCCCAAABKK....",
    ".....KKBBAAAAACCCCCCCWWWWWWGGGHHUUUCCCCAABKK....",
    ".....KKBAAAAAACCCCCCCWWWWWWWHHHUUUUCCCCAABBKK...",
    "....KKBBAAAAAACCCCCCCWWWWWWWWWUUUUUUCCCAAABKK...",
    "....KKBAAAAAACCCCCCCCWWWWWWWWWUUUUUUCCCAAABKK...",
    "...KKBBAAAAAACCCCCCCWWWWWWWWWWUUUUUUCCCAAABBKK..",
    "...KKBBAAAAAACCCCCCCWWWWWWWWWWUUUUUUCCCCAABBKK..",
    "...KKBAAAAAAACCCCCCCWWWWWWWWWWWUUUUUCCCCAAABKK..",
    "..KKBBAAAAAACCCCCCCCWWWWWWWWWWWUUUUUUCCCAAABBKK.",
    "..KKBBAAAAAACCCCCCCCWWWWWWWWWWWUUUUUUCCCAAABBKK.",
    "..KKBAAAAAAACCCCCCCCWWWWWWWWWWWUUUUUUCCCAAUBBKK.",
    ".KKBBUUAAAAACCCCCCCCWWWWWWWWWWWWUUUUUCCCUUNNBBKK",
    ".KKBBNNUUUUCCCCCCCCCWWWWWWWWWWWWUUUUUCUUNNAABBKK",
    "KKBBAAANNNAUUUULLLLWWWWWWWWWWWWWUUUUUUNNCAAABKK.",
    "KKBBAAAAAANNNNCUUUULLLLLLLLLUUUUUUNNNNCAAABBKK..",
    ".KKBBBAAAAAAAANNNNNNWUUUUUUUNNNNNNUUUUABBBBKK...",
    "..KKBBBBBAAAAAAACCCWNNNNNNNNWCCCCUUUBBBBBBKK....",
    "...KKKBBBBBBBAAAAACCCCCCCCAAAABBBBBBBBBKKKHK....",
    "....KKKKKBBBBBBBAAAAAABBBBBBBBBBBBKKKKKHHHK.....",
    "......KKKKKKKBBBBBBBBBBBBBBBKKKKKKHHHHHHHK......",
    ".........KKKHKKKKKBBBBBKKKKKKKKKKHHHHHKKK.......",
    "............KHHHHHKKKKKHKKKK.....KKKKK..........",
    ".............KKKKHHHKKKK........................",
    ".................KKK............................"
  ] };
  const hood = { x: 0, y: 0, rows: [
    ".......................KKKK...................",
    "................KKKKKKKCCCBKK.................",
    ".............KKKCCCCCCCWWCCCAKKK..............",
    "...........KKCWWWWCCWWWWWWWCCCCAKK............",
    ".........KKCWWWCCWWWWWWWWWWWWCCCAAKK..........",
    "........KCWWWCCWWWWWWWWWWWWWWWWCCAAAK.........",
    ".......KCWWWCWWWWWWWWWWWWWWWWWWWWCAAAKK.......",
    "......KWWWCCWWWWWWWWWWWWWWWWWWWWWWAAAABKK.....",
    ".....KCWWCWWWWWWWWWWWWWWWWWWWWWWWWWWAAABBK....",
    "....KCWWWWWWWWWWWWWWWWWUUUUUUUWWWWWWWAASBBK...",
    "...KCWCWWWWWWWWWWWWUUUUULLLLLLLLLUWWWWASSBK...",
    "..KCCCCWWWWWWWWWWUUUUULLUUUUUUUUULLUAAAASSBK..",
    "..KCCCWWWWWWWWWUUUUULLUJJJIIIJJJUUULLUAASSBK..",
    ".KCCCCWWWWWWWWUUUULLJTTIIFFFIIIIIJJUULUASSBK..",
    ".KCCCCWWWWWWWUUULLJJIIFFFFFIIIIIIIIJJUUUSSSK..",
    ".KCCCWWWWWWWUUULUJIIIFFFFFIIIIIIIIIIJJUUUSSBK.",
    "KCCCCWWWWWWUUULUJIIIFFFFIIIIIIIIIIIIIJJUUUSBK.",
    "KCCCWWWWWWUUUULJTIIIFFFIIIIITIIITTIIIIJJUUUBK.",
    "KCCCWWWWWWUUULJTIIIFFFFIIIITTIIITTTTTIITJUUBK.",
    "KCCCWWWWWUUULJTTIIFFFFIIIITTTTITTTTTTTTTTJUUBK",
    "KCCCWWWWWUULUJTIIFFFFFIITTTTTTTTFFTTTTTTTJUUBK",
    "KCCCCWWWWUUUJTTIIFFFFIITTTTTFTTTFFTTTTTTTTJUBK",
    "KACCCWWWWUUUJTIIIFFFFITTTTFFFFTFFFFTTTTTTTJUK.",
    "KACCCWWWWUUUJTIIIIFFIITTTFFFFFFFFFFFTTTTTTtUK.",
    "KAACCWWWWUUUJTIIIIFFITTFFFFFFFFFFFFFFFTTTTTUK.",
    ".KAACCWWWUUUTTTIIIFIITTFFFFFFFFFFFFFFFFFFTTUK.",
    ".KAAACWWCUUUTTTIIIIIITTFFFFFFFFFFFFFFFFFFFtUK.",
    ".KAAAAWCCUUUITTIIIIITTFFFFFFFFFFFFFFFFFFFFtUK.",
    "..KAAACCCVUUITTIIIIITTFFFFFFFFFFFFFFFPPPPFtVK.",
    "..KAAACCCAUUJITTIIITTTFFFFFFFFFFFFFFFPPPPFtK..",
    "...KAAACAAVUUITTIIITTPPPPFFFFFFFFFFFFFFFFtVK..",
    "...KBASCAAAVUITTIIITTPPPPFFFFFFFFFFFFFFFFtK...",
    "..KBBBASSSAVVITTIIIITFFFFFFFFHFFFHFFFFFFtVK...",
    "..KBBBBAAASSVVITTIIITFFFFFFFFFHHHFFFFFFFtK....",
    ".KBBBBBBSSAAAVITTIIITttFFFFFFFFFFFFFFFttBK....",
    ".KBBBBBBBBSSSSSITIIIITttFFFFFFFFFFFFFtBBK.....",
    "KBBBBBBBBBBBBBBTITTIITttttFFFFFFFFFttBBK......",
    ".KKKBBBBBBBBBBBBTITTTTJJJtttttttttJBBBK.......",
    "....KKKKKBBBBBBBTTTTTTTJJJJJJJJJBBBBKK........",
    ".........KKKKKBBBBBTTTTBBBBBBBBBBBBK..........",
    "..............KKKKKKKKKKKKKKKKKKKKK..........."
  ] };
  const eyes = { x: 23, y: 22, rows: [
    ".............KK.",
    ".KKK........KKWK",
    "KKWWK.......KKKK",
    "KKWWK.......KNNK",
    "KKKKK........KK.",
    "KNNNK...........",
    ".KKK............"
  ] };
  const pray = { x: 22, y: 25, rows: [
    "............H....H",
    "H....H.......HHHH.",
    ".HHHH............."
  ] };
  const right = { x: 27, y: 28, rows: [
    "....KK..............",
    "...KHHK.............",
    "..KHttHK............",
    ".KHttFtHK.KKKKK.....",
    ".KHtttFtHKWWWCCKK...",
    ".KHtttFtsHWWWWCCAK..",
    "KHsttttFtHWWWWWCCK..",
    "KHsttttFtsHNNNWCCAK.",
    ".KHtttttttHUUNNCCAAK",
    ".KHsttttttHUUNNCCAAK",
    ".KHsttttttHUUNNCCAAK",
    ".KHsstttttsHUNNCCAAK",
    "..KHstttttsHUNNCAABK",
    "..KHssttttHUUNNCAABK",
    "...KHssttsHUUNCAAABK",
    "....KHsssHUUNNAAABBK",
    ".....KHHHUUUNNAABBBK",
    ".....KUUUUUUNAABBBK.",
    ".....KUUUUUNNABBBK..",
    ".....KUUUUNNBBBBBK..",
    ".....KUUUNNBBBBKK...",
    "......KNNNKKKKK.....",
    ".......KKK.........."
  ] };
  const left = { x: 4, y: 29, rows: [
    "........................KK....",
    ".......KKK.............KHHK...",
    ".....KKAAAKK..........KHttHK..",
    "....KWWWWWAAK........KHtFFtHK.",
    "...KWWWWWWWAAK......KHtFtttsHK",
    "..KWWWWWWWWWAAK.KK.KHttFtttsHK",
    ".KCWWWWWWWWWWAAKUUKKHtFttttsHK",
    ".KCWWWWWWWWWWWAUUULHtFtttttsHK",
    ".KCWWWWWWWWWWWNUUUUHtttttttsHK",
    "KSCWWWWWWWWWWWNUUUUHtttttttHK.",
    ".KCCWWWWWWWWWWNUUUHstttttssHK.",
    ".KSCCWWWWWWWWWNUUUHstttsstsHK.",
    ".KSSCCWWWWWWWWNUUUHsttsttsHK..",
    "..KSSCWWWWWWWWNNUUHsttttssHK..",
    "...KSCCWWWWWWWWNUUHssttssHK...",
    "....KSCCWWWWWWWNNUUHssssHASK..",
    "....KSSCCWWWWWWNNUUUHsHHASK...",
    ".....KSSCCWWWWWWNNUUUHUUASK...",
    "......KSSCCCCCCCNNUUUUUUSSK...",
    ".......KSSCCCCCCCNNUUUUUSK....",
    "........KSSSAAAAAANNNUUSK.....",
    ".........KSSSSSSSSSNNNSK......",
    "..........KKKSSSSSSSKKK.......",
    ".............KKKKKKK.........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 9, 1, 1);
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
    const t = frame % 68;
    const fold=pulse(t,8,21,43,55),y=Math.round(Math.sin(t*Math.PI/17));
    const dx=Math.round(3*(1-fold)),handY=3-Math.round(2*fold)+y;
    paint(robe);
    paint(hood,0,y);
    paint(fold>.7?pray:eyes,0,y);
    paint(right,dx,handY+2);
    paint(left,-dx,handY+2);
    return canvas;
  };
})();
return healer_iso;
},
function(){
const thief_iso = (() => {
  // 盗賊　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", W: "#fffefd",
    G: "#ffbf2f", Y: "#fff28a", O: "#ca7026", H: "#733828",
    s: "#f39964", V: "#103630", N: "#19604a", U: "#258464",
    L: "#61c297", J: "#aa5128", j: "#482333"
  };
  const legs = { x: 1, y: 36, rows: [
    "..............................KKKKKK.................",
    "...................KKKKKKKKKKKDDDDDDK................",
    ".............KKKKKKDDDDDDDDDDDDDDDDDDK...............",
    "............KDDDDDDDDDDDDDDDDDDDDDDDDDK..............",
    "...........KDDDDDDDDDDDDDDDDDDDDDDDDDDDK.............",
    "...........KDDDDDDDDDDDDDDDDDDDDDBBBBBBBK............",
    "..........KDDDDDDDDDDDDDDDDDDDDDBBBBBBBBBK...........",
    "..........KDDDDDBBBBBDDDDDDDDDDBBBBBBBBBBDK..........",
    ".........KDDDDBBBBBBBBDDDDDDDDBBBBBBBBBBBDDK.........",
    ".........KDDDBBBBBBBBBDDDDDDDDBBBBBBBBBBBDDK.........",
    "........KDDDBBBBBBBBBBBDDDKKKKKKKBBBKKKKKDDDKKK......",
    "........KDDBBBBBBBBBBBBKKKKDDDBBBKBKjjjjjKKKKKKK.....",
    ".......KDDDBBBBBBBBBBBBK...KKKBBBBKKHHHHHjjjjjjKK....",
    ".....KKKDDDBBBBBBBBBBBK.......KDDBKOOOOOOGGOOHjKK....",
    "....KKKKKKBBBBBBBBBBBBK........KDDKOOOOOOGGOOHjKK....",
    "...KKjjjjjKKKKKKBBBBBBK.........KKjjHHHHHHHHHjKK.....",
    "...KKHHHHHjjjjjjKBBBBK..........KKjjHHHHJJJHHjKKKK...",
    "..KKOOOOOOGGOOHjKBBBK..........KKjjHHHJJHHHJJHHjKKK..",
    "..KKOOOOOOGGOOHjKBBK...........KKjjHJJHHHHHHHJJHHjKK.",
    ".KKjjHHHHHHHHHjKBKK............KKjjHHHHHHHHHHHHHHHjKK",
    ".KKjjHHHHJJJHHjKKKK.............KKjHHHHHHHHHHHHHHjjKK",
    "KKjjHHHJJHHHJJHHjKKK............KKjjjjjjjjjjjjjjjjKK.",
    "KKjjHJJHHHHHHHJJHHjKK...........KKjjjjjjjjjjjjjjjjKK.",
    "KKjjHHHHHHHHHHHHHHHjKK...........KKKKKKKKKKKKKKKKKK..",
    ".KKjHHHHHHHHHHHHHHjjKK............KKKKKKKKKKKKKKKK...",
    ".KKjjjjjjjjjjjjjjjjKK................................",
    ".KKjjjjjjjjjjjjjjjjKK................................",
    "..KKKKKKKKKKKKKKKKKK.................................",
    "...KKKKKKKKKKKKKKKK.................................."
  ] };
  const coat = { x: -7, y: 25, rows: [
    "................................KKKKKKKKKKKK...................",
    "...................KKKKKKKKKKKKKKKKKKKKKKKKKK..................",
    ".................KKKKKKKKKKKKKKKjjjjjjjjjjjjKKKKK..............",
    "................KVKjjjjjjjjjjjjjjjjjjjjjjjjjKKKKKK.............",
    "..............KKVVKKKKKKjjjjjjjjjjHHHHjjjjjKDBDDDKK............",
    ".............KVVVVKDBDDDKjjHHHHHHHHHHHHjjjKBBBBBDDKK...........",
    "...........KKVVVVKBBBBBDDKHHHHHHHHHHHHHjjKKBBBBBBDDKK..........",
    "..........KVVVVVKBBBBBBDDKKHHHHHHHHHHHjjjKBBBBBBBBDDKK.........",
    "........KKVVVNNKBBBBBBBBDKKHHHHHHHHHjjOOjKKBBBBBBBDDKKK........",
    "......KKVVNNUUKBBBBBBBBDDKKHHHHHHHjjOOjjjKKBBBBBBBBDDKK........",
    ".....KVVNNUUNKKBBBBBBBBDDKKHHHHjjjOOjjjjjKKKBBBBBBBBDDKK.......",
    "....KVVNUUNNKKBBBBBBBBDDKKKHHjjjOOjjjjjjJJKKKBBBBBBBBDDKK......",
    "....KVUUNNNKJJJHHBBBBDDKKKHjjjOOjjjjjjJJJJJKKBBBBBBJJJHHKK.....",
    "...KVUNNNNKJJJJJHHBBDDKKKjjjOOjjjjjjJJJJJJJKKKBBBBJJJJJHHKK....",
    "...KVNNNNKOJJJJJJHjBDDKKjjOOjjjjjjJJJJJJJJJJKKKBBJJJJJJJHOKK...",
    "..KVNNNVKDDOOJJJJHjDDKKKKKjjjjjJJJJJJJJJJJKKKKKKBJJJJJJOODDKK..",
    "..KNNVVVKJDDDOOJJHjDKKKKKKKKKKJJJJJJJJJKKKKKKKKKBJJJJOODDDHKK..",
    ".KVVVVVKJJJDJDDOOHjKKKKKKKKKKKKKKKJJOYYYYOKKKKKKKjJOODDJDJHjKK.",
    ".KVVVKKKJJJJJJJHDOOKKKKKKKKKKKKKKKKKOYYYYOKKKKKKKOODJJJJJJHjKK.",
    "KVVKK.KKJJJJJJJHHDDDKKKKKKKKKKKKKKKKOHHHHOKKKKjKDDDJJJJJJJHHKK.",
    ".KK...KKJJJJJJJJJDDKKKjjKKKKKKKKKKKKOHHHHOKKjKKKKDDJJJJJJJHHKK.",
    ".....KKHJJJJJJHHHjKKKKjjjjjjKKKKKKKKOOOOOOjjKKK.KKHJJJJJJHHHjKK",
    ".....KKHJJjJJjHHHjKKKKjjjjjjjjjjKKKKKKjjjjjKK...KKHJJjJJjHHHjKK",
    ".....KKHHJjJHjHHjjKK.KKKKjjjjjjjjjjjjjjjjKKK....KKHHJjJHjHHjjKK",
    "......KKHHHjHHjjjKK...KKKKKKKKjjjjjjjjjjKKK......KKHHHjHHjjjKK.",
    "......KKjHHjHHjjjKK......KKKKKKKKKKjjjKKK........KKjHHjHHjjjKK.",
    ".......KKjjjjjjjKK............KKKKKKKKKK..........KKjjjjjjjKK..",
    "........KKKKjKKKK..................KKK.............KKKKjKKKK...",
    ".........KKKKKKK....................................KKKKKKK....",
    "............K..........................................K......."
  ] };
  const hood = { x: -2, y: 0, rows: [
    ".....................................KKK...............",
    "...............................KKKKKKVVVK..............",
    "............................KKKVNNNNNVVVVKK............",
    "..........................KKVVNNNNNUUNNNNVVK...........",
    "........................KKVVNNNNUUUUUUUNNNVVK..........",
    "......................KKVVNNNNUUUUUUUUUUUNNVVKK........",
    "....................KKVVNNNUUUUUUUUUUUUUUUUNNVVK.......",
    "..................KKVVNNNUUUUULLUUUUUUUUUUUUNNVVK......",
    "................KKVVNNNUUUUULLUUUUUUUUUUUNNNNNNVVK.....",
    "...............KVVVNNNUUULLLUUUUUUUUNNNNVVVVNNNNVK.....",
    "..............KVVVNNUUULLUUUUUUUUNNVVVVVVVVVVVNNVVK....",
    "..............KVVNNUULLUUUUUUUUNNVVNNVVVKKKKVVVNNVK....",
    ".............KVVNUUULUUUUUUUUNNVVNNVVVKKKKKKKKKVVVVK...",
    "............KVVNUULLUUUUUUUUNVVNNVVKKKKKKKKKKKKKVVVK...",
    "............KVNUULUUUUUUUUNVVNNVVKKKKKKKKOOKKKKKVVVVK..",
    "...........KVNNUUUUUUUUUNVVNNVKKKKKKKKOOOOOOOKKKKVVVK..",
    "..........KVNNUUUUUUUUUVVVNVKKKKKKOOOOOOOOsssOOKKVVVVK.",
    ".........KVVNUUUUUUUUNVVVNKKKKKKOOOOOOssssssssOOOKVVVK.",
    ".........KVNNUUUUUUUNVVVNKKKKKKOOOOssssssssssssOOKVVVVK",
    "........KVVNUUUUUUNNVVVNKKKKKOOOOsssssssssssssssOOKVVVK",
    "........KVNUUUUUUNNNVVNKKKKKOOOOsssssssssssssssssOKVVVK",
    ".......KVVNUUUUNNNNVVNKKKKKOOOOsssssssssssssssssssKKVVK",
    ".......KVNUUUUNNNNVVNVKKKKOOOsssssssssssDDDDDDssssKKVVK",
    "......KVVUUUNNNNNVVNVKKKOOOOssssssssssDDDDDDDDDDDDDDVVK",
    "......KVNUUNNNNNVVNVKKKOOOsssssssssDDDDDDBBBDDDDDDDDVVK",
    "......KVUNNNNNNNVNVKKKOOOssssssssDDDDBBBBDDDDDDDDDDVVK.",
    ".....KVNNNNNNNNVVVKKKKKOOssssDDDDBBBBDDDDDKKKKKKKKDVVK.",
    ".....KVNNNNNNNVVVVVKKKKDDDDDDBBBBDDDDDDDKKKKKKKKKKDVVK.",
    ".....KNNNNNNNNNVVVVKDDDDDDBBBDDKKKKKKKKKKKKKKKKKKDKVVK.",
    "....KVNNNNUUUUUUUVVVKDDKKKKKKKKKKKKKKKKKKKKKKKKKKDVVVK.",
    "....KVNNNNNNNNNNNUUVKKDDKKKKKKKKKKKKKKKKKKKKKKKKDKVVVK.",
    "...KVNNNNNNNNNNNNNVUVKDDDKKKKKKKKKKKKKKKKKKKKKKKKKVVK..",
    "...KVNNNNNNNNVVNNNNVUUKDDDKKKKKKKKDDDDDDDKKKKKKKKVVK...",
    "..KVNNNNNNVVVVVVVNNNVVUKDDDDKKDDDDKKKKKKKKKKKKKVVVK....",
    "..KVNNVVVVVVVVVVVVVNNVVUUDDDDDKKKKKKKKKKKKKKDKVVVK.....",
    ".KVVVVVVVVKKKVVVVVVVVNVVVUUDDDKKKKKKKKKKKKDDKVVVK......",
    ".KVVVVVKKK...KKKVVVVVVVVVVDUUDDDDDKKKKKKDDDVVVVK.......",
    "KVVKKKK.........KKKKVVVVVVVVDDDDDDDDDDDDDKVVVVK........",
    ".KK.................KKKVVVVNNVVVDDDDDKKKVVVVVK.........",
    ".......................KKKVVVVVVVVVVVVVVVVKKK..........",
    "..........................KKKKVVVVVKKKKKKK.............",
    "..............................KKKKK...................."
  ] };
  const left = { x: 26, y: 17, rows: [
    "..................K",
    "KKK............KKK.",
    "KKKKKK........KWK..",
    ".KKKKKKK......KWK..",
    "..KWWK........KGK..",
    "..KKKK.........K...",
    "..KGGK.............",
    "...KK.............."
  ] };
  const right = { x: 27, y: 17, rows: [
    "..................K",
    "KKK.............KK.",
    "KKKKKK.........KWK.",
    ".KKKKKKK.......KWK.",
    "...KWWK........KGK.",
    "...KKKK.........K..",
    "...KGGK............",
    "....KK............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 8, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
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
    const t = frame % 60;
    const creep=pulse(t,12,28,35,50),x=Math.round(3*creep),y=Math.round(2*creep);
    paint(legs);
    bend(coat,(j,row)=>creep*(49-row)/5,y);
    paint(hood,x,y);
    paint(t>=6&&t<42?right:left,x,y);
    return canvas;
  };
})();
return thief_iso;
},
function(){
const king_iso = (() => {
  // 王様　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", s: "#f39964", t: "#ffdab3",
    T: "#ea9647", F: "#fff2ce", J: "#aa5128", j: "#482333"
  };
  const mantle = { x: -6, y: 24, rows: [
    ".................KKKKKKKKKKKKKK...........................",
    "................KMMMMMMMMMMMMMMKKKKKKKKKKKKKKK............",
    "...............KMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK...........",
    "...............KMMEEEEEEEEEEEEEMMMMMMMMMMMMMMMK...........",
    "..............KMMEEEEEEEEEEEEEEEEEEEEEEEEEEEMMMK..........",
    "..............KMMEEEEEEEEEEEEEEEEEEEEEEEEEEEMMMK..........",
    ".............KMMEEEEEERREEEEEEEEEEEEEEEEEEEEEMMMK.........",
    ".............KMMEERRRRRREEEEEEEEEEEEEEEEEEEEEMMMK.........",
    "............KMMERRRRRRREEEEEEEEEEEEEEEEEEEEEEEMMK.........",
    "............KMMERRRRRRREEEEEEEEEEEEEEEEEEEEEEEMMMK........",
    "...........KMMERRRRRRRREEEEEEEEEEEEEEEEEEEEEEEMMMK........",
    "...........KMMERRRRRRREEEEEEEEEEEEEEEEEEEEEEEEEMMK........",
    "..........KMMERPRRRRRREEEEEEEEEEEEEEEEEEEEEMEEEMMMK.......",
    "..........KMMEPRRRRRRREEEEEEEEEEEEEEEEEEEEEMEEEEMMK.......",
    ".........KMMEPRRRRRRREEEEEEEEEEEEEEEEEEEEEEEMEEEMMMK......",
    ".........KMMEPRRRRRRREEEEEEEEEEEEEEEEEEEEEEEMEEEMMMK......",
    "........KMMEPRRRRRRRREEEEEEEEEEEEEEEEEEEEEEEEMEEEMMK......",
    "........KMMPRRRRRRRREEEEEEEEEEEEEEEEEEEEEEEEEMEEEMMMK.....",
    ".......KMMEPRRRRRRRREEEEEEEEEEEEEEEEEEEEEEEEEMEEEEMMK.....",
    ".......KMMPRRRRRRRREEEEEEEEEEEEEEEEEEEEEEEEEEEMEEEMMK.....",
    "......KMMEPRRRRRRRREEEEEEEEEEEEEEEEEEEEEEEEEEEMEEEEMMK....",
    "......KMMEPRRRRRRRREEEEEEEEEEEEEEEEEEEEEEEEEEEMEEEEMMK....",
    ".....KMMEPRRRRRRRREEEEEEEEEEEEEEEEEEEEEEEEEEEEEMEEEMMMK...",
    ".....KMMEPRRRRRRRREEEEEEEEEEEEEEEEEEEEEEEEEEEEEMEEEEMMK...",
    "....KMMEPRRRRRRRRREEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMEEEMMK...",
    "....KMMEPRRRRRRRREEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMEEEEMMK..",
    "...KMMERPRRRRRRRREEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMEEEEMMK..",
    "...KMMEPRRRRRRRRREEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMEEEMMK..",
    "..KMMERPRRRRRRRREEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMEEEEMMK.",
    "..KMMERRRRRRRRRREEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMEEEMMK.",
    ".KMMERRRRRRRRRREEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMEEEEMMK",
    ".KMMERRRRRRRREEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMEEEMMK",
    "KMMEEERRRRRREEEEEEEEEEEEEEEMMMMMMEEEEEEEEEEEEEMMMMMMMMMKK.",
    ".KMMMEEERREEEEEEEEEEEEEMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKK...",
    "..KMMMMMMEEEEEEEEEEEMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKKK......",
    "...KKMMMMMMMMEEEMMMMMMMMMMMMKKKKKKKKMMMMMMMMMKKK..........",
    ".....KMMMMMMMMMMMMMMMMMMKKKK........KKKKKKKKK.............",
    "......KKKKKKMMMMMMMMKKKK..................................",
    "............KKKKKKKK......................................"
  ] };
  const robe = { x: -2, y: 24, rows: [
    "...........................KKKKKKKKKKKKKK...............",
    "............KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........",
    "...........KKKKKKKKKKKKKKKKMMMMMMMMMMMMKKKKKKKKKKKK.....",
    "..........KKMMMMMMMMMMMMMMMMMMMMMMMMMKKWWWWWWWWCKKKK....",
    ".....KKKKKKKMMMMMMMMMMMMMMMMMMMMMMMMKWWWWWWWCAWWWWWKK...",
    "...KKKKKKKKKKKMMMMMMMMMMMMMMMMMMMMMMKWWWWWWWWWWWWWWWKK..",
    "..KKKWWWWWWWWCKKKMMMMMMMMMEEEEEEEEEKWWWWWWWWWWWWWWWWCKK.",
    ".KKWWWWWWWCAWWWWWKEEEEEEEEEEEEEEEEEKWWWWWWWWWWWBBWWWCCKK",
    ".KKWWWWWWWWWWWWWWWKEEEEEEEEEEEEEEEEKCWWWWWCWWWWBBWWWCCKK",
    "KKWWWWWWWWWWWWWWWWCKEEEEEEEEEEEEEEEKWCCCCCCWWWWWWWWWCAKK",
    "KKWWWWWWWWWWWBBWWWCCKEEEEEEEERRRREEKCACCCAAWWWWWWWWCCAKK",
    "KKCWWWWWCWWWWBBWWWCCKEEEEEEEERRRRRRKCWWSABBCWWWWWWCCAAKK",
    "KKWCCCCCCWWWWWWWWWCAKEEEEEEEERRRRRRKACCWWBBCCCWCCCCAAKK.",
    "KKCACCCAAWWWWWWWWCCAKEEEEEEEERRRRRRRKACCCCCCCCCCCAAAKK..",
    "KKCWWSABBCWWWWWWCCAAKEEEEEEERRRRGGRRKAAACCAAAAAAAAABKK..",
    "KKACCWWBBCCCWCCCCAAKEEEEEEEERRRRGGGGRKSAAAAAASSSBBBKK...",
    ".KKACCCCCCCCCCCAAAKEEEEEEEEERRRRGGGGRRKBSSSSSSBBBBEKK...",
    ".KKAAACCAAAAAAAAABKEEEEEEEEERRRYGGGGRRKMRBBBBBBBCCEKK...",
    "..KKSAAAAAASSSBBBKEEEEEEEEEERYYYYYGGRRRKCWWWWWWWWWCKK...",
    "...KKBSSSSSSBBBBEKYYHHHHHHEEYYPPPRRGOHKWWWWWWWWWWWWWKK..",
    "...KKMRBBBBBBBCCEKYYYYYYYYHGYRPPPPREOOKAWWWWWWWWWWWBKK..",
    "....KKCWWWWWWWWWCKYYYYYYYYYYYPPPPRREOOKSWWWWWWWWWWSBKK..",
    "...KKWWWWWWWWWWWWWKHYYYYYYYGYRPPRREEOHKSAWWWWWWAASBBKK..",
    "...KKAWWWWWWWWWWWBKHHHHHHHYGGRRRRREMOHHKAAAAAAASSBBKK...",
    "...KKSWWWWWWWWWWSBKHHHHHHHHOGEEEEEMMHHHKtAAAAAASSBHKK...",
    "...KKSAWWWWWWAASBBKEEEEEEEEROOMEMMMHHRRKtFFFFttttsHKK...",
    "....KKAAAAAAASSBBKEEEEEEEEERROOOOHHHGRRKttttttttssHKK...",
    "....KKtAAAAAASSBHKEEEEEEEEERRRGHHHGGGRRKstttttsssHHKK...",
    "....KKtFFFFttttsHKEEEEEEEEERRRGGGGGGGGRRKsssssssHHKK....",
    "....KKttttttttssHKEEEEEEEEERRRGGGGGGGGGGGKssssHHHKK.....",
    "....KKstttttsssHHKYYYEEEEERRRYYYYGGGGGGGGGKKHHHKKK......",
    ".....KKsssssssHHKGGGGYYYYYYYYGGGGGGGGGGGGMMMKKKKK.......",
    "......KKssssHHHKMGGGGGGGGGGGGGGGGGGGGGMMMMKKKKK.........",
    ".......KKKHHHKKMMMMMMGGGGGGGGGGGGGMMMMMKKKjjK...........",
    "........KKKKKJJKKKKMMMMMMMMMMMMMMMMMMKKHHjjjK...........",
    "..........KJJJJJJJJKKKKMMMMMMMKKKKKKKHHjjjjK............",
    "..........KJJJJJJJJJJHHKKKKKKKHHHHHjjjjjjjK.............",
    "...........KHHJJJHHHHHjjjKKKKKKKjjjjjjjKKK..............",
    "............KjHHHHHjjjjjK.......KKKKKKK.................",
    ".............KKKKKKKKKKK................................"
  ] };
  const face = { x: 2, y: -1, rows: [
    "................................K...............",
    ".....................KKK......KKHK........KKK...",
    "...KKK.......K......KHHHK...KKHHOHK......KHHHK..",
    "..KHHHK.....KHK....KHYYYHK.KHHOOOOHK....KHYYYHK.",
    ".KHYYYHK...KHOHK..KHYYYYGHKHOOOOOOHK...KHYYYYGHK",
    "KHYYYYGHK.KHOOOHK.KHYYYGGHHOOOOTTOOHK..KHYYYGGHK",
    "KHYYYGGHK.KHOOTOHKKHGGGGHOOOOTTTTOOHK..KHGGGGHHK",
    "KHGGGGHHKKHOOOTTOHKHHHHHHHOTTTTTTTOOHKKHHGGHHHK.",
    ".KHHHHGHHHOOOTTTTOHHGYYGGGHTTTTTTTOOHHHGGGGHHK..",
    "..KHHOOGHHOOOTTTTHHGGYYYGGGHHTTTTTOOOHGGGGGHHK..",
    "..KHHGOOGGHHTTTTHHHGYYYYGGGGYYYGGTOHGGGGGGGHK...",
    "...KHHOOOOGGHHOHHHGYYYYYYGGYYPPRGOGGGGGGGGHHK...",
    "...KHHOOOOOGGHHHHGYYYYYYYGGYPWWRRGGGGGGGGGHHK...",
    "...KHHGOOOOOGGGHGGYYYYYYYGYYPWWRRGOGGGGGGHHHK...",
    "....KHHOOOOOGGGGGYYYYYYYYYYRPPPRRMOGGGGGGHHK....",
    "....KHHOOOOOGGGGYYYYYYYYYYGRPPRREMHGGGGYYHHK....",
    "....KHHHYYYOOGGGGGGGGGGGGGGRRRRREMHGYYYGHHHK....",
    ".....KHHOOOYYYYYYGGGGGGGGGGGRREEMOHYGOOOHHK.....",
    ".....KHHHHOOOOGGGYYYYYYYYYYOEEEMMHOOOHHHHHK.....",
    ".....KWHHHHHHHOOOOHHHHHGGOOOOMMMHHHHHHHHHK......",
    "....KWWWWHHHHHHHHHOOOOOOOHHHHHHHHHHHHHHWWtK.....",
    "....KWWWWWWHHHHHHHHHHHHHHHHHHHHHHHHWWWWtttK.....",
    "....KWWWWWttttstttWWHHHHHHHHHHHttWWWWtttttK.....",
    "....KWWWWttttttstttttttWWWWtttttttttKKKttttK....",
    "....KWWWtttttttsstttttKKKttttttttttKKWWKtttK....",
    "....KWWWttttttsssttttKKWWKtttttttttKKWWKtttK....",
    "....KCWWtttttsssHttttKKWWKtttttttttKKKKKttsK....",
    "....KCCWstttssssHttttKKKKKtttttttttKHHHKttsK....",
    "....KCCCsssssssHHttttKHHHKttttttttttKKKtttsK....",
    ".....KCCCssssHHHttttttKKKttttttttttttPPPPsK.....",
    ".....KCCCCHHHHHsPPPPPttttttttttttttttPPPPsK.....",
    "......KCCCCCCsssPPPPPtttttttttttttttttttssK.....",
    ".......KACCCCCsssstttttttttttttttttttttssK......",
    ".......KAACCCCCsssstttttttttttttttttttssK.......",
    "........KAAAAACsssssstttttttttttttttssssK.......",
    ".........KBAAAAAAssssssstttttttttsssssKK........",
    "..........KKBAAAAAsssssssssssssssssssK..........",
    "............KKBBBAAAsssssssssssssssKK...........",
    "..............KKBBBBBBsssssssssssKK.............",
    "................KKKBBBBBBBBBKKKKK...............",
    "...................KKKKKKKKK...................."
  ] };
  const beard = { x: 13, y: 25, rows: [
    "..................BBB..BB..........",
    ".B..............BBFFtBBBBBBBB......",
    "BBBB.......BBBBBFFFFFtsWWBBBBBBBB..",
    "BBABBB...BBBBBBBFFFFttsWWWWWWBBBBB.",
    "BBAAABBBBBBWWWWWFFFtttsWWWWWWWWBBB.",
    "BBBAACCCBWWWWWWWtttttsJWWWWWWWWWBB.",
    "BBBAACCBWWWWWWWWsssssJJWWWWWWWWWWBB",
    ".BBBAABWWWWWWWWWWWJJJWWWWWWWWWWWWBB",
    ".BBBABWWWWWWWWWWWWWBMBWWWWWWWWWWWBB",
    ".BBBBBWWWWWWWWWWWWBMMMBBWWWWWWWWWBB",
    ".BBBBABWWWWWWWWWBBMMMMMWBBBBWWBBBB.",
    ".BBBBBABBBBBBBBBMMMMMMMWWWWCBBABB..",
    "..BBBBAACCCWWWWWWMMMMMWWWWWCCCABB..",
    "...BBBBAACCWWWWWWWWWWWWWWWWCAAABB..",
    "....BBBAACCCWWCCWWWWWWCCCWWAABBB...",
    "......BBBAACCCCCCCWWAAAAABBBBBB....",
    ".......BBBBBAACCCAAAABBBBBBBB......",
    ".........BBBBBBAAABBBBBBBBBB.......",
    "...........BBBBBBBBBBBBBBBB........",
    "................BBBBBBBBB.........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 18, y + 9, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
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
    const nod=pulse(t,9,17,21,32),sway=Math.sin(t*Math.PI/16);
    const offset=Math.round(2*nod);
    bend(mantle,(j,y)=>sway*(y-28)/12);
    paint(robe);
    paint(face,Math.round(nod),offset);
    paint(beard,Math.round(nod),offset+1+Math.round(.65*Math.sin((t-5)*Math.PI/16)));
    return canvas;
  };
})();
return king_iso;
}
]);
