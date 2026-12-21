window.pixelBatch("141-iso",[
function(){
const detective_iso = (() => {
  // 虫眼鏡の探偵　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 85;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", P: "#ff8980", G: "#ffbf2f",
    O: "#ca7026", H: "#733828", s: "#f39964", t: "#ffdab3",
    X: "#3bd7bf", T: "#ea9647", I: "#ffdf9e", J: "#aa5128",
    j: "#482333", n: "#bcf4ff", Q: "#0b5263"
  };
  const sleuth = { x: -2, y: -2, rows: [
    "...................KKKKKKK.........................",
    "..................KOOOOOJJK........................",
    ".................KOOOOOOOJHK.......................",
    "..............KKKKOOOOOJJJHKKKK....................",
    "............KKOOOOJJJJJJJHHOJJJKK..................",
    "..........KKOOOOOTTHHHHHHHOOOOJJJKK................",
    "........KKOOOOOTTOOOOOOOHHOOOOOJJJJKK..............",
    ".......KOOOOOTTOOOOOOOOOOOHHOOOJJJJJHK.............",
    "......KOOOOOOOOOOOOOOOOOOOOOHOOJJJJJJHK............",
    ".....KOOOOOOOOOOOOOOOOOOOOOOOHOJJJJJJJHK...........",
    ".....KOOOOOOOjjjOOOOOOOOOOOOOHOJJJJJJJHK...........",
    "....KOOOOOOjjJJHjjHHHHHHOOOOOOHJJJJJJJJHK..........",
    "....KOOOOOjJJOJJJHjHHHHHHHHOOOJHJJJJJJJHK..........",
    "...KJJOOHjJHOJJJJJjHHHHHHHHHHOJHJJJJJJHHjKKKKK.....",
    "...KOOJJjJOOHHJJJJHjHHHHHHHHHHHHJTTTTTTTTTTOOOKK...",
    "...KOHHjJOJJHJHHJJJjHHHHHHHHHOTTTOOOOOOOOOOOOOOOK..",
    "..KHJOjHJOJHJJJJHHJjHHHHHOTTTTOOOOOOOOOOOOOOOOOOOK.",
    ".KHHJJjJOJHJJJJJJJHjHOOTTTOOOOOOOOOOOOOOOOOOOOOJJJK",
    "KHHHJjHJOHJJJJJJJHJjOTTOOOOOOOOOOOOOOOOOOOOOOJJJJK.",
    "KHHHJjHJHJJJJJJJJHHjJOOOOOOOOOOOOOOOOOOOOOOJJJJJK..",
    ".KKKKjJHHJJJJJJJHJHjJJJJJJJOOOOOOOOOJJJJJJjjjJJK...",
    "....KjJOJHHJJJJHJJHjjjJJJJJJJJJJJJJJJjjjjjJJKKK....",
    "....KjJJJJJHGJJHJHHjJJjjjjjJJJJJjjjjjJJKKKKK.......",
    "....KjJJJJJJJHHJJHjHHHHHHJJjjjjjJKKKKKKtttK........",
    "....KjHJJJJJJJJJHHjHHHHHHHHKKKKKKKKWKtttttsK.......",
    "....KjHJJJJJJJJHHjHHHKKKKKKHtttttKKKKttttttK.......",
    "....KjHHJJJJJJHHjKKKKHHtKKKttttttKXXKttttttK.......",
    "....KKjHHHJJHHHjKtHHHHtKKWWKttttttKKtttttttK.......",
    ".....KjHHHHHHHjKtttsHttKKWWKtttttttttttttttK.......",
    ".....KKjjHHHjjKtttttsttKKKKKtttttttttttttttK.......",
    "......KKKjjjKKttttttsttKXXXKttttttttttttttsK.......",
    ".......KHKKKstttttttstttKKKtttttttttttttttK........",
    ".......KjjHHsstttttsPPPPPttttttttttttttttsK........",
    "........KjjjssstttssPPPPPttttttttttHtttttK.........",
    ".........KjjjssssssstttttttttttHHHHtttttK..........",
    ".........KKKjjjsssssstttttttttttttttttsK...........",
    "........KOIIKjjjjjjssstttttttttttttttsKKK..........",
    "........KTIIIKKjjjjjjsssstttttttttssKKJJJKK........",
    ".......KHTIIIIIKKKKjjjjjsssssssssKKKHKTTJJJKK......",
    ".......KHTIIIIITJJHKKKKKKKKKKKKKKIIOHHKITTJJJK.....",
    ".......KHTIIIIITJJHKIIIIIIIIIIIIIIIOHHKIIITTJJK....",
    ".......KOIIIIIITJJHKIIIIIIIIIIIIIHHIOHHKIIIITJJK...",
    ".......KTIIIIIIOJJHKIIIIIIIIIIIIIHHIOHHKIIIITOJJK..",
    "......KHTIIIIITOJJHKHIIIIIIIIIIIIIIIOHHKIIIITOJJK..",
    "......KHTIIIIITOJJHKTHIIIIIIIIIIIIIIIHHHKTTTOOJJK..",
    "......KHTIIIIITJJHKTTTHHIIIIIIIIIIIHHHHHKOOOOJJHK..",
    "......KHHHIIIITJJHKTTTTTHHIHTIIIHHHHHHHHKOOOJJHHK..",
    "......KHOIHHHIOJJHKHHTTTTTHHTIHHHHHHHHHHHKJJJHHK...",
    "......KHOTIIIHHHJHKHHHHHHTTGGGGGHHHHHOOHHKHHHHK....",
    "......KHOOOtttttHHKHHHHHHHHGHHHGHHITOOOHHKKKKK.....",
    "......KKHOOttttttsKHHHHHHHHGHHHGIIITTOOHHHK........",
    "......KKHHtttttttssKTTTHHHHGGGGGTITTTOOOHHK........",
    "......KHKHttttttssHKTTTTTTTHTTTTTTTTTOOOHK.........",
    ".....KHHOKsttttsssHKTTTTTTTTHTTTTTTOOOHHHK.........",
    ".....KHHOOKssssssHKTTTTTTTTTHTTTTOOHHHHHK..........",
    ".....KHHHHKsssssHHKTTTTTTTTTHTOOOHHHHHHKK..........",
    "......KKHHHKKHHHKKTTTTTTOOOOHOHHHHHHHKKOKK.........",
    "........KKHHHKKKOOOOOOHHHHHHHHHHHHKKKJJJKK.........",
    "..........KKHHHHHHHHHHHHHHHHHHKKKKJJJJJJKK.........",
    "..........KOKKHHHHHHHHHHHHHKKKJJJJJJJJJjKK.........",
    ".........KOJJJKKKKKKKKKKKKKHHJJJJJJJHjjjKK.........",
    ".........KJJJJJJJJJJJJJJJKHHHHHHHHHHHjjKK..........",
    ".........KJJJJJJJJJJJJJJJKKKKHHHHHHHKKKK...........",
    ".........KHJJJJJJJJJJJJJjKKKKKKKKKKKKKK............",
    ".........KHHHHJJJJJJJHjjjK...KKKKKKK...............",
    "..........KHHHHHHHHHHHjjK..........................",
    "...........KKKHHHHHHHKKK...........................",
    "..............KKKKKKK.............................."
  ] };
  const lens = { x: 26, y: 10, rows: [
    ".........KKKKKKKKK........",
    ".......KKGGGGGGGGGKK......",
    "......KGGGGWWHHHGGGGK.....",
    ".....KGGWWWnnnnnHHGGGK....",
    "....KGGWHnnnWWnnnnHHGGK...",
    "...KGGWHnnWWnnnnnnnHHGGK..",
    "..KHGWHnnWnnnnnnnnnnHGGK..",
    ".KHGWHnnWnnnnnnnnnnnnHGGK.",
    ".KHGGHnWnnnnnnnnnnnnnHGGK.",
    "KHHGHnnWnnnnnnnnnnnnnnHGK.",
    "KHGGHnnWnnnnnnnnnnnnnnHGGK",
    "KHGGHnWnnnnnnnnnnnnnnnHGGK",
    "KHGGHnWnnnnnnnnnnnnnnnHGGK",
    "KHGGHnnnnnnnnnnnnnnnnnHGGK",
    "KHGGHnnnnnnnnnnnnnnnXnHGGK",
    "KHHGHnnnnnnnnnnnnnnnXnHGK.",
    "KHHGGHnnnnnnnnnnnnnXnHGGK.",
    "KHHGGHnnnnnnnnnnnnnXnHGGK.",
    ".KHHGGHnnnnnnnnnnnXnHGGK..",
    ".KHHGGHHnnnnnnnnXXnHHGGK..",
    "..KHHGGHHnnnnnnXnnHHGGK...",
    "...KHHGGGHHnnnnnHHGGGK....",
    "....KHHGGGGHHHHHGGGGK.....",
    ".....KHHHGGGGGGGGGHK......",
    "......KtttttHHHHHHK.......",
    ".....KttttttsHHKKK........",
    "....KtttttttssK...........",
    "....KtttttttssK...........",
    "...KtttttttsssHK..........",
    "....KttttsssssK...........",
    "....KssssssssHK...........",
    "....KjsssssHHK............",
    "....KjOHHHHHK.............",
    "....KOOOOHHjK.............",
    "....KOOOOHHjK.............",
    "...KjOOOHHjK..............",
    "...KjOOOHHjK..............",
    "....KjHHHjK...............",
    "....KjjjjjK...............",
    ".....KKjKK................",
    ".......K.................."
  ] };
  const bigEye = { x: 34, y: 17, rows: [
    "....KKK....",
    "..KKKKWWW..",
    ".KKKKKWWWK.",
    ".KKKKKWWWK.",
    ".KKKKKWWWK.",
    "KKWWKKKKKKK",
    "KKWWKKKKKKK",
    "KKKQQQQQKKK",
    ".KQQQQQQQK.",
    ".QQQXXXQQQ.",
    ".KXXXXXXXK.",
    "..KQXXXQK..",
    "....KKK...."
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const lower = Math.max(0,Math.sin((t-16)*Math.PI/40));
    paint(sleuth);
    paint(lens,1+Math.round(5*lower),Math.round(8*lower));
    if (lower<0.35) paint(bigEye,1,Math.round(4*lower));
    return canvas;
  };
})();
return detective_iso;
},
function(){
const mimicflower_iso = (() => {
  // 牙の花　40コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 83;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#7e1933", G: "#ffbf2f",
    m: "#571e33", o: "#ff6b22", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55", F: "#fff2ce", I: "#ffdf9e"
  };
  const stem = { x: -1, y: 16, rows: [
    "................KKKKK......................................",
    "..............KKNNNNNKKK...................................",
    "............KKUUUUUUUNNNKK.................................",
    "..........KKUUUUUUUUUUUUNVK................................",
    "........KKUUUUUUUUUUUUUUNNK................................",
    "......KKUUUUUUUUUUUUUUUUNNVK...............................",
    ".....KUUUUUUUUULLUUUUUUUNNVK...............................",
    ".....KUUUUUUULLUUUUUUUUUNVVK...............................",
    "....KUUUUUULLUUUNNVNNNNNVVK................................",
    "....KUUUULLUUUNNVVVVVVVVVVK................................",
    "...KUUUULUUUNNVVVVKVVVVVKK.................................",
    "...KUUULUUUNVVVVKK.KKKKK...................................",
    "..KUUULUUUNNVVKK...........................................",
    "..KUULUUUUNVVK.............................................",
    ".KUUULUUUNNVK..............................................",
    ".KUUULUUUNVVK..............................................",
    "KVUULUUUNNVK...............................................",
    "KVUULUUUNVVK...............................................",
    "KVUULUUUNNK................................................",
    "KVUUUUUUNNVK...............................................",
    "KVUUUUUUNNVK...............................................",
    ".KVUUUUUNNVK...............................................",
    ".KVUUUUUUNVK............KKKKKKKKK..........................",
    ".KVUUUUUUNNK..........KKNUUUUUNNNKKKKK.....................",
    ".KVUUUUUUNNVK......KKKNUUUUUUUUUUUUNNNK....................",
    ".KVUUUUUUUUNVK...KKNUUUUUUUUUUUUUUUUNNNK.KKK...............",
    "..KVUUUUUUUUNNKKKNUUUUUUUUUUUUUUUUUUUNKKKNNNKKK............",
    "..KVUUUUUUUUUUNNUUUUUUUUUUUUUUUUUUKKKKNUUUUUNNNKKK.........",
    "..KVUUUUUUUUUUVUUUUUUUUUUNNNVNUUKKNUUUUUUUUUUUUUNNKK.......",
    "...KVUUUUUUUUUUUUUUUUUUNNNVVVVVKUUUUUUUUUUUUUUUUUUUNK......",
    "...KVVVUUUUUUUVUKKKUNNNVVVVVNVKUUUUUUULLLLLLLLLLLUUUNK.....",
    "....KVVVUUUUUKKKNNNKKKVVVVUNNKNUUUUULLUUUUUUUUUUULLLUNK....",
    ".....KKVVVKKKNNNUUUUUNKKKKUNVKUUUULLUUUUUVUNNNNUUUUUUUNK...",
    ".......KKKNNUUUUUUUUUUUUUNKKKKUULLUUUUUNNVNNNNNNNNNNUUUNK..",
    ".......KNUUUUUUUUUUUUUUUUUKKUUKKKKUNNNNNVNNNNNNNNVVVVNNNNK.",
    "......KNUUULLLLLLLLLLLUUKKUUUUUUUUKKKNNVNNNNNNNNVVVVVVVVVVK",
    ".....KNULLLUUUUUUUUUUULKUUUUULLUUUUUUKVNNNNNNNNVVVVKKKKKKK.",
    "....KNUUUUUUUNNNNUVUUUUKUNNNUUULLLUUUUKNNNNNNVVVVVK........",
    "...KNUUUNNNNNNNNNNVNNUUUKNNNNNNNUULLUUUKNNNNVVVVVK.........",
    "..KNNNNVVVVNNNNNNNNVNNNNKUNNNNNNNNUULUUUKVVVVVVKK..........",
    ".KVVVVVVVVVVNNNNNNNNVNNNNKNNNNNNNNNUULLUKVVVVVK............",
    "..KKKKKKKVVVVNNNNNNNNVNNNKNNNNNNNNNNUUULUKKKKK.............",
    ".........KVVVVVNNNNNNNNNNNKNNNNNNNNNNNUUUUK................",
    "..........KVVVVVNNNNNNNNNVVKKNNNNNNNNNNUUUUK...............",
    "...........KKVVVVVVVVVVVVVKK.KUNNNNNNNNNNUUUK..............",
    ".............KVVVVVVVVVVKK....KKUUUUUNNNNNUUK..............",
    "..............KKKKKKKKKK........KKKKKKUUUUUUUK.............",
    "......................................KKKKKKK.............."
  ] };
  const jaw = { x: 15, y: 17, rows: [
    "......KK...................................",
    "...KKKMMKK.................................",
    ".KKMMMMMMMKK...............................",
    "KMMMMMMMMMMMKK.............................",
    "KMMMMMMMMMMMMMK............................",
    "KoMmmmmmmmmmmmmKKKK........................",
    ".KoMmmmmmmmmmmmMmmmKKK.....................",
    ".KoommmmmmmmmmMWMmmmmmKKK..................",
    "..KoommmmmmmmmMWMmmmmmmmmKKKK......K.......",
    "..KoommmmmmmmMWWMMMMMMmmmMmmmKK...KMK......",
    "..KMoommmmmmmMWWIMMMMMMMMWMmmmmKKKMWMK.....",
    "..KMoommmmmmMWWWIMMMMMMMMWMmmmmmmKMWMK.....",
    "...KMoommmmmMWWWIMMMMMMMWWMMMMmmmMWWMK.....",
    "...KMoooommMWWWWIMMMMMMMWWIMMMMMmMWWIMK....",
    "...KMMooGooMWWWWIIMMMMMWWWIMMMMMMWWWIMKK...",
    "....KMoooGMIIIIIIIMMMMMWWWIMMMMMMWWWIMmmKK.",
    "....KMMooooMMMIIIIMmMMWWWWIMMMMMWWWWIMmmmMK",
    ".....KMMooooGGMMMMmmmMWWWWIIMMMMWWWWIIMMMMK",
    "......KMMoooooGGooooMIIIIIIIMmMIIIIIIIMoMMK",
    ".......KMMMoooooGGGooMMMIIIIMmmMMMIIIIMMMK.",
    "........KMMMoooooooGGGGoMMMMooooooMMMMoMMK.",
    ".........KKMMooooooooooGGGGooooGGGGoooMMMK.",
    "...........KMMMooooooooooooGGGGooooooMMMK..",
    "............KMMMoooooooooooooooooooMMMKK...",
    ".............KKMMMMoooooooooooooMMMMMK.....",
    "...............KKMMMMMMMMooooMMMMMMMK......",
    ".................KKMMMMMMMMMMMMMMMKK.......",
    "...................KKMMMMMMMKKKKKK.........",
    ".....................KKKKKKK..............."
  ] };
  const cap = { x: 1, y: 0, rows: [
    ".................................KKKKKKK.....................",
    ".........................KKKKKKKKMMMMMMMKKK..................",
    ".......................KKMMMMMMMMoooooooMMMKKKK..............",
    "....................KKKMMMoooooooooooooooooMMMMKK............",
    "..................KKMMMMoooooGGGGGGGGGGGGGoooooMMKK..........",
    "................KKMMMooooooGGGGGGGGGGGGGGGGGoooooMMK.........",
    "...............KMMMooooooGGGGGGFFFFFFGGGGGGGGGoooooMK........",
    "..............KMMooooooGGGGGFFFFFFFFFFGGGGGGGGGGooooMKK......",
    "..............KMoooooGGGGGGFFFFFFFFFFFGGGGGGGGGGGooooMMK.....",
    ".KK..........KMoooooGGGGGGFFFFFFFFFFFGGGGGGGGIIIIIIooooMK....",
    "KVVKKKK.....KMoooooGGGGGGFFFFFFFFFFFGGGGGGGGGIIIIIIIooooMK...",
    ".KNNVVVKKKKKMMooooGGGGGGGFFFFFFFFFFGGGGGGGGGGIIIIIIIoooooK...",
    "..KNNNNVVVVKMoooooGGGGGGGGFFFFFFGGGGGGGGGGGGGIIIIIIIoooooMK..",
    "..KVNNLNNNVVVooooGGGGGGGGGGGGGGGGGGGGGGGGGGGGGIIIIIIooooooK..",
    "...KVNNLLNNNVVooGGGGGGGGGGGGGGGGGGGGGGGGGGGGGoooooooooooooMK.",
    "....KNNNNLLNNVVGGGGGIIIGGGGGGGGGGGGGoooooooooooooooooooooooK.",
    ".....KNNNNNLNVVVGGGIIIIIGGGGoooooooooooooooooooooooooooooooMK",
    ".....KVNNNNNLNVVGGGIIVIIGGooooooooooooooooooooIIIIIIIIIIoMMMK",
    "......KVNNNNLNNVVoGVVVIIoooooGGGooooooooooIIIIooooooooMMMMMK.",
    ".......KVNNNNLNNVVVVNVIoooooGGGGGooooooIIIoooooooMMMMMMMMMMK.",
    "....KKKKMVNNNNLNVVNNNooooooooGGGoooooooooMMMMMMMMMMMMMMMIIK..",
    "...KVVVKMVNNNNLNNNNNVoooooooooooooooMMMMMMMMMMMMMMKKKKWWIIK..",
    "....KVVVVVVNNNNLNNNNVooooooooooooMMMMMMMMMMMMKWWIIK...KWIK...",
    "....KVVNNNVVNNNNNNNVVoooooooooMMMMMMMMMMMMKKKKWWIIK...KWIK...",
    ".....KVVNNNNNNNNNNNVooooooMMMMMMMMMMMMIKKK....KWIK.....KIK...",
    "......KVVUUNNNNNNNVVoooMMMMMMMMMMMMWWIIK......KWIK......K....",
    "......KVVVNUUNNNNNVVVMMMMMMMMMMMKKKWWIIK.......KIK...........",
    ".......KVVVVNUUNNNNVVVMMMMMMKKKK...KWIK.........K............",
    "........KVVVVNNUUNNNVVKKWWIIK......KWIK......................",
    ".........KKVVVVNNUUNVVVKWWIIK.......KIK......................",
    "...........KKVVVVVVNNVVVKWIK.........K.......................",
    ".............KKVVVVVVVKKKWIK.................................",
    "...............KKVVVKK...KIK.................................",
    ".................KKK......K.................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 9, 1, 1);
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
    const t = frame % 40;
    const snap = [0.08,0.3,0.75,1,1,1,1,0.9,0.8,0.72,0.62,0.5,0.36,0.21,0.1][t-7] || 0;
    const bob = t>9 && t<20 ? Math.round(2*Math.sin((t-10)*Math.PI/3)) : 0;
    each(stem,(x,y,c)=>dot(x+Math.round(bob*(55-y)/32),y,c));
    turn(jaw,18,22,-0.18*snap*180/Math.PI,bob,0,true);
    turn(cap,18,22,0.31*snap*180/Math.PI,bob,0,true);
    return canvas;
  };
})();
return mimicflower_iso;
},
function(){
const owl_iso = (() => {
  // 夜ふかしのフクロウ　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 85;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", h: "#512531", T: "#ea9647",
    F: "#fff2ce", I: "#ffdf9e", J: "#aa5128"
  };
  const owl = { x: -2, y: -1, rows: [
    "....................................................K..........",
    "..................................................KKHK.........",
    "......................KKKKKKKKKKKKK..............KHHHK.........",
    "..KK..............KKKKOOOOOOOOOOOOJKKKK........KKHHHHK.........",
    ".KHHKKKK........KKOOOOOOOOOOOOOOOOOOOJJKK.....KHHHHHHK.........",
    ".KHHHHHHKKK...KKOOOOOOTTTTTTTTTTTOOOOOOJJKK.KKHHHOIHK..........",
    "..KHHHHHHHHKKKOOOOTTTTTTTTTJTTTTTTJTOOOOJJJKHHHOIIHHK..........",
    "..KHHOOHHHHHHOOTTTTTTTTTTTTTJTTTTJTTTTIIIFFFFIIIOOHHK..........",
    "..KHHHOOOOHHHHHOTTTTTTTTTTTTTJTTTJTTIIFFFFIIIFFFFHHHK..........",
    "...KHHOOOOOOOOHHOTTTTTTTHTTTTTJTJTTIIFFFFIFFFFFFFFHHK..........",
    "...KHHHFFOOOOOOOHHIIFFFFFFFTTTTJTTIIFFFFIFFFFFFFFFFHK..........",
    "....KHHOFFFOOOOOIIFFFFFFFFFFFTTTTIIFFFFIFFFFFFFFFFFFK..........",
    "....KHHHOFOFFFIIFFFFFFFFFFFFFFFTTIFFFIIFFFFFFFFFFFFFFK.........",
    "....KHHHOOFOOIFFFFFFFFFFFFFFFFFFIIFFIFFFFFFFFFFFFFFFFK.........",
    ".....KHHHOFOOIFFFFFFFFFFFFFFFFFFIFFIFFFFFFFFFFFFFFFFFFK........",
    ".....KHHHHHFIFFFFFFFFFFFFFFFFFFFIFIFFFFFFFFFFFFFFFFFFFK........",
    "....KOHHHHHIFFFFFFFFFFFFFFFFFFFIFFFFFFFFFFFFFFFFFFFFFFK........",
    "....KOOHHHHIFFFFFFFFFFFFFFFFFFFIIFFFFFFFFFFFFFFFFFFFFFK........",
    "....KOOHHHIIFFFFFFFFFFFFFFFFFFFIIFFFFFFFFFFFFFFFFFFFFFK........",
    "....KOOOHHIIFFFFFFFFFFFFFFFFFFFIIFFFFFFFFFFFFFFFFFFFFFK........",
    "....KOOOOHIIFFFFFFFFFFFFFFFFFFFIIFFFFFFFFFFFFFFFFFFFFFK........",
    "....KOOOOOIIFFFFFFFFFFFFFFFFFFFIIFFFFFFFFFFFFFFFFFFFFFK........",
    "....KJOOOOIIFFFFFFFFFFFFFFFFFFFIIFFFFFFFFFFFFFFFFFFFFFK........",
    "....KJJOOOIIFFFFFFFFFFFFFFFFFFFIIIHFFFFFFFFFFFFFFFFFFIK........",
    "....KJJJOOIIFFFFFFFFFFFFFFFFFFFFIHGHHFFFFFFFFFFFFFFFFK.........",
    ".....KJJJOIIFFFFFFFFFFFFFFFFFFFFHGYGGHHFFFFFFFFFFFFFIK.........",
    ".....KJJJJIIIFFFFFFFFFFFFFFFFFFGYYGGGGOHFFFFFFFFFFFIK..........",
    "......KJJJJIIFFFFFFFFFFFFFFFFFGGGGGGGOOHFFFFFFFFFFIIK..........",
    "......KJJJJIIIFFFFFFFFFFFFFFFHOGGGGGOOHFFFFFFFFFFIIK...........",
    "......KKJJJJIIIFFFFFFFFFFFFFFFHOOGOOOOHIIFFFFFIIIIK............",
    "......KhKJJJJIIIFFFFFFFFFFFFFFFHOOOOOHIIIIIIIIIIIK.............",
    ".....KOhOKJJJIIIIIFFFFFFFFFFFIIIHHOOOHIIIIIIIIIKK..............",
    ".....KhOOOKJJJIIIIIIFFFFFFFIIIIJJHHOHHHHHHHHHHKK...............",
    ".....KhOOOOKHJJJIIIIIIIIIIIIIJJJJJHHHHHHHHHHHKhK...............",
    "....KhHOOOOOKKHJJJIIIIIIIIIJJJJHHHHHHHHHHHHKKHhK...............",
    "....KhOOOOOOOOKKHHHHHJJJHHHHHHHHHHHHHHHHHKKFFIhK...............",
    "....KhOOOOOOOOOOKKHHHHHHHHHHHHHHHHHHHHHKKTFFFIhK...............",
    "...KhHOOOTOOOOOTOOKKKKHHHHHHHHHHHHHKKKKFTFFFFIhK...............",
    "...KhJOOOOTOOOTOOOOOJJKKKKKKKKKKKKKFFFFFFFFFFIhK...............",
    "...KhJOOOOOTOTOOOOOJHHhFFTFFFFFFFTFFFFFFFFFFFIhK........KKKK...",
    "..KhHJJOOOOOTOOOOOOHJHhFFFFFFFFFFFFFFFFFFFFFFIhK.....KKKHHHHK..",
    "..KhHJJOHOOOOOOOOOHJJHhFFFFFFFFFFFFFTFFFTFFFFIhK..KKKHHOOOOHHK.",
    "..KhHJJJHOOOOHOOOJHJHhFFFFFFTFFFTFFFFTOTFFFFIhKKKKHHOOOOOOOJHHK",
    "..KhHJJJJHOOHOHJJHJJHhFFFFFFFTOTFFFFFFTFFFFKIhKGKOOOOOOOOOOJHHK",
    "..KhHJJJJHJJHJHJHJJHHhFFFFFFFFTFFFFFFFFKFFKGKKGYGKOOOOOOOJJJHHK",
    "..KhHJJJJHJHJJJHJJHHhIFFFFFFFFFFFFFFFFKGKKGYGKGYGKOOOOJJJJJHHhK",
    "..KhHJJJJJHHJJJJJJHhIIFFFFFFFFFFFFFFFKGYGKGYGKGGGKOJJJJJJHHHhhK",
    "..KhHHJJJJHJJJJJJHHhIIIFTFFFTFFFTFFFTKGYGKGGGKGGHKHHHJHHHHhhhK.",
    "..KhHHJJJJJJJJJJHHhJIIIIFTOTKFFFFTOTFKGGGKGGHKOGHKJJHHHHhhhKK..",
    "...KhHHJJJJJJJHHHhHHHIIIKFTKGKFFFFTFFKGGHKOGHKOOHKHHJJJHHHK....",
    "...KhHHHJJJJJHHHhHHHKHIKGKKGYGKFFFFFFKOGHKOOHKKKKhhhhHHJJHHK...",
    "....KhHHHHHHHHHhHHHKGKKGYGKGYGKFFFFFFKOOHKKKKHhhhhhhhhhhHHhhK..",
    ".....KhHHHHHHhhKhhKGYGKGYGKGGGKIIIIIIKKKKHHhhhhKKKKKKhhhhhhK...",
    "......KhhhhhhKKKKKKGYGKGGGKGGHKIIIIKKHHHhhhhKKK......KKKhhK....",
    ".......KKKKKKKKHHOKGGGKGGHKOGHKhKKKHHhhhhKKK............KK.....",
    ".........KKKHHOOOOKGGHKOGHKOOHKKHHhhhhKKK......................",
    "......KKKHHOOOOOOTKOGHKOOHKKKKHHhhhKKK.........................",
    "....KKHHOOOOOOTTTOKOOHKKKKHHHhhhhKK............................",
    "..KKHHHOOOOOTTOOJJJKKKHHHHhhhhKKK..............................",
    ".KHTTTHHHTTTOJJJJJJHHHHhhhhKKK.................................",
    ".KTJJJTHHOJJJJJJHHHHhhhhKKK....................................",
    "KTTJJJTTHHJJJHHHHhhhhKKK.......................................",
    "KTJJHJJTHHHHHHhhhhKKK..........................................",
    "KTTJJJTTHHHhhhhKKK.............................................",
    ".KTJJJTHHhhhKKK................................................",
    ".KHTTTHHHKKK...................................................",
    "..KKHHHKK......................................................",
    "....KKK........................................................"
  ] };
  const eyes = { x: 11, y: 10, rows: [
    "..........................GYYGGGG.....",
    ".........................YYYYYYGGG....",
    "........................YYYYYKKKKKG...",
    "......GYYGGGG..........YYYYYKKKWWWWG..",
    "....YYYYYYYGGGG.......GYYYYKKKKWWWWKO.",
    "...YYYYYYKKKKKGG......GYYYKKKKKWWWWKK.",
    "..YYYYYYKKKWWWWGG.....GYYYKWWKKWWWWKK.",
    ".GYYYYYKKKKWWWWKGO...GGYYYKWWKKKKKKKKH",
    ".GYYYYKKKKKWWWWKKO...GGGGGKKKKKKKKKKKH",
    "GGYYYYKWWKKWWWWKKOH..GGGGGKKKKKKKKKKKH",
    "GGYYYYKWWKKKKKKKKOH...GGGGKKKKKKKKKKK.",
    "GGGGGGKKKKKKKKKKKOH...GGGGKKKHHHHHKKK.",
    "GGGGGGKKKKKKKKKKKOH...GGGGGKHHHHHHHKH.",
    "GGGGGGKKKKKKKKKKKHH....OGGGGKHHHHHKH..",
    ".GGGGGKKKHHHHHKKKH......OOOOOKKKKKH...",
    ".OGGGGGKHHHHHHHKHH.......OOOOOHHHH....",
    "..OGGGGGKHHHHHKHH.........HHHHHHH.....",
    "...OOOOOOKKKKKHH......................",
    "....HOOOOOHHHHH.......................",
    "......HHHHHHH........................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 9, 1, 1);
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
    const t = frame % 64;
    paint(owl);
    const slit = [7,5,2,0,0,0,0,0,1,3,6][t-22] ?? 10;
    each(eyes,(x,y,c)=>{
      const dy = Math.abs(y-(x<30 ? 21 : 18));
      dot(x,y,dy<slit ? c : dy===slit ? "K" : "T");
    });
    return canvas;
  };
})();
return owl_iso;
},
function(){
const quill_iso = (() => {
  // 羽ペンとインク　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 93;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", W: "#fffefd",
    G: "#ffbf2f", Y: "#fff28a", O: "#ca7026", H: "#733828",
    b: "#2a56ae", a: "#202e63", c: "#258ee8", i: "#cbb7ff",
    h: "#9c6cfa", g: "#7241b1", d: "#64ceff", f: "#49266a"
  };
  const bottle = { x: -1, y: 22, rows: [
    "...............KKKKKKK...............",
    "...........KKKKYYYYYYYKKKK...........",
    ".........KKYYYGGGGGGGGGYYYKK.........",
    "........KYYGGBBKKKKKKKBBGGYYK........",
    ".......KYGGBKKKKKKKKKKKKKBGGYK.......",
    "......KYYGKKKKKKKKKKKKKKKKKGYYK......",
    "......KGGBKKKKKKKKKKKKKKKKKBGGK......",
    "......KGGGKKbbKKKKKKbbbbKKKGGGK......",
    ".....KKGGGGBKKbbbbbbKKKKKBGGGHKK.....",
    "...KKccGGGGGGBBKKKKKKKBBGGGGOHccKK...",
    ".KKccccOGGGGGGGGGGGGGGGGGGOOOHccccKK.",
    "KSSccccOOGGGGGGGGGGGGGGGGGOOHHccccSSK",
    "KbbSScccOGGGGGGGGGGGGGGGGGHHHcccSSaaK",
    "KbbbbSScBGGGGGGGGGGGGGOOOOHHacSSaaaaK",
    "KbbBBbbSBBcGGGGGGGGGGGOOOOBaaSaaaaaaK",
    "KbbBdaBbbBbbbccGGGGGGGbbBaaaaaaaaBaaK",
    "KbbBaddaBbbbbbbbbbbbbBBBBaaaaaaaaBaaK",
    "KbbBcWWddaBbbbbbbbbbbBBBaaaaaaaaaBaaK",
    "KbbBcWWbbddaBbbSScccSSaaaaaaaaaaaBaaK",
    "KbbBcabbbbbbaaBbbSSSaaaaaaaaaaacaBaaK",
    "KbbBcabbbbbbbbaaBbcaaaaaaaaaaaacaBaaK",
    "KbbBcabbbbbbbbbbBbcaaaaaaaaaaaacaBaaK",
    "KbbBcabbbbbbbbbbBbdaaaaaaaaaaacaaBaaK",
    "KbbBcabbbbbbbbbbBbdaaaaaaaaaaacaaBaaK",
    "KbbBaabbbbbbbbbbBbdaaaaaaaaaaacaaBaaK",
    "KaaBaabbbbbbbbbbBbdaaaaaaaaaccaaaBaaK",
    "KaaBaabbbbbbbbbbBbdaaaaaaaccaaaaaBaaK",
    ".KKBaaaabbbbbbbbBbdaaaaaccaaaaaBBBKK.",
    "..KBBBaaaabbbbbbBbdaaaccaaaaaBBBBK...",
    "...KKBBBaaaabbbbBbcaaaaaaaaBBBBKK....",
    ".....KKBBBaaaabbBbcaaaaaaBBBBKK......",
    ".......KKBBBaaaaBbcaaaaBBBBKK........",
    ".........KKBBBaaBbcaaBBBBKK..........",
    "...........KKBBBBaaaaBBKK............",
    ".............KKBBaaaKKK..............",
    "...............KKKKK................."
  ] };
  const quill = { x: 16, y: -5, rows: [
    "..............................................K.",
    ".............................................KfK",
    "............................................KffK",
    "...............................KKKKKKKKKKKKKffK.",
    "............................KKKfffffffffgggggfK.",
    "..........................KKfffffggggggghhhggfK.",
    ".......................KKKffffgggghhhhhhhhggffK.",
    ".....................KKffffgghhhhhhhhhhhggigfK..",
    "....................KfffggghhhhhhiihhhhggiggfK..",
    "...................KffggghhhhhhiiihhhhggiggffK..",
    "...............K..KffgghhhhhiiiiihhhgggigggffK..",
    "..............KfKKffghhhhhWWiiihhhhgggiggggfK...",
    ".............KffKffghhhWWWiiiihhhgggiiggggffK...",
    "............KfKKffghhWWiiiiihhhgggiiggggggfK....",
    ".............K.KfghhWiiiiihhhgGGiigggggggffK....",
    "..............KfghhWiiiihhggYGGihgggggggffK.....",
    ".........KK...KggWWiiihhggYYGhhhgggggggffK......",
    "........KffK.KggWiiihhggYYGhhhhgggggggfffK......",
    ".......KffgK.KghiihhhgYYGGhhhhgggggggffKK.......",
    "......KffgghKhhiihhgYYGGghhhhgggggggfKK.........",
    ".....KffgghhKhiihhYYGGghhhhgggggggfKK...........",
    ".....KfgghhhhiihhYGGGghhhhggggggfKK.K...........",
    ".....KfgghhhihhYYGGGhhhhhggggggKKKKKfK..........",
    "....KffghhhihhYGGGghhhhggggggKKKggffK...........",
    "....KfgghhihhYGGGghhhggggggggggggffK............",
    "....KfgghihYYGGGhhhgggggggggggggffK.............",
    "....KfghhhYGGGHhhgggggggggggggfffK..............",
    "....KfghhYGGGHgggggggggggggffffKK...............",
    "....KghHYGOGHggggggggggfffffKKK.................",
    "...KfgHYGGOHggggggffffffffKK....................",
    "...KfGYGGOHffffffffffffKKK......................",
    "..KHGYGGOHHKKKKKKKKKKKK.........................",
    ".KHGGYGHOHK.....................................",
    ".KHGYGHOHK......................................",
    ".KGYGHOHK.......................................",
    "KHYGHHHK........................................",
    "KYGHHHK.........................................",
    "KGHHKK..........................................",
    ".KKK............................................"
  ] };
  const rim = { x: 5, y: 30, rows: [
    "KGGG.................GGHK",
    "cGGGGGGBBKKK.KKKBBGGGGOHc",
    "cOGGGGGGGGGGGGGGGGGGOOOHc",
    "cOOGGGGGGGGGGGGGGGGGOOHHc",
    "ccOGGGGGGGGGGGGGGGGGHHHcc",
    "ScBGGGGGGGGGGGGGOOOOHHacS",
    "bSBBcGGGGGGGGGGGOOOOBaaSa",
    "BbbBbbbccGGGGGGGbbBaaaaaa",
    "daBbbbbbbbbbbbbBBBBaaaaaa",
    "WddaBbbbbbbbbbbBBBaaaaaaa"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 25, 1, 1);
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
    const lift = Math.max(0,Math.min(1,(t-5)/11,(40-t)/10));
    paint(bottle);
    paint(quill,0,-Math.round(11*lift));
    if (t>=17 && t<25) {
      const y = 25+Math.floor((t-17)**2/7);
      disc("a",16,y,2);
      dot(16,y-1,"c");
    }
    paint(rim);
    return canvas;
  };
})();
return quill_iso;
},
function(){
const hotdog_iso = (() => {
  // マスタードドッグ　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 86;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", R: "#f43c49", E: "#bf1c39", M: "#7e1933",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", V: "#154336", N: "#206248", U: "#31a760",
    L: "#adec55", T: "#ea9647", I: "#ffdf9e", J: "#aa5128"
  };
  const dog = { x: -1, y: 0, rows: [
    "...............................................KKK...................",
    "............................................KKKJVVVKK................",
    "..........................................VVVIVVUUUVVKK..............",
    "........................................VVUUUVLLLLUUUVJK.............",
    "......................................KVLLLLULLLLLLUUUVJK............",
    "....................................KKVLLLLLLLLLLLUKKKKKKK...........",
    "..................................KKTIVLLLLLULLLLKKRRRRREPK..........",
    "................................KKTIVVULLLLUUUUKKRRPPRPPPPPK.........",
    "..............................VVVIVVUUUUUUUUUKKRRPPRPPPPPPPEK........",
    "............................VVUUUVLLLLUUUUUKKRRPPRRRPPPPPRREEK.......",
    "..........................KVLLLLULLLLLLUUKKRRPPRRRRRRPRRRRRREMK......",
    "........................KKVLLLLLLLLLLLUKKRRPPRRRRRRRRRRRRRREEMK......",
    "......................KKTIVLLLLLULLLLKKRRPPRRRRPRRRRRRRRRRREEMK......",
    "....................KKTIVVULLLLUUUUKKRRPPRRRRPPRRRRRRRRRRREEEMK......",
    "..................VVVIVVUULUUUUUUKKRRPPRRRRPPRRRRRRRKKKKKKKEEMK......",
    "................VVUUUVLLLLUUUUUKKRRPPRRRRPPRRRRRRRKKHHHHHHHKKMK......",
    "..............KVLLLLULLLLLLUUUKRRPPRRRRPPRRRRRRRKKHHTTTTTTTHHKK......",
    "............KKVLLLLLLLLLLLUNKKRPPRRRRPPRRRRRRRKKHHTGGGGGGGTTJHKK.....",
    "..........KKTIVLLLLLULLLLUKKRRPRRRRPPRRRRRRRKKHHTGGGGGGGGGGTTJHHK....",
    "........KKTIVVULLLLLLUUUKKRRPRRRRPPRRRRRRRKKHHTGGGGGGGGGGGGGTTJJHK...",
    "......VVVIVVUULLLLUUUUKKRRPRRRRPPRRRRRRRKKHHTGGGGGGGGGGGGGGGGTTJHHK..",
    "....VVUUUVLLLLLUUUUUKKRRPRRRRPPRRRRRRRKKHHTGGGGGGGGGGGIIIGGGTTTJJHK..",
    "...VLLLLULLLLLLUUUKKRRPRRRRPPRRRRRRRKKHHTGGGGGGGGGGGGGIIIGGGTTTOJJHK.",
    "..VLLLLLLLLLLLUNKKRRPRRRRPPRRRRRRRKKHHTGGGGGGGGGIIIGGGGGGGGGTTTOJJHK.",
    "..VLLLLLULLLLUKKRRPRRRRPPRRRRRRRKKHHTGGGGGGGGGIIIIGGGGGGGGGTGTTOJJHHK",
    ".VULLLLUUUUUKKRRPRRRRPPRRRRRRRKKHHTGGGGGGGGGIIIIIGGGGGGGGGTTGTTOJJHHK",
    ".VULUUUUUUKKRRPRRRRPPRRRRRRRKKHHTGGGGGGGGGGIIIIGGGGGGGGGGTTGGTTOJJHHK",
    "KVUUUUUUKKRRPRRRRPPRRRRRRRKKHHTGGGGGGGGGGGIIIGGGGGGGGGGTTTGGTTOOJJHHK",
    "KOVUUUUKRRPRRRRRPRRRRRRRKKHHTGGGGGGGGGGGGGGGGGGGGGGGGTTTGGGTTOOJJJHHK",
    "KOVNUUKRRRRRRRRRRRRRRRKKHHTGGGGGGGGGGIGGGGGGGGGGGGGTTTGGGGTTOOOJJJHHK",
    "KOTVNKRRRRRRRRRRRRRRKKHHTGGGGGGGGGGIIIIGGGGGGGGGGTTTGGGGGTTOOOJJJJHHK",
    "KOTIKRRRRRRRRRRRRRRKHHTGGGGGGGGGGIIIIIGGGGGGGGGTTTGGGGGTTTOOOJJJJHHK.",
    "KOTKRRRPPPPRRRRRERKHTGGGGGGGGGGIIIIIIGGGGGGGGTTTGGGGGTTTOOOOJJJJHHHK.",
    "KHKRRRRPPPPRRRRREKHGGGGGGGGGGIIIIIIGGGGGGGGTTTGGGGGTTTOOOTOJJJJJHHK..",
    "KHKRRRRRRRRRRRRRKHGGGGGGGGGIIIIIIGGGGGGGGTTTGGGGGTTTOOOTOJJJJJJHHHK..",
    "KHKRRREMRERRRRRKHGGGGGGGGIIIIIIGGGGGGGGTTTGGGGGTTTOOOTOJJJJJJHHHHK...",
    ".KKRRMEEEERRRRKHGGGGGGGIIIIIIGGGGGGGGTTTGGGGGTTTOOOTOJJJJJJJHHHHK....",
    ".KKRREEEERMRRKHGGGGGGGIIIIIGGGGGGGGTTTGGGGGTTTOOOTOJJJJJJJHHHHHK.....",
    "..KRMMERREMRRKHGGTGGGGGIIGGGGGGGGTTTGGGGGTTTOOOTOJJJJJJJHHHHHKK......",
    "..KEMRMMERMRKHOGGTGGGGGGGGGGGGGTTTGGGGGTTTOOOTOJJJJJJJHHHHHKK........",
    "...KEMMMMMEEKHOGGTGGGGGGGGGGGTTTGGGGGTTTOOOTOJJJJJJJHHHHHKK..........",
    "....KEEMEEEKHHOGGGTGGGGGGGGTTTGGGGGTTTOOOTOJJJJJJJHHHHHKK............",
    ".....KEEEEMKHJOGGGTTGGGGGTTTGGGGGTTTOOOTOJJJJJJJHHHHHKK..............",
    "......KMMMMKHJOGGGGTTTTTTTGGGGGTTTOOOTOJJJJJJJHHHHHKK................",
    ".......KKKKKHJOOGGGGGTTTGGGGGTTTOOOTOJJJJJJJHHHHHKK..................",
    "...........KHHJOOGGGGGGGGGGTTTOOOTOJJJJJJJHHHHHKK....................",
    "...........KHHJOOOGGGGGGGTTTOOTTOJJJJJJJHHHHHKK......................",
    "...........KHHJJOOOTTTTTTTOOTTOJJJJJJJHHHHHKK........................",
    "............KHHJJOOOOOOOOOTTOJJJJJJJHHHHHKK..........................",
    "............KHHHJJOTTTTTTTOJJJJJJJHHHHHKK............................",
    ".............KHHJJJJOOOOOJJJJJJJHHHHHKK..............................",
    ".............KHHHHJJJJJJJJJJJJHHHHHKK................................",
    "..............KHHHHJJJJJJJJJHHHHHKK..................................",
    "...............KHHHHHHHHHHHHHHHKK....................................",
    "................KKHHHHHHHHHHHKK......................................",
    "..................KKHHHHHHHKK........................................",
    "....................KKKKKKK.........................................."
  ] };
  const mustard = { x: 7, y: 7, rows: [
    "..........................................GGG..",
    ".........................................OYGGO.",
    ".........................................OYGGO.",
    ".........................................OYGGG.",
    ".........................................OGYGGO",
    "...............................GYYYYYYG..OOYGGO",
    "..............................OYGGGGGGYYYYYYGGO",
    "..............................OYGGGGGGGGGGGGGGO",
    "..............................OGYGGOOGGGGGGGGGO",
    "..............................OOYGGOOOOOOOOOOOO",
    "....................GYYYGG.....OYGGO.OOOOOOOOO.",
    "...................OYGGGYYYYYYGGGYGG...........",
    "...................OGYGGGGGGGGYYYYGGO..........",
    "...................OGYGGGGGGGGGGGGGGO..........",
    "...................OOGYGGOOOOOGGGGGGO..........",
    "..........GYYYGG....OGYGGOOOOOOOOOOOO..........",
    ".........OYGGGYYYYYYGGGYGG....OOOOOO...........",
    ".........OYGGGGGGGGGYYYYGGO....................",
    ".........OYGGGGGGGGGGGGGGGO....................",
    ".........OYGGGOOOOOOGGGGGGO....................",
    "..........OYGGOOOOOOOOOOOOO....................",
    "..........OYGGG.....OOOOOO.....................",
    ".YYYYYGGG.OYGGGO...............................",
    "OGGGGGYYYYYYGGGO...............................",
    "OGGGGGGGGGGGGGGO...............................",
    "OOOOOOOGGGGGGGGO...............................",
    ".OOOOOOOOOOOOOOO...............................",
    ".......OOOOOOOO................................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 14, 1, 1);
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
    paint(dog);
    const length = ((t+26)%48)*2;
    each(mustard,(x,y,c,i)=>{ if (i<length) dot(x,y+1,c); });
    return canvas;
  };
})();
return hotdog_iso;
},
function(){
const castle_iso = (() => {
  // 湖の白い城　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 89;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", R: "#f43c49", M: "#7e1933",
    P: "#ff8980", G: "#ffbf2f", H: "#733828", b: "#2a56ae",
    a: "#202e63", c: "#258ee8", d: "#64ceff", J: "#aa5128",
    j: "#482333"
  };
  const keep = { x: -1, y: -2, rows: [
    "...........................K....................................",
    "..........................KHK...................................",
    ".........................KHGHK..................................",
    ".........................KHHHK..................................",
    ".........................KHHHK..................................",
    ".........................KHHHK..................................",
    ".........................KHHHK..................................",
    ".........................KHHHK..................................",
    ".........................KHHHK..................................",
    ".........................KHHHK..................................",
    ".........................KHHHK..................................",
    ".........................KKKKK..................................",
    ".........................KGGGK..................................",
    ".........................KGGGK..................................",
    "........................KccdbaK.................................",
    ".......................KccdbaaaK................................",
    "......................KcccdbaaaaK...............................",
    "....................KKcccdccbaaaaKK.............................",
    "...................KcccccdcbaaaaaaaK...............KKK..........",
    "..................KccccccdcbbaaaaaaaK.............KGGGK.........",
    ".................KccccccdccbbaaaaaaaaK............KGGGK.........",
    "................KcccccccdcbbbaaaaaaaaaK..........KccdbaK........",
    "...............KcccccccdccbbbaaaaaaaaaaK........KccdbaaaK.......",
    "...............KcccccccdccbbbaaaaaaaaaaK.......KcccdbaaaaK......",
    "..............KcccccccdccbbbbaaaaaaaaaaaK.....KcccdccbaaaaK.....",
    "..........KKK.KcccccccdcccbbbaaaaaaaaaaaK....KccccdcbaaaaaaK....",
    ".........KGGGKKcccccccccccbbbbaaaaaaaaaaK..KKcccccdcbbaaaaaaKK..",
    ".........KGGGKKacccccccccbbbbaaaaaaaaaaaK.KWcccccdccbbaaaaaaaWK.",
    "........KccdbaKKcccccccccbbbbaaaaaaaaaaK..KccccccdcbbbaaaaaaaaK.",
    ".......KccdbaaaKaccccccccbbbbbaaaaaaaaaK.KccccccdccbbbaaaaaaaaaK",
    "......KcccdbaaaaKbbccccccKKKbaaaaaaaaaBK.KccccccdcccbbaaaaaaaaaK",
    ".....KcccdccbaaaaKCbbbcKKCCCKKaaaaaaBBK..KccccccccbbbbaaaaaaaaaK",
    "....KccccdcbaaaaaaKCCKKCCCCCCCKKaAABBK...KaccccccccbbbaaaaaaaaaK",
    "..KKcccccdcbbaaaaaaKKCCCCCCCCCCCKKASBK....KacccccccbbbbaaaaaaaK.",
    ".KWcccccdccbbaaaaaaaWKCCCCCCCCCKKKKKBK....KabcccccbbbbaaaaaaaaK.",
    ".KccccccdcbbbaaaaaaKKKCCCCCCCKKCCCKKKK....KAAbbKKcbbbbaaaaaaBBK.",
    "KccccccdccbbbaaaaKKBBKKCCCCKKCCCCCCCKKKK...KAKKBBKKbbbbaaABBBK..",
    "KccccccdcccbbaaaKBBWWBBKKKKCCCCCCCCCCCKKKK.KKBBWWBBKCCCAAABBK...",
    "KccccccccbbbbaaKBWWWWWWBBCCCCCCCCCCCCCCCKKKBBWWWWWWBKCCaASSBK...",
    "KaccccccccbbbaaKBSWWWWWWWBBCCCCCCCCCCCCCCBBWWWWWWWABKCacaSSBK...",
    ".KacccccccbbbbaKBSSSWWWBBWWBAAAAAAAAACCBBWBSSWWWAAABKCacaSSBK...",
    ".KabcccccbbbbaaKBSSSSWBWWWWAAAAAAAAAAABWWWBSSSWAAAABKCacaSSBK...",
    ".KAAbbcccbbbbaaKBBSSSWBSWWWWAAAAAAAAAWWWWWBSSSWAAABBKCaaaSSBK...",
    "..KACCCbbbbbbbaKBBBBSWBSSSWWWBBWWBBWBSSWWWBBBSWABBBBKCaaaSSBK...",
    "...KACCCCCCCCCAAKBBBBBBSSSSWBWWWWWWBBSSSWABBBBBBBBBKCCaaaSSBK...",
    "...KACCCCCCCCCaAKSBBBBBBSSSWBSWWWWWWWBSSWAABBBBBBBKCCBBBBBSBK...",
    "...KACCaCCCCCacaKSSSBBBBBBSWBSSSWWWAABBSWABBBBBBKKBCCCCAASSBK...",
    "...KACacaCCCCacaKSSSSSSBBBBBBSSSSWAAABBBWBBBBAAAKCCCCCCAASSBK...",
    "...KACacaCCCCacaKSSSSSSSBBBBBBSSSWAAABWWWBBBBBBAKAACCCCAASSBK...",
    "...KACacaCCCCaaaKSSSSSSSSSBBBBBBSWABBBWWWBKKKBBAKCCCCCCAASSBK...",
    "...KACaaaCCCCaaaKSSSSSSSSSSSSBBBBBBBBBWAKKKKKKBBKCCCCCCAASSBK...",
    "...KACaaaCCCCaaaKSSSSSSSSaaaSSBBBBBBBBKKKKKKKKKBKCCCCCCAASSBK...",
    "...KACaaaCCCBBBBKSSSSSSSSacaSSSSBBBBKKKKKKKKKKKBKCCCCCCAASSBK...",
    "...KABABBBCCCCAAKSSSSSSSSacaSSSSCABKKKKKKKKKKKKBKCCCCCCAASSBK...",
    "...KACACCCCCCCAAKSSSCSSSSaaaSSSSCBKKKKKKKKKKKKKBKCCCCCCASBBBK...",
    "...KACAAAACCCCAAKSSSSCCSSaaaSSSSBBKKKKKKKKKKKKKBKAAAAAASSBBK....",
    "...KACCCCCCCCCAAKSSSSSSCCaaaSSSSBKKKKKKKKKKKKKKBKAAAAAASKKK.....",
    "...KACCCCCCCCCAAKSSSSSSSCSSSSSSSBKKKKKKKKKKKKKKBKKKKKKKKBBK.....",
    "...KACCCCCCCCCAAKBBSSSSSCSSSSSSBKKKKKKKKKKKKKKKBKAAAAABBBBK.....",
    "...KACCCCCCCCCAAKBBBASSSCSSSSSSBKKKKKKKKKKKKKKBBKAAABBBBKK......",
    "...KACCCCCCCCCAASKKBABBSSCCSSSSBKKKKKKKKKKKKBBKKAABBBBKK........",
    "...KSCCCCCCCCCAASSBKAABBBSSCSSSBKKKKKKKKKKBBKKAABBBBKK..........",
    "...KSAAACCCCCCASBBBKKKAABBBSSSSBKKKKKKKKBBKKAABBBBKK............",
    "....KAAAAAAAAASSBBK...KKKBBBBSSBKKKKKKBBKKAABBBBKK..............",
    ".....KKKAAAAAASKKK.......KKBBBBBKKKKBBKKAABBBBKK................",
    "........KKKKKKK............KKBBBKKBBKKAABBBBKK..................",
    ".............................KKBBBKKCABBBBKK....................",
    "...............................KKKBBBBBBKK......................",
    ".................................KKBBBKK........................",
    "...................................KKK.........................."
  ] };
  const door = { x: 31, y: 47, rows: [
    "..........J.J..",
    "........HJJHJJ.",
    "......JjHJJHJJH",
    "....JHJjHJJHJJH",
    "....JHJjHJJHjjH",
    "..HJJHJjHJjjJJH",
    "..HJJHJjHjGHJJH",
    ".JHJJHJjHGGHJJH",
    ".JHJjjJjHGJHJJH",
    "JJjjGGJjHJJHHHH",
    "JjHJGGJjHJHHJJ.",
    "JJHJJHJjHHJH...",
    "JJHJJHHjHJ.....",
    "JJHJHHJj.......",
    "JJHHJH.........",
    "HHHJ...........",
    "JJ............."
  ] };
  const flag = { x: 26, y: -2, rows: [
    "......KKK............",
    "...KKKMMMKKKK........",
    ".KKMMRRRRMMMMKKKKKKK.",
    "KRRRRPPPPRRRRMMMMRRMK",
    "KRPPPRRRRPPPRRRRRRMK.",
    "KRRRRRRRRRRRPPRRRMK..",
    "KRRRRRRRRRRRRRRRMK...",
    "KRRRRRRRRRRRRRRMK....",
    "KRRRRRRRRRRRRRRRMK...",
    "KRRRRMMMRRRRRRRRMMK..",
    "KRRMMMMMMMMMMRRRRMK..",
    "KMMMKKKKMMMMMMMMMMMK.",
    ".KKK....KKKMMMMMKKK..",
    "...........KKKKK....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 12, 1, 1);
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
    paint(keep);
    const gap = Math.round(7*Math.max(0,Math.sin((t-10)*Math.PI/32)));
    each(door,(x,y,c,i)=>{ if (Math.abs(i-7)>=gap) dot(x,y,c); });
    each(flag,(x,y,c,i)=>{
      const dy = Math.round(i*Math.sin(t*Math.PI/7-i/4)/9);
      dot(x,y+dy,c);
    });
    return canvas;
  };
})();
return castle_iso;
},
function(){
const carousel_iso = (() => {
  // 木馬のメリーゴーランド　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 88;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", C: "#daeaff",
    W: "#fffefd", R: "#f43c49", E: "#bf1c39", M: "#7e1933",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", F: "#fff2ce"
  };
  const base = { x: -29, y: 39, rows: [
    ".......................KKKKKKKKKKKKK.......................",
    "................KKKKKKKGGGGGGGGGGGGGKKKKKKK................",
    "............KKKKGGGGGGGGOOOOOOOOOOOGGGGGGGGKKKK............",
    ".........KKKGGGGGOOOOOFFFFFFFFFFFFFFFOOOOOGGGGGKKK.........",
    "......KKKGGGGOOOFFFFFFFFFFFFFFFFFFFFFFFFFFFOOOGGGGKKK......",
    ".....KGGGGOOOFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFOOOGGGGK.....",
    "...KKGGGOOFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFOOGGGKK...",
    "..KGGGOOFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFOOGGGK..",
    ".KGGGOOFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFOOGGGK.",
    ".KGGOOFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFOOGGK.",
    "KGGGOOFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFOOGGGK",
    "KGGGOOFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFOOGGGK",
    "KGGGOOFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFOOGGGK",
    "KRGGOOFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFOOGGRK",
    "KRGGGOOFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFOOGGGRK",
    "KERGGGOOFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFOOGGGRHK",
    "KEERRGGGOOFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFOOGGGRRHHK",
    "KEEERRGGGGOOOFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFOOOGGGGRRHHHK",
    "KMEEERRRRGGGGOOOFFFFFFFFFFFFFFFFFFFFFFFFFFFOOOGGGGRRRMHHHHK",
    "KMMEEGGRRRRRGGGGGOOOOOFFFFFFFFFFFFFFFOOOOOGGGGGRRRRMMGGHHHK",
    ".KMMERRGGGRRRRRRGGGGGGGGOOOOOOOOOOOGGGGGGGGRRRRRMMGGGMHHHK.",
    "..KMMMRRRRGGGRRRRRRRRRRGGGGGGGGGGGGGRRRRRRRRREEGGGMMMHHHK..",
    "...KMMEERRRRRGGGGGRRRRRRRRRRRRRRRRRRRRREEEEEGGGMMMMHHHHK...",
    "....KKEEEEERRRRRRRGGGGGGGGRRRRRRRRRRGGGGGGGGEEEMHHHHHKK....",
    "......KKEEEEEERRRRRRRRRRRRGGGGGGGGGGRREEEEEEEMMHHHHKK......",
    "........KKKEEEEEEEEERRRRRRRRRRRRRRRRRREMMMMMMMMHKKK........",
    "...........KKKEEEEEEEEEEEEEEEEEEEEEEEEMMMMMMMKKK...........",
    "..............KKKKKKEEEEEEEEEEEEEEEEEEMKKKKKK..............",
    "....................KKKKKKKKKKKKKKKKKKK...................."
  ] };
  const post = { x: -9, y: 11, rows: [
    ".......KKKKK.......",
    "....KKKFFFFFKKK....",
    "...KFFYYYYYYYFFK...",
    "..KFYYYYYYYYYYYFK..",
    "..KYYYYYYYYYYYYYK..",
    "..KYYYYYYYYYYYYYK..",
    "..KGYYYYYYYYYYYHK..",
    "..KGYYYYYYYYGGOHK..",
    "..KGYYYYYYYGGGOHK..",
    "..KGYYYYYYYGGGOHK..",
    "..KGYYYYYYYGGGOHK..",
    "..KGYYYYYYYGGGGHK..",
    "..KGYYYYYYGGGOOHK..",
    "..KGYYYYGGOOOGOHK..",
    "..KGYGGGOOYGGGOHK..",
    "..KGGOOOYYYGGGOHK..",
    "..KOOYYYYYYGGGOHK..",
    "..KGYYYYYYYGGGOHK..",
    "..KGYYYYYYYGGGGHK..",
    "..KGYYYYYYGGGOOHK..",
    "..KGYYYYGGOOOGOHK..",
    "..KGYGGGOOYGGGOHK..",
    "..KGGOOOYYYGGGOHK..",
    "..KOOYYYYYYGGGOHK..",
    "..KGYYYYYYYGGGOHK..",
    "..KGYYYYYYYGGGGHK..",
    "..KGYYYYYYGGGOOHK..",
    "..KGYYYYGGOOOGOHK..",
    "..KGYGGGOOYGGGOHK..",
    "..KGGOOOYYYGGGOHK..",
    "..KOOYYYYYYGGGOHK..",
    "..KGYYYYYYYGGGOHK..",
    "..KGYYYYYYYGGGGHK..",
    "..KGYYYYYYGGGOOHK..",
    "..KGFFYYYYYYYFFHK..",
    ".KFFYYYYYYYYYYYFFK.",
    "KFFYYYYYYYYYYYYYFFK",
    "KYYYYYYYYYYYYYYYYYK",
    "KYYYYYYYYYYYYYYYYYK",
    "KGYYYYYYYYYYYYYYYHK",
    "KOYYYYYYYYYYYYYOOHK",
    "KOOGYYYYYYYYGGGHHHK",
    ".KOGGGGGGGGGOOOHHK.",
    "..KKGGGGGGGGOOOKK..",
    "....KKKKKKKKKKK...."
  ] };
  const horse = { x: -24, y: 23, rows: [
    "................................KKKK.........",
    "...............................KEECEKKK......",
    "..............................KEEECCEEEK.....",
    ".............................KEEERCCEEEEK....",
    "............................KEERWWCPCEEEEK...",
    "...........................KERRWWCCCCCSEEK...",
    "..........................KERRCWWCCCCCWSSK...",
    ".........................KEERRWWWCCWKCCWSSK..",
    ".........................KERRCWWWWWKKWWWHSSK.",
    ".........................KERRWWWWWWKKWWHWCSBK",
    "..........KKKK...KKKKKKKKERRCWWWWWWWWWWHWCSSK",
    "........KKEEEEKKKGRRRRRWWERRWWWWWWCCCWHWCCSBK",
    ".......KRRRRRRRRKGGRRRRRRRRRRWWWWWCCCCCCCSKBK",
    "......KRRRRRRRRRWGGRRRRRRRRRGWWWWCCSBCCCSSBBK",
    ".....KERRRRRRRRWWOGGRRRRRRRRGWWWWCSSBBBSBBBK.",
    "....KERRRREEEEWWWOGGRRRRRRRGGWWWCCSBBBBBBBK..",
    "....KRRRRREEEEWWWOGGGGGRRRGGOCCCCSSBWWWKKK...",
    "....KRRRREEKKKCWWOOGGGGGGGGGBCCCSSBBBWWWK....",
    "...KERRREEK...KCCCOOGGGGGGOOBBBSBBBBBWHHHK...",
    "..KEEEEEEEK...KBSCCOOOGGOOOOSBBBBBKKKBHHHBK..",
    ".KEEEEEEEK...KBBCCSSSOOOOSSBBBBWWK...KHHHBBK.",
    "KEEEEEEEEKKKKBBCCCBBKBBBBBBBWWWWWWKKKKKBBBK..",
    "KEEEEEEEHHHCCCCCCBBK.KKKKKKKBWWWWWWWHHHKBK...",
    "KEEEEEEKHHHCCCCCBBK.........KBBWWWWWHHHBK....",
    ".KEEEKKKHHHCCCCBBBK..........KBBWWWWHHHBK....",
    "..KKK..KHHHBBBBBBK............KBBBBBHHHBK....",
    "........KBBBBBBBK..............KBBBBBBBK.....",
    ".........KKKKKKK................KKKKKKK......"
  ] };
  const pole = { x: -3, y: 10, rows: [
    ".HHHH.",
    "HHGGHH",
    "HHGGHH",
    "HHGGHH",
    "HHGGHH",
    "HHGGHH",
    "HHYGHH",
    "HHYGHH",
    "HHYGHH",
    "HHYGHH",
    "HHYGHH",
    "HHYGHH",
    "HHYGHH",
    "HHYGHH",
    "HHYGHH",
    "HHYGHH",
    "HHYGHH",
    "HHYGHH",
    "HHYGHH",
    "HHYGHH",
    "HHYGHH",
    "HHYGHH",
    "HHYGHH",
    "HHYGHH",
    "HHYGHH",
    "HHYGHH",
    "HHYGHH",
    "HHYGHH",
    "HHYGHH",
    "HHYGHH",
    "HHYGHH",
    "HHYGHH",
    "HHYGHH",
    "HHYGHH",
    "HHYGHH",
    "HHYGHH",
    "HHYGHH",
    "HHYGHH",
    "HHYGHH",
    "HHYGHH",
    "HHYGHH",
    "HHYGHH",
    "HHHHHH",
    ".HHHH."
  ] };
  const canopy = { x: -29, y: -2, rows: [
    "..........................KKKKKKK..........................",
    ".........................KFFFFYYGK.........................",
    "........................KYFFFFYYGOK........................",
    "........................KYFFFFYYGOK........................",
    "........................KGYYYYGGOHK........................",
    "......................KKWOGGGGGOHHFKK......................",
    "...................KKKRWRROOOOOHHEEFEKKK...................",
    ".................KKWWRRWWRRWRRRWREFFEEFFKK.................",
    ".............KKKKWWRRWWWRRWWRRRWWEEFFFEEFFKKKK.............",
    "............KRWRRRWWWRRRRRWWRRRWWREEEEFFFEEEFEK............",
    "..........KKWRRRWWWWWRRRWWWWRRRWWWFEEEFFFFFEEEFKK..........",
    "......KKKKWWRRRRWWWWWRRRWWWWRRRWWWWEEEFFFFFEEEEFFKKKK......",
    ".....KWWWRRRRRWWWRRRRRWWWWWRRRRRWWWWFEEEEEFFFEEEEEFFFK.....",
    "...KKWWRRRRRWWWWWRRRRRWWWWWRRRRRWWWWFEEEEEFFFFFEEEEEFFKK...",
    "..KWWWRRRRRWWWWWWRRRRRWWWWWRRRRRWWWWWEEEEEFFFFFFEEEEEFFFK..",
    ".KRRRRRRWWWWWRRRRRRRRWWWWWRRRRRRRWWWWWEEEEEEEEFFFFFEEEEEEK.",
    "KGRRRRWWWWWWWRRRRRRRRWWWWWRRRRRRRWWWWWEEEEEEEEFFFFFFFEEEEGK",
    "KRGWWWWWWWWWRRRRRRRWWWWWWWRRRRRRRWWWWWWFEEEEEEEFFFFFFFFFGEK",
    ".KRGRRRWWWRRRRRRRRRWWWWWWWRRRRRRRWWWWWWWEEEEEEEEEFFFRRRFGK.",
    ".KRGGRRRRRRRRRRRRWWWWWWWWWRRRRRRRWWWWWWWFFEEEEEEEERRRRGGRK.",
    "KRRRRRRGGRRRRRRRRWWWWWWWWRRRRRRRRRWWWWWWWFRRRRRRRRGGRRRRRRK",
    "KRRRGGGRRGGGRRRRRRWWRRRWWRRRRRRRRRWWRRRWWRRRRRRGGGRRGGGRRRK",
    "KMRRGGGRRRRRGGGRRRRRRRRRRRRRRRRRRRRRRRRRRRRRGGGRRMRRGGGRRMK",
    ".KKMMMMMKMRRGGGRRRGGGGGGRRRRRRRRRRRGGGGGGMRRGGGRRMKMMMMMKK.",
    "...KKKKK.KMMGGGMMRRRGGGRGGGGGGGGGGGRGGGRRRMMGGGMMK.KKKKK...",
    "..........KKKKKKKKMMGGGMMKMMGGGMMKMMGGGMMKKKKKKKK..........",
    "..................KMMMMMK.KMMMMMK.KMMMMMK..................",
    "...................KKKKK...KKKKK...KKKKK..................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 43, y + 11, 1, 1);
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
    const angle = t*Math.PI/32;
    const x = Math.round(10*Math.cos(angle))+2;
    const z = Math.round(5*Math.sin(angle));
    const y = Math.round(2*Math.sin(angle*2));
    paint(base);
    if (t>=32) {
      paint(pole,x,z);
      paint(horse,x,y+z+2);
    }
    paint(post);
    if (t<32) {
      paint(pole,x,z);
      paint(horse,x,y+z+2);
    }
    paint(canopy);
    return canvas;
  };
})();
return carousel_iso;
},
function(){
const meteor_iso = (() => {
  // 流れ星　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 88;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", R: "#f43c49", M: "#7e1933",
    G: "#ffbf2f", Y: "#fff28a", O: "#ca7026", H: "#733828",
    b: "#2a56ae", o: "#ee9627", d: "#64ceff", F: "#fff2ce"
  };
  const tail = { x: -1, y: 11, rows: [
    "...............................................KKK.",
    "..........................................KKKKKMMMK",
    "....................................KKKKKKMMMMMMMMK",
    ".................................KKKMMMMMMMMMMMMMMK",
    "...............................KKMMMMMMMRRRRRMMMMMK",
    "..............................KMMMRRRRRRRRRRMMMMMK.",
    "............................KKMMRRRRRRRRRGGOMMMMMK.",
    "...........................KMMMRRRRRRRRGGGGOMMMMMK.",
    ".........................KKMMRRRRRRRGGGGGGGOMMMMMK.",
    ".......................KKMMMRRRRRRGGGGGGGGGOOMMMMK.",
    "......................KMMMRRRRRRGGGGGGGGGGGGOMMMMK.",
    "....................KKMMMRRRRGGGGGGYYGGGGGGGOMMMMK.",
    "...................KMMMRRRRGGGGGGYYGGGGGGGGGObbbbbK",
    ".................KKMMMRRRGGGGGGYYGGGGGGGGGGGObbbbbK",
    "................KMMMRRRRGGGGGYYGGGGGGGGGGGGOObbbbbK",
    "...............KMMMRRRRGGGGYYGGGGGGGGGGGGOOOOOddbbK",
    "..............KMMRRRRGGGGYYGGGGGGGGGGGGOOOOOOOdbbK.",
    "..............KMRRRRGGGGYGGGGGGGGGGGGOOOOOOOOOdbbK.",
    ".............KMRRRRGGGGYGGGGGGGGGGGOOOOOOOOOOObbbK.",
    "............KMMRRRGGGYYGGGGGGGGGGOOOOOOOOOOOdbbbbK.",
    "............KMRRRGGGYGGGGGGGGGGOOOOOOOOOOddddbbbbK.",
    "...........KMRRRGGGYGGGGGGGGGOOOOOOOOOddddddbbbbbK.",
    "...........KRRGGGYYGGGGGGGGOOOOOOOOddddddddbbbbbK..",
    "..........KMRGGGYGGGGGGGGOOOOOOOdddddddddbbbbbbbK..",
    ".........KMRGGGYGGGGGGGOOOOOOddddddddddbbbbbbbbbK..",
    ".........KRGGGYGGGGGGGOOOOOdddddFddddbbbbbbbbbbbK..",
    "........KRRGGGYGGGGGGOOOOdddddFFdddbbbbbbbbbbbKK...",
    ".......KMRGGGYGGGGGOOOOdddddFFdddbbbbbbbbbKKKK.....",
    ".......KRRGGYGGGGGOOOOddddFFdddbbbbbbbbKKK.........",
    "......KRRGGYGGGGGOOOddddFFdddbbbbbbbKKK............",
    "......KRRGGYGGGGOOdddddFdddbbbbbKKKK...............",
    ".....KRRGGYGGGGOdddddFFdddbbbKKK...................",
    ".....KRRGYGGGOOddddFFdddbbbKK......................",
    ".....KRGYGGGOOddddFddddbbKK........................",
    "....KRRGYGGOOdddFFdddbbKK..........................",
    "....KRGYGGOOdddFddddbKK............................",
    "...KMRYGGOObddddddbKK..............................",
    "...KRGGGGObddddddKK................................",
    "...KRGGGObdddddKK..................................",
    "..KRGGGObddddbK....................................",
    "..KRGGObddddKK.....................................",
    "..KGGObbddbK.......................................",
    ".KRGObbddKK........................................",
    ".KGGbbdKK..........................................",
    "KMGKbbK............................................",
    "KGKbKK.............................................",
    ".K.K..............................................."
  ] };
  const comet = { x: 19, y: -1, rows: [
    ".........................K.......................",
    "........................KOK......................",
    ".......................KOYOK.....................",
    ".......................KYYGK.....................",
    "......................KOYYGOK....................",
    ".....................KOYFYYGK....................",
    ".....................KOFYYGYOK...................",
    "....................KOYFYYGYGOK..................",
    "...................KOOFYYYGGYOK..................",
    "...................KOYFYYYGGYGOK.................",
    "..................KOYFYYYYGGGYOK.................",
    ".................KOOFYYYYYGGGYGOK................",
    "...............KKKOYFYYYYYGGGGYOKKKK.............",
    "..........KKKKKOOOOFYYYYYYGGGGYGOOOOKKKKKKKK.....",
    "....KKKKKKOOOOOOYYYFYYYYYYGGGGGYYYGOOOOOOOOOKKKK.",
    ".KKKOOOOOOOOYYYYFFFYYYYYYYGGGGGGGGYYYYYGGGOOOOOOK",
    "KOOOOOOYYYFFFWWWWYYYYYYYYYGGGGGGGGGGGGGYYYGGooOOK",
    "KOOOYYYFFWWWWYYYYYYYYYYYYYGGGGGGGGGGGGGGoooooOOHK",
    "KHOOOYYYYYYYYYYYYYYYYYYYYYGGGGGGGGGGoooooooOOOHHK",
    "KHHOOOOYYYYYYYYYYYYYYYYYYYGGGGGGooooooooooOOOHHHK",
    "KHHHHOOOYYYYYYYYYYYYYYYYYYGGoooooooooooooOOOHHHK.",
    ".KHHHHOOOYYYYYYYYYYYYYYYYooooooooooooooOOOOHHHK..",
    "..KHHHHOOOOYYYYYYYYYYYYYYoooooooooooooOOOHHHHK...",
    "...KKHHHOOOOYYYYYYYYGGGYYoooGGoooooooOOOHHHHK....",
    ".....KHHHOOOOOYYGGGGGGGYYoooGGGGGooOOOOHHHHK.....",
    "......KHHHHOOOGGGGGGGGYYYooooGGGGGGOOOHHHKK......",
    ".......KHHHHOOGGGGGGGYYYooooooGGGGGGOHHHK........",
    "........KHHHOOGGGGGGYYYYoooooooGGGGGOHHK.........",
    ".........KKHOGGGGGGYYYYYooooooooGGGGOOK..........",
    "..........KOOGGGGGGYYYYYooooooooGGGGOOK..........",
    "..........KOOGGGGGYYYYYYoooooooooGGGGOK..........",
    "..........KOOGGGGYYYYYYYOOooooooooGGGOK..........",
    "..........KOOGGGYYYYYYOOOOOOoooooooGGOOK.........",
    "..........KOOGGYYYYYOOOOOOOOOOooooooGOOK.........",
    "..........KOGGYYYYYOOOOOHHOOOOOOooooGGOK.........",
    "..........KOGGYYYOOOOOHHHHHHOOOOOOoooGOK.........",
    ".........KOOGYYOOOOOHHHHHHHHHHOOOOOOooOK.........",
    ".........KOOYOOOOOHHHHHHKKHHHHHHOOOOOOOOK........",
    ".........KOOOOOOHHHHHHKK..KKHHHHHHOOOOOOK........",
    ".........KOOOOHHHHHHKK......KKHHHHHHOOOOK........",
    ".........KOOHHHHHHKK..........KKHHHHHHOOK........",
    ".........KHHHHHHKK..............KKHHHHHHK........",
    ".........KHHHHKK..................KKHHHHK........",
    ".........KHHKK......................KKHHK........",
    "..........KK..........................KK........."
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
    const t = frame % 36;
    const phase = t*Math.PI/18;
    const cut = Math.round(7*(1-Math.cos(phase)));
    each(tail,(x,y,c,i,j)=>{ if (i+44-j>cut*2) dot(x,y,c); });
    const drift = Math.round(2*Math.sin(phase));
    paint(comet,drift,-drift);
    for (let i=0;i<4;i++) {
      const age = (t+9*i)%36;
      const x = 26-Math.floor(age*0.58)+(i%2 ? 7 : -4);
      const y = 33+Math.floor(age/2)+(i%2 ? 9 : -9);
      if (age<31) star(x,y,age<22 ? 2 : 1,i%2 ? "G" : "W");
    }
    return canvas;
  };
})();
return meteor_iso;
},
function(){
const joystick_iso = (() => {
  // ゲームレバー　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 90;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", b: "#2a56ae",
    a: "#202e63", c: "#258ee8", d: "#64ceff", n: "#bcf4ff",
    Q: "#0b5263"
  };
  const panel = { x: 0, y: 17, rows: [
    "...........................K.....................................",
    ".........................KKAKK...................................",
    ".......................KKAASAAKK.................................",
    ".....................KKAASSASSAAKK...............................",
    "...................KKAASSCCAAASSAAKK.............................",
    ".................KKAASSCCCCBWAAASSAAKK...........................",
    "...............KKAASSAAAAABSBAAAAASSAAKK.........................",
    ".............KKAAAAASSSSSSSAAAAAAAAASSAAKK.......................",
    "...........KKAAASSDDDDDDDDDDDSSAAAAAAASSAAKK.....................",
    ".........KKAAASSDDDKKKKKKKKKDDDSSAAAAAAASSAAKK...................",
    ".......KKAASASSDDKKKKKKKKKKKKKDDSSACCAAAAASSAAKK.................",
    ".....KKAASSAASDDKKKKKKKKKKKKKKKDDSAACCCAAAAASSAAKK...............",
    "...KKAASSCCSSBWDKKKKKKKKKKKKKKKDDSSSCCCCCAAAAASSAAKK.............",
    ".KKAASSCCCCSBSBDKKKKKKKKKKKKKKKDDSSSCCCCCCCAAAAASSAAKK...........",
    "KWAASSAAAAABSSSDDKKKKKKKKKKKKKDDSSSDCCCCCCCCCAAAAASSAAKK.........",
    "KBWWAASSAAABSSSSDDDKKKKKKKKKDDDSSSSDCCCCCBBBBBBBAAAASSAAKK.......",
    "KBBBWWAASSABBSSSSSDDDDDDDDDDDSSSSBDDCCBBBKKKKKKKBBBAAASSAAKK.....",
    "KBBBBBWWAASSBBSSSSSSSSSSSSSSSSSBBDDCBBKKKKKKKKKKKKKBBAABWSAAKK...",
    "KBBBBBBBWWAABBBBSSSSSSSSSSSBBBBDDDDCBKKKKKKKKKKKKKKKBABSBASSAAKK.",
    "KBBBBBBBBBWWAABBBBBBBSSSSSBBBBBDDCCBKKKKKKKKKKKKKKKKKBAASSCCAAAWK",
    "KBBBBBBBBBBBWWAABBBBBBBBBBBBBBBCCCCBKKKKKKKKKKKKKKKKKBSSACCAAWWSK",
    "KDBBBBBBBBBBBBWWAASSABBBBBACCCCCCCCBKKKKKKKKKKKKKKKKKBACCAAWWSSSK",
    "KADDBBBBBBDBBBBBWWAASSSAAAAAACCCCCCCBKKKKKKKKKKKKKKKBCCAAWWSSSSSK",
    "KBAADDBBBBDBBBBBBBWWAACSSAAAAAACCCCCBBKKKKKKKKKKKKKBBAAWWSSSSSSSK",
    "KBBBAADDBBDBBBDBBBBBWWAACSSAAAAAACCCCCBBBKKKKKKKBBBAAWWSSSSSSSSSK",
    "KBBBBBAADDDBBBDBBBBBBBWWAACSSAAAAAACCCAAABBBBBBBCAAWWSSSSSSSSSSSK",
    "KDBBBBBBAADDBBDBBBDBBBBBWWAACSSAAAAABWAAAASSACCAAWWSSSSSSSSSSSSDK",
    "KDDDBBBBBBAADDDBBBDBBBBBBBWWAACSSAABSBAASSACCAAWWSSSSSSSSSSSSDDAK",
    ".KDDDDBBBBBBAADDBBDBBBBBBBBBWWAACSSAAASSACCAAWWSSSSSSSSSSSSDDAASK",
    "..KKDDDDBBBBBBAADDDBBBBBBBBBBBWWAACSSSACCAAWWSSSSSSSSSSSSDDAASSSK",
    "....KKDDDDBBBBBBAADDBBBBBBBBBBBBWWAACCCAAWWSSSSSSSSSSSSDDAASSSSSK",
    "......KKDDDDBBBBBBAADDBBBBBBBBBBBBWWAAAWWSSSSSSSSSSSSDDAASSSSSSDK",
    "........KKDDDDBBBBBBAADDBBBBBBBBBBBBWWWSSSSSSSSSSSSDDAASSSSSSDDDK",
    "..........KKDDDDBBBBBBAADDBBBBBBBBBBBASSSSSSSSSSSDDAASSSSSSDDDDK.",
    "............KKDDDDBBBBBBAADDBBBBBBBBBASSSSSSSSSDDAASSSSSSDDDDKK..",
    "..............KKDDDDBBBBBBAADDBBBBBBBASSSSSSSDDAASSSSSSDDDDKK....",
    "................KKDDDDBBBBBBAADDBBBBBASSSSSDDAASSSSSSDDDDKK......",
    "..................KKDDDDBBBBBBAADDBBBASSSDDAASSSSSSDDDDKK........",
    "....................KKDDDDBBBBBBAADDBASDDAASSSSSSDDDDKK..........",
    "......................KKDDDDBBBBBBAADDDAASSSSSSDDDDKK............",
    "........................KKDDDDBBBBBBAAASSSSSSDDDDKK..............",
    "..........................KKDDDDBBBBBASSSSSDDDDKK................",
    "............................KKDDDDBBBASSSDDDDKK..................",
    "..............................KKDDDDBASDDDDKK....................",
    "................................KKDDDDDDDKK......................",
    "..................................KKDDDKK........................",
    "....................................KKK.........................."
  ] };
  const stick = { x: 10, y: -8, rows: [
    "...........KKKKK...........",
    "........KKKRRRRRKKK........",
    ".......KRRRRRRRRRRRK.......",
    ".....KKRRPPRRRRRRRRRKK.....",
    "....KRRPPPPPPPPRRRRRREK....",
    "...KRRPPWWWWPPWWRRRRRREK...",
    "..KRRPWWWWWWPPWWRRRRRREEK..",
    "..KRPPWWWWWPPPPPRRRRRREEK..",
    ".KRRPWWWWWWPPPPRRRRRRREEMK.",
    ".KRPPWWWWPPPPPPRRRRRRREEEK.",
    ".KRPPPPPPPPPPPRRRRRRRREEEK.",
    "KRRPPPPPPPPPPRRRRRRRREEEEMK",
    "KRRRPPPPPPPRRRRRRRRRREEEMMK",
    "KRRRRRRRRRRRRRRRRRRREEERMMK",
    "KRRRRRRRRRRRRRRRRRRREEERMMK",
    "KERRRRRRRRRRRRRRRRREEERMMMK",
    ".KRRRRRRRRRRRRRRRREEEERMMK.",
    ".KERRRRRRRRRRRRREEEEERMMMK.",
    ".KEERRRRRRRRRRREEEEEERMMMK.",
    "..KEERRRRRRREEEEEEEERMMMK..",
    "..KEEEEEEEEEEEEEEEERMMMMK..",
    "...KEEEEEEEEEEEEEMMMMMMK...",
    "....KMEEEEEEEEEMMMMMMMK....",
    ".....KKMMMMMMMMMMMMMKK.....",
    ".......KMMMMMMMMMMMK.......",
    "........KKAMMMMMBKK........",
    ".........KACCCCABK.........",
    ".........KACCCCABK.........",
    ".........KACCCCABK.........",
    ".........KACCCCABK.........",
    ".........KACCCCABK.........",
    ".........KACCCCABK.........",
    ".........KACCCCABK.........",
    ".........KACCCCABK.........",
    ".........KACCCCABK.........",
    ".........KACCCCABK.........",
    ".........KACCCCABK.........",
    ".........KACCCCABK.........",
    ".........KSACCCSBK.........",
    ".........KSAAASSBK.........",
    "..........KKAASKK..........",
    "............KKK............"
  ] };
  const button = { x: 36, y: 28, rows: [
    "....KKKKKKKKK....",
    "..KKdddddddddKK..",
    ".KddWWWnnncddddK.",
    ".KdnncccccccccdK.",
    "KdnccccccccccccdK",
    "KcccccccccccccccK",
    "KcccccccccccccccK",
    "KbcccccccccccccQK",
    "KbccccccccccccaQK",
    "KacccccccccbbaaQK",
    "KabccccccccbbaQQK",
    ".KbbbbbcccbaaQQK.",
    "..KbbbbbbbbaaQK..",
    "...KKKKbbbKKKK...",
    ".......KKK......."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 17, 1, 1);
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
    paint(panel);
    const push = t>=25 && t<32;
    paint(button,0,push ? 2 : 0);
    const angle = 0.41*Math.sin(t*Math.PI/24);
    turn(stick,23,29,angle*180/Math.PI,0,0,true);
    return canvas;
  };
})();
return joystick_iso;
},
function(){
const printer_iso = (() => {
  // 印刷機　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 94;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", Y: "#fff28a",
    N: "#237942", U: "#4db349", L: "#adec55", d: "#64ceff",
    Q: "#0b5263"
  };
  const printer = { x: 0, y: 17, rows: [
    "...................................K.....................",
    ".................................KKCKK...................",
    "...............................KKCCACCKK.................",
    ".............................KKCCAADWACCKK...............",
    "...........................KKCCAADDDDDWACCKK.............",
    ".........................KKCCAADDDDDDDDDWACCKK...........",
    ".......................KKCCAADDDDDDDDDBDDWWACCKK.........",
    ".....................KKCCAADDDDDDDDDBBBSAAAWWACCKK.......",
    "...................KKCCAADDDDDDDDDBBBSSSSSAAAAAACCKK.....",
    ".................KKCCAADDDDDDDDDBBBSSSSSSSSSWAAAAACCKK...",
    "...............KKCCAADDDDDDDDDBBBSSSSSSSSSWWSSAACCCSAAKK.",
    ".............KKCCAADDDDDDDDDBBBSSSSSSSSSWWSSSACCCSSSSSACK",
    "...........KKCCAADDDDDDDDDBBBSSSSSSSSSWWSSSACCCSSSSSSCCSK",
    ".........KKCCAADDDDDDDDDBBBSSSSSSSSSWWSSSACCCSSSSSSCCSSSK",
    ".......KKCCAADDDDDDDDDBBBSSSSSSSSSWWSSSACCCSSSSSSCCSSSSSK",
    ".....KKCCAADDDDDDDDDBBBSSSSSSSSSWWSSSACCCSSSSSSCDDSSSSSBK",
    "...KKCCAADDDDDDDDDBBBSSSSSSSSSWWSSSACCCSSSSSSCDDDDSSSBBAK",
    ".KKCCCADDDDDDDDDBBBSSSSSSSSSWWSSSACCCSSSSSSCDDDDDDSBBAASK",
    "KCASCDDDDDDDDDBBBSSSSSSSSSWWSSSACCCSSSSSSCDDDDDDDDBAASSSK",
    "KBCCSSDDDDDDBBBSSSSSSSSSWWSSSACCCSSSSSSCCSDDDDDDBAASSKSSK",
    "KBBBCCSSDDBBBSSSSSSSSSWWSSSACCCSSSSSSCCSSSDDDDBAASSKKKSSK",
    "KBBBBBCCSSDSSSSSSSSSWWSSSACCCSSSSSSCCSSSSSDDBAASSKKKKKSSK",
    "KBBBBBBBCCSSSSSSSSWWSSSACCCSSSSSSCCSSSSSSBBAASSKKKKKKKSSK",
    "KBABBBBBBBCCSSSSWWSSSACCCSSSSSSCCSSSSSSBBAASSKKKKKKKKKSSK",
    "KBBAABBBBBBBCCSSSSSCCCCSSSSSSCCSSSSSSBBAASSKKKKKKKKKKKSSK",
    "KBBBBAABBBBBBBCCSSCCCSSSSSSCCSSSSSSBBAASSKKKKKKKKKKKKKSSK",
    "KBBBBBBAABBBBBBBCCSSSSSSSCCSSSSSSBBAASSKKKKKKKKKKKKKKKSSK",
    "KBBBBBBBBAABBBBBBBCCSSSCCSSSSSSBBAASSKKKKKKKKKKKKKKKBKSDK",
    "KBBBBDBBBBBAABBBBBBBCCCSSSSSSBBAASSKKKKKKKKKKKKKKKBBBKDDK",
    "KBBBBDBBDBBBBAABBBBBBASSSSSBBAASSKKKKKKKKKKKKKKKBBBBKDDK.",
    "KBBBBDBBDBBBBBBAABBBBASSSBBAASSKKKKKKKKKKKKKKKBBBBKDDKK..",
    "KBBBBBBBDBBDBBBBBAABBASBBAASSKKKKKKKKKKKKKKKBBBBKDDKK....",
    "KBBBBBBBBBBDBBBBBBBAABBAASSKKKKKKKKKKKKKKKBBBBKDDKK......",
    "KBBBBBBBBBBDBBBBBBBBBAASSKKKKKKKKKKKKKKKBBBBKDDKK........",
    "KDBBBBBBBBBBBBBBBBBBBASKKKKKKKKKKKKKKKBBBBKDDKK..........",
    "KDDDBBBBBBBBBBBBBBBBBASKKKKKKKKKKKKKBBBBKDDKK............",
    ".KDDDDBBBBBBBBBBBBBBBASKKKKKKKKKKKBBBBKDDKK..............",
    "..KKDDDDBBBBBBBBBBBBBASKKKKKKKKKBBBBKDDKK................",
    "....KKDDDDBBBBBBBBBBBASKKKKKKKBBBBKDDKK..................",
    "......KKDDDDBBBBBBBBBASKKKKKBBBBKDDKK....................",
    "........KKDDDDBBBBBBBASKKKBBBBKDDKK......................",
    "..........KKDDDDBBBBBASKKBBBKDDKK........................",
    "............KKDDDDBBBASKKBKDDKK..........................",
    "..............KKDDDDBASKKDDKK............................",
    "................KKDDDDDDDKK..............................",
    "..................KKDDDKK................................",
    "....................KKK.................................."
  ] };
  const paper = { x: 0, y: 2, rows: [
    "...........................KK.",
    ".........................KKWWK",
    ".......................KKWWWAK",
    ".....................KKWWWWWAK",
    "...................KKWWWWWWWAK",
    ".................KKWWWWWWWWWAK",
    "...............KKWWWWWWWWWWWAK",
    ".............KKWWWWWWWWWWWWWAK",
    "...........KKWWWWWWWWWWWWWWWAK",
    ".........KKWWWWWWWWWWWWWWWWWAK",
    ".......KKWWWWWWWWWWWWWWWWWWWAK",
    ".....KKWWWWWWWWWWWWWWWWWWWWWAK",
    "...KKWWWWWWWWWWWWWWWWWWWWWWWAK",
    ".KKWWWWWWWWWWWWWWWWWWWWWWWWWAK",
    "KWWWWWWWWWWWWWWWWWWWWWWWWWWCAK",
    "KACWWWWWWWWWWWWWWWWWWWWWWCCCAK",
    "KACWWWWWWWWWWWWWWWWWWWWCCCCCAK",
    "KACWWWWWWWWWWWWWWWWWWCCCCCCCAK",
    "KACWWWWWWWWWWWWWWWWCCCCCCCCCAK",
    "KACWWWWWWWWWWWWWWCCCCCCCCCCCAK",
    "KACWWWWWWWWWWWWCCCCCCCCCCCCCAK",
    "KACWWWWWWWWWWCCCCCCCCCCCCCCCAK",
    "KACWWWWWWWWCCCCCCCCCCCCCCCCCAK",
    "KACWWWWWWCCCCCCCCCCCCCCCCCCAAK",
    "KACWWWWCCCCCCCCCCCCCCCCCCAAKK.",
    "KACWWCCCCCCCCCCCCCCCCCCAAKK...",
    "KACCCCCCCCCCCCCCCCCCCAAKK.....",
    "KACCCCCCCCCCCCCCCCCAAKK.......",
    "KACCCCCCCCCCCCCCCAAKK.........",
    "KACCCCCCCCCCCCCAAKK...........",
    "KACCCCCCCCCCCAAKK.............",
    "KACCCCCCCCCAAKK...............",
    "KACCCCCCCAAKK.................",
    "KACCCCCAAKK...................",
    "KACCCAAKK.....................",
    "KACAAKK.......................",
    "KAAKK.........................",
    ".KK..........................."
  ] };
  const photo = { x: 24, y: 39, rows: [
    "..........................KKK......................",
    "........................KKBBBKK....................",
    "......................KKBBWWWBBKK..................",
    "....................KKBBWWWWWWWBBKK................",
    "..................KKBBWWWWdddWWWWBBKK..............",
    "................KKBBWWWWdddddddWWWWBBKK............",
    "..............KKBBWWWWddddYddddddWWWWBBKK..........",
    "............KKBBWWWWddddYYYYYddddddWWWWBBKK........",
    "..........KKBBWWWWddddYYYYYYYYYddddddWWWWBBKK......",
    "........KKBBWWWWdddddddYYYYYYYddQdQdQQQWWWWBBKK....",
    "......KKBBWWWWdddddddddddYYQQQQQQQQQQQQQLWWWWBBKK..",
    "....KKBBWWWWdddddddddddddddQQQQQQQQQQQLLLLLWWWWBBK.",
    "..KKBBWWWWddddddddddddddddNQNQNQNQNNLLLLLLWWWWWWBBK",
    ".KBBWWWWdddddddddNNNNNNNNNNNNNNNNNLLLLLLWWWWWWBBKK.",
    "KBBWWWWddddddddddNNNUNUNUNUNUUUULLLLLLWWWWWWBBKK...",
    ".KKBBWWWWddddddddNNNUUUUUUUUUULLLLLLWWWWWWBBKK.....",
    "...KKBBWWWWddddddNNNUUUUUUUULLLLLLWWWWWWBBKK.......",
    ".....KKBBWWWWdddNNNNUUUUUULLLLLLWWWWWWBBKK.........",
    ".......KKBBWWWWdNNNNUUUULLLLLLWWWWWWBBKK...........",
    ".........KKBBWWWWNNUUULLLLLLWWWWWWBBKK.............",
    "...........KKBBWWWWULLLLLLWWWWWWBBKK...............",
    ".............KKBBWWWWLLLWWWWWWBBKK.................",
    "...............KKBBWWWWWWWWWBBKK...................",
    ".................KKBBWWWWWBBKK.....................",
    "...................KKBBWBBKK.......................",
    ".....................KKBKK.........................",
    ".......................K..........................."
  ] };
  const slot = { x: 23, y: 34, rows: [
    "..............................B",
    "............................BBB",
    "..........................BBBBB",
    "........................BBBBBBK",
    "......................BBBBBBKK.",
    "....................BBBBBBKK...",
    "..................BBBBBBKK.....",
    "................BBBBBBKK.......",
    "..............BBBBBBKK.........",
    "............BBBBBBKK...........",
    "..........BBBBBBKK.............",
    "........BBBBBBKK...............",
    "......BBBBBBKK.................",
    "....BBBBBBKK...................",
    "..BBBBBBKK.....................",
    "BBBBBBKK.......................",
    "BBBBKK.........................",
    "BBKK...........................",
    "KK............................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 13, 1, 1);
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
    const t = frame % 56;
    const stage = (t+34)%56;
    const feed = Math.min(22,Math.floor(stage/2)*2);
    paint(printer);
    each(paper,(x,y,c)=>{
      const v = y+Math.floor(feed/2);
      if (v<=35-Math.floor((x-7)/2)) dot(x+6,v,c);
    });
    each(photo,(x,y,c)=>{
      const u = x+feed-22, v = y+(feed-22)/2;
      if (v>=53-Math.floor((u-25)/2)) dot(u,v,c);
    });
    paint(slot);
    if (stage>23 || stage%6<3) line("L",44,35,47,34,2);
    return canvas;
  };
})();
return printer_iso;
}
]);
