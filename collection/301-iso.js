window.pixelBatch("301-iso",[
function(){
const falconer_iso = (() => {
  // 風の鷹匠　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", P: "#ff8980",
    G: "#ffbf2f", Y: "#fff28a", O: "#ca7026", H: "#733828",
    s: "#f39964", t: "#ffdab3", V: "#154336", N: "#237942",
    U: "#4db349", T: "#ea9647", J: "#aa5128", j: "#482333"
  };
  const keeper = { x: -5, y: -7, rows: [
    "..KKK.................K....................",
    ".KKKKKKK............KKKKK..................",
    "KKSWSKKKK.........KKKKNKKKK................",
    "KKSWCSSSKK......KKKKNUNNNKKKK..............",
    "KKSCWCCSSKK...KKKKNUUUUUNNNKKKK............",
    "KKSSWCCCSSKKKKKKNNUUUUUUUNNNNKKKK..........",
    ".KKSCWCCCSSKKKNNUUUUUUUUUUUNNNNKKK.........",
    ".KKSCWCCCCSSNNUUUUUUUUUUUUUUNNNNNKK........",
    ".KKSCCWCCCSSNUUUUUUUUUUUUUUUUNNNNNKK.......",
    ".KKSCCWCCCCSSUUUUUUUUUUUUUUUUUHHHNKK.......",
    ".KKSSCCWCCCCSUUUUUUUUUUUUUUUHHHHHHHKK......",
    "..KKSCCWCCCCSUUUUUUUUUUUUUHHHHHHGGHKK......",
    "..KKSCCCWWCCSUUUUUUUUUUHHHHHHHGGHOOHKK.....",
    "..KKNSCCCCWWSSUUUUUUUHHHHHHGGOOOOHHHVKK....",
    ".KKNNSSSCCCCSSUUHHHHHHHHHGOOOHHHHVVVNVKKK..",
    "KKNNNNSSSYYYYGHHHHHHHGGOOOHHHVVVVVVVVVVKKK.",
    "KKNNNHHHYYYYYGOGGGGOOOOHHVVVVVVVNNNNNNNVVKK",
    "KKNNNNHHYYYYGGOHHOOVVVVVVVVVNNNNVVVVVVVVKK.",
    ".KKNNNNGYYYGGGOHVVVVVVVVNNNNVVVVVVVVVVKKK..",
    "..KKNNVVGGGGGOHVVNNNNNNNVVVVVVVVVVVVVKKK...",
    "...KKVNVOGGOOOHNNVVVVVVVVVVVVVVVVVVVKsK....",
    "...KOKKVVOOOHHVVVVVVVVVVVVVVVVVVVVKKssHK...",
    "...KOOOKKVVVVVVVVVVVVVVVVVVVVVVVKKKKssHK...",
    "...KJOOOOKKKKKVVVVVVVVVVVVVKKKKKsKKWKsHK...",
    "...KJOOOOJJtttKKKKKKKKKKKKKttttssKKKKsHK...",
    "...KJJOOOOJttttsJJJtJJJKKWWKttsssKHHKsHK...",
    "...KJJJJOOtttttsHJtttJtKKWWKtsssssKKssHK...",
    "...KJJJJJJttttssHJtttttKKKKKsssssssssHHK...",
    "....KJJJJJsttsssHttttttKHHHKsssssssssHHK...",
    "....KJJJJJJssssHttttttttKKKssssssHssHHHK...",
    ".....KJJJJJHsHHHsssPPPPPssssHssHHssHHHK....",
    ".....KHJJJJJJHJssssPPPPPsssssHHsssHHHHK....",
    "......KHJJJJJJsssssPPPPPsssssssssHHHHKNK...",
    ".......KHHJJJJJssssssssssssssssHHHHHKNNNK..",
    "......KKKHHHHHHHsssssssssssssHHHHHHKUNNNK..",
    ".....KOTTKKHHHHHHHssssssssHHHHHHHHKUNNNNVK.",
    "....KTTTTTTKKjjjjjjHHHHHHHHHHHHHKKUUNNNNVK.",
    "....KTTTTTTOOKKKjjjjjjHHHHHHHKKKUUUNNNNVVK.",
    "...KTTTTTTTOOJJKKKKKKKKKKKKKKUUUUUNNNNNVVK.",
    "...KTTTTTTTOOJJKHHHHTTHHNNNNNUUUNNNNNNVVVK.",
    "..KOTTTTTTOOOJJHKHHHHHTHHNNNNNNNNNNNNVVVK..",
    "..KOTTTTTTOOOJJHKHHHHHHTTHHNNNNNNNNNVVVVK..",
    "..KOTTTTTOOOJJHHKUUHHHHHHTHHNNNNNNVVVVVK...",
    "..KOOOOOOOOOJJHjKUUUHHHHHHTHHVVjjjjVVVK....",
    "..KOOOOOOOOJJJHjKUUUUUHHHHTHHHjjjjjjVVK....",
    "..KJOOOOOOJJJHHjKjjjUGGGYHHTHHjjjjjjVVK....",
    "..KJJOHOOJJJHHjjKjjjGYHHOHHHTHHjjjjjNVK....",
    "...KJJJJHJJHHHjKjjjjGYHHOHHHHTHHjjjNNVVK...",
    "...KJJJJJHHHHjjKjjjjOGGGGjHHHTHHHNNVVVVK...",
    "....KHJJHHHHjjKjjjjjHHHHjjjHHHTHHVVVVVVK...",
    "....KHJHHHHjjjKNNNjjjjjjjNNNHHHHHHVVVVK....",
    "....KKjjjjjjjKNNNNNNNNNNNNNNHHHHHHVVKK.....",
    ".....KKKjjjKKVVVVNNNNNNNNNNVVHHHHHKKK......",
    ".......KKKKVVVVVVVVVVNNNNVVVVVHHHKOOJK.....",
    ".......KHKKKVVVVVVVVVVVVVVVVVVKKKJJJJJK....",
    ".......KHJJJKKKVVVVVVVVVVVVKKKJJJJJJJJK....",
    ".......KHJJJJJOKKVVVVKKKKKKJJJJJJJJJJJjK...",
    ".......KHJJJJJJJJKKKKJKKHHjjjJJJJJJJJjK....",
    ".......KHjJJJJJJJJJJJJJKKKKjjjjjjjjjjjK....",
    ".......KHJjJJJJJJJJJJJJK...KKKjjjjjjKK.....",
    ".......KHHjjJJJJJJJJJJJjK.....KKKKKK.......",
    "........KHHjjjJJJJJJJJjK...................",
    ".........KKKjjjjjjjjjjjK...................",
    "............KKKjjjjjjKK....................",
    "...............KKKKKK......................"
  ] };
  const glove = { x: 19, y: 25, rows: [
    ".............................KKK......",
    "............................KJHHK.....",
    "........................KKKKJJJHjK....",
    "....KKKKKK.KKK.....KKKKKOOOJJJHHjKK...",
    "...KOOOOHHKHHHKKKKKOOOOOOOJJJHHjjOOK..",
    "..KOOOOOOOOHHHOOOOOOOOOOOJJJHHjjOOOOK.",
    ".KOOOOOOOOOHGYOOOOOOTTTTJJJHHjjOOOOOJK",
    "KjOOOOOOOOOHGYHOTTTTOOOOjJHHjjOOOJJJJK",
    "KjOOOOOOOOOHGHYOOOOOOOOOjjjjjJJJJOJJHK",
    "KjJOOOOOOOOOHGYOOOOOOOOOOjjjOOOOJJJHK.",
    "KjJJOOOOOOOOHGYOOOOOOOOOOOJJJJJJJHHK..",
    "KjjJJJOOOOOOHGHOOOOOOJJJJJJHHHHHHKK...",
    ".KjjHJJJJJOOHGHOJJJJJJHHHHHHjjjjK.....",
    "..KjjjHHHJJJHHGHJHHHHHHjjjjjjjjK......",
    "...KjjjjjjHHHHGHHHjjjjjjjjjjKKK.......",
    "....KKjjjjjjjHGHjjjjjjjKKKKK..........",
    "......KKKKjjjHHHjjKKKKK...............",
    "..........KKKHHHKK....................",
    ".............KKK......................"
  ] };
  const hawk = { x: 31, y: 6, rows: [
    "...............KKKKK.........",
    ".............KKAAAAAKK.......",
    "............KAAAAAAAASK......",
    "...........KAAAAAAAAAASK.....",
    "..........KAAAAAAAAAAASSK....",
    ".........KAAAAAAAAAAAASSBK...",
    ".........KAAAAAAAAAAADSSBK...",
    ".........KAADDDAAAYYYDSSBK...",
    "........KSAAADDDDGYKKYDBOOK..",
    ".......KCCAAAADDDYYKKGGGGGOK.",
    "......KACCSAAAADDDGGGDGGGGGOK",
    "......KCCCSSSSSDDDDDDDGGGGGGK",
    ".....KACCCCSSSSSDDDDDDOOOOOOK",
    ".....KACCCCCBBBBBDDBDDDKKKOOK",
    ".....KAACCCCCBBBBBDDDDCCK.KOK",
    ".....KAAAAAAACCDDDDDCCCCK..K.",
    ".....KAAAAAAACCBBCCBCCCCK....",
    ".....KSAAAAAACCCCCCCCCCCK....",
    ".....KSSAAAAACCCSCBCCCCCK....",
    ".....KDSSSSSSSCCCCCCCCCK.....",
    "....KDDBSSSSSSCCCCCCCCCK.....",
    "....KDDDBBBOOBBCCOOCCCK......",
    "...KDDDDDBOGOBBBOGOCKK.......",
    "...KDDDDDDODODDDODOK.........",
    "..KDDDDDDDKKKKKKKKK..........",
    ".KDDDDKKKK...................",
    "KDDKKK.......................",
    ".KK.........................."
  ] };
  const wing = { x: 32, y: 3, rows: [
    ".....K..........",
    "....KDK.........",
    "....KDDK........",
    "....KDDDK.......",
    ".K..KDBDDK......",
    "KDKK.KBBDDK.....",
    "KDDDKKBSBDDK....",
    "KDBDDDBSSBDDK...",
    "KDBBDDDBSSBDK...",
    ".KDBDBDBASBDDK..",
    ".KDBBDSBSASBDDK.",
    "..KBBSDSSSASDDK.",
    "..KDBBDSSSASBDDK",
    "..KDBBSDSSSABDDK",
    "..KDDBBSDSSABBDK",
    "...KDBBSSSSSABDK",
    "...KDDBBSSSSABDK",
    "...KDDBBBBSSADDK",
    "...KDDDBBBBBBDK.",
    "....KDDDBBBBDDK.",
    ".....KDDDBBBDK..",
    "......KDDDBDK...",
    ".......KKDDDK...",
    ".........KDK....",
    "..........K....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 15, 1, 1);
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
    const open=Math.max(0,Math.sin((t-6)*Math.PI/30));
    const y=Math.round(2*open+2*(t>28&&t<39?Math.sin((t-28)*Math.PI/11):0));
    paint(keeper);
    paint(glove,0,y);
    paint(hawk,0,y);
    turn(wing,43,20,-1.52*(1-open)*180/Math.PI,0,y,true);
    return canvas;
  };
})();
return falconer_iso;
},
function(){
const clockcrab_iso = (() => {
  // 歯車ガニ　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", Z: "#10959a",
    X: "#3bd7bf", T: "#ea9647", Q: "#0b5263"
  };
  const crab = { x: -2, y: 0, rows: [
    ".....................................KKK........................",
    "...................................KKGGGKK......................",
    ".......................KKK........KYYYYGGGK.....................",
    ".....................KKGGGKK.....KYYYYYYGGGK....................",
    "....................KYYYYGGGK...KYYYYYYYGGGGK...................",
    "...................KYYYYYYGGGK.KGYYYYYYYGGGGOK..................",
    "..................KYYYYYYYGGGGKKGYYYYYKKKGGGOK..................",
    ".................KGYYYYYYYGGGGOKGYYYYKKWWKGGOK..................",
    ".................KGYYYYYKKKGGGOKGGGGGKKWWKGOOK..................",
    ".................KGYYYYKKWWKGGOKGGGGGKKKKKGOHK..................",
    ".................KGGGGGKKWWKGOOKGGGGGKHHHKOOHK..................",
    ".................KGGGGGKKKKKGOHKGGGGGGKKKOOHHK......XQQ.........",
    ".................KGGGGGKHHHKOOHKKGGGGGGOOOHHKK.....XXXQQ........",
    "................KKGGGGGGKKKOOHHKKHOOOOOOOHHKQQK...KXXXQQK.......",
    "...........Q...KZXKGGGGGGOOOHHKXXKHOOOHHHHKZZZQK..KXXXQQK.......",
    ".........XXXQQKZXXKHOOOOOOOHHKXXXKHHHHHHKKZZZZZQK.KXXXQQK.......",
    "........ZXXXZKZXXZXKHOOOHHHHKQQQQXKKHKKKZZZZZZZZQKKXXXQQK.......",
    "........ZXXXKZXXXZXKHHHHHHKKZZQQQQQXKXXZZZZZZZZZQQKXXXQQK.......",
    "........ZXXKZZXXZZZZKKHKKKZZZZZQQQQQQXXZZZZZZZZZZQQKXXQQK.......",
    "........XXXKZXXXZZZZZZKZZZZZZZZZQQQQQQZZZZZZZZZZZQQKXXQQK.......",
    ".......ZXXKZZXXXZZZZZZZZZZZZZZZZQQQQQQQQQZZZZZZZZQQDKXQQK.......",
    ".......ZXXKZZXXZZZZZZZZZZZZZZZZZQQQQQQQQZQQZZZZZQQQQKXQQK.......",
    ".......ZXXKZZZQZZZZZZZZZZZZZZZZZQQQQQQQQQZZQQZZZQQQQKZQQK.......",
    ".......ZXKZZZZZZZZZZZZZZZZZZZZZZQQQQQQQQQZZZZQQQQQQQDKQQK.......",
    "......KZXKZZZQZZZZZZZZZZZZZZZZZZQQQQQQQQQDZZZZQQQQQQDKQKK.......",
    ".....KXZZKZZZZZZZZZZZZZZZZZZZZZQQQQQQQQQQQZZQQQQQQQDDKKK........",
    "....KXXKZKZZQZZZZZZZZZZZZZZZZZZQQQQQQQQQQQDQQQQQQQQDDKKQK.......",
    "....KXXKKKQZQZZZZZZZZZZZZZZZZZQQQQQQQQQQQQDQQQQQQQQDDKZQK.......",
    "....KZXGKKQZQQZZZZZZZZZZZZZZZQQQQQQQQQQQQQDQQQQZQQDDDKZQK.......",
    "....KZZOOKQQQQZZZZZZZZZZZZZZQQQQQQQQQQQQQDDQQQZQQQDDDKQHOK......",
    "....KQQQQQKQQQQZZZZZZZZZZZQQQQQQQQQQQQQQQDDQQQZXQDDDKQHHOOK.....",
    "....KGHHHHKQQQQQQZZZZZZZQQQQQQQQQQQQQQQQQDDQQZXQDDDDKKKGOOK.....",
    "...KOTOOHKKQQQQQQQQQQQQQQQQQQQQQQQQQQQQQDDDQQXQDDDDDKZQKOOOK....",
    "...KGTOOHK.KQQQQQQQQQQQQQQQQQQQQQQQQQQQQDDDQXQDDDDDKXXZQKOOOK...",
    "..KOTOOHK..KQQQQQQQQQQQQQQQQQQQQQQQQQQQDDDDXQDDDDDDKGOZQKTOOOKK.",
    ".KKTOOOHK.KXKQQQQQQQQQQQQQQQQQQQQQQQQQDDDDQQDDDDDDKGGOZQKOTHHHHK",
    "KHHTHHHK..KXKQQQQQQQQQQQQQQQQQQQQQQQQDDDDDDDDDDDDKZOOHQHKHHTHHHK",
    "KHTHHHHK..KZXKQQQQQQQQQQQQQQQQQQQQQQDDDDDDDDDDDDKQQQQQHHKKHHHHHK",
    "KHHHHHK...KZZKQQQQQQQQQQQQQQQQQQQQQDDDDDDDDDDDDKHHHHHHHOKKHHHHK.",
    "KHHHHK....KQQQKQQQQQQQQQQQQQQQQQQDDDDDDDDDDDDDKKKKKKHTOOOKHHHHK.",
    "KHHHHK....KGHHHKQQQQQQQQQQQQQQQDDDDDDDDDDDDDKKZQK..KHTGOOKHHHHK.",
    "KHHHHK...KHGTOHKKDQQQQQQQQQQQDDDDDDDDDDDDDKKXXXZQK..KHTOOOKKKK..",
    ".KKKK....KOTOOHK.KDDDQQQQDDDDDDDDDDDDDDDKKXXGGOZQK..KHTHHHHK....",
    ".........KGTOOHK..KKDDDDDDDDDDDDDDDDKKKK.KZXGGOZQK...KHTHHHK....",
    "........KOTOOHK.....KKDDDDDDDDDDDKKK.....KZZOOHQHK...KHHHHHK....",
    ".......KHHTHHHK......KKKKKKKKKKKK........KQQQQQHHK...KHHHHK.....",
    ".......KHTHHHK.......KZZOOHQHK............KHHHHHOK...KHHHHK.....",
    ".......KHHHHHK.......KQQQQQHHK.............KKHTOOOK..KHHHHK.....",
    ".......KHHHHK........KHHHHHHK...............KHTHHHHK..KKKK......",
    ".......KHHHHK........KHTOOHK.................KHTHHHK............",
    ".......KHHHHK........KOTOOHK.................KHHHHHK............",
    "........KKKK........KHTHHHHK.................KHHHHK.............",
    "....................KHTHHHK..................KHHHHK.............",
    "....................KHHHHHK..................KHHHHK.............",
    "....................KHHHHK....................KKKK..............",
    "....................KHHHHK......................................",
    "....................KHHHHK......................................",
    ".....................KKKK......................................."
  ] };
  const gear = { x: -14, y: -15, rows: [
    ".............KKKK.............",
    "............KGGGTK............",
    ".......KKKK.KGGGTK.KKKK.......",
    "......KGGGTKKGGGTKKGGGTK......",
    "......KGGGGYYYGGGGGGGGTK......",
    "......KGGYYYYYYYGGGGGGTK......",
    "...KKKKYYYYGGGGGGGGGGGTKKKK...",
    "..KGGGYYYYYOGGGGGYYOGGGGGGTK..",
    "..KGGYYYGYYOGGGGGYYOGGGGGGTK..",
    "..KGGYYGGOOHGGGGGOOHGGGGOGTK..",
    "..KTGYGGGGGGYYYGGGGGGGGGOTTK..",
    "..KGYYGGGGGYYYYYGGGGGGGGOOTK..",
    ".KKGGGGGGGYYYZZZGGOGGGGGOOKKK.",
    "KGGGGGGGGGYYZZZZQGOHGGGGOOGGTK",
    "KGGGGYYOGGYZZZZDQDOOGYYOOOGGTK",
    "KGGGGYYOGGYZZZDQQDOHGYYOOHGGTK",
    "KTTGGOOHGGGQQDQQQDOHGOOHOHTTTK",
    "KTTGGGGGGOGGQQQDDOHHGGGGHHTTTK",
    ".KKGGGGGGGOOODDDOHHGGGGGHHKKK.",
    "..KGGGGGGGGOOOOHHHGGGGGHHHTK..",
    "..KGGGGGGGGGHHHHHGGGGGGHHGTK..",
    "..KGOGGGGYYOGGGGGYYOGGHHHGTK..",
    "..KTTOGGGYYOGGGGGYYOGHHHTTTK..",
    "..KTTTOOOOOHGGGGGOOHHHHTTTTK..",
    "...KKKKOOOOGGGGGGGHHHHTKKKK...",
    "......KGHHOOOHHHHHHHHGTK......",
    "......KTTTHHHHHHHHHTTTTK......",
    "......KTTTTKKGGGTKKTTTTK......",
    ".......KKKK.KTTTTK.KKKK.......",
    "............KTTTTK............",
    ".............KKKK............."
  ] };
  const claw = { x: -2, y: -1, rows: [
    "........K..........",
    ".......KMK.........",
    "......KMMK.........",
    ".....KMMMK.........",
    "....KMRMMK.........",
    "...KMRPMK..........",
    "..KMMPRMK..........",
    "..KMRPRMK..........",
    ".KMRPRRMK..........",
    ".KMPRRRMK..........",
    "KMRPRRRMMKKKK......",
    "KMRPRRRMMPPRRKK....",
    "KMRPRRRRMMPPRREK...",
    "KMMPRRRRMMPPRRREK..",
    ".KMRRRRRRMMPRRREEK.",
    ".KMRRRRREMMPRRREEK.",
    "KRMRRRMMMEERRRREEMK",
    "KRMMMMMPPPREEEEEEMK",
    "KRMMPPPPPRRRRREEEMK",
    "KRRRRRRRRRRRREEEMMK",
    "KERRRRRRRRRREEEEMMK",
    ".KRRRRRRRRREEEEMMK.",
    ".KEERRRREEEEEEMMMK.",
    "..KEEEEEEEEEMMMMK..",
    "...KMEEEEEMMMMMK...",
    "....KKMMMMMMMKK....",
    "......KKKKKKK......"
  ] };
  const finger = { x: 5, y: 1, rows: [
    ".......K......",
    "......KMK.....",
    "......KMMK....",
    "......KMRMK...",
    "......KMRRMK..",
    "......KMRRMMK.",
    "......KMRRRMMK",
    "......KMRPRMMK",
    ".....KMRRPRRMK",
    "....KMRRRPRRMK",
    "...KMMRRRPRRMK",
    "...KMRRPPRRMMK",
    "..KMRRPRRRRMK.",
    ".KMRRRRRRRMMK.",
    "KMMMMRRRMMMK..",
    ".KMMMMMMMMK...",
    "..KKMMMMKK....",
    "....KKKK......"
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
    const phase=t*Math.PI/24;
    paint(crab);
    turn(gear,0,0,phase*180/Math.PI,28,31,true);
    for(const dir of [1,-1]){
      const pinch=Math.round(5*Math.max(0,dir*Math.sin(phase*2)));
      for(const part of [claw,finger])each(part,(x,y,c)=>{
        const shift=part===finger?Math.round(pinch*(16-y)/16):0;
        dot(dir===1?x-shift:59-x+shift,y+(dir===1?7:1),c);
      });
    }
    return canvas;
  };
})();
return clockcrab_iso;
},
function(){
const capybara_iso = (() => {
  // ゆず湯カピバラ　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", C: "#daeaff", W: "#fffefd", P: "#ff8980",
    G: "#ffbf2f", Y: "#fff28a", O: "#ca7026", H: "#733828",
    V: "#154336", U: "#4db349", Z: "#10959a", X: "#3bd7bf",
    T: "#ea9647", J: "#aa5128", n: "#bcf4ff", Q: "#0b5263"
  };
  const bath = { x: -4, y: 33, rows: [
    ".....................XXXXXXXXXXXXXXXXXXXXX.....................",
    "...............XXXXXXXXXXXXX.......XXXXXXXXXXXXX...............",
    "...........XXXXXXX...........................XXXXXXX...........",
    "........XXXXX.......nnnnnnnnnnnnnnnnnnnnnnn.......XXXXX........",
    "......XXXX......nnnnnn...................nnnnnn......XXXX......",
    "....XXX.....nnnn...............................nnnn.....XXX....",
    "...XXX....nnn.....................................nnn....XXX...",
    "..XX.....nn.........................................nn.....XX..",
    ".XX.....n.............................................n.....XX.",
    "QXX....n...............................................n....XXQ",
    "QXX....n...............................................n....XXQ",
    ".......n...............................................n....XXQ",
    "QXX.....n.............................................n.....XXQ",
    "QQXX.....nn.........................................nn.....XXQQ",
    ".QQXXX....nnn.....................................nnn....XXXQQ.",
    "..QQXXX.....nnnn...............................nnnn.....XXXQQ..",
    "...QQQXXXX......nnnnnn...................nnnnnn......XXXXQQQ...",
    "....QQQQXXXXX.......nnnnnnnnnnnnnnnnnnnnnnn.......XXXXXQQQQ....",
    "......QQQQQXXXXXXX...........................XXXXXXXQQQQQ......",
    "........QQQQQQQXXXXXXXXXXXXX.......XXXXXXXXXXXXXQQQQQQQ........",
    "...........QQQQQQQQQQXXXXXXXXXXXXXXXXXXXXXQQ.....QQQ...........",
    "...............QQQQQQQQQQQQQQQQQQQQQQQQQQQQQ...................",
    ".....................QQQQQQQQQQQQQQQQQQQQQ....................."
  ] };
  const capy = { x: -2, y: 9, rows: [
    ".........................................KKKKK............",
    ".................KKKKK..................KTTTOOK...........",
    "...............KKTTTOOKK...KKKKKKKKKKKKKTTTTTOOK..........",
    "..............KTTTTTTOOJKKKOOOOOOOOOOOOOTTTHHJOOK.........",
    ".............KOTTTTTTOOOJOTTTTTTTTTTTTTOOOHHHHJOJK........",
    ".............KTTTTTHHOOOJTTTTTTTTTTTTTTTTTOOHHJHJK........",
    "............KOTTTTOOOHHOJHTTTTTTTTTTTTTTTTTTOOJJJK........",
    "............KOTTTHOHHHHHJHTTTTTTTTTTTTTTTTTTTOOHJK........",
    "............KOTTTOHHHHHHJHTTTTTTTTTTTTTTTTTTTTOJHK........",
    "............KOOOOOHHHHHHJHTTTTTTTTTTTTTTTTTTTTOOJK........",
    "............KJOOOHHHHHHHHHTTTTTTTTTTTTTTTTTTTTTOJJK.......",
    ".............KJOOHHHHHHJJTTTTTTTTTTTTTTTTTTTTTTOOJK.......",
    "...........KKKJJJJHHJJJJJTTTTTTTTTTTTTTTTTTTTTTOKJJK......",
    "........KKKOOOKHJJJJJJJJJJTTTTTTTTTTTTTTTTTTTTKKOJJK......",
    ".......KOOOOTTKOTHHJJJJJJJTTTTTTTTTTTTTTTTKKKKTOOJJHK.....",
    ".....KKOOOTTTTKOTTJJJJJJJJTTTTTTTTTTTTTTTTTOOOOOOOJHK.....",
    "....KOOOTTTTTTKOTTTTTTTTTTTKTTTTTTTTTTTTOOOOOOOOOOOOOK....",
    "...KOOOTTTTTTTKOTTTTTTTTTTTTKKTTTKKTTTOOOOOOOOOHHHHHHOK...",
    "..KOOOTTTTTTTTKOTTTTTTTTTTTTTTKKKTTTOOOOOOOOOHHHHHKKKHHK..",
    "..KOOOTTTTTTTTKOOJTTTTTTTTTTTTTTTTJOOOOOOOOOHHHHKKKKKKHOK.",
    ".KOOOTTTTTOTTTKOOJTTTTTPPPPPTTTTTJOOOOOOOOOOHHHKKKKKKKHHOK",
    ".KOOOTTTTOTTTTKOOOJTTTPPPPPPPTTTJOOOOOOOOOOHHHHKKKKKKHHHOK",
    ".KOOTTTTOTTTTTKOOOJTTTTPPPPPTTTTJOOOOOOOOOOHHHHHKKKHHHHOOK",
    ".KOOTTTTOTTTTTKOOOJOOTTTTTTTTTTJOOOOOOOOOOOOHHHHHHHHHHHOOK",
    ".KOOTTTOTTTTTTKOOOOJOOOOTTTTTTTJOOOOOOOOOOOOHHHHHHHHHHOOOK",
    "KHOOTTTOTTTTTTTKOOOOJOOOOOOOOOJJOOOJOOJOOOOOOOHHHHHHOOOOOK",
    "KHOOOTOTTTTTTTTKOOOOOJOOOOOOOOJJOOOOOJOOOOOOOOOOOHOOOOOOHK",
    "KHJOOTTTTTTTTTTTKOOOOOOOOOOOOOJJOOOOOOOOOOOOOOOOOHOOOOHOHK",
    ".KJOOOTTTTTTTTTTKJJOOOOOOOOOOOJJOOOOOOOOOOOOOOOOOHHOOHOHK.",
    ".KHJOOTTTTTTTTOTTKJJOOOOOOOOOOJJJOOOOOOOOOHHOOOHHOOHHOJK..",
    ".KHJJOOTTTTTTOTTTTKJJJJJOOOOOOHJJJOOOOOOOOOOHHHOOOOOOJHK..",
    "..KHJJOOOTTTOTTTTTTKJJJJJJJJJJJHJJJOOOOOOOOOOOOOOOOJJHK...",
    "..KHHJJOOOTTTTTTTTTTKHJJJJJJJJJHHJJJOOOOOOOOOOOOOJJHKKK...",
    "...KHJJJOOOOOTTTTTTTTKKHHJJJJJJJHHJJJJJOOOOOOOJJJHHKHHK...",
    "....KHJJJJOOOOOOOOOOOOOKKHHHHHHHHHHHJJJJJJJJJJHHHKKHHK....",
    ".....KHHJJJJOOOOOOOOOOOOOKKHHHHHHHHHHHHHHHHHHHKKKHHHK.....",
    "......KHHJJJJJOOOOOOOOOOOOOKKKKKKKKKKKKKKKKKKKHHHHHK......",
    ".......KHHJJJJJJJOOJJOOOOOJJJJHJJHHHJJJJJJJHHHHHHKK.......",
    "........KKHHJJJJJJJJJJJJJJJJJJJHHHHJJJJJJJHHKKKKK.........",
    "..........KHHHJJJJJJJHJJJJJHHHHHHHJJJJJJHHHK..............",
    "...........KKHHHHJJJJJJJHHHHHHHJJJJJJJHHHKK...............",
    ".............KKKHHHHHJJJJJJJJJJJJJHHHHHKK.................",
    "................KKKHHHHHHHHHHHHHHHHHKKK...................",
    "...................KKKKKKHHHHHHKKKKK......................",
    ".........................KKKKKK..........................."
  ] };
  const yuzu = { x: 17, y: -3, rows: [
    ".KKKKKKKK..............",
    "KVVVVVVVVK.............",
    ".KVUUUUUUVKK...........",
    ".KVVUUUUUUVVK..........",
    "..KVVVUUUUUVVK.........",
    "...KVVVVVUUUVKKKK......",
    "....KVVVVVVVVGGGGKK....",
    ".....KGVVVVVVYGGGGGK...",
    "....KGYYYYYYJYGGGGGOK..",
    "...KGYYYYYYYJYGGGGGGOK.",
    "...KGYYYYYYYYYGGGGGGOK.",
    "..KGGYWWYYYYYGGGGGGGOJK",
    "..KGGWWYYYYYGGGGGGGGOJK",
    "..KGGGGYGGGGGGGGGGGOOJK",
    "..KGGGGGGGGGGGGGGGOOOJK",
    "..KGGGGGGGGGGOGGOOOOJJK",
    "...KGGGGGGGGGGGOOOOJJK.",
    "...KOGGGGGGGGGOOOOJJJK.",
    "....KOOGGGGGOOOOOJJJK..",
    ".....KJOOOOOOOJJJJJK...",
    "......KKJJJJJJJJJKK....",
    "........KKKKJKKKK......",
    "............K.........."
  ] };
  const wave = { x: -3, y: 44, rows: [
    "ZZZXXX.................................................XXXZZZ",
    "ZZZXXXX...............................................XXXXZZZ",
    ".ZZZXXXXX...........................................XXXXXZZZ.",
    "..ZZZZXXXXX.......................................XXXXXZZZZ..",
    "...ZZZZXXXXXnn.................................WWXXXXXZZZZ...",
    ".....ZZZZZXXXXnnnnX.......................XWWWWXXXXZZZZZ.....",
    "........ZZZZXXXXXXnnnnnnXXX.......XXXXXWWWWXXXXXXZZZZ........",
    "..........ZZZZZZXXXXXXXXnnnnnXXXXXXXXXXXXXXXXZZZZZZ..........",
    "...............ZZZZZZZZXXXXXXXXXXXXXXXZZZZZZZZ...............",
    ".....................ZZZZZZZZZZZZZZZZZZZ....................."
  ] };
  const steam = { x: 0, y: 0, rows: [
    "..CC.",
    "...CC",
    "...CC",
    "...CW",
    "..WW.",
    ".WW..",
    "WW...",
    "WC...",
    "CC...",
    ".CC..",
    "..CC.",
    "...W.",
    "..WW.",
    "..C.."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 15, 1, 1);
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
    const t = frame % 56;
    const phase=t*Math.PI/28,y=Math.round(Math.sin(phase));
    paint(bath);
    paint(capy,0,y);
    turn(yuzu,29,16,0.22*Math.sin(phase*2)*180/Math.PI,0,y,true);
    paint(wave);
    for(let i=0;i<2;i++){
      const age=(t+14*i)%28;
      if(age<22)each(steam,(x,v,c,u,j)=>{
        dot(x+3+i*44+Math.round(Math.sin(j/3+age/4)),v+12-Math.floor(age*0.65),c);
      });
    }
    return canvas;
  };
})();
return capybara_iso;
},
function(){
const kukri_iso = (() => {
  // 月牙の曲刀　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", R: "#f43c49", M: "#7e1933",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", i: "#cbb7ff", g: "#7241b1", V: "#154336",
    N: "#206248", U: "#4db349", L: "#adec55", f: "#49266a"
  };
  const blade = { x: -4, y: -3, rows: [
    "...........................................................K.",
    "..........................................................KSK",
    ".........................................................KSSK",
    ".........................................................KSSK",
    "........................................................KSSSK",
    ".......................................................KBSSWK",
    "......................................................KBSSSWK",
    "......................................................KBSSWWK",
    ".....................................................KBSSSWWK",
    "....................................................KBSSCSWWK",
    "...................................................KBBSCCSWWK",
    "...................................................KBSCCSWWBK",
    ".................................................KKBBSCCSWWBK",
    "................................................KBBBSCCSSWWBK",
    "..............................................KKBBSSCCCSWWWK.",
    "............................................KKBBBSSCCCCSWWWK.",
    "...........................................KBBBSSCCCCCSWWWWK.",
    ".........................................KKBBSSSCCCCCCSAWWBK.",
    "........................................KBBBSSSCCCCCCSWAWWK..",
    "......................................KKBBSSSCCCCCCCCSAWWBK..",
    "....................................KKBBBSSSCCCCCCCCSWAWWBK..",
    "..................................KKBBBSSSCCCCCCCCCSSAWWBK...",
    "................................KKBBBSSSCWCCCCCCCSSSWAWWBK...",
    "..............................KKBBBSSSCWWCCCCCCCSSSWAWWBK....",
    "............................KKBBBSSSCWWCWWCCCCCSSSWAWWWBK....",
    "...........................KBBBSSSCWWWWWCCCCCSAASWAWWWBK.....",
    ".........................KKBBSSSCWWCSWCCCCCAAAAWWAWWWBK......",
    "........................KBBBSSCWWCSSCCCCAAAAAAWAAWWWBK.......",
    "..........KKK..........KBBSSCWWCCSSCCCAAAAAAAWAWWWWBBK.......",
    ".........KGGOKKKKK..KKKKKKKWWCCSSSCCAAAAAAASWAWWWWBBK........",
    ".........KOYYYGOOOKKYYYYYGGKKSSSSCAAAAAAAASWAWWWWBBK.........",
    ".........KHGGGYYYYGYYLLLUUGGOKSSAAAAAAAAAWWAWWWWBKK..........",
    ".........KHOGGGGGYYLLLLLLUUUGOKAAAAAAAAWWAAWWWBBK............",
    ".........KHHOGGGGYULLLLLLUUUNOKAAAAAAWWAAWWWBBBK.............",
    ".........KHHOOGGYYLLLYYLLUUUUOOKAAAWWAAWWWBBBKK..............",
    "..........KHHOGGYULLYYLLUUUUUVOKAWWAAWWWBBBKK................",
    "...........KHOOGYULLLLLUUUUUNVOHKAAWWWBBBKK..................",
    "............KHOGYUUUUUUUUUUUNVOHKWWWBBKKK....................",
    "............KHHGGUUUUUUUUUUNNVOHKWBBKK.......................",
    ".............KHGGUUUUUUUUUUNVVHHHKKK.........................",
    "............KfKOGGUUUUUUUNNNVOHHOK...........................",
    "...........KGYfKGGNUUUUNNNVVVHHOYOK..........................",
    "...........KiGYKOGGNNNNNNVVVHHHGYOHK.........................",
    ".........KKiiifGKOOOOVVVVVOHHHGGGYOHK........................",
    "........KfiiiiifKHOOOOOOOHHHHHGGGGYOK........................",
    ".......KGYfiiiiiiKHHOOOHHHHHHOOOOOGYOK.......................",
    ".......KiGYYfiiiigKKHHHHHHHHHHHOOOOOOOK......................",
    ".....KKiiifGffiiggffKKKKKKKKHHHHHOOOHHK......................",
    "....KffiiiifGffggfgfffK.....KKHHHHHHHHK......................",
    "...KGYfiiiiiiGGfffffKK........KKKHHHHK.......................",
    "....KGYYfiiiigfGfffK.............KKHHK.......................",
    "..KKYYYYGfiigggffffK...............KK........................",
    ".KYYYYYYGGOiggffffK..........................................",
    ".KYYYYYYGGGfffffKK...........................................",
    "KYGYYYYGGOOOfffK.............................................",
    "KYGYYYGGGOHOfffK.............................................",
    "KGGGGGGGOOHOffK..............................................",
    "KGGOOOOOHHOHfK...............................................",
    "KGGGHHHHHOHHK................................................",
    ".KOGGOOOOHHK.................................................",
    ".KHOOOOOHHHK.................................................",
    "..KKHHHHHKK..................................................",
    "....KKKKK...................................................."
  ] };
  const cord = { x: 25, y: 37, rows: [
    ".KKK........................",
    "KMRMKK......................",
    "KMMRRMKK....................",
    "KMMMMRRMKKKKK...............",
    ".KMMMMMRRMYYGK..............",
    "..KKMMMMMYYYYGKK............",
    "....KKMMGYYYGGHMKKK.........",
    "......KKGYYGGOHRRMMKK.......",
    ".......KOGGGOOHRRRRMMK......",
    "........KOOOOHPPRRRRRMK.....",
    ".........KHHHRRRPPPRRRMK....",
    "..........KMRRRRRRRPRRRMK...",
    "...........KMRRRRRRMPRRMK...",
    "...........KMMRRRRRRMMRRMK..",
    "............KMMRRMRRRMMMMMK.",
    "............KMMRRMMRRMMKMMMK",
    ".............KMMRMMMMRMKKKK.",
    ".............KMMMMMMMMMMK...",
    "..............KMMMMMMMMMK...",
    "...............KKMMMKKMMK...",
    ".................KKMK.KK....",
    "...................K........"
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
    paint(blade);
    turn(cord,27,39,0.19*Math.sin(t*Math.PI/12)*180/Math.PI,0,0,true);
    const path=[[26,35],[29,33],[32,32],[35,30],[38,29],[41,27],[44,25],[47,22],[49,19],[51,16],[52,13],[53,9],[54,5]];
    const k=t-6;
    if(path[k])star(...path[k],k>8?3:2,"W");
    if(k>20&&k<28)star(17,32,4-Math.abs(k-24),"W");
    return canvas;
  };
})();
return kukri_iso;
},
function(){
const dumplings_iso = (() => {
  // 花見だんご　44コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", Y: "#fff28a", H: "#733828",
    m: "#981859", p: "#ff90b5", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55", T: "#ea9647", u: "#ffcedc",
    F: "#fff2ce", I: "#ffdf9e", r: "#de4180"
  };
  const stick = { x: -2, y: 4, rows: [
    "........................................................KKK..",
    "......................................................KKTTTK.",
    ".....................................................KTTITTHK",
    "...................................................KKTIITTTHK",
    "..................................................KTTITTTTHHK",
    "................................................KKTIITTTHHHK.",
    "...............................................KTTITTTTHHHK..",
    ".............................................KKTIITTTHHHKK...",
    "............................................KTTITTTTHHHK.....",
    "..........................................KKTIITTTHHHKK......",
    ".........................................KTTITTTTHHHK........",
    ".......................................KKTIITTTHHHKK.........",
    "......................................KTTITTTTHHHK...........",
    "....................................KKTIITTTHHHKK............",
    "...................................KTTITTTTHHHK..............",
    ".................................KKTIITTTHHHKK...............",
    "................................KTTITTTTHHHK.................",
    "..............................KKTIITTTHHHKK..................",
    ".............................KTTITTTTHHHK....................",
    "...........................KKTIITTTHHHKK.....................",
    "..........................KTTITTTTHHHK.......................",
    "........................KKTIITTTHHHKK........................",
    ".......................KTTITTTTHHHK..........................",
    ".....................KKTIITTTHHHKK...........................",
    "....................KTTITTTTHHHK.............................",
    "..................KKTIITTTHHHKK..............................",
    ".................KTTITTTTHHHK................................",
    "...............KKTIITTTHHHKK.................................",
    "..............KTTITTTTHHHK...................................",
    "............KKTIITTTHHHKK....................................",
    "...........KTTITTTTHHHK......................................",
    ".........KKTIITTTHHHKK.......................................",
    "........KTTITTTTHHHK.........................................",
    "......KKTIITTTHHHKK..........................................",
    ".....KTTITTTTHHHK............................................",
    "...KKTIITTTHHHKK.............................................",
    "..KTTITTTTHHHK...............................................",
    ".KHHTTTTHHHKK................................................",
    "KHHHHTTHHHK..................................................",
    "KHHTHHHHKK...................................................",
    "KHHHHHHK.....................................................",
    ".KHHHKK......................................................",
    "..KKK........................................................"
  ] };
  const green = { x: 5, y: 20, rows: [
    "..........KKKKK...........",
    ".......KKKLLLLLKKK........",
    ".....KKLLLLLLLLLUUKK......",
    "....KLLLLLLLLLLUUUUUK.....",
    "...KLLLYYYYLLLLUUUUUUK....",
    "..KLLYFFFYYLLLLLUUUUUUK...",
    ".KLLYFFFYLLLLLLLLUUUUUUK..",
    ".KLLYYLLLLLLLLLLLUUUUUUK..",
    "KLLLLLLLLLLLLLLLLUUUUUUUK.",
    "KLLLLLLLLLLLLLLLLUUUUUUUK.",
    "KLLLLLLLLLLLLLLLLUUUUUUUUK",
    "KLLLLLLLLLLLLLLLUUUUUUUUUK",
    "KLLLLLLLLLLLLLLLUUUUUUUUUK",
    "KLLLLLLLLLLLLLLLLUUUUUUUUK",
    "KLLLLLLLLULLLLLUUUUUUUUUUK",
    "KULLLLLLULLLLLUUUUUUUUUUK.",
    "KUULLLLLLLLLUUUUUUUUNUUVK.",
    ".KUUUUUUUUUUUUUUUUUNNVVK..",
    ".KUUUUUUUUUUUUUUUNNNVVVK..",
    "..KUUUNUUUUUUUUUNNNVVVK...",
    "...KNUUNNUUUUUNNNVVVVK....",
    "....KNNNNNNNNNNNVVVVK.....",
    ".....KKVNNNNVVVVVVKK......",
    ".......KKKVVVVVKKK........",
    "..........KKKKK..........."
  ] };
  const white = { x: 19, y: 10, rows: [
    "..........KKKKKKKKKKKK.....",
    ".......KKKWWWWWWWCCCCCK....",
    "......KWWWWWWWWWCCCCCCCK...",
    "....KKWWWWWWWWWCCCCCCCCCK..",
    "...KWWWWWWWWFFFCCCCCCCCCCK.",
    "...KWWWWWWFFWWWCCCCCCCCCCK.",
    "..KWWWWWFFWWWWWCCCCCCCCCCCK",
    "..KWWWWWWWWWWWWCCCCCCCCCCCK",
    ".KWWWWWWWWWWWWWCCCCCCCCCCCK",
    ".KWWWWWWWWWWWWWWCCCCCCCCCCK",
    ".KWWWWWWWWWWWWWWCCCCCCCCCCK",
    "KCWWWWWWWWWWWWWWWCCCCCCCCCK",
    "KCWWWWWWWWWWWWWWWWCCCCCCCBK",
    "KCWWWWWWWWWWWWWWWFFCCCCCSBK",
    ".KWWWWWWWWWWWWWWWFFFFFFSBK.",
    ".KCAWWWWWWWWWWWFFFFFFFSSBK.",
    ".KCCAWWWWWWWWWFFFFFFFFSBBK.",
    "..KCACCWWCFFFFFFFFFFFSBBK..",
    "..KACACCCCCFFFFFFFFSSBBBK..",
    "...KAAAACCCAAAAAASSSBBBK...",
    "....KSAAAAAAAAASSSSBBBK....",
    ".....KSSSSAAAAAAABBBBK.....",
    "......KKSSSSSSBBBBBKK......",
    "........KKBBBBBBBKK........",
    "..........KKKKKKK.........."
  ] };
  const pink = { x: 34, y: 0, rows: [
    ".........KKKKKKKKK.........",
    ".......KKuuuuuupppKK.......",
    "......KuuuuuuuuuupppK......",
    ".....KuuuuuuuuuuuupppK.....",
    "....KuuuuWWWuuuuuuppppK....",
    "...KuuuWWWWWuuuuuupppprK...",
    "..KuuuWWWuuuuuuuuuupppprK..",
    "..KuuWWuuuuuuuuuuuuuppprK..",
    ".KuuuuuuuuuuuuuuuuuuppprrK.",
    ".KuuuuuuuuuuuuuuuuuuupprrK.",
    ".KuuuuuuuuuuuuuuuuuuuprrrK.",
    "KpuuuuuuuuuuuuuuuuuuuprrrmK",
    "KppuuuuuuuuuuuuuuuuupprrrmK",
    "KppuuuuuuuuuuuuuuupuprrrrmK",
    ".KppuuuuuuuuuuuuupupWrrrmK.",
    ".KpppuuuuuuuuuuuuuprrrrrmK.",
    ".KppppuuuuuuuuuuuprrrrrmmK.",
    "..KpppppuuuuuuupprrrrrmmK..",
    "..KrppppppppppprrrrrrmmmK..",
    "...KrrrppppprrrrrrrrmmmK...",
    "....KrrrrrrrrrrrrrrmmmK....",
    ".....KrrrrrrrrrrrmmmmK.....",
    "......KmrrrrrrmmmmmmK......",
    ".......KKmmmmmmmmmKK.......",
    ".........KKKKKKKKK........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 18, 1, 1);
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
    const t = frame % 44;
    paint(stick);
    for(const [i,candy] of [green,white,pink].entries()){
      const age=t-i*6;
      const hop=Math.round(Math.max(0,age*(10-age)/6));
      const squash=[1,2,1][age-10]||0;
      const height=candy.rows.length-squash;
      for(let j=0;j<height;j++){
        const row=candy.rows[Math.round(j*(candy.rows.length-1)/(height-1))];
        for(let x=0;x<row.length;x++){
          if(row[x]!==".")dot(candy.x+x,candy.y+j-hop+squash,row[x]);
        }
      }
    }
    if(t>=22&&t<=30)star(43,7,4-Math.abs(26-t),"W");
    return canvas;
  };
})();
return dumplings_iso;
},
function(){
const pagoda_iso = (() => {
  // 朱の三重塔　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    R: "#f43c49", E: "#bf1c39", M: "#7e1933", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", b: "#2a56ae",
    a: "#202e63", c: "#258ee8", T: "#ea9647", J: "#aa5128"
  };
  const tower = { x: 1, y: -5, rows: [
    ".........................K.........................",
    "........................KGK........................",
    ".......................KGYGK.......................",
    ".......................KOGOK.......................",
    ".......................KKGKK.......................",
    "......................KGYYGOK......................",
    "....................KKKKOGOKKKK....................",
    "...................KSKGGYYGGOKaKK..................",
    ".................KKSbbKKOGOKKBSSaK.................",
    "................KSSbbbKGGYGOKBBBSaKK...............",
    "..............KKSbbbbcbKOGOKBaBBBSSaK..............",
    ".....KK......KSSbbbccbbcKKKaBBaaBBBSaK......KK.....",
    "....KSSKKKKKKSbbbbcbcbcbbcBBaBaBaBBBSBKK.KKKSbK....",
    ".....KSSSbbSSbbbbcbcbbcbbcBBaBBaBaBBBSSBKSSSbK.....",
    ".....KaSSSSbbbbccbbcbbcbbcBBaBBaBBaaBBBSSBbbaK.....",
    "......KaaSSbbbcbbbcbbbcbbcBBaBBBaBBBaBBBbbaaK......",
    "......KaaaaSScbbbbcbbbcbbcBBaBBBaBBBBabbaaaaK......",
    ".......KaaaaaSSSbcbbbcbbbcBBBaBBBaBbbbaaaaaK.......",
    "........KKaaaaaaSSSbbcbbbcBBBaBBbbbaaaaaaKK........",
    "..........KKaaaaaaaSScbbbcBBBabbBaaaaaaKK..........",
    "............KKKaaaaaaSSSbcBbbbaaaaaaKKK............",
    ".............KTKKaaaaaaaSGbBaaaaaaKKRK.............",
    ".............KTRDKKaaaaaOGOaaaaaKKDERK.............",
    ".............KTRDDDKKKaaaHaaaKKKDDDERK.............",
    "...KK......KKKGGDDDTRDKKaaaKKDERDDDOOKKK......KK...",
    "..KSSKKKKKKSSKHHGGDTRDDDKKKDDDERDOOHHKSaKK.KKKSbK..",
    "...KSSSbbSSbbKHHHHGGRDDDTRMDDDEOOHHHHKBSSaKSSSbK...",
    "...KaSSSSbbbbbKKHHHHGGDDTRMDDOOHHHHKKBBBBSSBbbaK...",
    "....KaaSSbbbccbbKKHHHHGGTRMOOHHHHKKBBaaBBBbbaaK....",
    "....KaaaaSScbbbbbcKKHHHHGMMHHHHKKaBBBBBabbaaaaK....",
    ".....KaaaaaSSSbbbcbbKKHHHMMHHKKBBaBBBbbbaaaaaK.....",
    "......KKaaaaaaSScbbbcbKKHHHKKBaBBBabbaaaaaaKK......",
    "........KKaaaaaaSSSbcbbbKKKBBBaBbbbaaaaaaKK........",
    "..........KKaaaaaaaSSSbbbcBBBbbbBaaaaaaKK..........",
    "...........KKKKaaaaaaaSSbcBbbBaaaaaaKKKK...........",
    "...........KRRTKKaaaaaaaSGbBaaaaaaKKREEK...........",
    "...........KRRTRDKKKaaaaOGOaaaaKKKDEREEK...........",
    ".KK.......KKGGTRDDDTKKaaaHaaaKKRDDDEROOKK.......KK.",
    "KSSKKKK.KKSKHHGGDDDTRDKKaaaKKDERDDDOOHHKaKK..KKKSbK",
    ".KSSSbbKSSbKHHHHGGDTRDDDKKKDDDERDOOHHHHKSSBKKSSSbK.",
    ".KaSSSSSbbbbKKHHHHGGRDDDTRMDDDEOOHHHHKKBBBSSSBbbaK.",
    "..KaaSSbbbbccbKKHHHHGGDDTRMDDOOHHHHKKBaaBBBBbbaaK..",
    "..KaaaaSSbcbbbbbKKHHHHGGTRMOOHHHHKKBBBBBaBbbaaaaK..",
    "...KaaaaaSSSbbbbcbKKHHHHGMMHHHHKKBaBBBBbbbaaaaaK...",
    "....KKaaaaaaSSbcbbbbKKHHHMMHHKKBBBBaBbbBaaaaaKK....",
    "......KKaaaaaaSSSbbbcbKKHHHKKBaBBBbbbaaaaaaKK......",
    "........KKaaaaaaaSSbcbbbKKKBBBaBbbBaaaaaaKK........",
    ".........KKKKaaaaaaSSSbbbcBBBbbbaaaaaaKKKK.........",
    ".........KRRDKKaaaaaaaSSbcBbbBaaaaaaKKDEEK.........",
    ".........KRRDDTKKaaaaaaaSGbBaaaaaaKKRDDEEK.........",
    ".........KGGDDTRDKKKaaaaOGOaaaaKKKDERDDOOK.........",
    ".........KHHGGTRDDDTKKaaaHaaaKKRDDDEROOHHK.........",
    ".........KHHHHGGDDDTRDKKaaaKKDERDDDOOHHHHK.........",
    "........KGKKHHHHGGDTRDDDKKKDDDERDOOHHHHKKGK........",
    "........KHGGKKHHHHGGRDDDTRMDDDEOOHHHHKKGGHK........",
    "........KHHHGGKKHHHHGGDDTRMDDOOHHHHKKGGHHHK........",
    ".........KHHHHGGKKHHHHGGTRMOOHHHHKKGGHHHHK.........",
    "..........KKHHHHGGKKHHHHGMMHHHHKKGGHHHHKK..........",
    "............KKHHHHGGKKHHHMMHHKKGGHHHHKK............",
    "..............KKHHHHGGKKHHHKKGGHHHHKK..............",
    "................KKHHHHGGKKKGGHHHHKK................",
    "..................KKHHHHGGGHHHHKK..................",
    "....................KKHHHHHHHKK....................",
    "......................KKHHHKK......................",
    "........................KKK........................"
  ] };
  const bell = { x: -3, y: -1, rows: [
    "...K...",
    "..KHK..",
    "..KJK..",
    ".KOGOK.",
    ".KYGGK.",
    "KYYGGOK",
    ".KKHKK.",
    "...K..."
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
    paint(tower);
    for(let i=0;i<3;i++){
      const y=37-13*i,side=15-2*i;
      if(t>=5+10*i&&t<57){
        for(const d of [-1,1])for(let j=2;j<=side-2;j++){
          if(j%5<2)continue;
          const v=y+Math.floor((side-j)/2);
          for(let k=3;k<=7;k++)dot(26+j*d,v+k,k<6?"Y":"G");
        }
      }
      const angle=0.36*Math.sin(t*Math.PI/16-i);
      for(const d of [-1,1])turn(bell,0,0,angle*180/Math.PI,26+(22-2*i)*d,y);
    }
    return canvas;
  };
})();
return pagoda_iso;
},
function(){
const ladybug_iso = (() => {
  // 朝露のテントウムシ　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    W: "#fffefd", R: "#f43c49", E: "#bf1c39", M: "#7e1933",
    P: "#ff8980", q: "#261c31", w: "#dec0a1", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", Z: "#10959a",
    n: "#bcf4ff", Q: "#0b5263"
  };
  const leaf = { x: -1, y: 25, rows: [
    "..........................................................K.",
    ".........................................................KVK",
    "........................................................KVVK",
    ".......................................................KVVVK",
    ".....................................................KKVNNVK",
    "..................................................KKKNNUUNVK",
    "............................................KKKKKKVNNUUULVVK",
    ".......................................KKKKKVVVVNNNUUUULNVVK",
    ".................................KKKKKKVVVVNNNUUUUUUUULNNVVK",
    "............................KKKKKVVVVNUUUUUUUUUUUUUUULUNVVVK",
    "........................KKKKVVUUUUUUUUUUUUUUUUUUUUUULUNNVVVK",
    "....................KKKKUUUUUUUUUUUUUUUUUUUUUUUUUUULUNNNVVVK",
    ".KK.............KKKKUUUUUUUUUUUUUUUUUUUUUUUUUUUUUULUUNNVVVK.",
    "KNNKKKK.KKKKKKKKNUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUULLUUNNNVVVK.",
    ".KNUUUUKQQQQQUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUULLUUUNNNVVVK..",
    ".KNNUUUQnnnnnQUUUUUUUUUUNUUUUUUUUUUUUUUUUUUULLUUUNNNNVVVK...",
    "..KNNUQnnWWnnZQUUUUUUUUUUNUUUUUUUUUUUUUUULLLUUUNNNNNVVVVK...",
    "...KNNQnWWnnnZQUUUUUUUUUUUNUUUUUUUUUUUULLUUUUNNNNNNVVVVK....",
    "...KVQnnnnnnnZQQUUUUUUUUUUUNUUUUUUUUULLUUUUNNNNNNNVVVVK.....",
    "....KNQnnnnnZQQUUUUUUUUUUUUUNUUUULLLLUUUUNNNNNNNNVVVVVK.....",
    "....KVQZZZZZQQQNUUUUUUUUUUUUUNLLLUUUUUUNNNNNNNNNVVVVVK......",
    ".....KVQQQQQQQUUNNUUUUUUULLLLUUUUUUNNNNNNNNNNNNVVVVVK.......",
    "......KNQQQQQLLLLUNUULLLLUUUUUUUNNNNNNNNNNNNNNVVVVVK........",
    "......KVNNNUUUUUULLUUUUUUUUUNNNNNNNNNNNNNNNNNVVVVKK.........",
    ".......KVVNNNUUUUUUUUUUUUNNNNNNNNNNNNNNNNNNVVVVVK...........",
    "........KVVVNNNNNUUUUNNNUUUUNNNNNUUUUNNNNVVVVVVK............",
    ".........KKVVVNNNNNNNNNNNNNNUUUUUNNNNNNVVVVVVKK.............",
    "...........KKVVVVNNNNNNNNNNNNNNNNNNNNVVVVVVKK...............",
    ".............KKVVVVNNNNNNNNNNNNNNNNVVVVVKKK.................",
    "...............KKVVVVVVVVVVVVVVVVVVVVKKK....................",
    ".................KKVVVVVVVVVVVVVVVKKK.......................",
    "...................KKKKKKKKKKKKKKK.........................."
  ] };
  const body = { x: 8, y: 6, rows: [
    "................................KKK.................",
    "...............................KBBBK................",
    "..............................KBBBBDK...............",
    "..............................KBBBDDK..........KKK..",
    "..............................KDDDDKK.........KBBBK.",
    "...............................KKKKKK........KBBBBDK",
    "................................KKKKKK......KKBBBDKK",
    "...................................KKK.....KKKDDDDKK",
    "...............................KKKKKKKKK...KKKKKKKK.",
    ".............................KKBBBBBKBBBKKKKKKKKKK..",
    "............................KBBBBBBBKBBBBBKKKKK.....",
    ".............KKKKKKKKKKKKK.KBBBBBBBKBBBBBBKKKK......",
    ".........KKKKBSSSSSBBBBBBBKBBBBBBBBKBBWWWWWKKK......",
    ".......KKBSSSSSSSSSSSSBBBBBBBBBBBBBKBWWWWWWWDK......",
    "......KBSSSSSSSSSSSSSSSBBBBBBBBBBBBKWWWWWWWWWKK.....",
    "....KKSSSSSSSSSSSSSSSSSBBBBBBBBBBBBWWWWWWKKKWWK.....",
    "...KBSSSSSSSSSSSSSSSSSSBBBBBBBBBBBBWWWWWKWWKKWK.....",
    "..KBBSSSSSSSSSSSSSSSSSSBBBBBBBBBBBWWWWWKKWWwKKWK....",
    "..KBSSSSSSSSSSSSSSSSSSBBBBBBBBBBBBWWWWWKKKKwKKWK....",
    ".KBBSSSSSSSSSSSSSSSSSBBBBBBBBBBBBBWWWWKKKKKKKKKK....",
    ".KBBBSSSSSSSSSSSSSSBBBBBBBBBBBBBBBWWWWKKKKKKKKKK....",
    ".KBBBBSSSSSSSSSSSBBBBBBBBBBBBBBBBBWWWWKKKKKKKKKK....",
    "KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBWWWWKKKKKKKK.....",
    ".KBBBBBBBBBBBBBBBBBBBBBBBDBBBBBBBBBWWWWKKKKKKKK.....",
    ".KBBBBBBBBBBBBBBBBBBBBBBBDDBBBBPPPPPWWWWKKKKKKK.....",
    ".KBBBBBBBBBBBBBBBBBBBBBBBBDDDDPPPPPPPWWWWKKKKK......",
    ".KDBBBBBBBBBBBBBBBBBBBBBBBBDDDDPPPPPDDWWWWWKK.......",
    ".KDDBBBBBBBBBBBBBBBBBBBBDDDDDDDDDDDDDKKKKKKK........",
    ".KDDDDBBBBBBBBBBBBBBBDDDDDDDDKKKKKKKKKKKKKDK........",
    ".KDDDKDDDDBBBBBBDDDDDDDDDDDKKKKKKKKKKKKKDDDK........",
    ".KDDDKKKDDDDDDDDDDDDDDDDKKKKKKKKDDKKKKKKKDKK........",
    ".KDDDK.KKKKDDDDDDDDKKKKKKKKKKKKDDDK....KKKKK........",
    ".KKDKK...KKKKKKKKKKKKKKKKKKKKKKDDDK.....KKK.........",
    ".KKKKK.......KKKDDDKKKKKKK....KDDDK.................",
    "..KKK..........KDDDK..........KKDKK.................",
    "...............KDDDK..........KKKKK.................",
    "...............KKDKK...........KKK..................",
    "...............KKKKK................................",
    "................KKK................................."
  ] };
  const silk = { x: 3, y: 11, rows: [
    "...KKKKKKKKKKKKK.......................",
    "..KnnnnnnnnnnnZZKKKK...................",
    ".KnnnnnnnnnnnnnnnnZZKKK................",
    "KnnnnnnnnnnnnnnnnnnnnZZKKK.............",
    "KnnWWWWWnnnnnnnnZnnnnnnnZZKK...........",
    "KnnnnnnnWWWWWnnnnZnnnnnnnnZZKK.........",
    "KZnnnnnnnnnnnWWnnZnnnnnnnnnnZZK........",
    "KZnnnnnnnnnnnnnWWnZnnnnnnnnnnnZKK......",
    ".KZnnnnnnnnnnnnnnWWZnnnnnnnnnnnZZK.....",
    "..KZnnnWWWnnnnnnnnnWZnnnnnnnnnnnnZK....",
    "...KZZnnnnWWWWWWnnnnZWWnnnnnnnnnnnZK...",
    "....KZZnZZZZZZZZWWWWZZnWWnnnnnnnnnnZK..",
    ".....KZZZnnnnnnnnnnnWWWnnWWWnnnnnnnZZK.",
    "......KKZZZnnnnnnnnnnnnWWWWnWWWnnnnnZZK",
    "........KZZZZnnnnnnnnnnnnnnWWWnWWWnnZZK",
    ".........KKZZZZZnnnnnnnnnnnnnnWWnnWWZZK",
    "...........KKZZZZZZnnnnnnnnnnnnnnnnZZZK",
    ".............KKKZZZZZZZnnnnnnnnnnnZZZZK",
    "................KKKZZZZZZZZZZZZZZZZZZK.",
    "...................KKKKZZZZZZZZZZZZKK..",
    ".......................KKKKKKKKKKKK...."
  ] };
  const shell = { x: 7, y: 8, rows: [
    "..............KKKKKKKKKKKKK..........",
    "...........KKKRRRRRRRRRRRREKK........",
    ".........KKRRRRRRRRRRRRqRRRREKK......",
    "........KRRRRRqRRRPPPqqqqqRRREEK.....",
    "......KKRRRRqqqqqPPPPqqqqqRRRREEK....",
    ".....KRRRWWWqqqqqPPPPqqqqqRRRRREEK...",
    "....KRRRWWPPqqqqqPPPPPPqPPRRRRREEEK..",
    "...KRRRWWPPPPPqPPMMMMMMMMMRRRRREEEEK.",
    "..KRRRqqqPPPPPPMMPPPPPPPRRMMRRREEEEK.",
    "..KRRqqqqqPPPPMPPPPPPPPRRRRRMMREEEEMK",
    ".KRRRqqqqqPPPMPPPPPPPRRRRRqqqqqMEEEEK",
    ".KRRRqqqqqPMMPPPPPPPRRRRRRqqqqqEMMEMK",
    "KRRRRRqqqPMPPPPqqqqqRRRRRqqqqqqqEEMMK",
    "KRRRRRRRMMPPPRqqqqqqqRRRRRqqqqqEEEEMK",
    "KRRRRRRMRRRRRRqqqqqqqRRRRRqqqqqEEEEMK",
    "KRRRRRMRRRRRRRqqqqqqqRRRRRREEEEEEEMMK",
    "KRRRRRMRRRRRRRqqqqqqqRRRRREEEEEEEMMMK",
    "KRRRRMRRRRRRRRqqqqqqqRRREEEEEEEEEMMK.",
    "KERRMRqqqqqRRRRqqqqqRRREEEEEEEEEMMMK.",
    "KEERMqqqqqqqRRRRRRRRREqqqqqEEEEMMMK..",
    ".KEMRqqqqqqqRRRRRRREEEqqqqqEEEMMMMK..",
    ".KEEEqqqqqqqRRREEEEEEqqqqqqqMMMMMK...",
    "..KEEEqqqqqEEEEEEEEEEEqqqqqMMMMMK....",
    "...KEEEEEEEEEEEEEEEEEEqqqqqMMMMK.....",
    "....KEEEEEEEEEEEEEEEEEEMMMMMMKK......",
    ".....KMEEEEEEEEEEEEEMMMMMMMMK........",
    "......KKMMEEEEEEMMMMMMMMMMKK.........",
    "........KKMMMMMMMMMMMMMKKK...........",
    "..........KKKKKKKKKKKKK.............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 14, 1, 1);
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
    const spread=Math.min(1,Math.max(0,Math.min(t-7,40-t)/8));
    const y=-Math.round(6*Math.max(0,Math.sin((t-12)*Math.PI/24)));
    paint(leaf);
    paint(body,0,y);
    if(spread>0.4)turn(silk,39,27,(0.04+0.28*Math.sin(t*Math.PI/2))*180/Math.PI,0,y,true);
    turn(shell,39,24,spread*0.57*180/Math.PI,0,y,true);
    return canvas;
  };
})();
return ladybug_iso;
},
function(){
const dungeonmap_iso = (() => {
  // 探索中の小地図　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", a: "#202e63"
  };
  const map = { x: 0, y: 1, rows: [
    "............................................KKKK.K.............",
    ".........................................KKKBBCCKBK............",
    ".......................................KKBBBCYYGABBK...........",
    "....................................KKKBBCCCYYYGOBBK...........",
    "..................................KKBBBCCAASGYGGOBBBK..........",
    "...............................KKKBBBCAAASSBOGGOHABBK..........",
    "............................KKKBBCCCABSSBBBaaHHHSABBBK.........",
    "..........................KKBBBCCAASSBBBDaaaaaaBSAABBK.........",
    ".......................KKKBBCCAAASSBBBaaaDaaaaaaBSABBK.........",
    "....................KKKBBCCCAASSSBBaaaaaaDaaaaaaBBBBBK.........",
    "..................KKBBBCBBAASSBBaaaaaaaaaDDaaaaaBSAABBK........",
    "...............KKKBBCCAAABSBBBaaaaaaaaaaaaDaaaaaBBSABBK........",
    "............KKKBBCCCAASSSBBDaaaaaaaaaaaaaaDaaaaaaBSABBK........",
    "..........KKBBBCCAAASSBBaaaaDaaaaaaaaaaaaaDDaaaaaBSABBBK.......",
    ".......KKKBBBCCAASSBBBaaaaaaDaaaaaaaaaaaaaaDaaaaaBBSABBK.......",
    ".....KKBBBCCABSSSBBaaaaaaaaaDDaaaaaaaaaaaaaDaaaaaaBSABBBK......",
    "...KKBBCCAAASBBBaaaaaaaaaaaaaDaaaaaaaaaaaaaDaaaaaaBSSABBK......",
    "..KBYYGAASSBBBDaaaaaaaaaaaaaaDaaaaaaaaaaaaaaDaaaaaaBSABBK......",
    ".KCYYYGOSBBaaaaDaaaaaaaaaaaaaDDaaaaaaaaaaaaaDaaaaaaBBBBBK......",
    ".KCGYGGOBaaaaaaDCCCaaaaaaaaaaaDaaaaaaaaaaaaaaDaaaaaBSAABBK.....",
    "KBCOGGOHaaaaaCCCCCCaaaaaaaaaaaDaaaaaaaaaaaaaaDaaaDDaBSABBK.....",
    "KBCAHHHaaaCCCCCCCCCaaaaaaaaaaaDaaaWaaaaaaaaaaDDDDaaaBSABBBK....",
    "KBCCASBaaCCCCCCCCCCaaaaaaaaaaaaDWWWaaaaaaaaaDDDaaaaaBBSABBK....",
    "KBBCASBaaaCCCCCCCCCCaaaaaaaaaWWWWWWWaaaaaDDaaaDaaaaaaBSABBK....",
    "KBBCAASBaaCCCCCCCBBaaaaaaaWWWWWWWWWWaaDDDaaaaaDaaaaaaBSABBBK...",
    "KDBBCASBaaCCCCBBBAaaaaaaaaWWWWWWWWWWDDaaaaaaaaaDaaaaaBSSABBK...",
    ".KBBBBBBaaaCBBAAAAaaaaaaaaAWWWWWWWWBBaaaaaaaaaaDaaaaaaBSABBBK..",
    ".KDBCASSBaaaaaAAAAACCaaAAAAWWWWWWBBaaaaaaaaaaaaDaaaaSaBBBABBK..",
    "..KBBCASBaaaaaaACCCCCCAAAAAWWWBBBAAaaaaaaaaaaaaaDSSSSaaBSABBK..",
    "..KBBCASBaaaaCCCCCCCCCAAAAAWBBaAAAAAaaaaaaaaaaaSSSSSSSaBSABBK..",
    "..KBBCASSBaaCCCCCCCCCCAAAaaaaaaAAAAAaaaaaaaaSSSSSSSSSSaBSAABBK.",
    "..KDBCCASBaaCCCCCCCCCCBaaaaaaaaaAAAAaaaaaaaaSSSSSSSSSSaBBSABBK.",
    "...KBBCASBBaaCCCCCCCBBaaaaaaaaaaAAAAAaaaaaaaASSSSSSSSBBaBSABBK.",
    "...KBBCAASBaaCCCCBBAAaaaaaaaaaaaAAAACCCaaAAAASSSSSBBBaaaBSABBBK",
    "...KDBBCASBaDCBBBAAAAaaaaaaaaaaaaCCCCCCCAAAAASSSBBDaaaaaYYGABBK",
    "....KBBBBSBDaaaaaAAAAAaaaaaaaaaCCCCCCCCCAAAAAaBBaaDaaaaYYYGOBBK",
    "....KDBCAASBaaaaaaAAAAaaaaaaaaCCCCCCCCCCAAAaaaaaaaDaBBSGYGGOCBK",
    ".....KBBCASBaaaaaaAAAAaaaaaaaaACCCCCCCCCBaaaaaaaaBBBSSBOGGOHBDK",
    ".....KBBCASSBaaaaaAAAAACCaaaAAACCCCCCBBBaaaaaaaBBSSSBBCCHHHBBK.",
    ".....KBBBCASBaaaaaaACCCCCCAAAAACCCCBBDaaaaaaBBBSBBBCCCBBBBBBDK.",
    ".....KDBBCASBaaaaaCCCCCCCCAAAAACBBaaaDaaaaBBSSBBBBCBBBBBBBBDK..",
    "......KBBCASBBaaCCCCCCCCCCAAAaaaaaaaaDaBBSSSBBCCBBBBBBBBDDDK...",
    "......KDBCCASBaaCCCCCCCCCCAaaaaaaaaaBBBSSBBCCCBBBBBBBDDDKKK....",
    ".......KBBCABBaaaCCCCCCCBBBaaaaaaaBBBSBBBCCBBBBBBBBDDKKK.......",
    ".......KBBBBASBaaCCCCBBBDaaaaaaBBSSSBBCCCBBBBBBBDDDKK..........",
    ".......KDBBCASBaaCCBBaaaDaaaBBBSSBBBCBBBBBBBBBDDKKK............",
    "........KBBCASBaaaBaaaaaDaBBSSSBBCCBBBBBBBBDDDKK...............",
    "........KDBCASSBaaaaaaaBBBSSBBCCCBBBBBBBDDDKKK.................",
    ".........KBBCASBaaaaBBBSBBBBCCBBBBBBBBDDKKK....................",
    ".........KBBCASYYGBBSSSBBBCBBBBBBBBDDDKK.......................",
    ".........KBBCAYYYGOSBBCCCBBBBBBBDDDKKK.........................",
    ".........KDBCCGYGGOBCCBBBBBBBBDDKKK............................",
    "..........KBBCOGGOHCBBBBBBBDDDKK...............................",
    "..........KBBBBHHHBBBBBBBDDKKK.................................",
    "..........KDBBBBBBBBBBDDDKK....................................",
    "...........KDBDBBBBDDDKKK......................................",
    "............KDKDBDDKKK.........................................",
    ".............K.KDKK............................................",
    "................K.............................................."
  ] };
  const room = { x: 27, y: 5, rows: [
    "...............K.....",
    ".............KKRKK...",
    "...........KKRPPRRKK.",
    ".........KKRPPRRRRRPK",
    ".......KKRPPRRRRRPPHK",
    "......KPPPRRRRYYPHHEK",
    "......KMPPRRRPGHHEEEK",
    "......KMMMPPPHGGEEEEK",
    "......KMMMMHHEGGEEEHK",
    "......KMMMMREEGGEHHHK",
    "......KHMMMREEEHHHHKB",
    "....AAKHHHMREHHHHKK..",
    ".AAAAAAKHHHHHHHKK....",
    ".AAAAAAAKKHHHKK......",
    "AAAAAA...BKKK........",
    "AAAAA................",
    ".AAAA................",
    ".AAAAA...............",
    ".AAAAA...............",
    "..AAAA...............",
    "..AA................."
  ] };
  const arrow = { x: -6, y: -6, rows: [
    ".KK...........",
    "KYHKK.........",
    "KYYYHKK.......",
    ".KYYYYHKK.....",
    ".KYYYYYYHKK...",
    ".KHYYYYYYYHKK.",
    "..KYYYYYYYYYHK",
    "..KGGGGGGGHHK.",
    ".KGGGGGGHHKK..",
    ".KGGGHHHKK....",
    "KGGHHHKK......",
    "KHHHKK........",
    "KHKK..........",
    ".K............"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 9, 1, 1);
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
    const t = frame % 64;
    const age=(t+31)%64;
    paint(map);
    const x=11+Math.round(14*Math.min(1,Math.max(0,(age-4)/12)));
    const y=35-Math.round(14*Math.min(1,Math.max(0,(age-18)/11)));
    if(age>=29)paint(room);
    paint(arrow,x+Math.round(y*0.28),19+Math.round(0.8*y-0.38*x));
    if(age>=32&&age<41)star(41,7,4-Math.abs(36-age),"W");
    return canvas;
  };
})();
return dungeonmap_iso;
},
function(){
const mouseclick_iso = (() => {
  // クリック操作　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", b: "#2a56ae",
    c: "#258ee8", X: "#3bd7bf", d: "#64ceff"
  };
  const mouse = { x: -1, y: 0, rows: [
    "..............................KKKKKKKKKKKKK.............",
    "............................KKBBBBBBBBBBBKKKKK..........",
    ".........................KKKBBBBBBBBBBBBBBBKKAKK........",
    ".......................KKBBBBBBBBBBBBBBBBBBBBKASK.......",
    ".....................KKBBBBBBBBBBBBBBBBBBBBBKDDASK......",
    "....................KBBBBBBBBBBBBBBBBBBBBBBKDDAAASK.....",
    "..................KKBBBBBBBBBBBBBBBBBBBBBBKDDWWAASSK....",
    ".................KBBBBBBBBBBBBBBBBBBBBBBBKDDWWWWWAASK...",
    "...............KKBBBBBBBBBBBBBBBBBBBBBBBKDDWWWWWWWAAK...",
    "..............KBBBBBBBBBBBBBBBBBBBBBBBBKDWWWWWWWWWAABK..",
    ".............KBBBBBBBBBBBBBBBBBBBBBBBBKDWWWWWWWWWWWAAK..",
    "............KWKKKBBBBBBBBBBBBBBBBBBBKKDWWWWWWWWWWWWAABK.",
    "...........KWWDDDKKKKKBBBBBBBBBBBBBKDDWWWWWWWWWWWWWWCAK.",
    "..........KWWWWDDDDDDDKKKBBBBBBBBBKDWWWWWWWWWWWWWWWWCAK.",
    ".........KWWWWWWWWDDDDDDDKKBBBBBBKDWWWWWWWWWWWWWWWWCCAAK",
    "........KWWWWWWWWWCCCCDDDDDKBBBBKDWWWWWWWWWWWWWWWWWCCCAK",
    ".......KWWWWWWWWCCCCCCCCCDDDKKBKDWWWWWWWWWWWWWWWWWCCCCAK",
    ".......KWWWWWWCCCWWWWWWWWCCDDDKWWWWWWWWWWWWWWWWWWWCCCCAK",
    "......KWWWWWWCCWWWWWWWWWWWCCDDDDDWWWWWWWWWWWWWWWWWCCCCK.",
    ".....KWWWWWCCWWWWWWWWWWWWWWWWWDDDDWWWWWWWWWWWWWWWCCCCCK.",
    ".....KWWWWCCWWWWWWWWWWWWWWWWWWWDDDDWWWWWWWWWWWWWWCCCCAK.",
    "....KWWWWCCWWWWWWWWWWWWWWWWWAAWWWDDDWWWWWWWWWWWWCCCCCAK.",
    "...KWWWWWCWWWWWWWWWWWWWWWWWWCAAAWWDDDWWWWWWWWWWWCCCCASK.",
    "...KWWWWCWWWWWWWWWWWWWWWWWWWCCCAAADDDWWWWWWWWWWCCCCCASK.",
    "..KWWWWCCWWWWWWWWWWWWWWWWWWCCCCCCAADDDWWWWWWWWCCCCCAABK.",
    "..KWWWWCWWWWWWWWWWWWWWWWWWWCCCCCCCWADDDWWWWWWCCCCCCASBK.",
    "..KWWWCCWWWWWWWWWWWWWWWWWWCCCCCCCWWWCDDDWWWWWCCCCCABSBK.",
    ".KWWWWCWWWWWWWWWWWWWWWWWWWCCCCCCCWWCCDDDWWWWCCCCCAASSDK.",
    ".KWWWWCWWWWWWWWWWWWWWWWWWCCCCCCCCWWCCCDDDWWCCCCCAABSBDK.",
    ".KWWWCCWWWWWWWWWWWWWWWWWCCCCCCCCWWCCCCDDDWCCCCCAABSSBDK.",
    "KWWWWCCWWWWWWWWWWWWWWWWCCCCCCCCCWCCCCCCDDDCCCCAABSSBBK..",
    "KWWWWCCCWWWWWWWWWWWWWWCCCCCCCCCWWCCCCCADDDACCAAABSSBDK..",
    "KWWWWCCCCWWWWWWWWWWWCCCCCCCCCCWWCCCCCCADDDAAAAABSSBBDK..",
    "KWWWWCCCCCWWWWWWWWCCCCCCCCCCCCWCCCCCCAADDDAAAABSSBBDK...",
    "KWWWWWCCCCCCCCCCCCCCCCCCCCCCCWCCCCCCAAAADDDABBBSSBBDK...",
    "KWWWWWCCCCCCCCCCCCCCCCCCCCCCWCCCCCCAAAAADDDBBBSSBBDK....",
    "KWWWWWWCCCCCCCCCCCCCCCCCCCWWCCCCCCAAAAASBDBBBSSBBDDK....",
    "KWWWWWWCCCCCCCCCCCCCCCCCCWWCCCCCCAAAAASBSSBBSSSBBDK.....",
    "KWWWWWWWWCCCCCCCCCCCCCCWWWCCCCCCAAAAASBSSBBSSSBBDK......",
    "KWWWWWWWWWCCCCCCCCCCCWWWWCCCCCCAAAAABBSSBBSSSBBDDK......",
    "KSWWWWCWWWWWWWWWWWWWWWWWCCCCCCAAAAABSSSBBSSSBBBDK.......",
    "KSWWWWWCCWWWWWWWWWWWWWCCCCCCCAAAAABSSSBSSSSBBBDK........",
    "KSSWWWBWWCCWWWWWWWWWWCCCCCCCAAAABBSSBBSSSSBBBDDK........",
    "KBSWWWWBBWWCCWWWWWWCCCCCCCCAAABBSSSBBSSSSBBBDDK.........",
    "KBSSWWWWWBBWWCCCCCCCCCCCCAABBBSSSSBSSSSBBBBDDK..........",
    "KBSSSCWWWWWBBWCCCCCCCCCABBBAASSSBSSSSSBBBBDDK...........",
    "KDBSSSCCCCCCCBBBBBBBBBBBAAASSSSSSSSSSBBBBDDK............",
    "KDBBSSSCCCCCCCCCCCCAAAAAASSSSSSSSSSBBBBDDDK.............",
    ".KBBBSSSSCCCCCCCAAAAAAASSSSSSSSSSBBBBBDDDK..............",
    ".KDBBBSSSSSSAAAAAAAASSSSSSSSSSSBBBBBBDDKK...............",
    ".KDDBBBSSSSSSSSSSSSSSSSSSSSSSBBBBBBDDDK.................",
    "..KDDBBBBSSSSSSSSSSSSSSSSSBBBBBBBDDDDK..................",
    "...KDDBBBBBBSSSSSSSSSSSBBBBBBBBDDDDKK...................",
    "....KDDBBBBBBBBBBBBBBBBBBBBBBDDDDKK.....................",
    ".....KDDDBBBBBBBBBBBBBBBBBDDDDDKK.......................",
    "......KDDDDDBBBBBBBBBBBDDDDDDKK.........................",
    ".......KKDDDDDDDDDDDDDDDDDKKK...........................",
    ".........KKKDDDDDDDDDDDKKK..............................",
    "............KKKKKKKKKKK................................."
  ] };
  const button = { x: 13, y: 1, rows: [
    "................CCCCCCCCCCC....",
    "..............CCWWWWWWWWWWWWC..",
    "...........CCCWWWWWWWWWWWWWWWWC",
    ".........CCWWWWWWWWWWWWWWWWCCC.",
    ".......CCWWWWWWWWWWWWWWCCCCCC..",
    "......CWWWWWWWWWWWWWCCCCCCCC...",
    "....CCWWWWWWWWWWWWCCCCCCCCC....",
    "...CWWWWWWWWWWWWCCCCCCCCCC.....",
    ".CWWWWWWWWWWWWCCCCCCCCCCC......",
    "CWWWWWWWWWWWCCCCCCCCCCCC.......",
    "...CCCCWWWWCCCCCCCCCCC.........",
    "........CCCWWCCCCCCCC..........",
    "...........CCWCCCCCC...........",
    ".............CWWCCC............",
    "..............CCWC.............",
    "................C.............."
  ] };
  const wheel = { x: 28, y: 4, rows: [
    "........KKKKKK...",
    ".......KBSSSBBK..",
    "......KSAAASBBBK.",
    ".....KSASSSSBBBDK",
    "....KSDSSSSSBBBDK",
    "...KSASDSSSBBBDDK",
    "..KSASSSDSBBBBDK.",
    "..KBSSSSSDBBBDDK.",
    ".KBSBSSSBBDBDDK..",
    ".KBSSBBBBBBDDDK..",
    ".KBBBBBBBBDDDK...",
    "KDDBBBBBBDDDK....",
    "KDDDDDDDDDDK.....",
    "KDDDDDDDDDK......",
    ".KDDDDDDKK.......",
    "..KKKKKK........."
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
    const press=t>=4&&t<10;
    paint(mouse);
    each(button,(x,y,c)=>{
      dot(x,y+(press?1:0),press?(c==="W"?"c":"d"):c);
    });
    paint(wheel);
    for(const n of [0,5]){
      const r=t-4-n;
      if(r<1||r>12)continue;
      for(let i=0;i<72;i++){
        const a=i*Math.PI/36;
        disc(n?"X":"b",24+Math.round(r*Math.cos(a)),8+Math.round(r*Math.sin(a)),1);
      }
    }
    return canvas;
  };
})();
return mouseclick_iso;
},
function(){
const equalizer_iso = (() => {
  // 音の調整　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", b: "#2a56ae",
    Z: "#10959a", X: "#3bd7bf", n: "#bcf4ff", Q: "#0b5263"
  };
  const rail = { x: -3, y: -28, rows: [
    "..................................................K.K..",
    "................................................KKBKCK.",
    "..............................................KKBBDCCDK",
    "............................................KKBBDDbbDBK",
    "..........................................KKBBDDbbbbCDK",
    "........................................KKBBDDbbbbbbCDK",
    "......................................KKBBDDbbbbbbDCDDK",
    "....................................KKBBDDbbbbbbDDADDK.",
    "..................................KKBBDDbbbbbbDDAADDK..",
    "................................KKSSDDbbbbbbDDAADDKK...",
    "..............................KKSSDDbbbbbbDDAADDKK.....",
    "............................KKSSDDbbbbbbDDAADDKK.......",
    "..........................KKSSDDbbbbbbDDAADDKK.........",
    "........................KKSSDDbbbbbbDDAADDKK...........",
    "......................KKSSDDbbbbbbDDBBDDKK.............",
    "....................KKSSDDbbbbbbDDBBDDKK...............",
    "..................KKSSDDbbbbbbDDBBDDKK.................",
    "................KKSSDDbbbbbbDDBBDDKK...................",
    "..............KKSSDDbbbbbbDDBBDDKK.....................",
    "............KKSSDDbbbbbbDDBBDDKK.......................",
    "..........KKSSDDbbbbbbDDBBDDKK.........................",
    "........KKSSDDbbbbbbDDBBDDKK...........................",
    "....KKKKSSDDbbbbbbDDBBDDKK.............................",
    "..KKCCCSDDbbbbbbDDBBDDKK...............................",
    ".KCCCCCCCbbbbbDDBBDDKK.................................",
    ".KCCCCCCDbbbDDBBDDKK...................................",
    "KBCCCCDDCbDDBBDDKK.....................................",
    "KDBBCDCbbDBBDDKK.......................................",
    "KDBBBbbBBDDDKK.........................................",
    ".KDDBBBDDDKK...........................................",
    ".KDDDDDDKK.............................................",
    ".KDDDDKK...............................................",
    "..KDKK.................................................",
    "...K..................................................."
  ] };
  const low = { x: -8, y: -9, rows: [
    ".....KKKKKKK.....",
    "...KKPRRRRRRKK...",
    "..KPPWWPPRRRRRK..",
    ".KPPWPPPPPRRRREK.",
    "KRPPPPPPPPPRRREMK",
    "KRRPPPPPPPRRRRREK",
    "KRRRPPPPPRRRRREMK",
    "KRRRRRRRRRRRRREMK",
    "KERRRRRRRRRRREMMK",
    "KRRRRRRRRRREEMMMK",
    "KRREEEEEEEEMMMEMK",
    "KRRRRMMMMMMMREEMK",
    "KERRRRRRRRREEEEMK",
    "KERRRRRREEERREMMK",
    ".KRRRRRRRRRREMMK.",
    "..KRRRRRRRREEMK..",
    "...KKRRRRRREKK...",
    ".....KKKKKKK....."
  ] };
  const mid = { x: -8, y: -9, rows: [
    ".....KKKKKKK.....",
    "...KKYGGGGGGKK...",
    "..KYYWWYYGGGGGK..",
    ".KYYWYYYYYGGGGOK.",
    "KGYYYYYYYYYGGGOHK",
    "KGGYYYYYYYGGGGGOK",
    "KGGGYYYYYGGGGGOHK",
    "KGGGGGGGGGGGGGOHK",
    "KOGGGGGGGGGGGOHHK",
    "KGGGGGGGGGGOOHHHK",
    "KGGOOOOOOOOHHHOHK",
    "KGGGGHHHHHHHGOOHK",
    "KOGGGGGGGGGOOOOHK",
    "KOGGGGGGOOOGGOHHK",
    ".KGGGGGGGGGGOHHK.",
    "..KGGGGGGGGOOHK..",
    "...KKGGGGGGOKK...",
    ".....KKKKKKK....."
  ] };
  const high = { x: -8, y: -9, rows: [
    ".....KKKKKKK.....",
    "...KKnXXXXXXKK...",
    "..KnnWWnnXXXXXK..",
    ".KnnWnnnnnXXXXZK.",
    "KXnnnnnnnnnXXXZQK",
    "KXXnnnnnnnXXXXXZK",
    "KXXXnnnnnXXXXXZQK",
    "KXXXXXXXXXXXXXZQK",
    "KZXXXXXXXXXXXZQQK",
    "KXXXXXXXXXXZZQQQK",
    "KXXZZZZZZZZQQQZQK",
    "KXXXXQQQQQQQXZZQK",
    "KZXXXXXXXXXZZZZQK",
    "KZXXXXXXZZZXXZQQK",
    ".KXXXXXXXXXXZQQK.",
    "..KXXXXXXXXZZQK..",
    "...KKXXXXXXZKK...",
    ".....KKKKKKK....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 38, 1, 1);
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
    const k=t*Math.PI/30;
    for(const [i,thumb] of [low,mid,high].entries()){
      const x=24+Math.round(17*Math.sin((i+1)*k+[-1,1.3,-0.11][i]));
      const y=i*14;
      paint(rail,0,y);
      for(let j=2;j<x;j++){
        const v=y-Math.ceil(j/2);
        dot(j,v-1,["P","Y","n"][i]);
        dot(j,v,["R","G","X"][i]);
      }
      paint(thumb,x,y-Math.ceil(x/2));
    }
    return canvas;
  };
})();
return equalizer_iso;
}
]);
