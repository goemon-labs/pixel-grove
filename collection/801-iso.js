window.pixelBatch("801-iso",[
function(){
const capybara_plain_iso = (() => {
  // カピバラ　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", P: "#e58a60", O: "#bd733a",
    H: "#743d26", y: "#925334", T: "#e29c54", F: "#fff2ce",
    I: "#ffd18a", J: "#a35c32", j: "#452324"
  };
  const farEar = { x: 36, y: -1, rows: [
    "....KKKKK....",
    "...KOOOOJK...",
    "..KOOOOOJJK..",
    ".KOOOJJJJJHK.",
    ".KOOOjjjjJHK.",
    "KJOOOjjjjJHjK",
    "KJOOOjjjjjHjK",
    "KJJJJjjjjjHjK",
    ".KJJJjjjjjjK.",
    ".KHJJHjjjjjK.",
    "..KHHHHHjjK..",
    "...KjjjjjK...",
    "....KKKKK...."
  ] };
  const turnedFarEar = { x: 38, y: 0, rows: [
    ".......KK....",
    "....KKKHHKK..",
    "...KHHHOOHHK.",
    "..KHHOOjjOOHK",
    ".KHOOjjjjjjHK",
    "KHHHjjjjjjjHK",
    "KHHHjjjjjjjHK",
    "KHHHjjjjjjjHK",
    "KHHHjjjjjjHK.",
    "KHHHHjjjjHK..",
    ".KHHHHHHHK...",
    "..KKHHKKK....",
    "....KK......."
  ] };
  const capybara = { x: -1, y: 4, rows: [
    "...................................KKKKKKKKK....................",
    "................................KKKTTTTTTTOOKKK.................",
    "..............................KKTTTTTTTTTTTTTOOKK...............",
    "............................KKTTTTTTTTTTTTTTTTOOOKK.............",
    "...........................KTTTTTTTIIIIIIIIITTTOOOOK............",
    "............KKKKKKKKKKKKKKKTTTTTTIITTTTTTTTTIITOOOOOK...........",
    ".........KKKOOOOOOOOOOOOOOTTTTTIITTTTTTTTTTTTTIIOOOOOK..........",
    ".......KKOOOOOIIIIIIOOOOOTTTTTTTTTTTTTTTTTTTTTTTOOOOOJK.........",
    "......KOOOOOIIOOOOOOOOOOOTTTTTTTTTTTTTTTTTTTTTTTOOOOOOK.........",
    ".....KOOOOIIOOOOOOOOOOOOTTTTTTTTTTTTTTTTTTTTTTTTOOOOOOJK........",
    "....KOOOIIOOOOOOTTTOOOOTTTTTTTTTOOOTTTTTTTTTTTTOOOOOOOJJK.......",
    "...KOOOOOOOTTTTTOOOOOOOTTTTTTTTOOOOOOOOTTTTTTTTOOOOOOOJJK.......",
    "..KJOOOOOTTOOOOOOOOOOOOTTTTTTTOOOOOOTTTTOOOTTTOOOOOOOOJJK.......",
    ".KJJOOOTTOOOOOOOOOOOOOOTTTTTTOOOOOTTOOOOOOOOOOOOOOOOOOJJHK......",
    ".KJJOOOOOOOOOOOOOOOOOOOTTTTTOOOOTTOOOOOOOOOOOOOOOOOOOOJJHK......",
    "KJJJOOOTTTTTOOOOOOOOOOOTTTTOOOOOOOOOOOOOOOOOOOOHHHHHHHHHHK......",
    "KJJJOOTTTTTTTOOOOOOOOOOTTTOOOOOOOOOOOOOOOOOOOOHHHHHHHHHHHHK.....",
    "KJJJOTTTTTTTTOOOOOOOOOOOTOOOOOOOOOOOOOOOOOOOOHHHyyyyyyyyHHHK....",
    "KJJJTTTTTTTTTOOOOOOOOOOOOTOOOOOOOOOOOOOOOOOOHHHyJJJJJJJJyHHHK...",
    "KJJOTTTTTTTTTOOOOOOJOOOOOOOOOOOOOOOOOOOOOOOOHHyJJJJJJJJJJyyHHK..",
    "KJJOTTTTTTTTTOOOOTOJOTOOOOOOOOOOOOOOOOOOOOOHHHJJJJJJjjjJJJJjHHK.",
    "KJJTTTTTTTTTTOOOTTOOOTOOOOOOOOOOOOOOOOOOOOHHHJJJJJJjjjjjJJjjjHHK",
    "KJOTTTTTTTTTOOOOOOOOJOOJOOOOOOOOOOOOOOOOOHHHJJJJJJJJjjjJJHyjyHHK",
    "KHOOTTTTTTTOOOOOOOOJHOOOOOOOOOOOOPPPPPPOOHHyyyJJJJJJyyyyyHyyyHHK",
    ".KOOTTTTTTOOOOOOOOOJHOOOOOOOOJOOOPPPPPPOOHHyyyHyyHyyyyyyyHyyyHHK",
    ".KOOOOOOOOOOOOOOOOJJHOOOOJOOOJJOOOOOOOOOOHHyyHyyyyyyyyyyyHyyyHHK",
    ".KOOOOOOOOOOOOOOOOJJHOOOOOJOOOJOOOOOOOOOOHHyyyyyHyyyyyyyyHyyyHHK",
    ".KOOOOOOOOOOOOOOOJJHHOOOOOOJJJTTOOOOOOOOOOHHyyyyyyKyyyyyyHKKKHHK",
    ".KOOOJJOOOOOOOOOJJJHHJJJOOOOHJJTTTTOOOOOOOHHyyyyyyyKyyyyKKyyyHHK",
    "..KOOJJJJJOOOOOOJJHHJJJJOOOOOOHTTTTTTTTOOOHHyyyyyyyyKKKKyyyyHHK.",
    "..KOOOJJJJJJOOOJJJHHJJJJJOOOOOOJTTTTTTTTJJHHyyyyyyyyyyyyyyyHHK..",
    "..KJOOJJJJJJJJJJHHHHJJJJJOOOOOOOJTTTTTTTTJHHHHyyyyyyyyyyyHHHHK..",
    "...KJOJJJJJJJJJJHHHJJJJJJOOOOOOOJTTTTTTTTJJHHHHHyyyyyHHHHHHHK...",
    "...KJJOJJJJJJJJJHHJJJJJJJJOOOOOOJJTTTTTTTTJJHHHHHHHHHHHHHHHK....",
    "...KJJOJJJJJJJJHHHHHHJJJJJJOOOOOOJJTTTTTTTTJJJHHHHHHHHHHHHK.....",
    "....KJOJJJJJJJJHHHHHHHHHHHJOOOOOOJJJJTTTTTTTJJJJHHHHHHKKKK......",
    "....KJJOJJJJHJHHHHHHHHHHHHJOJJOOOOOJJJJTTTTTTJJJJKKKKK..........",
    "....KJJJOJJHHHjjHHHHHHHHHHJJOJJOOOOOOJJJJJJJJJOKKjK.............",
    "....KJHHJJJHHKjjjjjjHHHHHHJJOJJJOOOOOOOOJJJOOKKHHjK.............",
    "....KJHHHJJJJHKKKKKjjjjjjjHJOJJJJJOOOOOOOOKKKHHHHjK.............",
    ".....KHJJJJJJJHHKJJKKKjjjjHJOJJJJJJJOOOKKKHHHHHHHjK.............",
    ".....KJJJJJJJJHHjKJJJJKKKKHJOJJJJJJHHHK.KjHHHHHHHjK.............",
    ".....KJJJJJJJHHjjKHJHjHHjKHJJOJJJJJHHK..KjHHJJJJHjK.............",
    ".....KHHHHHHjHHjjKHHHjHjjKKHJOJJJJHHHK..KjHJJJJJJHK.............",
    "......KHHHHHjjjjK.KjjjjjK.KHJJOJHHHHHK..KjJJJJJJHHHK............",
    ".......KKjjjjjKK...KKKKK..KHHJHHHHHHK....KJJJJJHHjjK............",
    ".........KKKKK............KHHHJJJJJJHK...KHHJHjHHjjK............",
    "..........................KHHJJJJJJJHHK...KHHHjHjjK.............",
    "..........................KHJJJJJJJJHHHK...KjjjjjK..............",
    "..........................KHJJJJJJJHHjjHK...KKKKK...............",
    "...........................KHHHHHHjHHjjK........................",
    "............................KHHHHHjjjjK.........................",
    ".............................KjjjjjjjK..........................",
    "..............................KKKKKKK..........................."
  ] };
  const ear = { x: 19, y: 5, rows: [
    ".....KKKKK.....",
    "...KKTTOOOKK...",
    "..KTTTTTTTOOK..",
    ".KOTTTHHHOOOJK.",
    ".KTTHHHHHHHOOK.",
    "KOTTHHHjjjHOOJK",
    "KOTHHHjjjjjHOJK",
    "KOOHHHjjjjjHJHK",
    "KOOHHHjjjjjHJHK",
    "KOOOHHjjjjjJHHK",
    ".KOOHHjjjjjJHK.",
    ".KJOOOHjjjHHHK.",
    "..KJJJJOOOOOK..",
    "...KKHHHHHKK...",
    ".....KKKKK....."
  ] };
  const earHalf = { x: 16, y: 4, rows: [
    ".....KKKK........",
    "...KKHHHHKK......",
    "..KHHOOOOHHK.....",
    ".KHOOTTTTOOHK....",
    "KHOOTOOOOTTOHK...",
    "KHOTOHHHHOOOOHK..",
    "KHOOHHHjjHHOOOHK.",
    "KHOOHHjjjjjHOOOHK",
    "KHOOHHjjjjjjOOOHK",
    "KHOOHHjjjjjjjOOHK",
    ".KHOOHHjjjjjjOOHK",
    "..KHOHHHjjjjjOOHK",
    "...KHOHHHHjjHOOHK",
    "....KHOOHHHHOOHK.",
    ".....KHHOOOOHHK..",
    "......KKHHHHKK...",
    "........KKKK....."
  ] };
  const earFlick = { x: 14, y: 5, rows: [
    "......KK...........",
    "...KKKHHKKKK.......",
    "..KHHHOOHHHHKK.....",
    ".KHOOOTTTTOOHHK....",
    ".KHOTTOOOOOOOOHK...",
    "KHOTOHHHHHHOOOOHK..",
    "KHOOHHHjjjjjHOOOHK.",
    "KHJOHHjjjjjjjHOOHK.",
    "KHJOOHHjjjjjjjOOOHK",
    ".KHJOHHHjjjjjjjOOHK",
    "..KHJOHHHjjjjjHOJHK",
    "...KHJJOHHHHHHOOJHK",
    "....KHHJJJJOOJJJHK.",
    ".....KKHHJJJJJHHK..",
    ".......KKHHHHHKK...",
    ".........KKKKK....."
  ] };
  const eye = { x: 36, y: 20, rows: [
    ".KKK.",
    "KKWWK",
    "KKWWK",
    "KKKKK",
    "KHHHK",
    ".KKK."
  ] };
  const halfLid = { x: 36, y: 22, rows: [
    ".KKF.",
    "KKKKK",
    "KHHHK",
    ".KKK."
  ] };
  const closed = { x: 35, y: 23, rows: [
    "KK...KK",
    "KKKKKKK",
    ".KKKKK."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 12, 1, 1);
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
    const t = frame % 72;
    const flick=pulse(t,6,9,10,15)+.6*pulse(t,17,19,20,24);
    const far=pulse(t,43,46,47,52);
    if(far>.66)paint(turnedFarEar);
    else paint(farEar,Math.round(1.75*far));
    paint(capybara);
    paint(flick>.77?earFlick:flick>.29?earHalf:ear);
    const blink=Math.min(Math.abs(t-32.5),Math.abs(t-60.5));
    paint(blink<1?closed:blink<2?halfLid:eye);
    return canvas;
  };
})();
return capybara_plain_iso;
},
function(){
const dog_iso = (() => {
  // 犬　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", W: "#fffefd", R: "#f43c49",
    M: "#7e1933", P: "#ff8980", O: "#bf6e31", H: "#673326",
    p: "#ff90b5", T: "#efa242", u: "#ffcedc", F: "#fff2ce",
    I: "#ffdb90", J: "#914628"
  };
  const tail = { x: -1, y: 6, rows: [
    ".....K...............",
    "....KHKK.............",
    "...KHJHHK............",
    "...KHOJJHK...........",
    "..KHJTOJJHK..........",
    "..KHOITOJHK..........",
    ".KHJOITTJHK..........",
    ".KHOTTITTJHK.........",
    "KHJOTTITTJHK.........",
    "KHJOOTITTOHK.........",
    "KHJJOTTITOHKK........",
    ".KHJOOTTIOJHHK.......",
    ".KHJOOTTITOJJHK......",
    ".KHJJOOTTITJJJHKK....",
    ".KHJJOOOOTTTJJJHHK...",
    "..KHJJOOOOTTTOJJJHK..",
    "..KHJJJOOOOOTTOJJJHK.",
    "...KHJJJOOOOOOTOJJJHK",
    "....KHJJJOOOOOOOJJJHK",
    "....KHJJJJJOOOOJJJHK.",
    ".....KHJJJJJOOOJJJHK.",
    "......KHJJJJJOJJJJHK.",
    ".......KHHJJJJJJJHK..",
    "........KKHJJJJJJHK..",
    "..........KHHJJJHK...",
    "...........KKHHJHK...",
    ".............KKHK....",
    "...............K....."
  ] };
  const pup = { x: 6, y: 0, rows: [
    "..............................KKKKKKKKK................",
    "...........................KKKKKKKKKKKKKKKKKKKK........",
    ".........................KKKKKIIIIIIIITKKKKKKKKK.......",
    ".......................KKKKIIIIIFFFIIIIITTKKHHHKK......",
    ".....................KKKKIIIIIIIFFWFFFFIITTTKJHHKK.....",
    "...................KKKKHKKIIIIIIIFFWFFFFIITTTKKJHKK....",
    ".................KKKKJJJHHKKIIIIIFFFWFFFIITTTTTKJHKK...",
    "................KKKHJOOOOOJHKIIIIFFFWFFFFIITTTTTKJKK...",
    "...............KKHHJOOOOOJJHHKIIIIFFWFFFFIITTTTTOKJKK..",
    "..............KKHHJJOOTOOJJHHKIIIIFFFWFFFIITTOOTTKJHKK.",
    "..............KKHJJOTTOOJJHHHHKOOOOFFWFFFIIOOTTOOOKJKK.",
    ".............KKHHJOTOOOOJJHHHKOIIIFFFWFFFIITTTTTTOOKKK.",
    "............KKHHJOOTOOOJJJHHHKIIIIIFFFFFIITTTKKKTTOKHKK",
    "............KKHHJOTOOOJJJJHHKIKKKIIFFFFFIITTKKWWKTOKHKK",
    "..........KKKHHHOOTOOOJJJHHHKKKWWKIFFFFFITTTKKWWKTOJKKK",
    ".......KKKTTKHHJOTOOOJJJJHHKIKKWWKFFFFFFFTTTKKKKKOOJKKK",
    ".....KKTTTTTKHHJOOOOOJJJJHHKIKKKKKFFFFFFFFTTKJJJKOOJKKK",
    "....KTTTTTTKHHJOOOOOOJJJJHHKIKJJJKFFFFFKKKKKKKKKIIIJKKK",
    "...KTTTTTTTKHHJOOOOOOJJJJHHKFFKKKFFFFKKBBBBBBKWWIIIJKKK",
    "..KTTTIIIIIKHHJOOOOOJJJJJHHKFFFFFFWWKBBWWWBBBBKWWWIJKKK",
    ".KOTIIIIIIIKHJJOOOOOJJJHJHHKFFFFWWWWKBBBBBBBBBKWWWPJKKK",
    ".KOTIIIIIIIKHJOOOOOOJJJHJHHKPPFWWWWWKKBBBBBBBKKWWWWJKKK",
    "KOTIIIIIIIIKHJOOOOOJJJJHJHHKPPFWWWWWWKKKBBBKKKWWWWWIKKK",
    "KOIIIIIIIIKHHJJOOOOJJJHJJHHKFFWWWWWWWWKKKKKKKWWWWWWIKKK",
    "KTIIIIIIIIKHJJJOOOJJJJHJJHHKFFFWWWWWWWWWKKKWWWWWWWFIKKK",
    "KTIIIIIIIIKHJJJJOJJJJHJJJHHKFFFWWWWWWWWWWKWWWWWWKWFIKKK",
    "KTIIIIIIIIKHHJJJJJJJJHJJHHKFFFFFKWWWWWWWKKKWWWWKFFFIKK.",
    "KTTIIIIIITTKHJJJJJJJHJJHHHKFFFFFFKKWWWKKMMMKKKKFFFFKK..",
    "KTTTTTTTTTTKHHJJJJJJHJJHHKFFFFFFFFKKKKMMMMMMMMKFFFKK...",
    "KTTTTTTTTTTKHHJJJJJHJJHHHKFFFFFFFFKKMMMMMMMMMKKFFFKK...",
    "KTTTTTTTTTTTKHHJJJJJJHHHKFFFFFFFFFFKMMMMMMMMMKFFFKK....",
    "KTTTTTTTTTTTKHHHHHHHHHHKIIFFFFFFFFFKKMMMMMMMKKFIKK.....",
    "KOTTTTTTTTTTTKKHHHHHHKKWKJIFFFFFFFFFKKMMMMMKKFIKK......",
    ".KTTTTTTTTTTTOOKKHHKKTFWFKKJIIFFFFFFFKKKKKKKIIKK.......",
    ".KOTTTTTTTTTTOOJJKKOOOFFFFFKKKIIIIIIIIIIIIIIIKK........",
    ".KKOOTTTTTTTTTJJJJOOOOFFFFFFFFKKKKKKKKKKKKKKKKK........",
    ".KKJOTTTTTTTTJJJJJJJOOFFFFFFFFFFFFFFFIIIIOOJHKK........",
    ".KKJTTTTTTTTTJJJJJJJJJOFFFFFFFFFFFFFIIIIOOOJHKK........",
    ".KKTTTTTTTTTJJJJJJJJJJIOFFFFFFFFFFFFFIIIOOOJHKK........",
    "KKJTTTTTTTTHJHJJJJJJJJJOFFFFFFFFFFFFFFIOOOJJHKK........",
    "KKJTTTTTTTTJHHHHHJJJJJJIOFFFFFFFFFFFFFOOOOJJHKK........",
    "KKJTTTTTTTJKKHHHHHHHHJJJOFFFFFFFFFFFFOOOOJJHHKK........",
    "KKJTTTTTOOJKKIFFFHHHHHHHOFFFFFFFFFFFFOOOOJJHKK.........",
    "KKJTTTTTOOJKKIFFFFIIIHHHOFFFFFFFFFFFOOOOOJJHKK.........",
    "KKJTTTWWFOJKKIIIIIIOOKJTOTFFFFFFFFFFOOOOOJJHKK.........",
    "KKJTWWWWWFFKKKOIIIOOOKJTOTFFFFFFFFFHOOOOOJJHKK.........",
    "KKJWWWWWWFFIKKKOOOOOHKJTTTTFFFJFFFFHOOOFFIJHKK.........",
    "KKFWWWWWFFFIJKKKHHHOKKJTTTTFFOJKKFKHOFFFFFIIKK.........",
    "KKFWWWWFFFIOJKKKKKKKKKJTTTTTFOJKKKKHFFFFFFIIOKK........",
    "KKFFFFFFOIIOJKK.KKKKKKJTTTTTOOJKKKKIFFFFFIIIOHKK.......",
    ".KKIFFFIOIJOKK......KKJTTTTTOOJKKKKIFFFFIIIOOHKK.......",
    "..KKIIIIOJJKK.......KKJTTTWWFOJKKKKIIIIIIOOOOHKK.......",
    "...KKJJJOKKK........KKJTWWWWWFFKK.KKOIIIOOOHOKK........",
    "....KKKKKKK.........KKJWWWWWWFFIKK.KKOOOOOHHKK.........",
    ".....KKKK...........KKFWWWWWFFFIJKK.KKHHHOKKK..........",
    "....................KKFWWWWFFFIOJKK..KKKKKKK...........",
    "....................KKFFFFFFOIIOJKK...KKKK.............",
    ".....................KKIFFFIOIJOKK.....................",
    "......................KKIIIIOJJKK......................",
    ".......................KKJJJOKKK.......................",
    "........................KKKKKKK........................",
    ".........................KKKK.........................."
  ] };
  const tongue = { x: 43, y: 29, rows: [
    "MpppRppM.",
    "MpppRppM.",
    "MpppRppM.",
    "MpppRpppM",
    "MpppppupM",
    "MMpppuppM",
    ".MpppppM.",
    ".MMMppMM.",
    "..MMMMM.."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 10, 1, 1);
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
    const wave=Math.sin(t*Math.PI/6);
    turn(tail,14,26,wave*.43*180/Math.PI,1,0,true);
    paint(pup);
    const pant=pulse(t,5,12,33,44);
    if(pant)stretch(tongue,47,29,.9+.1*pant,pant*(.85+.15*wave));
    return canvas;
  };
})();
return dog_iso;
},
function(){
const cat_iso = (() => {
  // 猫　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#535165", S: "#888c9e",
    A: "#b8bfcb", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    P: "#ff8980", p: "#ff90b5", N: "#237942"
  };
  const tail = { x: 0, y: -1, rows: [
    ".......KKK............",
    "......KBBBKK..........",
    ".....KSDDDDBK.........",
    "....KSSDDSDDBK........",
    "...KSSSDDDSSDDK.......",
    "..KDSSSDDDDDDDK.......",
    "..KSSSSDDDDDDDK.......",
    ".KDSSDSDDDDDDDK.......",
    ".KDSDDDBDDDDDDK.......",
    ".KSSDDDDDDDDDK........",
    "KDSDDDDDDDDDK.........",
    "KDSSDDDDDKKK..........",
    "KDSSSBDDK.............",
    "KDSSSBBDK.............",
    "KDSSSBBDK.............",
    "KDSSSBBDK.............",
    "KDDDSBBDK.............",
    "KDDDDDBDK.............",
    "KDDDDDDDK.............",
    "KDDDDDDDK.............",
    "KDSSDDDDK.............",
    "KDSSSSDDDKK...........",
    "KDDSSSSBBKDK..........",
    ".KDSSSSBDDK...........",
    ".KDDSSDDBBK...........",
    "..KDSDSSBBDK..........",
    "..KDDSSSSBBBKK........",
    "...KDSSSSSSBBBKK......",
    "...KDDSSSSSSSBBBKK....",
    "....KDDSSSSSSSSBBBK...",
    ".....KDDBSSSSSSSSBBK..",
    "......KDDDBSSSSSSSBBK.",
    ".......KDDDDBSSSSSBBDK",
    "........KKDDDDBSSSBBDK",
    "..........KKDDDDBBBDDK",
    "............KKDDDDDDK.",
    "..............KKDDDK..",
    "................KKK..."
  ] };
  const tabby = { x: 8, y: -1, rows: [
    ".................K....................................",
    "................KKKK.............................K....",
    "...............KKSKKKK..........................KKKK..",
    "..............KKSASSKKKK.......................KKBKKK.",
    ".............KKSSSAASSKKK.....................KKBBBBKK",
    ".............KKSSSSSAASSKKK..................KKBBBBBKK",
    ".............KKSSpSSSSASSKKKK...............KKBBBBBBKK",
    "..............KKSpppSSSAASSKKKKKKKKKKK....KKKBBBBpBBKK",
    "..............KKSppppSSSSAASSKKKKKKKKKKKKKKKBBBBppBBKK",
    "..............KKSSppppSSSSSASSSAADDDDDKKKKBBBBBpppBBKK",
    "..............KKSSSpppppSSSAADAAADDDDDAAADBBBBppppBBKK",
    "...............KKSSSSppppAADDDAAADDDDDAAADDDBpppppBBKK",
    "...............KKSSSSSpAAADDDDAAAADDDDAAADDDDSppppBBKK",
    "...............KKSpSSSSSAAADDDDAAADDDDAAADDDDSSpppBBKK",
    "...............KKSSSSSSSSAADDDDAAADDDDAADDDDAASSppBBKK",
    "................KKSSSSSSAAAADDDAAADDDDAADDDDAAASSpBBKK",
    "................KKSSSSSSAAAADDDAAADDDDAADDDAAAASSSBBKK",
    ".........KKKKKKKKKSASSSAAAAAADDDAAADDDAADDDAAAAASSBBKK",
    "......KKKAAAAAAAAKAASSSAAAAAAADDAAADDAAAADAAAAAASSSBKK",
    ".....KSAADDDDDAADKAASSAAAAAAAAADAAADAAAAAAAAAAAAASSDKK",
    "....KSAAADDDDDAAKAAASSAAAAAAAAAAAAAAAAAAAAAAAAAAADDDKK",
    "...KSASAADDDDDAAKDDDASAAAAAAAAAAAAAAAAAAAAAAAAAADDDDKK",
    "..KSSAAAADDDDDAAKDDDDDDDAAAAAAAAAAAAAAAAAAAAAAAADDDDKK",
    ".KSSAAAAADDDDSSDKDDDDDDDDAAAAAAAAAAAAAAAAAAAAAAADDDDKK",
    ".KSAAAAAAADDDSSDKDDDDDDDDDAAAAAAAAAAAACAAAAAAAAAASSBKK",
    ".KAAAAAAAADDDSSDKAAAAAAAAAAAAAAAAAAACCCCCAAAAAAAASBBKK",
    ".KAAAAAAAADDDSSDKDDDDDDDDAAAAAWWWWWWWMPPPMWWWWWWPPPBKK",
    "KSAADDDDDDDDSSSSKDDDDDDDAAAAAWWWWWWWWWMppMWWWWWWPPPBDD",
    "KSDDDDDDDADDSSSSKDDDDDDSAPPPPWWWWWWWWWWMMWWWWWWWWDDDKK",
    "KDDDDDDAAADSSSSSKDDDDDDDDPPPPWWWWWWWWWWKWWWWWWWDDWWKK.",
    "KDDDDAAAASSSSSSSSKSSSSCCCDDDDDDWWWWWWWWDWWWWWWWWWWWKK.",
    "KSDDAASDDDDSSSSSSBKSSSSCCCCWWWWWWWDWWWDWDWWWWDWDDDWKK.",
    "KSDSSDDDDDSSSSSSBBKSSSSSCCCCDDDWWWWDDDWWWDDDDWWWWWDDDD",
    "KSSDDDDDSSSSSSSSBBSKSSSSDDDDCWWWWWWWWWWWWWWWWWWWWWKK..",
    ".KDDDDDSSSSSSSSBBSSCKDDDSCCCCCWWWWWWWWWCCWWWWWWWKKK...",
    ".KSDDSSSSSSSSSBBBSCCCKSSSSCCCCCCCCCCCCCCCCCCCCCKKK....",
    "..KSSSSSSSSSBBBBSSSCCCKBSSSSCCCCCCCCCCCCCCCCCBKK......",
    "..KBSSSSSSSBBBBBSSSSCCCKKBBBSSCCCCCCCCCCCCCCKKK.......",
    "..KKABBBBBSBBBBBBBSSCCCCCKKBBBBBCCCCCCCBBBKKKK........",
    ".KKSAABBBSBBBBBBBBBBBCCCCCCKKKKBBBBBBBKKKKKK..........",
    ".KKSAAASSSDDBBBBBBBBBBCCCCCCCCCKKKKKKKSSBDKK..........",
    ".KKSAAASBSDKDDDBBBBBBBBCCCCCCCCCCCCCSSSBBDKK..........",
    ".KKSAAASBBDKKSDDDDBBBBBBCCCCCCCCCCCCSSSBBDKK..........",
    ".KKSAAASBBKKKCCCDDDDDDDDCCCCCCCCCCCCSSSBBKK...........",
    ".KKSAAASBBKKKCCCCCCDDDDDDCCCCCCCCCCSSSSBBKK...........",
    ".KKSAAASBBKKACCCCCCASAKSAACCCCCCCKSSSSSBBKK...........",
    ".KKSAWWWWWKKKAAAASAASBKSAAASCCCKKKSSSSSBBKK...........",
    ".KKWWWWWWWWCKBAAASBBSBKSAAASBBKKKKSSCCCCAKKK..........",
    ".KKWWWWWWWWCKKKBBSBBKKKSAAASBBKKKKCCCCCCCAAKK.........",
    "KKWWWWWWWWSCSKKKKKKKKKKSAAASBBKKKKCCCCCCCAAKK.........",
    ".KKWWWWSWCSSKK.KKKKK.KKSAAASBBKKKACCCCCCASABKK........",
    ".KKCCCCSCSSSKK.......KKSAAASBBKKKKAAAASAASBKK.........",
    "..KKKSSSSSKKK........KKSAWWWWWKKKKBAAASBBSBKK.........",
    "...KKKKKKKKK.........KKWWWWWWWWCKKKKBBSBBKKK..........",
    ".....KKKKK...........KKWWWWWWWWCKKKKKKKKKKK...........",
    "....................KKWWWWWWWWSCSKK.KKKKK.............",
    ".....................KKWWWWSWCSSKK....................",
    ".....................KKCCCCSCSSSKK....................",
    "......................KKKSSSSSKKK.....................",
    ".......................KKKKKKKKK......................",
    ".........................KKKKK........................"
  ] };
  const eyes = { x: 35, y: 18, rows: [
    "...............KKK.",
    ".KKK..........KKWWK",
    "KKWWK.........KKWWK",
    "KKWWK.........KKKKK",
    "KKKKK.........KNNNK",
    "KNNNK..........KKK.",
    ".KKK..............."
  ] };
  const blink = { x: 34, y: 21, rows: [
    "..............KK...KK",
    "KK...KK........KKKKK.",
    ".KKKKK..............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 11, 1, 1);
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
    const a=t*Math.PI/32;
    bend(tail,(j,y)=>(31-y)*.14*Math.sin(2*a-.07*y));
    paint(tabby);
    paint(t>=20&&t<=22||t===50||t===51?blink:eyes,2);
    return canvas;
  };
})();
return cat_iso;
},
function(){
const rabbit_plain_iso = (() => {
  // ウサギ　68コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", M: "#7e1933", H: "#733828",
    p: "#ff90b5", u: "#ffcedc"
  };
  const far = { x: 30, y: 0, rows: [
    "............KKKKK..",
    "...........KWWWWBK.",
    "..........KWWCCWWK.",
    ".........KWCCWWCCBK",
    "........KWCWWWWWWBK",
    ".......KWWWWWppWWAK",
    "......KWWWWWupppWAK",
    "......KWWWWuupppWAK",
    ".....KWWWWpuupppWAK",
    "....KAWWWWuuupppWAK",
    "....KWWWWuuuupppWBK",
    "...KAWWWpuuupppWABK",
    "...KWWWWpuuupppWAK.",
    "..KAWWWWuuuupppWAK.",
    "..KAWWWpuuuppppAAK.",
    "..KWWWWuuuupppWABK.",
    ".KAWWWpuuuppppWAK..",
    ".KAWWWpuuupppWAAK..",
    ".KWWWWuuuupppWABK..",
    ".KWWWWuuuppppAAK...",
    ".KWWWpuuppppWABK...",
    "KAWWWpuupppWAAK....",
    "KAWWWpuppppWABK....",
    "KAWWWpppppWABK.....",
    "KAWWWppppWAABK.....",
    "KAWWWWppWAABK......",
    "KBWWWWWWAABK.......",
    "KBAWWWWAABBK.......",
    "KBAAAAAABBK........",
    "KBBAAAABBK.........",
    ".KBBBBBBK..........",
    ".KBBBBBK...........",
    "..KKKKK............"
  ] };
  const bun = { x: -2, y: 16, rows: [
    "................................KKKKKKKKKKK.................",
    ".............................KKKBBBBBBBBBBBKKK..............",
    "...........................KKBBBWWWWWWWWWWWBBBKK............",
    ".........................KKBBWWWWWWWWWWWWWWWWWBBKK..........",
    "........................KBBWWWWWWWWWWWWWWWWWWWWWBBK.........",
    ".......................KBWWWWWWWWWWWWWWWWWWWWWWWWCBK........",
    "......................KBWWWWWWWWWWWWWWWWWWWWWWWWWWCBK.......",
    ".....................KBWWWWWWWWWWWWWWWWWWWWWWWWWWWCCBK......",
    "....................KBWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCBK.....",
    "...................KBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCABK....",
    "..................KBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCABK...",
    "..................KBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCABK...",
    "..................KBWWWWCCWWWWWWWWWWWWWWWWWWWWWWWWWCCCABK...",
    "................KKBWWWCCCCCCWWWWWWWWWWWWWWWWWWWWWWKKKCAABK..",
    "...............KBBBWCCCCCCCCCCWWWWWWWWCWWWWWWWWWWKKWWKAABK..",
    ".............KKBCCBWCCCCCCCCCCCCWWKKKWWWWWWWWWWWWKKWWKWWBK..",
    "............KBBCWWBWWCCCCCCCCCWWWKKWWKWWWWWWWWWWWKKKKKWWWBK.",
    "...........KBCWWWWBWWCCCCCCCWWWWWKKWWKWWWWWWWWWWWKHHHKWWWBK.",
    "..........KBCWWWWWBWWCCCCCCWWWWWWKKKKKWWWWWWWWWWWWKKKWWWWWBK",
    ".....KKKKKBCCWWWWWBWWCCCCCWWWWWWWKHHHKWWWWWWWWWWWWWpppppWWBK",
    "....KWWWWBCCWWWWWWBWWWCCCCWWWWWWWWKKKWWWWWWWWWWWWWWpppppWWBK",
    "...KWWWWWBCCWWWWWWBCWWCCCWWWWWWWWWWWWWWWWWWWWWWWWWWpppppWWBK",
    "..KWWWWWBCCCWWWWWWWBWWCCWWWpppppppWWWWWWWWWWWSWWWWWWWWWWWWBK",
    ".KWWWWWWBCCWWWWWWWWBCWWWWWWpppppppWWWWWWWWWWWSWWWSWWWWWWWBK.",
    "KWWWWWWWBCWWWWWWWWWBACCWWWWpppppppWWWWWWSWWSSWSSSWWWWWWWWBK.",
    "KWWWWWWBCCWWWWWWWWWWBCCCCCWWWWWWWWWWWWWWWSSWWWWWWWWWWWWWCBK.",
    "KWWWWWWBCWWWWWWWWWWWWBCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWCCBK..",
    "KWWWWWWBCWWWWWWWWWWWWWBACCCCWWWWWWWWWWWWWWWWWCCWWWWWCCCCBK..",
    "KWWWWWWBCWWWWWWWWWWWWWWBAAACCCWWWWWWWWWWWWWCCCCCCCCCCCCBK...",
    "KCWWWWWBCWWWWWWWWWWWWWWCBAAAAACCCWWWWWWWCCCCCCCCCCCCCBBK....",
    "KACCWWCCBWWWWWWWWWWWWWCCCBBSAAACCCCCCCCCCCCCCCCCCCCCBKK.....",
    ".KCCCCCCBCWWWWWWWWWWWCCCCABBBSSSSSCCCCCCCCCCCCCCCBBBK.......",
    "..KACCCCBCCWWWWWWWWCCCCCAABSCBBBSSSSSSCCCCCCCBBBBKKK........",
    "...KAAAAABCCCCCCCCCCCCCAAABSCWWWBBBBBBBBBBBBBAASBK..........",
    "....KSSSSBACCCCCCCCCBBBBBBBSWWWWWWCAASBSWWWWWWWSBK..........",
    ".....KKKKKBAACCCCBBBWWWWWWBCWWWWWWCAASBSWWWWWWWWCBK.........",
    "..........KBAAABBWWWWWWWWWBCWWWWWWCAASBWWWWWWWWWCABK........",
    "...........KBSBCWWWWWWWWWBSCWWWWWWWWASBWWWWWWWWCCABK........",
    "............KBCWWWWWWWWWWBSCWWWWWWWWWCBWWWWWWWWCCABK........",
    "............KBCCWWWWWWWWCBSCWWWWWWWWWCBWWWWWWCACASBK........",
    "............KBSCCCCCCCCCCBSWWWWWWWWWWCBCCCCCCCAASSBK........",
    ".............KBSSCCCCCCCSBSWWWWWWWAWCCABAAAAAAASSBK.........",
    "..............KBBSSSSSSSSSBCWWWWWWACCAASBBSSSSABBK..........",
    "...............KKBBBBBBBBBBSCCCCCCCAASSBKKBBBBBKK...........",
    ".................KKKBBBBBBBBSAAAAAAASSBK..KKKKK.............",
    "....................KKKKKKKKBBSSSSSSBBK.....................",
    "............................KKBBBBBBKK......................",
    "..............................KKKKKK........................"
  ] };
  const near = { x: 9, y: -1, rows: [
    "....KKKKK..............",
    "...KWWWWWKK............",
    "..KCWWWWWWWK...........",
    ".KCWWWWWWWWWK..........",
    ".KCWWWWWWWWWWK.........",
    ".KCWWWWWWWWWWWK........",
    ".KCWWWWpupWWWWWK.......",
    "KBCWWWppuupWWWWK.......",
    "KBCWWWppuuupWWWWK......",
    "KBCWWWppuuuupWWWWK.....",
    ".KCWWWppuuuuppWWWK.....",
    ".KCWWWppuuuuuppWWWK....",
    ".KBWWWWppuuuuppWWWK....",
    ".KBCWWWppuuuuuppWWWK...",
    ".KBCWWWpppuuuuupWWWK...",
    "..KCWWWpppuuuuuppWWCK..",
    "..KBCWWWppuuuuuppWWWK..",
    "..KBCWWWpppuuuuuppWWK..",
    "...KBCWWWpppuuuuppWWBK.",
    "...KBCWWWpppuuuuupWWCK.",
    "....KBAWWWpppuuuupWWCK.",
    "....KBCAWWpppuuuuppWCK.",
    ".....KBAWWWpppuuuppWCK.",
    "......KBAWWWpppuuppWCBK",
    "......KBCAWWWpppuppWCBK",
    ".......KBCAWWWpppppWCBK",
    "........KBACWWWpppWCCK.",
    ".........KBAACWWWWWCCK.",
    "..........KBCAACCCCCBK.",
    "...........KBBCAACCBBK.",
    "............KBBBBBBBK..",
    ".............KKBBBBK...",
    "...............KKKK...."
  ] };
  const nose = { x: 41, y: 36, rows: [
    "MppMM",
    ".MpM.",
    "..M.."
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 68;
    const a=pulse(t,6,12,14,24),b=pulse(t,24,29,32,44);
    turn(far,34,25,.33*b*180/Math.PI,0,0,true);
    paint(bun);
    turn(near,26,26,(-.37*a+.1*b)*180/Math.PI,0,1,true);
    const sniff=t%17;
    paint(nose,0,sniff===2||sniff===5?-1:0);
    return canvas;
  };
})();
return rabbit_plain_iso;
},
function(){
const horse_iso = (() => {
  // 馬　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", W: "#fffefd",
    P: "#ff8980", O: "#c66f35", H: "#703329", q: "#23151b",
    w: "#b4734b", T: "#ea9647", F: "#fff2ce", I: "#e6a05d",
    J: "#a04b2c", j: "#351b28"
  };
  const tail = { x: 2, y: 22, rows: [
    ".........KKK.......",
    ".......KKjjjKK.....",
    ".....KKjjjjjjjKK...",
    "....KjjjjHHHHjjjKK.",
    "....KjHHHJJJJHHHjjK",
    "...KjjHJJOHHHHHjjjK",
    "...KjHJOOHHHHHjjjjK",
    "...KjHJHHHHHjjjjjjK",
    "..KjjHJHHHHHjjjjjjK",
    "..KjHJHHHHHHjjjKKK.",
    ".KjjHJHjHHHHjKK....",
    ".KjjHJHjHHHjjK.....",
    ".KjjHHHjHHHjjK.....",
    ".KjjHHJHjHHjjK.....",
    ".KjjjHJHjHHjjK.....",
    "..KjjHJHjHHjjK.....",
    "..KjjHJHjHjjjK.....",
    "..KjjHJHjHjjjK.....",
    "..KjjHJHjHjjK......",
    "..KjjHJjHjjjK......",
    "..KjHJHjHjjK.......",
    "..KjHJHjjjjK.......",
    ".KjjJHHjjjK........",
    ".KjjHHjjjK.........",
    ".KjHHjjjjK.........",
    ".KjHjjjjK..........",
    "KjjjjjjK...........",
    "KjjjjKK............",
    "KjjKK..............",
    ".KK................"
  ] };
  const body = { x: 4, y: 4, rows: [
    ".................................KKKKKKK.........",
    "...............................KKjjjjjjjK........",
    "..............................KjjjjjjjjjjK.......",
    "............................KKjjjjjHHjjjjK.......",
    "...........................KjjjjjHHHjjjjjK.......",
    "..........................KjjjjHHHHHjjjjjjK......",
    ".........................KjjjHHHHJHjjjjjjjK......",
    "........................KjjjHHHJJHHjjjjjjjK......",
    ".......................KjjjHHJJHHHjjjjjjjHK......",
    ".......................KjjjHJHHHHjjjjjjjHHHK.....",
    "......................KjjjHJHHHHHjjjjjjHHHHK.....",
    ".....................KjjjHJHHHHHjjjjjHHHHHHK.....",
    "......................KjjJjHHHHHjjjjJJJJHHHK.....",
    "......................KjjjHHHHHjjjjJJJJJHHHK.....",
    ".................KKKKKjjjHHHHHHjjjOJJJJJHHHK.....",
    ".............KKKKJOOOJjjjHHHHHjjjOJJJJJJHHK......",
    "..........KKKOOOOOOOOjjjHHHHHHjjjOJJJJJJHHK......",
    ".........KJOOOOOOOOOjjjHHHHHjjjjjOJJJJJJHHK......",
    "........KOOOTTTTTTTjjjjHHHjjjjjjjJJJJJJJHHK......",
    ".......KOOOTOOOOOOOjjjHHjjjjjjjjOJJJJJJJHHK......",
    "......KOOTTOOOOOOOjjjjjjjjjjjjjjOJJJJJJJHHKKK....",
    ".....KOOTOOOOOOOOOOjjJHjjjjjjjjOJJJJJJJJHHKKKK...",
    ".....KOOOOOOOOOOOOOOJJjjjjjjjOOOJJJJJJJHHHHHHKK..",
    ".....KOOOOOOOOOOOOOOJJjjjjjOOOOOJJJJJJJHHHJJHHKK.",
    "....KOOOOOOOOOOOOOOOJJJjjOOOOOOJJJJJJJJHHHJJHHjKK",
    "....KOOOOOOOOOOOOOOJJJJJJOOOOOOJJJJJJJJHHHJJHHjKK",
    "...KKOOOOOOOOOOOOOOJJJJJJOOOOOOJJJJJJJJHHHJJHHjKK",
    "...KKOOOOOOOOOOOOOJJJJJHJOOOOOOOJJJJJJJHHHHJHHjKK",
    "...KKOOOOOOOOOOOOJJJJJJHJJOOOOOOJJJJJJJHHHHJHHjKK",
    "...KKJOOOOOOOOOOJJJJJJJHHHOOOOOOJJJJJJJHHHHHHjjKK",
    "..KKjJJJJJJOOOOJJJJJJJHHJHOOOOOOJJJJJJJHHHHHHjKK.",
    "..KKjJJJJJJJJJJJJJJJJHHJJHHOOOOOOJJJJJJHHHHHHjKK.",
    "..KKJJJJJJJJJJJHJJJJJHHJJJHOOOOOOJJJJJHHHHHHHjKK.",
    ".KKjJJJJJJJJJJJHJJJJHHHHHHHJOOOOJJJJJJHHHHjHHjKK.",
    ".KKjJJJJJJJJJJHJJJHHHHHHHHHHJOJOJJJJJHHHHjJHHjKK.",
    ".KKjJJJJJJJJJJHJJHHHHHHHHHHHJJJJJJJJJHHHjJHHjjKK.",
    ".KKJJJJJJJJJJHJHHHHHHHHHHHHHJJJJJJJJHHHjJJHHjKK..",
    "KKjJJJJJJJJJHHHHHHjjjjjHHHHHHJJJJJJJHHjJJJHHjKK..",
    "KKjJJJJJJJJKHKKKjJJJHjjjjjjHHJJJJJJHHHjIIIHHjKK..",
    "KKjJJJJJJKKHK.KKjJJJHHjKKKKHHHJHHHHHHKIIIIIHjKK..",
    "KKjJJJJIHKKK..KKjJJJJHHKKKKHJJJHHjKKKKIIIIIHjKK..",
    "KKjJIIIIIjKK..KKjJJJJHHjKKKHJJJHHjKKKHIIIIIHjKK..",
    "KKjjIIIIIjKK..KKjjJJJHHjKKKHJJJHHjKKKHIIIIIHjKK..",
    ".KKHIIIIIHKK...KKjjjjjjjKKKjJJJHHjKKKHIIIIIIjKK..",
    ".KKHIIIIIHKK...KKjDDBBDjjKKjJJJHHjKKKHIIIIIIjKK..",
    ".KKHIIIIIIKK...KKjjjjjjDjKKjJJJHHjKKKKHIIIIIHKK..",
    ".KKHIIIIIIKK...KKjjjjjjjDjKjJJJHHjKKKKHIIIIIHKK..",
    ".KKjHIIIIIHKK..KKjjjjjjjjjKjJJJHHjKKKKjjjjjjjKK..",
    ".KKjHIIIIIHKK..KKjjjjjjjjKKjJJJHHjKKKKjDDBBDjjKK.",
    "..KKjjjjjjjKK...KKKKKKKKKKKjJJJHHjKKKKjjjjjjDjKK.",
    "..KKjDDBBDjjKK...KKKKKKKKKKjJJJHHjKKKKjjjjjjjDjKK",
    "..KKjjjjjjDjKK...........KKjJJJHHjKKKKjjjjjjjjjKK",
    "..KKjjjjjjjDjKK..........KKjJJJHHjKKKKjjjjjjjjKK.",
    "..KKjjjjjjjjjKK..........KKjjjjjjjKK.KKKKKKKKKK..",
    "..KKjjjjjjjjKK...........KKjDDBBDjjKK.KKKKKKKK...",
    "...KKKKKKKKKK............KKjjjjjjDjKK............",
    "....KKKKKKKK.............KKjjjjjjjDjKK...........",
    ".........................KKjjjjjjjjjKK...........",
    ".........................KKjjjjjjjjKK............",
    "..........................KKKKKKKKKK.............",
    "...........................KKKKKKKK.............."
  ] };
  const head = { x: 29, y: 0, rows: [
    "......................KK...........",
    "..K.................KKjjK..........",
    ".KjKK..............KjjjjK..........",
    ".KjjjK.............KjjjjK..........",
    ".KjjjjK...........KjjjJjK..........",
    ".KjJjjjK..........KjjJJjK..........",
    "KjjJJjjjK..KKK...KjjjJJjK..........",
    "KjjJPJjjjKKjjjKKKKjjJJJjK..........",
    "KjjjPPJjjKjjjjjjjjjjJJJjK..........",
    "KjjjJPPJjjjjHHHjjjjjJJJjK..........",
    "KjjjJPPjjjHHjjjHHHjjjjjK...........",
    ".KjjJJjjHHjjjjjjjjjjjjjjK..........",
    ".KjjjjjjjjjjjjjjjjjWFFJJK..........",
    ".KjjjJjjjjjjjOOjjjjjFFJJJK.........",
    "..KjjJJjjjjjOHHJFFjjFFOJJK.........",
    "..KjjjjjjjHHHOJHHFFWFFOOJHK........",
    "..KJOOOOOjOOqqqJJFFWFFOOOJK........",
    "..KJOOOOOOOqqWWqJFFWFFOOOJJK.......",
    "..KJOOOOOOOqqWWqJJFFWFFOOOJK.......",
    "..KJJOOOOOOqqqqqJJFFFWFOOOJJK......",
    "..KJJJJOOOOqJJJqJJFFFFjjjOOJK......",
    "..KJJJJJJJJJqqqJJJOFjjIIIjjjJK.....",
    "..KJJJJJJJJJJJJJJJjjIIIIIIIIjjK....",
    "..KJJJJJJJJJJJJJJjHIIIIIIIIIIIjK...",
    "...KJJJJJPJJJJJJjHwIIIIIIIIIjIIjK..",
    "...KJJJJJJPPPPJjHHwIIIIIIIIjjjIIjK.",
    "....KJJJJJJJJJJjHHwwIIIIIIIjjjIIjK.",
    ".....KHJJJJJJJJjHHwwwIIIIIIjjjIHwjK",
    "......KHHHJJJHHjHHHwwwwIIIIIjIIwwjK",
    ".......KKHHHHHHHjHjwwwwwwwIIIwwwwjK",
    ".........KKKHHHHjHHjjwwwwwwwwwwwwjK",
    "............KKKKKjHHHjjjjwwwwjjwHjK",
    ".................KjHHHHwwjjjjwwHjK.",
    "..................KjHHHHHHHHHHHjK..",
    "...................KjjjHHHHHHjjK...",
    "....................KKKjjjjjjKK....",
    ".......................KKKKKK......"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 8, 1, 1);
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
    const t = frame % 72;
    const swish=pulse(t,7,16,24,36),dip=pulse(t,32,45,49,65);
    bend(tail,(j,y)=>-Math.max(0,y-30)*.13*(1-swish)+(.17*(y-25)*Math.sin(t*Math.PI/8+j*.09)-2)*swish);
    paint(body);
    turn(head,38,18,.29*dip*180/Math.PI,-3,Math.round(2*dip),true);
    return canvas;
  };
})();
return horse_iso;
},
function(){
const cow_iso = (() => {
  // 牛　68コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    H: "#733828", m: "#981859", p: "#ff90b5", u: "#ffcedc",
    F: "#fff2ce", I: "#ffdf9e", j: "#482333", r: "#de4180"
  };
  const tail = { x: -2, y: 17, rows: [
    "...............KKKK.",
    "...........KKKKDDDDK",
    ".........KKDDDDCCCDK",
    "........KDDCCCCDDDDK",
    ".......KDDCDDDDDDKK.",
    ".......KDCDDDKKKK...",
    "......KDCDDKK.......",
    "......KCDDDK........",
    ".....KDCDDK.........",
    ".....KDCDDK.........",
    ".....KDCDK..........",
    ".....KDCDK..........",
    ".....KCDDK..........",
    ".....KCDDK..........",
    "....KDCDDK..........",
    "....KDDDDK..........",
    "....KDDDDK..........",
    "....KDDDDK..........",
    "...KDDBDDDK.........",
    "..KDDBDDDDK.........",
    "..KDDBDDDDK.........",
    ".KDDBDDDDDK.........",
    ".KDDBDDDDK..........",
    ".KDBDDDDDK..........",
    ".KDDDDDDDK..........",
    "KDDDDDDDK...........",
    "KDDDDDDK............",
    "KDDDDDK.............",
    "KDKDDK..............",
    ".KKDK...............",
    "...K................"
  ] };
  const cow = { x: 4, y: -2, rows: [
    "..............................................K..........",
    ".............................................KKK.........",
    "............................................KKIKK........",
    "............................................KKIIKK.......",
    "....................K.......................KKIIIKK......",
    "...................KKK......................KKIWIIKK.....",
    "..................KKDKK.....................KKIWIIIKK....",
    ".................KKDIDKKK........KKKKK.KK...KKIIWIIKK....",
    ".................KKDIIDKKKKKKKKKKKKKKKKKKKKKKKIIWIIKK....",
    ".................KKDIFIDDKKKKKKKKCCCCCKDDKKKKIIIWIIKK....",
    ".................KKDIIFFIDDDDCCWWWWCCCCDDDDDKIIWIIIKK....",
    ".................KKDIIIFFFIIIDDDWWWWWCCDDDDDDKWIIIIKK....",
    ".................KKDIIIFFFFFFFIIDDWWWWWWDDDDDDKIIIDKKKK..",
    ".................KKDIIIIFFFFFFIIDDDDWWWWDDDDDDDKIDDDDKKK.",
    ".............KKKKKKKDIIIIIIFFFIIDBBDWWWWDDDDDDDDKDDppDDKK",
    "..........KKKDDDDDDKKDIIIIIIIIIIDBDDWWWWWDDDDDDDDKppDDDKK",
    "........KKDDDWWKKKKDDDDDIIIIIIIIDDDDWWWWWWDDDDDDDDKpDDKK.",
    ".......KDDCWWDKDDDDDDDDDDIIIIDDDDDDDWWWWWWWWDDDWASKDDDKK.",
    ".....KKDCWWDDKDDDDDDDDDDDDDDDBKKKKDDWWWWWWWWWWWWWSSKDKK..",
    "....KDDCCDDBKDDDDDpppDDDDDDDDKDDDDDDDWWWWWWWWKKKWWSKDKK..",
    "...KDCCCDBBKDDDppppppppDDDDDDDKKKDDDDWWWWWWWKKWWKWSKKK...",
    "...KDCCBBBBKDDDDpppppppppDDDDKKWWKDDDDWWWWWWKKWWKWSBKK...",
    "..KDCCBBBBBBKDDDppppppppDDDDDKKWWKDDDDWWWWWWKKKKKWSBKK...",
    ".KDACDBBBBBBKDDDDpppppppDDDDDKKKKKDDDDDWWWWWKHHHKWSBKK...",
    ".KDADBBBBBBBBKDDDppppppDDDDDDKHHHKDDDDWWWWWWWKKKWWWBKK...",
    ".KDADBBBBBBDDKDDDDDpppDDDDDDDDKKKDDDDDWWWWWWWWWWWWWBKK...",
    "KDADBBBBBBDDDDKDDDDDDDDDDDDDDDDDDDDDDWWWWWWWWWWWWWWBKK...",
    "KDADBBBBBBDDDDDKKDDDDDDDDDDDDDDDDDDDWWWWWWWWWWWWWWWBKK...",
    "KDDBBBBBBBDDDDDDDKKDDACDDDDDDDDDDDDDWWWWWWWWWWWWWWWKK....",
    "KDDDDBBBBDDDDDDDDDDKAAACDDDDDDDDDDDWWWWWWWWWWWWWWWWKK....",
    "KDDDDDDBBDDDDDDDDDWKSAAADDDDDDDDWWWWWWWWWWWWWWWWWWBKK....",
    "KDDDDDDDDDDDDDDDDDWWKAAAADDDWWWWWWWWWWWWWWWWWWWWBBKK.....",
    "KDDDDDDDDDDDDDDDDDCCKSAAAAWWWWWWWWWWWWWWWWWWWWBBBBKK.....",
    "KDDDDDDDDDDDDDDDDDCCCKSSAAAAAWWWWWWWWWWWWWWWBBBBBKK......",
    "KDDDDDDDDDDDDDDDDACCCCKSSSSSAAASSWWWWWWWWWBBBBBBKK.......",
    "KDDDDDDDDDDDDDDDDACCCCDKSSSSSSSSSSSSSWWWBBBBBBBKKK.......",
    ".KDDDDDDDDDDDDDDACCCCCCDKBSSSSSSSSSSSBBBBBBBBBKDKK.......",
    ".KDDDDDDDDDDDDDAAACCCCCDDKKBBBBBBBBBBBBBBBBBKKBDKK.......",
    "..KDDDDDDDDDDDAAAAAAAAADDDDKKBBBBBBBBBBBBBKKSDBDKK.......",
    "..KDDDDDDDDCCAAAAAAAAAADDDDDDKKKKBBBBBKKKKSSDBBDKK.......",
    "..KKDDDCCCCCCSAAAAAAAAADDDDDDDDDDKKKKKDDDSSSDBBDKK.......",
    "..KDCCCCCCCCSASSSAAAAAADDDDDDDDDDDDDDDDDDSSBDBBDKK.......",
    "..KDCCCCCCCCASSSSSSSSAADDDDDDDDDDDDDDDDDSSSDABBDKK.......",
    "..KKDCCCCCCBBBSSSSSSSSSSDDDDDDDDDDDDDDDSSBDCABBDKK.......",
    "..KKDCCCCCCDBBBBSSSSSSSSSDDDDDDDDDDDDDDSBBDCABBDKK.......",
    "..KKDCCCDDDADDBBBBBBSSSSSDDDDDDDDDDDDDBBDDCCABBDKK.......",
    "..KKSDDDWCAAKpDDBBBBBBBBBBDDDDDDDDDDDBBDACCCABBDKK.......",
    "..KKSCWWWCAASKrpDDBBBBBBBBBDDDDDDDDDBDDDACCCABBDKK.......",
    "..KKSCWWWCAASKKrppDDDDBBBBBBDDDDDDDDDKKDACCCABBDKK.......",
    "..KKSCWWWCAASKKKpppjjKDDDDDDDDDDDDSKKKKDACCCABBDKK.......",
    "..KKSCCCCCAASKKKpppKKDKKDKSCDDDDAASKKKKDAAAAABBDKK.......",
    "..KKDDDDDDDDDKKKKKKDDDKDDKSCWDWCAASKKKKDDDDDDDDDKK.......",
    "..KKDDDDDDDDDKKKKDDDDDKDDKSCWWWCAASKKKKDDDDDDDDDKK.......",
    "..KKDBBBBBBDDDKKKDDDDDKDKKSCWWWCAASKKKKDBBBBBBDDDKK......",
    "..KKDDDDDDDBDDKKKKKKKKKKKKSCWWWCAASKKKKDDDDDDDBDDKK......",
    "..KKDDDDDDKDDDKK.KKKKKKKKKSCCCCCAASKKKKDDDDDDKDDDKK......",
    "...KKDDDDDKDDKK.........KKDDDDDDDDDKK.KKDDDDDKDDKK.......",
    "...KKDDDDDKDKK..........KKDDDDDDDDDKK.KKDDDDDKDKK........",
    "....KKKKKKKKK...........KKDBBBBBBDDDKK.KKKKKKKKK.........",
    ".....KKKKKKK............KKDDDDDDDBDDKK..KKKKKKK..........",
    "........................KKDDDDDDKDDDKK...................",
    ".........................KKDDDDDKDDKK....................",
    ".........................KKDDDDDKDKK.....................",
    "..........................KKKKKKKKK......................",
    "...........................KKKKKKK......................."
  ] };
  const jaw = { x: 33, y: 23, rows: [
    ".............KKK.............",
    ".........KKKKmmmKKKKK........",
    ".......KKmmmmpppmmmmmKKK.....",
    ".....KKmmuppuuuuuuuppmmmK....",
    "....KmmppuuuWWWWWuuuuuppmK...",
    "...KmpppuWWWuuuuuuuuuuuppmK..",
    "..KmpppuuuuuuuuuuuuuuHHuppmK.",
    "..KmppuuuHHHuuuuuuuuHHHHuppmK",
    ".KmpppuuHHHHuuuuuuuHHHHHuppmK",
    ".KmpppuuHHHHHuuuuuuHHHHuuppmK",
    "KmpppppuuHHHHuuuuuuuHHuupppmK",
    "KmppppppuHHHuuuuuuuuuuuppppmK",
    "KmpppppppuuuuuuuuuuuuuppppmmK",
    ".KmpppppppppuuuuuuuppppppmmK.",
    ".KmppppppppppppppppppMppmmmK.",
    "..KmppppppMMpppppMMMMrmmmmK..",
    "..KmrpppppppMMMMMrrrrmmmmmK..",
    "...KmrrrrpprrrrrrrrmmmmmmK...",
    "....KmmrrrrrrrrrmmmmmmmmK....",
    ".....KKmmmmmmmmmmmmmmmKK.....",
    ".......KKmmmmmmmmmmmKK.......",
    ".........KKKKmmmKKKK.........",
    ".............KKK............."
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
    const t = frame % 68;
    const wave=pulse(t,32,42,49,64),chew=t<42?Math.sin(t*Math.PI/7):0;
    turn(tail,10,22,.2*wave*180/Math.PI,2,0,true);
    paint(cow);
    paint(jaw,-2+Math.round(chew),Math.round(1-Math.abs(chew)));
    return canvas;
  };
})();
return cow_iso;
},
function(){
const pig_iso = (() => {
  // 豚　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", W: "#fffefd",
    M: "#7e1933", P: "#ff82a0", H: "#733828", m: "#933154",
    p: "#ffa4b6", u: "#ffe1dc", r: "#e8597f"
  };
  const curl = { x: -1, y: 5, rows: [
    "...KKK................",
    "..KmmmK...............",
    ".KmmPmK...............",
    ".KmPmmKKKKK...........",
    "KmmpmKKmmmmKKK........",
    "KmPpmKmmmmmmmmK.......",
    "KmPpKmmmPPmmmmK.......",
    "KmpmmmmPmmPPmmmK......",
    "KmpmmmPmKKKPmmmK......",
    "KmPpmmPK..KKPmmK......",
    "KmmpmmPmKKmmPmmK......",
    ".KmmPmmPmmPPmmmK......",
    "..KmmPPPPPmmmmK.......",
    "...KmmmPpmmmKK........",
    "....KmmmPpmK..........",
    ".....KmmmPpmKKK.......",
    "......KmmmmppppKKKKK..",
    ".......KKmmmmPPpppppK.",
    ".........KmmmmmmmPPPmK",
    "..........KKmmmmmmmmmK",
    "............KKKKmmmmmK",
    "................KKKKK."
  ] };
  const pig = { x: 6, y: -1, rows: [
    "..............................................K.....",
    "............................................KKKKK...",
    "...........KKKK............................KKKmKKK..",
    "..........KmmmmKKKKK......................KKmmmmmKK.",
    ".........KmmmmmmmmmmK...................KKKmmmprmKK.",
    "........KmmMMMMmmmmmmKK................KKKmmmpprmKK.",
    "........KmmrpppMMMMMmmmK..............KKmmmmpprrmKK.",
    ".......KmmMrpppppppMMmmmK...KKKKKKKKKKKmmmmppprrmKK.",
    ".......KmmMMrppppppppMMmmKKKmmmmmmmmmKmmmppppprrmKK.",
    ".......KmmMMrppppppppppMmmmmpppppppppmmmpppppprrmmKK",
    "........KmmMrppppppppppppmmppppppppppppPmmppprrrmmKK",
    "........KmmMrrrpppppppppppMmppppppppppppPPmpprrrmmKK",
    "........KmmMMrrrrppppppppppMmuuuuuuuuppppPPmmrrrmmKK",
    ".......KKpmmMrrrrrrrpppppppMmuuWWWWWWWuupppPrmrrmmKK",
    "......KpppmmMrrrrPrrrrrpppppmuuuuuuuuuWWuuppPrmrmmKK",
    ".....KppppmmMMrrrrPrrrrrrrppmuuuuuuuuuuuWuuppPmrmmKK",
    "....KppppuummMMrrrrPPrrPrMmmuuuuuuuuuuuuuuuupprmmKK.",
    "...KppppuWWmmMMMMrrrrPPrrMmuuuuuuuuuuuuuuuuuppprmKK.",
    "...KpppuuuuummMMMMrrrrrrMmpuuuuuuuuuuuuuuuuKKKppmK..",
    "..KppppuuuuuummmMMMMMMMMMmpppuuuuuuuuuuuuuKKWWKprmK.",
    "..KppppuuuuuuummmMMMMMMmmpppppppuuuuuuuuupKKWWKppmK.",
    ".KpppppppuuuuumppmmMMmmpppKKKpppppppppppppKKKKKppmmK",
    ".KppppppppppppmppppmmppppKKWWKppppppppppppKHHHKpppmK",
    ".KppppppppppppmppppppppppKKWWKpppppppppppppKKKppppmK",
    "KPPpppppppppppmppppppppppKKKKKppppppppppppppppppppmK",
    "KPPpppppppppppmppppppppppKHHHKppppppppppppppppppppmK",
    "KPPpppppppppppmpppppppppppKKKppppppppppppppppPPPPpmK",
    "KPPPppppppppppmppppppppppppppppppppppppppppppPPPPpmK",
    "KPPPPpppppppppmPppppppppppppppppppppppppppppppppppmK",
    "KPPPPPppppppppmPppppPPPPPPPppppppppppppppppppppppmmK",
    ".KPPPPPpppppppmPPpppPPPPPPPppppppppppppppppppppppmmK",
    ".KPPPPPPPpppppmPPPppPPPPPPPpppppppppppppppppppppmmmK",
    ".KrPPPPppppppppmPPPpppppppppppppppppppppppppppppmmK.",
    "..KPppppppppppPmPPPPpppppppppppppppppppppppppppmmmK.",
    "..KPpppppppppppPmPPPPpppppppppppppppppppppppppmmmK..",
    "..KPpppppppppppPmrPPPPpppppppppppppppppppppppmmmmK..",
    "..KPpppppppppppprmrPPPPpppppppppppppppppppppmmmmK...",
    "...KPppppppppppprPmrrrPPpppppppppppppppppppmmmmK....",
    "...KPppppppppppPrPmrrrrrrrpppppppppppppppmmmmmmK....",
    "...KPpppppppppprPPPmmrrrrrrrrpppppmmppmmmmmmmmK.....",
    "...KKPpppppppprrrPPPmmrrrrrrrrrrrrmmmmmmmmmmmKK.....",
    "...KKpPppppppprrrrrrrrmmmmmrrmmmmmmmmmmmmmmrmKK.....",
    "...KKpppppppprrrrrrrrrrmmmmmmmmmmmmmmmmmmmrrmKK.....",
    "...KKmPpppppprrrrrrrrrrrrmmmmmmmmmmmmmmmmPrrmKK.....",
    "...KKmPpppPrmmmrrrrrrrrrrrrrmmmmmmmmmmmmpPrrmKK.....",
    "...KKmPpppPrrmmmmmmrrrrrrrrrrrrmmmmmmmpppPrrmKK.....",
    "...KKmPpppPrrmKDmmmmmmmmmmmmmmmmmmmmmPpppPrrmKK.....",
    "...KKmPppDDDDmKDDBmmmmmmmmmmmmmmmmKKmPpppPrrmKK.....",
    "...KKDDDDDDDDDKKDBBBBDKmmmmmmmPrrmKKmPpppPrrmKK.....",
    "...KKDDBBBBDDDDKDDDDDDKDKmPpppPrrmKKmPppDDDDmKK.....",
    "....KKDBBBBDKDDKDDDDDDKDKmPpppPrrmKKDDDDDDDDDKK.....",
    "....KKDDDDDDKDDDKKKKKKKKKmPpppPrrmKKDDBBBBDDDDKK....",
    "....KKDDDDDDKDDKKKKKKKKKKmPpppPrrmKKKDBBBBDKDDKK....",
    ".....KKKKKKKKKKK.......KKmPpppPrrmKKKDDDDDDKDDDKK...",
    "......KKKKKKKKK........KKmPppDDDDmKKKDDDDDDKDDKK....",
    ".......................KKDDDDDDDDDKKKKKKKKKKKKK.....",
    ".......................KKDDBBBBDDDDKKKKKKKKKKK......",
    "........................KKDBBBBDKDDKK...............",
    "........................KKDDDDDDKDDDKK..............",
    "........................KKDDDDDDKDDKK...............",
    ".........................KKKKKKKKKKK................",
    "..........................KKKKKKKKK................."
  ] };
  const nose = { x: 35, y: 21, rows: [
    "...........KKKKKKKKKKKK.......",
    "........KKKmmmmmmmmmmmmKK.....",
    "......KKmmmrrruuWWWuuuummKK...",
    ".....KmmrrrPuWWWuuuuuuuuummK..",
    "....KmrrrPpWWuuuuuuuuumuuupmK.",
    "...KmrrrPpWummmuuuuuummmuupmK.",
    "..KmrrrPpuummmmmuuuummmmmuupmK",
    ".KmrrrPPpuummmmmuuuummmmmuppmK",
    "KmrrrPPpuuummmmmuuuummmmmuppmK",
    "KmrrrPPppuummmmmuuuuummmuppPmK",
    "KmrrrPPppuummmmmuuuuuumupppPmK",
    "KmrrrPPPppuummmuuuuuuuupppPmK.",
    "KmrrrPPPppppuuuuuuuuuppppPmK..",
    ".KmrrrPPPPpppppppppppppPPmK...",
    "..KmrrrPPPPPppppppppPPPPmK....",
    "...KmrrrPPPPPPPPPPPPPPmmK.....",
    "....KmmrrrrPPPPPPPPmmmKK......",
    ".....KKmmmmmmmmmmmmKKK........",
    ".......KKKKKKKKKKKK..........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 10, 1, 1);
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
    const t = frame % 56;
    const sniff=pulse(t,4,7,10,14)+pulse(t,16,20,21,28);
    const curlUp=pulse(t,18,27,37,52);
    turn(curl,12,23,(-.26*curlUp+.08*Math.sin(t*Math.PI/7))*180/Math.PI,1,1,true);
    paint(pig);
    turn(nose,39,29,-.12*sniff*180/Math.PI,-4,4-Math.round(sniff),true);
    return canvas;
  };
})();
return pig_iso;
},
function(){
const sheep_iso = (() => {
  // 羊　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#75647c", S: "#9b8490",
    A: "#cdb8af", C: "#f2e1cb", W: "#fffdf4", P: "#ff8980",
    O: "#ca7026", H: "#733828", s: "#f39964", T: "#e5ad76",
    F: "#fff2ce", I: "#ffdf9e", J: "#aa5128"
  };
  const hooves = { x: 7, y: 27, rows: [
    "...KKK........KKK.........KKK........KKK.....",
    "..KTJJK......KOJJK.......KTJJK......KOJJK....",
    ".KTTTJJK....KOOOJJK.....KTTTJJK....KOOOJJK...",
    "KOTTTOJHK..KOOOOOJHK...KOTTTOJHK..KOOOOOJHK..",
    "KOTTTOJHK..KOOOOOJHK...KOTTTOJHK..KOOOOOJHK..",
    "KOTTTOJHK..KOOOOOJHK...KOTTTOJHK..KOOOOOJHK..",
    "KOTTTOJHK..KOOOOOJHK...KOTTTOJHK..KOOOOOJHK..",
    "KOTTTOJHK..KOOOOOJHK...KOTTTOJHK..KOOOOOJHK..",
    "KOTTTOJHK..KOOOOOJHK...KOTTTOJHK..KOOOOOJHK..",
    "KOTTTOJHK..KOOOOOJHK...KOTTTOJHK..KOOOOOJHK..",
    "KOTTTOJHK..KOOOOOJHK...KOTTTOJHK..KOOOOOJHK..",
    "KOTTTOJHK..KOOOOOJHK...KOTTTOJHK..KOOOOOJHK..",
    "KOTTTOJHK..KOOOOOJHK...KOTTTOJHK..KOOOOOJHK..",
    "KOTTTOJHK..KOOOOOJHK...KOTTTOJHK..KOOOOOJHK..",
    "KOTTTOJHK..KOOOOOJHK...KOTTTOJHK..KOOOOOJHK..",
    "KOTTTOJHK..KOOOOOJHK...KOTTTOJHK..KOOOOOJHK..",
    "KOTTTOJHK..KOOOOOJHK...KOTTTOJHK..KOOOOOJHK..",
    "KOTTTOJHK..KOBBBBBDDK..KOTTTOJHK..KOOOOOJHK..",
    "KOTTTOJHK..KBBBBBBBDKK.KOTTTOJHK..KOOOOOJHK..",
    "KOBBBBBDDK.KBBBBBBDDKK.KOTTTOJHK..KOBBBBBDDK.",
    "KBBBBBBBDKKKBBBBBDDDKK.KOTTTOJHK..KBBBBBBBDKK",
    "KBBBBBBDDKKKDBBDDDDKKK.KOTTTOJHK..KBBBBBBDDKK",
    "KBBBBBDDDKKKKDDDDDKKKK.KOTTTOJHK..KBBBBBDDDKK",
    "KDBBDDDDKKK.KKKKDKKKK..KOTTTOJHK..KDBBDDDDKKK",
    "KKDDDDDKKKK..KKKKKKK...KOTTTOJHK..KKDDDDDKKKK",
    ".KKKKDKKKK.............KOBBBBBDDK..KKKKDKKKK.",
    "..KKKKKKK..............KBBBBBBBDKK..KKKKKKK..",
    ".......................KBBBBBBDDKK...........",
    ".......................KBBBBBDDDKK...........",
    ".......................KDBBDDDDKKK...........",
    ".......................KKDDDDDKKKK...........",
    "........................KKKKDKKKK............",
    ".........................KKKKKKK............."
  ] };
  const fleece = { x: 2, y: 2, rows: [
    "..................KKKKKKK............................",
    "................KKWWWWWWCKK..........................",
    "...............KWWWWWWWWWWCK.........................",
    "..............KWWWWWWWWWWWCCK........................",
    ".........KKKKKWWWWWWWWWWWWCCCKKKKK...................",
    ".......KKWWWWWWWWWWWWWWWWWCWWWWWWCKK.................",
    "......KWWWWWWWWWWWWWWWWWWWWWWWWWWWCCKKKKKKK..........",
    ".....KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCWWWWWWCKK........",
    ".....KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCK.......",
    "....KWWWWWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCK......",
    "....KWWWWWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCK.....",
    "....KWWWWWWCWWWWWWCWWWWWWWWWWWWWWWWWWWWWWWWWWCCCK....",
    "....KWWWWWWCCWWWCCWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCK....",
    "....KWWWWWWWWCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCAK...",
    "...KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCAK...",
    "..KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCAK...",
    "..KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCAK...",
    ".KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCAAK...",
    ".KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCAAK....",
    ".KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCAAAK....",
    ".KWWWWWWWWWWWWWWWCWWWWWWWWWWWWWWWCCCWWWWWWWCCCCKK....",
    ".KCWWWWWWWWWWWWWCCWWWWWWWWWWWWWWWCCCWWWWWWWCCCCCAK...",
    ".KWCCWWWWWWWWCWCCCWWWWWWWWWWWWWWWCCCWWWWWWWWCCCCCAK..",
    "KCWWCCCWWWWWCCCCCWWWWCWWWWWWWWWWWCCCCWWWWWWWCCCCCCK..",
    "KCWWWCCCCCCCCCCCWWWWWCWWWWWWWWWWCCCCCWWWWWWCCCCCCCAK.",
    "KCCCWWCCCCCCCCCWWWWWWCWWWWWWWWWWCCCCCWWWWWWCCCCCCCASK",
    "KCCCWWWCCCCCCCWWWWWWCWWWWWWWWWWCCCCCCWWWWWCCCCCCCCASK",
    "KCCCWWWWWWWWWWCWWWWCWWWWWWWWWWCCCCCCCWWWCCCCCCCCCAASK",
    ".KCCCWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCCCCCCCCCCAASK",
    "..KACCWWWWWWWWWCWWWWWWWWWWWCCCCCCCCCCCCCCCCCCCCCAAASK",
    "..KCSCCCWWWWWWCCCWWWAWWWWCCCCCCCCCCWWCCCCCCCCCCAAASSK",
    "..KCWCCCACCCCCCCCCCACCCCCCCCCCCCCCCWWWWCCCCCCCAAASSSK",
    "..KCCCCCCAACCCCCCAACCCCCCCCCCCCCCCCWWWWCCCCCCAAASSSK.",
    "..KCCCCCCCCAAAAAACCCCCCCCCCCCCCCCCCAWWWCCCCCAAASSSK..",
    "..KCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAWWWCCCCCAASSSSK..",
    "...KCCCCACCCCCCCCAAAAACCCCCCCCCCCCCAAWCCCCCCAASSSK...",
    "...KACCCCCAAAAAAAAAAACCAASSWCCCCCCCAACCCCCCCAASKK....",
    "....KSAAAAAAAAAAAAACCCAASSCCCCCCCCCASCCCCCCCASK......",
    ".....KKSSSSSSSCCCCCCAAASSSCCCCAACCAASCCCCCCAASK......",
    ".......KKKKKAACCCAAAAASAACCCAACCCAASSCCCCCAASSK......",
    "............KSAAAAAASSSSCAAACCCCAASSCCCCCAASSK.......",
    ".............KKSSSSSSSCCCCCCCCAAASSSCCCAAASSSK.......",
    "...............KKKKKKKAACCCAAAAASSSCAAAAASSSK........",
    "......................KSAAAAAASSSSAAAAASSSSK.........",
    ".......................KKSSSSSSSKKSSSSSSSKK..........",
    ".........................KKKKKKK..KKKKKKK............"
  ] };
  const ear = { x: 19, y: 13, rows: [
    "..KKKKKKKKK........",
    ".KTTTTTTTTTKK......",
    "KTTTTIIITTTTTK.....",
    "KTIIITTTIIITTTKK...",
    "KTTTssssssTIITTTK..",
    "KTTTssssssssTTTTTK.",
    "KHTTssssssssssTTTK.",
    "KHTTsssssssssssTTTK",
    ".KHTTssssssssssTTTK",
    "..KHHTTssssssssTTTK",
    "...KHHTTTssssssTTTK",
    "....KHHHTTTTTTTTTHK",
    ".....KKHHHHHHHHHHK.",
    ".......KKKHHHHHKK..",
    "..........KKKKK...."
  ] };
  const far = { x: 47, y: 10, rows: [
    "......KKKKKK...",
    ".....KTTTTTTK..",
    "...KKTTTTIIIIK.",
    "..KTTTTIITTTTHK",
    "..KTTTITTTTTTHK",
    ".KTTTTTTTTTTTHK",
    ".KTTTTTTTTTTHK.",
    "KHTTTTTTTTTTHK.",
    "KHTTTTTTTTHHK..",
    "KHHTTTTTTHHK...",
    ".KHHHHHHHHK....",
    "..KHHHHHKK.....",
    "...KKKKK......."
  ] };
  const face = { x: 26, y: 3, rows: [
    "...............KKKKKKK..............",
    "...........KKKKSSSSSSSKKK...........",
    "........KKKSSSSWWWWWWWSSSKK.........",
    ".......KSSSWWWWWWWWWWWWWWSSKKK......",
    "......KSWWWWWWWWWWWWWWWWWWCSSSKK....",
    ".....KSWWWWWWWWWWWWWWWWWWWWWWWSSK...",
    "....KSWWWWWWWWWWWWWWWWWWWWWWWWWCSK..",
    "...KSWWWWWWWWWWWWWWWWWWWWWWWWWWCASK.",
    "..KSWWWWWWWWWWWWWWWWWWWWCCCCWWWCCSK.",
    ".KSWWWWWWWWWWWWWWWWWWWWWCWWWWWWCCASK",
    ".KSWWWWWWWWWWWWWWWWWWWWCWWWWWWWCCASK",
    ".KSWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAASK",
    "KSWWWWWWWWCWWWWWWWWWWWWWWWWWWCCCASSK",
    "KSWWWWWCWWWCCWWWCCWWWWWWWWWCCCCAASSK",
    "KSWWWWWWCCCWWCCCWWWWWWWWWWCCCAAASSK.",
    "KSCWWWWWWCCCWWWWWWWWWWWWWCCAAASSSSK.",
    "KSCCWWWWWCAAAACWWWWWWWCAAAAAASSSSK..",
    ".KSCCCCCCCCCAAACCCCCCCAAASSSSSSSK...",
    "..KSACCCCAAAASSAACCAAAASSSSSSSOK....",
    "...KSAAAAAASSSAAAAAAASSSSSSSSTOK....",
    "....KSSSSSSSAAAAAAASSSSSSSSSTTOHK...",
    "....KIISSSSSSSSSSSSSSSSSSSSKKTOOK...",
    "....KIIIIIISSSSSSSSSSSSSIKKWWKOOK...",
    "....KIIIIIIIKKWSSSSSIIIIIKKWWKOOK...",
    "....KIIIIIIIKKWWKIIIIIIIIKKKKKOOK...",
    "....KTIIIIIIKKKKKIIIIIIIIKHHHKOHK...",
    "....KTIIIIIIKHHHKIIIIIIIIIKKKIOHK...",
    "....KTTIIIIIIKKKIIFFFFFFFIIIIIOHK...",
    "....KTTTIIIIIIIIFFFFFFFFFFFPPPIHK...",
    "....KTTTTPPPPPIFFFFHHHHHHFFPPPIHK...",
    "....KTTTTPPPPPIFFFFFHHHHFFFFIIIHK...",
    ".....KTTTTIIIIFFFFFFFHHFFFFFFIIK....",
    ".....KTTTTIIIIFFFFFFFHFFFFFFFIIK....",
    "......KTTTTIIIFFFFHFHFHFFHFFFIK.....",
    "......KOTTTIIIIFFFFHFFFHHFFFIIK.....",
    ".......KOTTTIIIFFFFFFFFFFFFFIK......",
    "........KOOOTIIIFFFFFFFFFFFIK.......",
    ".........KOOOOIIIIFFFFFFFIIK........",
    "..........KHOOOOIIIIIIIIIHK.........",
    "...........KKHHHHHHHHHHHKK..........",
    ".............KKKHHHHHKKK............",
    "................KKKKK..............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 7, y + 9, 1, 1);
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
    const puff=Math.round(1+Math.sin(t*Math.PI/15));
    const flick=pulse(t,10,14,16,23)+pulse(t,38,43,44,49);
    paint(hooves,0,3);
    stretch(fleece,24,39,1+puff*.022,1+puff*.029);
    turn(far,50,18,.31*flick*180/Math.PI,2,3-puff,true);
    turn(ear,35,21,-.42*flick*180/Math.PI,-5,-puff,true);
    paint(face,-3,-puff);
    return canvas;
  };
})();
return sheep_iso;
},
function(){
const chicken_iso = (() => {
  // ニワトリ　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    H: "#733828", q: "#261829", b: "#2a56ae", a: "#202e63",
    J: "#aa5128"
  };
  const feet = { x: 16, y: 35, rows: [
    "....KKK............KKK............",
    "...KJJJK..........KJJJK...........",
    "..KHGJJHK........KHGJJHK..........",
    "..KHGJJHK........KHGJJHK..........",
    "..KHGJJHK........KHGJJHK..........",
    "..KHGJJHK........KHGJJHK..........",
    "..KHGJJHK........KHGJJHK..........",
    "..KHGJJHK........KHGJJHK..........",
    "..KHGJJHK........KHGJJHK..........",
    "..KHGJJHK........KHGJJHK..........",
    "..KHGJJHK........KHGJJHK..........",
    "..KHGJJHK........KHGJJHK..........",
    "..KHGJJHK........KHGJJHKK.........",
    "..KHGJJHK........KJGGJJJJKK.......",
    "..KHGJJHK.......KJJJJGGJJJJKK.....",
    "..KHGJJHK......KJJJJGJJGGGJJJKK...",
    "..KHGJJHK.......KKKJJGGJJJGGGJJKK.",
    "..KHGJJHK........KJJJJJGGJJJJGGJJK",
    "..KHGJJHKK.......KJJJKJJJGJKKKKKK.",
    "..KJGGJJJJKK....KJJKK.KKJJJJK.....",
    ".KJJJJGGJJJJKK...KK.....KKJJK.....",
    "KJJJJGJJGGGJJJKK..........KK......",
    ".KKKJJGGJJJGGGJJKK................",
    "..KJJJJJGGJJJJGGJJK...............",
    "..KJJJKJJJGJKKKKKK................",
    ".KJJKK.KKJJJJK....................",
    "..KK.....KKJJK....................",
    "...........KK....................."
  ] };
  const hen = { x: -2, y: 9, rows: [
    "....KKKK..........................................",
    "...KaaaaKKKK......................................",
    "....KBBaaaaaK.....................................",
    ".....KBBBBBaaK....................................",
    ".....KaBSBBBBaK...................................",
    "......KaBSSBBBaKK.................................",
    ".......KBBBSSBBaaK................................",
    "........KBBBBSSBaaK...............................",
    ".KKKKKK.KaBBBBBSBBaK..............................",
    "KaaaaaaKKKaBBBBBSBBaK.............................",
    ".KaabbbaaKKaBBBBBSBBaKKKKKKKKKKKKKK...............",
    ".KaaabbbbbaaaBBBBBSBBaWWWWWWWWWWWCCKKK............",
    "..KaaabbbbbbaBBBBBBWWWWWWWWWWWWWWWWCCAKKKKK.......",
    "..KaaaabbbbbbaBBBBWWWWWWWWWWWWWWWWWWWWWWWWWK......",
    "...KaaaaabbbbbaBWWWWWWBBWWWWWWWWWWWWWWWWWWWWK.....",
    "...KaaaaaabbbbbWWWBBBBAABBWWWWWWWWWWWWWWWWWWWK....",
    "....KaaaaaaaabBBBBAAAWWWWABBBWWWWWWWWWWWWWWWWCK...",
    "...KKKKaaaaBBBAAACWWWWWWWWWWWBBBWWWWWWWWWWWWWWCK..",
    "..KaaaaaBBBAACCWWWWWWCCCCCCCWWWWBWWWWWWWWWWWWWCCK.",
    "...KaaBBAAACCWWWWWWWWWWWWWWWCCWWBWWWWWWWWWWWWWCCK.",
    "...KaBAAACCCCCWWWWWWWWWWWWWWWWCWWBWWWWWWWWWWWWCCK.",
    "....KaBAAAACCCCCWWWWWWWWWWWWWWWWWABWWWWWWWWWWWCCAK",
    ".....KaBBAAAACCCCCCCCWWWWWWWWWWWWWBWWWWWWWWWWWCCAK",
    ".....KaaaBBAAAAACCCCCCCCCWWWWWWWWWABWWWWWWWWWCCCAK",
    "......KaBBBAAACAAACCCCCCCCCWWWWWWCAABWWWWWWWWCCCAK",
    "......KBAAAACCCCCCAAACCCCCCCCWWWWCCABWWWWWWWCCCCAK",
    ".......KBAAAAACCCCCCCAACCCCCCCCWCCCABWWWWWWWCCCCAK",
    "........KBBAAAAACCCCCCCCCCCCCCCCCCAABWWWWWWCCCCAAK",
    ".........KCBAAAAAACCCCCCCSSCCCCCCAABWWWWWWCCCCCAAK",
    ".........KCCBBSSSSCCCCCSSCCCCCCCCAABWWWWWCCCCCAAAK",
    ".........KABAAAACCSSSSSCCCCCCCCCAAABWWWWCCCCCAAAK.",
    "..........KCBAAAAACCCCCCCCCCCCCAAABWWWCCCCCCAAAAK.",
    "..........KACBBAAAAACCCCCCAAAAAABBCCCCCCCCCAAAAAK.",
    "..........KSAACBBAAAAAAAAAAAAAABCCCCCCCCCCAAAAAK..",
    "...........KAAAACBBAAAAAAAAAABBCCCCCCCCCCAAAAAK...",
    "............KAAAAAABBBBBBBBBBAAAACCCCCAAAAAAAK....",
    ".............KSAAAAAAAAAAAAAAAASSAAAAAAAAAAAK.....",
    "..............KSSAAAAAAAAAAASSSSSSAAAAAAAAAK......",
    "...............KSSSSSSSSSSSSSSSSSSBBBBBBBKK.......",
    "................KKSSSSSSSSSSSSSBBBBBBBBKK.........",
    "..................KBBBBBBBBBBBBBBBBBBBK...........",
    "...................KKKBBBBBBBBBBBBBKKK............",
    "......................KKKKKKKKKKKKK..............."
  ] };
  const neck = { x: 21, y: -1, rows: [
    "............KKK..KKKKK...............",
    "..........KKMMMKKMMMMMK..............",
    ".........KMMPPRMMPPPRRMK.............",
    "........KMPPPPPRRPPPPRRMK............",
    ".....KKKMPPPPPPRREPPPRREMK...........",
    "....KMMMMPPPPPPRREPPPRREMMK..........",
    "...KMPPPRRPPRRRRREEPPRREEMK..........",
    "..KMPPPPPPRRRRRRRREPRRREEMK..........",
    ".KMPPPPPPRRRRRRRRRRRRRREMMK..........",
    ".KMPPPPPRRRRRRRRRRRRRREEMMK..........",
    "KMRPPPPRRRRRRRRRRRRRREEMMMK..........",
    "KMRPPPPRRRRRRRRRRRRRRREMMMK..........",
    "KMRRRRRRRRRRRRRRRRRRRRRMMWCK.........",
    ".KMRRRRRRRRRRRRRRRRRRRMMWWWK.........",
    ".KMEEEEERRRRRRRRRRRRMMMWWWWCK........",
    "..KMEEEERRRRRRMMMMMMMMWWWWWWCK.......",
    "...KMMMMMMMMMMWWWWWWWWWWWqqWCK.......",
    "....KMMMMMWWWWWWWWWWWWWWqqWqCAK......",
    "....KWWWWWWWWWWqqqWWWWWWqqqqCAK......",
    "....KWWWWWWWWWqqWWqWWWWWqJJqHHKK.....",
    "....KWWWWWWWWWqqWWqWWWWHHqqGJJHHK....",
    "....KWWWWWWWWWqqqqqWWHHJGGGYYGJJHK...",
    "....KWWWWWWWWWqJJJqWHJGGGYYGGYYGJHK..",
    "....KWWWWWWWWWWqqqWHJGGYYGGGGGGGGJHK.",
    "....KWWWWWWWWWWWWWWHJJGGGGGGGGGGGGHK.",
    "....KWWWWWWWWWWWWWWWHJGGGGGGGGGHHHGHK",
    "....KAWWWWWPPPPPPWWMHJHHHHHHHHHJJJHK.",
    "...KAACWWWWPPPPPPWWMPHJJJJJJJJJJHHK..",
    "...KAAWCWWWWWWWWWWWMPHJJJJJJJJJHKK...",
    "...KAAWWCCWWWWWWCCMRPPHHJJJJJJHK.....",
    "...KAWWWACCCCCCCCCMRPPPPHHJJHHMK.....",
    "..KAAWWWWWCCCCCCCCMRPPPPRRHHEMMK.....",
    "..KAAAWWWWWAAAAAAAMRRRPRRRREEMMK.....",
    "...KAAWWWWWWWAAAAAMRRRPRRREEMMMK.....",
    "...KAAAWWWAWWWWWWWWMRRRRREEEMMK......",
    "....KAAWAAAAWWWWWWAMERRREEEMMMK......",
    "....KAAAAAAAAAWWWAAMEEEEEEMMMMK......",
    ".....KAAAAKAAAAWAAAAMEEEEMMMMK.......",
    ".....KAAKK.KAAAAAAKAAMMMMMMMK........",
    "......KK....KAAAAAKKKAMMMMMK.........",
    ".............KAAAK...KKAKKK..........",
    "..............KAK......K.............",
    "...............K....................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 9, 1, 1);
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
    paint(feet);
    paint(hen);
    const nod=pulse(t,8,13,14,22)+pulse(t,23,28,30,40);
    turn(neck,32,27,nod*.22*180/Math.PI,Math.round(nod*3),Math.round(2*nod),true);
    return canvas;
  };
})();
return chicken_iso;
},
function(){
const chick_iso = (() => {
  // ヒヨコ　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#7e1933", P: "#ff8980",
    G: "#ffbf2f", Y: "#fff28a", O: "#ca7026", H: "#733828",
    o: "#ff6b22", T: "#ea9647", F: "#fff2ce", I: "#ffdf9e",
    J: "#aa5128"
  };
  const chick = { x: -1, y: 0, rows: [
    ".............KKKK...............KKKKK..................",
    "............KOOOOKKKKK........KKOOOOOK.................",
    "...........KOTTTTOOOOOKK....KKOOTTTTTOK................",
    "...........KOTTTTTTTTTOOKKKKOOTTTTTTTOK................",
    "..........KOTTTYYYTTTTTTOOOOYTTYYTTTOOKKK..............",
    "...........KOTTTYIIYYYTTTTYTTYYYYTTTYGOOOKK............",
    "............KOOTTYYIIIYYTTTYYYYYYTTYYYYGGOOKK..........",
    ".............KKOTYYYYYIYYYYYYYYYTTTYYYYYYGGOOK.........",
    ".............KKOYYYYYYYIYYYYYYYYYYYYYYYYYYYGGOK........",
    "............KOOIIIIYYYYYYYFFYYYYYYYYYYYYYYYYYGOK.......",
    "...........KOIIIIFFFFFFFFFFFYYYYYYYYYYYYYYYYYYGOK......",
    "...........KOIIFFFFFFFFFFFFFYYYYYYYYYYYYYYYYYYYGOK.....",
    "..........KOIIFFFFFFFFFFFFFIIYYYYYYYYYYYYYYYYYYYGOK....",
    ".........KOYIFFFFFFFFFFFFFIIIYYYYYYYYYYYYYYYYYYYYGOK...",
    "........KOYYIFFFFFFFFFFFIIIIIYYYYYYYYYYYYYYYYYYYYYGOK..",
    "........KOYYYFFFFFFFFFIIIIIIYYYYYYYYYYYYYYYYKKKYYYGOK..",
    ".......KOYYYYFFFFFFFIIIIIIIIYYYYYYYYYYYYYYYKKWWKYYYOOK.",
    ".......KOYYYYYYIIIIIIIIIIKKKYYYYYYYYYYYYYYYKKWWKYYYGOK.",
    ".......KOYYYYYYYYYIIIIIYKKWWWYYYYYYYYYYYYYKKKWWKKYYGOK.",
    "......KOYYYYYYYYYYYYYYYKKKWWWKYYYYYYYYYYYYKKKKKKKYYYOOK",
    "......KOYYYYYYYYYYYYYYYKKKWWWKYYYYYYYYYYYYKKKKKKKYYYOOK",
    "......KOYYYYYYYYYYYYYYYKKKKKKKYYYYYYYYYYYYYKHHHKYYYYOOK",
    "......KOYYYYYYYYYYYYYYYKKKKKKKYYYYYYYYYYYYYKHHHKYYYYOOK",
    "......KOYYYYYYYYYYYYYYYKKHHHHKYYYYYYYYYYYYYYKKKYYYYYOOK",
    "......KOYYYYYYYYYYYYYYYYKHHHHYYYYYYYYYYYYYYYYYPPPYYOOOK",
    "......KOGYYYYYYYYYYYYYYYYKKKYYYYYYYYYYYYYYYYYPPPPPYOOOK",
    "......KOGGYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYPPPPPPPOOOK",
    "......KOGGYYYYYYYYPPPPPYYYYYYYYYYYYYYYYYYYYYYPPPPPOOOOK",
    ".......KOGGGYYYYPPPPPPPPPYYYYYYYYYYYYYYYYYYYYYPPPYOOOK.",
    ".......KOGGGGYYPPPPPPPPPPPYYYYYYYYYYYYYYYYYYYYYYYOOOOK.",
    ".....KKKOGGGGGGGPPPPPPPPPYYYYYYYYYYYYYYYYYYYYYYYOOOOOK.",
    "....KOOKYOGGGGGGGGPPPPPYYYYYYYYYYYYYYYYYYYYYYYYOOOOOK..",
    ".K..KOOOYOGGGGGGGGGYYYYYYYYYYYYYYYYYYYYYYYYYYYOOOOOOK..",
    "KOKKKOOYYYOGGGGGGGGGYYYYYYYYYYYYYYYYYYYYYYYYYOOOOOOK...",
    "KOOOKOOYYYYOGGGGGGGGGGYYYYYYYYYYYYYYYYYYYYYOOOOOOOK....",
    "KOOGGOGYYYYYOGGGGGGGGGGGYYYYYYYYYYYYYYYYYOOOOOOOOK.....",
    "KOOOGGGYYYYYYOGGGGGGGGGGGGGYYYYYYYYYYYOOOOOOOOOOK......",
    ".KOOOOGYYYYYYYOGGGGGGGGGGGGGGGGGGGGGOOOOOOOOOOOK.......",
    ".KOOOOGYYYYYYYYOOGGGGGGGGGGGGGGGGOOOOOOOOOOOOOJK.......",
    ".KOOOOGYYYYYYYYYOOOOOGGGGGGGGOOOOOOOOOOOOOOOOOJK.......",
    ".KOOOOGGYYYYYYYYYYOOOOOOOOOOOOOOOOOOOOOOOOOFYJJK.......",
    ".KOOOOGGGYYYYYYYYYYYOOOOOOOOOOOOOOOOOOOOOFFFYJJK.......",
    "..KKKKGGGGYYYYYYYYYYYYYOOOOOOOOOOOOOOOFFFFFFFYJK.......",
    ".....KGGGGGGYYYYYYYYYYYYFFFFOOOOOFFFFFFFFFFFFYJK.......",
    "......KGGGGGGGGGGGGGGYYYFFFFFFFFFFFFFFFFFFFFFYK........",
    "......KGGGGGGGGGGGGGGYYYYFFFFFFFFFFFFFFFFFFFYYK........",
    ".......KGGGGGGGGGGGGGYYYYFFFFFFFFFFFFFFFFFFFYYK........",
    ".......KGGGGGGGGGGGGGGYYYFFFFFFFFFFFFFFFFFFFYK.........",
    "........KOGGGGGGGGGGGGYYYYFFFFFFFFFFFFFFFFFYYK.........",
    ".........KOGGGGGGGGGGGGYYYYFFFFFFFFFFFFFFFYYK..........",
    "..........KOOGGGGGGGGGGGYYYYFFFFFFFFFFFFFYYK...........",
    "...........KOOOOOOGGGOOOOYYYYYFFFFFFFFFYYYKKK..........",
    "............KKOOOOOOOOOOOOOYYYYYYYYYYYYYooJKKKK........",
    "..............KKJOOOOOOOOOJJJJYYYYYYYTTTToooJKKK.......",
    "................KKJJJJJJJJJJJJJJJJJooooooTTTooJKK......",
    "................KKoooJJJJJJJJJJKKoooooooooooJJJJKK.....",
    "...............KKooooooooJKKKKKKJJJJJooooJJJJJKKK......",
    "...............KKTTTTTTToooJKKKKKKKJJJJJJJKKKKKK.......",
    "..............KKooooooooTTTooJKKKKKKKKKJJJKKKK.........",
    "..............KKoooooooooooJJJJKK..KKKKKKKK............",
    ".............KKJJJJJooooJJJJJKKK.......KKK.............",
    "..............KKKKJJJJJJJKKKKKK........................",
    "...............KKKKKKKJJJKKKK..........................",
    "..................KKKKKKKK.............................",
    "......................KKK.............................."
  ] };
  const wing = { x: -2, y: 30, rows: [
    "............KKKK.........",
    "...........KOOOOKKKKK....",
    "..........KOGGGGYYYYOK...",
    "........KKOGGYYYYYYYYYK..",
    ".......KOOGYYYYFFFYYYYK..",
    "......KOGGYYFFFYYYFFYYYK.",
    ".....KOGGYYFYYYYYYYYFYYK.",
    "....KOGGYYFYYYYYYYYYYYOK.",
    "...KOGGYYFYYYYYYYYYYYYOK.",
    "...KOGGYFYYYYGGGYYYYYGGK.",
    "..KOGGYYYGGGGYYYYYYYGGGK.",
    "..KOGGYYYYYYYYYYYYYGGGOOK",
    ".KOGGOOYYYYYYYYYYYGGGOOOK",
    ".KOOOOOYYYYYYYYYGGGGGOOK.",
    "KOOOOOOGGYYYYGGGGGGGOOK..",
    ".KKKKKOGGGGOGGGGGGGOOK...",
    "....KOGGOOOOGGGGGOOOK....",
    "....KOOOOOOGGGGOOOOK.....",
    "...KOOOKKOOGGOOOOOK......",
    "....KKK..KOOOOOOKK.......",
    ".........KOOKKKK.........",
    "..........KK............."
  ] };
  const backWing = { x: 32, y: 29, rows: [
    ".........KK................",
    ".....KKKKGGKKKKK...........",
    "...KKGGYYYYYYYYGKKK........",
    "..KJGGYYYYYYYYYYYYGKK......",
    ".KJGGGYYYYYYYYYYYYYGGK.....",
    ".KJGGGYYYYYYYYYYYYYYYGK....",
    "KJJGGGGYYYYYYYYYYYYYYYGK...",
    "KJJGGGGGYYYYYYYYYYYYYYYGK..",
    ".KJJGGGGGGYYYYYYYYYYYYYGGK.",
    ".KJJJGGGGGGYYYYYYYYYYYYGGGK",
    "..KJJJGGGGGGGGYYYYYYYYGGGGK",
    "...KJJJGGGGGGGGGGGGGGGGGGGK",
    "....KJJJGGGGGGGGGGGGGGGGGGK",
    ".....KJJJJGGGGGGGGGGGGGGGK.",
    "......KJJJJJJGGGGGGGGGGGJK.",
    ".......KKJJJJJJJJJGGJJJJK..",
    ".........KKKJJJJJJJJJJKK...",
    "............KKKKKKKKKK....."
  ] };
  const beak = { x: 28, y: 22, rows: [
    ".........HHH........",
    ".....HHHHoooHH......",
    "....HoGGGGGGooHH....",
    "...HoGGTTTTGGGooHH..",
    "..HGGTTGGGGGGGGGooH.",
    ".HGTTGGGGGGGGGGGGGoH",
    "HooGGGGGGGGGGGGGooH.",
    ".HooGGGGGGGGGooooH..",
    "..HHooooooooooooH...",
    "....HHoooooHHHHH....",
    "......HHHHH........."
  ] };
  const chin = { x: 30, y: 29, rows: [
    ".HHHHHHHHHHHHH.",
    "HHHHHHHHHHHHHHH",
    ".HoooooooooooHH",
    ".HHoooooooooHH.",
    "..HHoooooooHHH.",
    "..HHHHoooHHHH..",
    "...HHHHHHHH....",
    ".....HHHH......"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 8, 1, 1);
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
    const flap=pulse(t,4,9,26,32),angle=flap*(.68+.6*Math.cos(t*Math.PI/3));
    turn(backWing,42,35,-angle*.8*180/Math.PI,2,0,true);
    paint(chick);
    turn(wing,17,36,angle*180/Math.PI,0,0,true);
    const peep=pulse(t,8,11,14,17)+pulse(t,19,21,23,27);
    if(peep)disc("M",37,31,5);
    paint(chin,0,1+Math.round(3*peep));
    paint(beak,0,1);
    return canvas;
  };
})();
return chick_iso;
}
]);
