window.pixelBatch("611-iso",[
function(){
const cellist_iso = (() => {
  // 夕べのチェロ奏者　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", W: "#fffefd",
    G: "#ffbf2f", Y: "#fff28a", O: "#ca7026", H: "#733828",
    q: "#363047", s: "#f39964", t: "#ffdab3", p: "#ff90b5",
    i: "#cbb7ff", h: "#9c6cfa", g: "#7241b1", T: "#ea9647",
    F: "#fff2ce", I: "#ffdf9e", J: "#aa5128", f: "#49266a"
  };
  const musician = { x: 1, y: -1, rows: [
    "...............KKKKKKK.....................",
    "............KKKDDDDDDDKKK..................",
    ".........KKKBBBBBBBBBDDDDKKK...............",
    "........KDBBBBBBBBBBBBDDDDDDK..............",
    ".......KBBBBBBBBBBBBBBBDDDDDDK.............",
    ".....KKBBBBBBBBBBBBBBBDDDDDDDDKK...........",
    "....KDBBBBBBBBBDDDDDDDDDDDDDDDDDK..........",
    "....KBBBBBBBBDBBBBBBBBBBDDDDDDDDK..........",
    "...KBBhiihgBBBDDDDDDDDDDDDDDDDDDDK.........",
    "..KBBBiiiihBDDDDDDDDDDDDDDDDDDDDDDK........",
    "..KBBiiiihhgDDDDDDDDDDDDDqqDDDDDDDK........",
    ".KhiihgihhhiihgDDDDDDDDDqqqqqqqDDDqK.......",
    ".KiiiihhhhiiiihDDDDDDDDqqqqqqqqqqqqK.......",
    "KiiiihYYYYGiihhgDDDDDqqqqqqtqqqqqqqqK......",
    "KhiihhYYYYGihhggDDDDqqqqqqqtqqqqqqqqK......",
    "KhhhhGYYYGGHghgfDqqqqqqqqqqttqqqqqqqK......",
    "KDggggGGGGHihgfqqqqqqqqqqqqtttqqqqqqqK.....",
    "KDffffHGHHHhhgfqqqqqqqqqqtttttttqqqqqK.....",
    "KDDhiihhgghhggqqqFqqqqttttttttKKtssqqK.....",
    "KDDhhhhhgfhhgfqFFqqKKKtttttttKKWKssHK......",
    "KDDDggggfgggfFFFFFKKWWKttttttKKKKssHK......",
    "KDDDffffffffftttttKKWWKttttttKHHKssHK......",
    ".KDstttttqqqttttttKKKKKtttttttKKsssHK......",
    ".KDsttttsqqqttttttKDDDKtttttttssssHHK......",
    "..KstttsssqHtttttttKKKtttttttssssHHHK......",
    "..KDssssssqttttpppppttttttttssssHHHK.......",
    "...KsssssHHttttppppptttttttssssHHHHK.......",
    "....KHHHHHttttttttttttttHHHHssHHHHK........",
    "....KqHHHsstttttttttttsssssssHHHHHK........",
    ".....KKDDDsssssssssssssssssHHHHHHK.........",
    ".......KqqqDsssssssssssssHHHHHHKK..........",
    "........KqqqqHHssssssHHHHHHHHHffK..........",
    "........KfggqqqHHHHHHHHHHHHHggffK..........",
    "........KfgggggqqqqqHHHhhhhhggfffK.........",
    ".......KffgggghYYpppppGHhhhhgggffK.........",
    ".......KfggggghYYppppgGHhhhhgggfffK........",
    ".......KfgggghhGGpppggHHhhhhhgggffK........",
    "......KffgggghhhGGgggHHhhhhhhgggfffK.......",
    "......KfgggghhhhhhHHHhhhhhhhhggggffK.......",
    "......KfgggghhhhhhhhhhhhhhhhhhgggfffK......",
    ".....KffgggghhhhhihhhhhhhhhhhhggggffK......",
    ".....KfgggghhhhhiihhhhhhhhhhhhgggggffK.....",
    ".....KfgggghhhhhiihhhhhhhhhhhhhggggffK.....",
    "....KffggghhhhhiiihhhhhhhhhhhhhgggggffK....",
    "....KfgggghhhhhiiihhhhhhhhhhhhhgggggffK....",
    "...KffggghhhhhiiiihhhhhhhhhhhhhggggggffK...",
    "...KffggghhhhiiiiiihhhhhhhhhhhhhgggggffK...",
    "...KfgggghhhhiiiiiihhhhhhhhhhhhhggggggffK..",
    "..KffggghhhhiiiiiiihhhhhhhhhhhhhggggggffK..",
    "..KffggghhhiiiiiiiihhhhhhhhhhhhhhggggggffK.",
    "..KfggghhhhiiiiiiiihhhhhhhhhhhhhhggggggffK.",
    ".KffggghhhiiiiiiiiihhhhhhhhhhhhhhgggggggffK",
    ".KffgghhhhiiiiiiiiihhhhhhhhhhhhhhhgggggfffK",
    ".KfggghhhiiiiiiiiihhhhhhhhhhhhhhhhgggffffK.",
    "KffggggWWhiiiiiihhhhhhhhhhhhhhhggggfffffK..",
    "KfffffgggWWhiihhhhhhhhhhhggggggggffffffK...",
    ".KKKffffffgWWWgggggggggggggggWWWfffffqK....",
    "....KKKKffffffWWWWWWWWWWWWWWWfffffffqqK....",
    ".......KBBBBfffffffffffffffffffDDDqqqK.....",
    ".......KDDBBBBDDfffffffKKqDDDDqqqqqqK......",
    ".......KDDDDDDDDDDDqqqqK.KKKqqqqqKKK.......",
    "........KKDDDDDDqqqqqKK.....KKKKK..........",
    "..........KKqqqqqqqKK......................",
    "............KKKKKKK........................"
  ] };
  const cello = { x: 25, y: 0, rows: [
    "................KKK..........",
    "...............KIIOK.........",
    "..............KIIIIOK........",
    ".............KIIIIIOJK.......",
    ".............KIIJJJOJK.......",
    ".............KIIJJJOJK.......",
    ".............KOIJJJOJK.......",
    ".............KOOJJHJHK.......",
    ".............KOOHHHJHK.......",
    "............KKJJJJJHHHK......",
    "...........KHHHJJJHHHHHK.....",
    "..........KHHHHHHHHHHHK......",
    "...........KHHHHHYqKKK.......",
    "............KKqIqHHHHHK......",
    "...........KHHHHHHHHHHHK.....",
    "..........KHHHHHHHHHHHK......",
    "...........KHHHHHYqKKK.......",
    "............KKqIqYqK.........",
    ".............KqIqYqK.........",
    "............KqqIqYqK.........",
    "............KqIqqYqK.........",
    "............KqIqYqK..........",
    "............KqIqYqK..........",
    "............KqIqYqK..........",
    "..........KKKqIqYqKKK........",
    ".........KOTTqIqYqOOJK.......",
    ".......KKTTTTqIqYqOOOJKK.....",
    "......KOTTTTTqIqYqOOOJJHK....",
    "......KTTTTTTqIqYqOOOOJJK....",
    ".....KOTTTTTTqIqYqOOOOJJHK...",
    "....KOTTTTTTTqIqYqOOOOJJHHK..",
    "....KOTTTTTTTqIqYqOOOJJJHHK..",
    "....KOTTTTTTTqIqYqOOOJJJHHK..",
    "....KOOTTTTTJqIqYqOOJJJJHHK..",
    "....KOOOOOJJJqIqYqJJJJJHHhK..",
    "....KOOOOJJJJqIqYqJJJJJHHhK..",
    "....KJOOJJJJJqIqYqJJJJHHHhK..",
    "....KJTJJJJJJqIqYqJJJJJHhhK..",
    "....KTTJJJJJqIqYqqJJJJKJhhK..",
    "...KTTTKKJJJqIqYqqJJJKKJJK...",
    "..KOTTKJJJJJqIqYqJJJJKJJJHK..",
    ".KOTTTKJJTJJqIqYqJJJJKJJJHHK.",
    ".KOTTTTKTJJJqIqYqJJJJOKJJHHK.",
    "KOOTTTTKTJJJqIqYqJJJOJKJJHHhK",
    "KOOOTTKTTTJJqIqFFFFFOKKJJHHhK",
    "KOOOOTTTTTFFFFFYqOOOJJJJJHHhK",
    "KOOOOTOOOOOOqIqqqqqJJJJJHHHhK",
    "KJOOOTOOOOOqqqqqqqqJJJJHHHhhK",
    "KJOOOTOOOOOqqqqqqqJJJJJHOHhhK",
    "KJJOOOOOOOOOqqqqqqJJJJHHOhhhK",
    ".KJJJOOOOOOOqqqqqqJJHHHOhhhK.",
    ".KJJJJJJJJJJqqqqqJJHHHHOhhhK.",
    "..KJJJJJJJJJqqqqqHHHHHOhhhK..",
    "...KHJJJJJJJJqqqHHHHOOhhhK...",
    "....KHHHHHHHHqqqHHOOhhhhK....",
    ".....KHHHHHHHHHHHOhhhhhK.....",
    "......KhhhHHHhhhhhhhhhK......",
    ".......KKKhhhhhhhhhKKK.......",
    "..........KKKDBDKKK..........",
    "............KDBDK............",
    "............KDDDK............",
    "............KDDDK............",
    ".............KKK............."
  ] };
  const fingers = { x: 39, y: 16, rows: [
    "....KKKKK....",
    "...KFFFttK...",
    "..KFFFFFttK..",
    ".KFFFFFFttsK.",
    ".KFFFFFFttsK.",
    "KtFFFFFtttsHK",
    "KsssFFtttssHK",
    "KtttsssttssHK",
    ".KtttttsssHK.",
    ".KsssssssHHK.",
    "..KssssHHHK..",
    "...KHHHHHK...",
    "....KKKKK...."
  ] };
  const bow = { x: 11, y: 28, rows: [
    "...........................................KK...",
    ".......................................KKKKHHK..",
    "...................................KKKKHOOOHHHK.",
    "...............................KKKKHOOOOHHHHHHK.",
    "...........................KKKKHOOOOHHHHHHHKHHHK",
    ".......................KKKKHOOOOHHHHHHHKKKFFHHHK",
    "...................KKKKHOOOOHHHHHHHKKKFFFFKKKHK.",
    ".....KKK.......KKKKHOOOOHHHHHHHKKKFFFFKKKK...K..",
    "...KKtttKK.KKKKHOOOOHHHHHHHKKKFFFFKKKK..........",
    "..KFFFFFttKHOOOOHHHHHHHKKKFFFFKKKK..............",
    ".KFFFFFFttsOHHHHHHHKKFFFFFKKKK..................",
    "KtFFFFFFttsHHHHKKFFFFKKKKK......................",
    "KtFFFFFtttssKFFFFKKKK...........................",
    "KtFFFFttttsHFKKKK...............................",
    "KtttsssttssHK...................................",
    "KstttttsssHHK...................................",
    ".KsssssssHHK....................................",
    "..KHssHHHHK.....................................",
    "...KKHHHKK......................................",
    ".....KKK........................................"
  ] };
  const sleeve = { x: 2, y: 27, rows: [
    "......KKKKK......",
    "....KKiiihhKK....",
    "...KiiiiiihhhK...",
    "..KiiiiiiiihhgK..",
    ".KiiiiiiiiihhhgK.",
    ".KiiiiiiiiihhhgK.",
    "KhiiiiiiiihhhggfK",
    "KhiiiiiiihhhhggfK",
    "KhhiiiiihhhhhggfK",
    "KhhhhhhhhhhhggffK",
    "KghhhhhhhhhgggffK",
    ".KhhhhhhhggggffK.",
    ".KggghhgggggfffK.",
    "..KggggggggfffK..",
    "...KfgggfffffK...",
    "....KKfffffKK....",
    "......KKKKK......"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 9, 1, 1);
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
    const phase=Math.PI*t/32;
    const dx=Math.round(5*Math.sin(2*phase)),dy=-Math.round(dx/4);
    bend(musician,(j,y)=>Math.sin(phase)*Math.max(0,(31-y)/22));
    paint(cello);
    paint(fingers,0,Math.round(Math.sin(phase*3)*3));
    stroke(10,35,17+dx,41+dy,7,"K");
    stroke(10,35,17+dx,41+dy,5,"t");
    paint(sleeve);
    paint(bow,dx,dy);
    return canvas;
  };
})();
return cellist_iso;
},
function(){
const coinroot_iso = (() => {
  // 金貨のヤドリギ　66コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#7e1933", P: "#ff8980",
    G: "#ffbf2f", Y: "#fff28a", O: "#ca7026", H: "#733828",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55",
    T: "#ea9647", I: "#ffdf9e", J: "#aa5128", r: "#de4180"
  };
  const root = { x: 0, y: 16, rows: [
    "........................K......................",
    "......................KKTKK....................",
    "..................KKKKTTTTTK...................",
    "...............KKKTIITTITTTTKK.................",
    "............KKKIIIITTTIIITTTTTKKK..............",
    "...........KIIIIITTTIIIIIIITTTTTOK.............",
    ".........KKIIIIITTTIIIIIIIIITTTTTOKK...........",
    "........KTIIIIITTTIIIIIIIIIIITTTTTOOK..........",
    ".......KTIIIIITTTIIIIIIIIIIIIIITTTTOOK.........",
    ".......KIIIIITTTIIIIIIIIIIIIIIIITTTOOK.........",
    "......KIIIIIITIIIIIIIIIIIIIIIIIIITTTOOK........",
    ".....KTIIIIITIIIIIIIIIIIIIIIIIIIIIITTOJK.......",
    ".....KTIIIITIIIIIIIIIIIIIIIIIIIIIIIITOJK.......",
    ".....KTIIITTIIIIIIIIIIIIIIIIIIIIIIIIITJJK......",
    ".....KTTITTTTIIIIIIIIIIIIIIIIIIIIIIKKOJJJK.....",
    ".....KTTTIIIIIIIIIIIIKKKIIIIIIIIOOKKWKJJJK.....",
    "....KTTTTTTIIIIIIIIIKKWWKIIIIITOOOKKKKJJJHK....",
    "....KTTTTTOTTTTTTTTIKKWWKIITTTOOOOKHHKJJJHK....",
    "....KTTTTTOTTTTTTTTTKKKKKTTTOOOOOOOKKJJJJHK....",
    "....KTOTTTTOTTTTTTTTKJJJKTTOOOOOOOJJPPPPPHK....",
    "...KOTTOTTTOTTTTTTTTTKKKOOOOOOOOOJJJPPPPPHHK...",
    "...KOTTTOOOTOTTPPPPPPPOOOOOOMMMMJJJJJJJJJHHK...",
    "...KOTTTOOOOOOOPPPPPPPOOOOOMrrrrMJJJJJJJHHHK...",
    "....KOTTTJOOOOOOOOOOOOOOOOOOMrrMJJJJJJJJHHK....",
    "....KOTTTTTJOOOOOOOOOOOOOJJJJMMJJJOJJJJHHHK....",
    "....KOOTTTTTJJJOOOOOJJJJJJJJJJJJJJJJJJJHHHK....",
    "....KOOOOTTTTTTJJOOJJJJJJJJJJJOOJJJJJJHHHHK....",
    ".....KOOOOOOTTTTTTJOOJJJJJJOOOOJJJJJJHHHHK.....",
    ".....KJOOOOOOOOOOOOOOOOOOOOOOJJJJJJJHHHHHK.....",
    "......KJOOOOOOOOOOOOOOOOOOOJJJJJJJJHHHHHK......",
    ".......KJJOOOOOOOHOOOOOOOJJJJJJJJHHHHHHK.......",
    "........KJJJOOOOOOHHOJJJJJJJJJJJHHHHHHK........",
    ".........KJJJJJJJJJJHHJJJJJJJJHHHHHHHK.........",
    "..........KJJJJJJJJJJJHJJJJHHHHHHHHHK..........",
    ".........KHOOHJJJJJJJJJHHHHHHHHHHHJJHK.........",
    ".........KOOOTJHHHHHHHHHHHHHHHHHOOJJHK.........",
    ".......KKJOOTOJJHHHHHHHHHHHHHHHOTOOJJK.........",
    ".....KKJOOOTOJJHHKKOOOTJJHHKKKHOOTOJJJKK.......",
    "....KJOOOOOTJJJHKKJOOTOJJHK..KHHOOTOOJJJKK.....",
    "...KOOOJJJTJJJHHJOOOTOJJHHK...KHOOJTOOOJJJK....",
    ".KKJJJJJJJJJJHJOOOOOTJJJHK....KHHOOJTJJJOJJK...",
    "KJJJJJJJJJJHHOOOJJJTJJJHHK.....KHHJJJJJJJJJJKK.",
    ".KKJJJJJJJJHJJJJJJJJJJHHK.......KHHHJJJJJJJJJJK",
    "...KHHHJJJJJJJJJJJJJHHHK.........KHHJJJJJJJJKK.",
    "....KHHHHKKKJJJJJJJJHHK...........KKHJJJHHHK...",
    ".....KKKK...KHHHJJJHKK..............KKHHHHK....",
    ".............KHHHHKK..................KKKK.....",
    "..............KKKK............................."
  ] };
  const branch = { x: 1, y: -1, rows: [
    ".......................................KKKKK.......",
    "...........................KKKKK......KUUUUUKKK....",
    ".........................KKGYYGGKK...KUUUUUUUNNK...",
    "........................KYYYYYYGGGK.KUUUUUUUUUNNK..",
    ".......................KYYYYJJJJGGGKUUUUUULUUUUNNK.",
    ".........KKKKK........KYYWWWGGGGJGGOKUUUULUUUUUUNNK",
    "....KKKKKVVVVVKK.....KKYYWWWGYGGGJGOHKUULUUUUUUUNNK",
    "...KVVVVVVVVVVVVKK..KKYYYJGGYYYGGGJOOHKLUUUUUUUUNNK",
    "....KVVKKKKKVVVVVVKKTKYYJGGYYYYGGGJOOHKUUUUUUUUUNNK",
    ".....KKGYYGGKKLLVVVVKGYYJGGYYYYYGGJOOHKUUUUUUUUUNNK",
    "....KYYYYYYGGGKLLLVVKGYYJGYYYYYYGGJOOHHKUUUUUUUNNNK",
    "...KYYYYJJJJGGGKLLLLKGGYJYYYYYYYYGJOOHHKUUUUUUNNNNK",
    "..KYYWWWGGGGJGGOKVVLKGGGJGYYYYYYGGJOHHHKUUUUUNNNNK.",
    "..KYYWWWGYGGGJGOHKVVKOGGJGGYYYYYGGJOHHHKUUUUNNNNNK.",
    ".KYYYJGGYYYGGGJOOHKVVKGGJGGGYYYGGGJHHHKNNNNNNNNNK..",
    ".KYYJGGYYYYGGGJOOHKVTKOGJGGGGYGGGJTHHHKNNNNNNNNK...",
    "KGYYJGGYYYYYGGJOOHKTTTKOOJGGGGGGJTHHHHKNNNNNNKK....",
    "KGYYJGYYYYYYGGJOOHHKTOKOOOJGGGGTTHHHHKHHHNKKK......",
    "KGGYJYYYYYYYYGJOOHHKTOJKHOOJJJTHHHHHHKHHKK.........",
    "KGGGJGYYYYYYGGJOHHHKJJJJKHHHHHHHHHHHKHKK...........",
    "KOGGJGGYYYYYGGJOHHHKOOOOJKHHHHHHHHKKKK.............",
    ".KGGJGGGYYYGGGJHHHKJJJJJOOKKHHHHKKVVK..............",
    ".KOGJGGGGYGGGJTHHHKHHHHHJJJJKKKKVVVVVK.............",
    "..KOOJGGGGGGJTHHHHKHHHHHHHHHVVVVVVVVVK.............",
    "..KOOOJGGGGTTHHHHKTTTJJHHHVVVVVVUUUUVVK............",
    "...KHOOJJJTHHHHHHKOTOJJHKVVUUUUUVVVVVVVK...........",
    "....KHHHHHHHHHHHKHOOOJJHVVVVVVVVVVVVVVVVK..........",
    ".....KHHHHHHHHKKKHHJJJHHKVVVVVVVVVVVVVKK...........",
    "......KKHHHHKK...KHHHHHK.KKVVVVVVVVKKK.............",
    "........KKKK......KHHHK....KKVVVKKK................",
    "...................KKK.......KKK..................."
  ] };
  const leaves = { x: 18, y: 36, rows: [
    ".........................................K.",
    "........................................KVK",
    ".......................................KVVK",
    ".KKKKKKKKKKKKK........................KVUVK",
    "KVVVVVVVVVVVVVKK.....................KVUUVK",
    ".KUNNLLUUUUUUVVVK...................KVUUNVK",
    ".KVULNNNLLLLUUUVVK..................KUUNVVK",
    "..KVULLLNNLLLLUUVVKK...............KVUNUVVK",
    "...KVULLLLNNNLLUUUVVK.............KVUUNUVVK",
    "...KVVULLLLLLNNLLUUVVK.........KKKVUUNUVVVK",
    "....KVUUULLLLLLNNLLUUVKK...KKKKVVVUUNUUVVVK",
    "....KVVUUULLLLLLLNLLUUVVKKKVVVVUUUUNUUUVVVK",
    ".....KVVUUULLLLLLLNNLUUUVVVUUUUUUUUNUUVVVVK",
    "......KVVUUULLLLLLLLNLLUUUUUUUUUUUNUUUVVVK.",
    "......KVVVUUUUULLLLLLNNLUUUUUNNNNNUUVVVVK..",
    ".......KVVVVVUUUUUUUULLNNNNNNUUUVVVVVVVK...",
    "........KKVVVVVVVUUUUUUUUUUUUVVVVVVVVKK....",
    "..........KKKKVVVVVVVUUUUVVVVVVVVVVVK......",
    "..............KKKVVVVVVVVVVVVVVVKKKK.......",
    ".................KKKKVVVVVKKKKKK...........",
    ".....................KKKKK................."
  ] };
  const coin = { x: 41, y: 5, rows: [
    ".......KKKKK........",
    ".....KKGYYGGKK......",
    "....KYYYYYYGGGK.....",
    "...KYYYYJJJJGGGK....",
    "..KYYWWWGGGGJGGOK...",
    "..KYYWWWGYGGGJGOHK..",
    ".KYYYJGGYYYGGGJOOHK.",
    ".KYYJGGYYYYGGGJOOHK.",
    "KGYYJGGYYYYYGGJOOHK.",
    "KGYYJGYYYYYYGGJOOHHK",
    "KGGYJYYYYYYYYGJOOHHK",
    "KGGGJGYYYYYYGGJOHHHK",
    "KOGGJGGYYYYYGGJOHHHK",
    ".KGGJGGGYYYGGGJHHHK.",
    ".KOGJGGGGYGGGJTHHHK.",
    "..KOOJGGGGGGJTHHHHK.",
    "..KOOOJGGGGTTHHHHK..",
    "...KHOOJJJTHHHHHHK..",
    "....KHHHHHHHHHHHK...",
    ".....KHHHHHHHHKK....",
    "......KKHHHHKK......",
    "........KKKK........"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 9, 1, 1);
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
    const t = frame % 66;
    const shake=Math.round(3*Math.sin(t*1.3)*pulse(t,4,9,16,21));
    const catchIt=pulse(t,15,25,42,56);
    const fall=Math.min(1,Math.max(0,(t-15)/13));
    const bounce=Math.round(4*pulse(t,28,31,32,36));
    paint(root);
    bend(branch,(j,y)=>shake*(24-y)/20);
    const y=Math.round(23*fall**2)-bounce;
    if(t<50||t>=58)paint(coin,shake-Math.round(2*catchIt),t<50?y:0);
    paint(leaves,0,Math.round(2-2*catchIt+2*pulse(t,26,29,30,33)));
    if(t>=46&&t<55)star(45,39,4-Math.abs(t-50),"Y");
    return canvas;
  };
})();
return coinroot_iso;
},
function(){
const dragonfly_iso = (() => {
  // 水辺のギンヤンマ　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", A: "#85bee0d9", W: "#fffefd", P: "#ff8980",
    Y: "#fff28a", V: "#154336", N: "#237942", U: "#4db349",
    L: "#adec55", Z: "#10959a", X: "#3bd7bf", d: "#64ceff",
    z: "#9cffe7", n: "#a8eeffe0", Q: "#0b5263"
  };
  const abdomen = { x: -1, y: 16, rows: [
    "...KKKK.................................",
    "..KzzXZKKKK.............................",
    ".KzzzzXQdZZKKK..........................",
    "KzzzzXXZddddQZKKKK......................",
    "KXzzXXZQddddQdddZQKKK...................",
    "KXXXXZZQzdddQddddQdZZKKK................",
    ".KZZZZQZzzzzQddddQddddQZKKKK............",
    "..KQQQQQQZZQzzzzdQddddQdddZQKKK.........",
    "...KKQQQQQQQZZZzQzzdddQddddQdZZKKKK.....",
    ".....KKKKQQQQQQQQZzzzzQddddQddddQZZKK...",
    ".........KKKQQQQQQQZZQzzzzdQddddQddZZK..",
    "............KKKKQQQQQQZZZzQzzdddQdddZZK.",
    "................KKKQQQQQQQQZzzzzQddzZZQK",
    "...................KKKQQQQQQQZZQzzzzZZQK",
    "......................KKKKQQQQQQQZZZZQQK",
    "..........................KKKQQQQQQQQQK.",
    ".............................KKKKQQQQK..",
    ".................................KKKK..."
  ] };
  const farWing = { x: 34, y: 2, rows: [
    "...................KK....",
    ".................KKQQK...",
    "...............KKQQAAQK..",
    "..............KQQAAAAAQK.",
    ".............KQAAAAAAAQK.",
    "............KQAAWAAAAAAQK",
    "...........KQAAWAAAAAAAQK",
    "..........KQAAWAAAAAAAQK.",
    ".........KQAAWAAAAAAAAQK.",
    "........KQAAAWAAAAAAAAQK.",
    ".......KQAAAAAAZAAAAAAQK.",
    "......KQAAAAAAZAAAAAAQK..",
    "......KQAAAAAAZAAAAAAQK..",
    ".....KQAAAAAAAAAAAAAQK...",
    "....KQAAAAAAZAAAAAAAQK...",
    "....KQAAAAAAZAAAAAAQK....",
    "...KQAAAAAAZAAAAAAAQK....",
    "...KQAAAAAZAAAAAAAQK.....",
    "..KQAAAAAAZAAAAAAQK......",
    "..KQAAAAAAAAAAAAAQK......",
    ".KQAAAAAZAAAAAAAQK.......",
    ".KQAAAAZAAAAAAAQK........",
    ".KQAAAAZAAAAAAQK.........",
    ".KQAAAZAAAAAAQK..........",
    "KQAAAZAAAAAAQK...........",
    "KQAAAZAAAAAQK............",
    ".KQAZAAAAAQK.............",
    ".KQAAAAAQQK..............",
    "..KQAAQQKK...............",
    "...KQQKK.................",
    "....KK..................."
  ] };
  const farRear = { x: 24, y: 1, rows: [
    "...KKK...........",
    "..KQQQK..........",
    ".KQAAAQK.........",
    "KQAAAAAQK........",
    "KQAAAAAAQK.......",
    "KQAAAAAAAQK......",
    "KQAAAAAAAAQK.....",
    "KQWAAAAAAAQK.....",
    "KQWAAAAAAAAQK....",
    "KQAWAAAAAAAQK....",
    "KQAWAAZAAAAAQK...",
    "KQAWAAZAAAAAQK...",
    "KQAWAAAZAAAAAQK..",
    "KQAAAAAAAAAAAQK..",
    ".KQAAAAZAAAAAAQK.",
    ".KQAAAAAZAAAAAQK.",
    ".KQAAAAAZAAAAAQK.",
    "..KQAAAAZAAAAAAQK",
    "..KQAAAAAAAAAAAQK",
    "...KQAAAAZAAAAAQK",
    "...KQAAAAAZAAAAQK",
    "....KQAAAAZAAAAQK",
    "....KQAAAAZAAAAQK",
    ".....KQAAAAZAAAQK",
    ".....KQAAAAZAAAQK",
    "......KQAAAZAAAQK",
    ".......KQAAAZAAQK",
    "........KQAAZAAQK",
    ".........KQAAAQK.",
    "..........KQQQK..",
    "...........KKK..."
  ] };
  const thorax = { x: 28, y: 12, rows: [
    ".................KKKKK.............",
    "...............KKVVVVVKK...........",
    "..............KVVXXXXXVVK.KKK......",
    ".............KVzzzzzzXXXVKzzXKK....",
    "............KVzzzzzzzXXXXVzzzXXK...",
    ".........KKKVzzzWWWzzXXXXXVzzXXXK..",
    "......KKKULVXzzzWWWzzXXXXXWWWXXXZK.",
    "....KKVLLLYVzzzzWWWzXXXXXXWWWXXXZK.",
    "...KVLLLYYVXXzzzzzzzXXXXXXZQVXXXZQK",
    "..KVLLYYLLVXXzzzzzzXzXXXXXZQVXXXZQK",
    ".KVLLLLLLLVXXXXXXXXXXXXXXZZQVXXZZQK",
    "KVVLLLLLLLVXXXXXXXXXXXXXXZZQVXZZZQK",
    "KVULLLLLLLVXXXXXXXXXXXXXZZQQVZZZQQK",
    "KVULLLLLLLLVXXXXXXXXXXXZZQQVZZZQQVK",
    "KVUULLLLLLLVXXXXXXXXXXZZZQQVZZQQQVK",
    "KVUUUUUUUUUUVZXXXXXXZZZZQQVZZQQQVVK",
    "KVUUUUUUUUUUUVZZZZZZZZQQQVQQQQQVVVK",
    ".KVUUUUUUUUUUUVZZZZZQQQQVNQQQNVVVVK",
    ".KVNNUUUUUUUNNNVVQQQPPPPNNVNNVVVVK.",
    "..KVNNNNNNNNNNNNVVVVPPPPNNNVVVVVVK.",
    "...KVNNNNNNNNNVVVVNNNNNNNVVVVVVVK..",
    "....KVVVVVVVVVVVVVVVVVVVVVVVVVKK...",
    ".....KKVVVVVVVVVVVVVVVVVVVVVVK.....",
    "......KKKVVVVVVVVVVKKKKKKKKKK......",
    "......KKKKKKKKKKKKKKKK.............",
    ".....KKK.....KKK..KKK..............",
    ".....KKK....KKK...KKK..............",
    "......K.....KKK....K...............",
    ".............K....................."
  ] };
  const wing = { x: 8, y: 3, rows: [
    "....KKKK.........................",
    "..KKQQQQKKK......................",
    ".KQQnnnnQQQKK....................",
    "KQnnnnnnnnnQQKK..................",
    "KQnnnnnnnnnnnQQKK................",
    "KQnnnnnnnnnnnnnQQK...............",
    "KQnnnnnnnnnXnnnnnQKK.............",
    "KQnnnnnnnnXnnnnnnnQQK............",
    ".KQnnWnnnnXnnnnnnnnnQK...........",
    ".KQnnnWnnXnnnnnXnnnnnQK..........",
    "..KQnnnWnXndnnnXnnnnnnQK.........",
    "...KQnnnWnnndnXnnnnnnnnQK........",
    "...KQnnnWnnnndXnnnnnnnnnQK.......",
    "....KQnnnnnnnXndnnnnnnnnnQK......",
    ".....KQnnnnnnnnndnnnnXnnnnQK.....",
    "......KQnnnnnnnnndnnXnnnnnnQK....",
    ".......KQnnnnnnnnndnXnnnnnnnQK...",
    "........KQnnnnnnnnnXdnnnnnnnQK...",
    ".........KQnnnnnnnnXndnnnnnnnQK..",
    "..........KQnnnnnnnnnndnnnnnnnQK.",
    "...........KQnnnnnnnnnndnnnnnnQK.",
    "............KQQnnnnnnnnndnnnnnnQK",
    ".............KKQnnnnnnnnnddnnnnQK",
    "...............KQQnnnnnnnnndnnnQK",
    "................KKQQnnnnnnnndnnQK",
    "..................KKQQnnnnnnnnnQK",
    "....................KKQQQnnnnQQK.",
    "......................KKKQQQQKK..",
    ".........................KKKK...."
  ] };
  const lowerWing = { x: 11, y: 27, rows: [
    ".....................KKKKKK....",
    "..................KKKQQQQQQK...",
    ".................KQQQnnnnnnQK..",
    "...............KKQnnnnnnnndnQK.",
    "..............KQQnnnnnnnndnnnQK",
    "............KKQnnnnnnnnndnnnnQK",
    "...........KQQnnnnnnnnddnnnnQK.",
    "..........KQnnnXnnnnndnnnnnnQK.",
    ".........KQnnnnnXnnndnnnnnnnQK.",
    "........KQnnnnnnnXXdnnnnnnnQK..",
    ".......KQnnnnnnnnndnnnnnnnnQK..",
    "......KQnnnnnnnnndnnnnnnnnQK...",
    ".....KQnnnXXnnnndnnnnnnnnnQK...",
    "....KQnnnnnnXXddnnnnnnnnnQK....",
    "...KQnnnnnnnndnnnnnnnnnnQK.....",
    "...KQnXnnnnndnnnnnnnnnnQK......",
    "..KQnnnXXnndnnnnnnnnnnQK.......",
    "..KQnnnnnXnnnnnnnnnnnQK........",
    ".KQnnnnnnnnnnWnnnnnnQK.........",
    ".KQnnnnnnnnWWnnnnnnQK..........",
    ".KQnnnnnnnWnnnnnnQQK...........",
    "KQnnnnnnWWnnnnnnQKK............",
    "KQnnnnnnnnnnnnQQK..............",
    ".KQnnnnnnnnnnQKK...............",
    "..KQnnnnnnQQQK.................",
    "...KQQQQQQKKK..................",
    "....KKKKKK....................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 12, 1, 1);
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
    const t = frame % 36;
    const phase=Math.PI*t/18;
    const beat=Math.sin(phase*6),y=Math.round(Math.sin(phase)*2);
    turn(farRear,36,28,-.23*beat*180/Math.PI,0,y,true);
    turn(farWing,38,28,.24*beat*180/Math.PI,0,y,true);
    turn(abdomen,34,29,-.33*pulse(t,4,13,21,34)*180/Math.PI,0,y,true);
    paint(thorax,0,y);
    turn(lowerWing,37,30,-.29*beat*180/Math.PI,0,y,true);
    turn(wing,36,27,-.31*beat*180/Math.PI,0,y,true);
    return canvas;
  };
})();
return dragonfly_iso;
},
function(){
const sling_iso = (() => {
  // 羊飼いの石投げひも　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", E: "#bf1c39", P: "#ff8980",
    G: "#ffbf2f", Y: "#fff28a", O: "#ca7026", H: "#733828",
    T: "#ea9647", I: "#ffdf9e", J: "#aa5128"
  };
  const loop = { x: -1, y: 30, rows: [
    "........KKKKKKKK.......",
    "......KKGGGGGGGGKK.....",
    ".....KGGGGGYYYYGGGK....",
    "....KGGGGYYGGGGYYYGK...",
    "...KGGGYYGOOOOGGGGGGK..",
    "..KGGGYGOOOOOOOOGGGGGK.",
    "..KGGYGOOOKKKKOOOGGGGK.",
    ".KGGGYOOKK....KKOGGGGHK",
    ".KGGYOOK........KOGGGGK",
    ".KGYGOK.........KOGGGGK",
    "KGGGGOK.........KOGGGGK",
    "KGGGGOK.........KOGGGHK",
    "KGGGGOK.........KOGGGHK",
    ".KGGGGK.........KGGGGHK",
    ".KGGGGK........KGGIGHHK",
    ".KGGGGGKK....KKGIIGGHK.",
    "..KGGGGGGKKKKGIIGGGHHK.",
    "...KGGGGGGGGGIGGGGHHK..",
    "....KGGGGGGGGGGGGHHK...",
    ".....KKGGGGGGGGHHHK....",
    ".......KHHHHHHHHKK.....",
    "........KKKKKKKK......."
  ] };
  const pouch = { x: 19, y: 13, rows: [
    "...........................KKKKK...",
    "..........................KYYYGGK..",
    ".........................KYYYYYGGK.",
    "........................KYYYOOJGGOK",
    "...KKKKK................KYYOOOOHGOK",
    "..KYYYGGK...............KGYOOOJHOOK",
    ".KYYYYYGGK............KKHGGJJJJHOHK",
    "KYYYOOJGGOK.........KKHJJOGGHHHOHHK",
    "KYYOOOOHGOK.......KKHJJJTTOOOOOHHK.",
    "KGYOOOJHOOKKK...KKHJJJJTTTTHHHHHK..",
    "KGGJJJJHOHJJJKKKHJJJJTTTTTTTJJJHK..",
    "KOGGHHHOHHTTJJJJJJJTTTIITTTTJJHHK..",
    ".KOOOOOHHTIIITTJJTTTIITTTTTTJJHHK..",
    "..KHHHHHTTTTTIITTTIITTTTTTTJJHHK...",
    "...KKKHJJTTTTTTIIITTTTTTTJJJJHHK...",
    "......KHJJTTTTTTTTTTTTTTJJJJHHK....",
    "......KHJJJJTTTTTTTTTTJJJJJHHHK....",
    ".......KHJJJJJTTTTTTTJJJJJJHHK.....",
    ".......KHJJHHJJJJTTJJHHJJJHHHK.....",
    "........KHJJJHHHJJJHHJJJJHHHK......",
    "........KHHHJJJJHHHJJJJHHHHK.......",
    ".........KKHHHJJJJJJJHHHHKK........",
    "...........KKHHHJJJHHHHKK..........",
    ".............KKHHHHHHKK............",
    "...............KKHHKK..............",
    ".................KK................"
  ] };
  const pebble = { x: 25, y: 6, rows: [
    ".........KKKKK.........",
    "......KKKAAAAAKKK......",
    ".....KACCCCCAAAASK.....",
    "....KCCCCCCCCAAAASK....",
    "...KCCCCCCCCCCAAASSK...",
    "..KCCCCCCCCCCCAAAASSK..",
    ".KACCCCCCCCCCAAAAASSBK.",
    ".KCCCCCCCCCCCAAAAASSBK.",
    "KACCCCCCCCCCAAAAASSSBBK",
    "KAACCCCCCCCAAAAAASSSBBK",
    "KAACCCCCCCAAAAAASSSSBBK",
    "KAAAAAAAAAAAAAASSSSBBDK",
    "KAAAAAAAAAAAASSSSSBBBDK",
    "KSAAAAAAAAAASSSSSSBBDDK",
    "KSSAAAAAAAASSSSSSSBBDDK",
    ".KSSSSAASSSSSSSSSBBDDK.",
    ".KSSSSSSSSSSSSSSBBDDDK.",
    "..KBSSSSSSSSBBBBBDDDK..",
    "...KBBBBBBBBBBBDDDDK...",
    "....KBBBBBBBBDDDDDK....",
    ".....KDDDDDDDDDDDK.....",
    "......KKKDDDDDKKK......",
    ".........KKKKK........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 10, 1, 1);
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
    const lift=pulse(t,2,15,18,26),hang=pulse(t,20,31,40,54);
    const x=Math.round(4*lift-18*hang),y=Math.round(-5*lift+hang*21);
    const hold=Math.round(22*hang),startY=42-hold;
    for(const [u,v,sign] of [[24,22,-1],[48,18,1]]){
      const mx=Math.round((11+u+x)/2+sign*(4+3*hang));
      const my=Math.round((startY+y+v)/2+sign*8*(1-hang));
      for(const [w,c] of [[5,"K"],[3,"E"],[1,"P"]]){
        stroke(11,startY,mx,my,w,c);
        stroke(mx,my,x+u,y+v,w,c);
      }
    }
    paint(loop,0,-hold);
    if(t<18||t>=53)paint(pebble,x,y);
    else if(t<22)paint(pebble,4+(t-18)*3,-5-(t-18));
    else if(t>47)paint(pebble,x,y-(53-t)*3);
    paint(pouch,x,y);
    return canvas;
  };
})();
return sling_iso;
},
function(){
const millefeuille_iso = (() => {
  // 木いちごのミルフィーユ　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", N: "#237942", L: "#adec55",
    T: "#ea9647", F: "#fff2ce", I: "#ffdf9e", J: "#aa5128"
  };
  const pastry = { x: 1, y: 16, rows: [
    "...................................K.......................",
    ".................................KKHKK.....................",
    "...............................KKHHYHHKK...................",
    ".............................KKHHYYYYYHHKK.................",
    "...........................KKHHYYYYYYYYYHHKK...............",
    ".........................KKHHYYYYYYIYYYYYYHHKK.............",
    ".......................KKHHYYYYYYIIYIIYYYYYYHHKK...........",
    ".....................KKHHYYYYYYIIYYYYYIIYYYYYYHHKK.........",
    "...................KKHHYYYYYYIIYYYYYYYYYIIYYYYYYHHKK.......",
    ".................KKHHYYYYYYIIYYYGGGYYYYYYYIIYYYYYYHHKK.....",
    "...............KKHHYYYYYYIIYYYGGYYYGGYYYYYYYIIYYYYYYHHKK...",
    ".............KKHHYYYYYYIIYYYGGYYYYYYYGGYYYYYYYIIYYYYYYHHK..",
    "...........KKHHYYYYYYIIYYYGGYYYYYYYYYYYGGYYYYYYYIIYYYYYIHK.",
    ".........KKHHYYYYYYIIYYYGGYYYYYYYYYYYYYYYYYYYYYYYYYYYFIOHK.",
    ".......KKHHYYYYYYIIYYYGGYYYYYYYYYYYYYYYYYYYYYYYYYYYFFOOOHK.",
    ".....KKHHYYYYYYIIYYYGGYYYYYYYYYYYYYYYYYYYYYYYYYYIIIOOOTOHK.",
    "...KKHHYYYYYYIIYYYGGYYYYYYYYYYYYYYYYYYYYYYYYYYYFFOOOTTOHHK.",
    "..KHHYYYYYYIIYYYGGYYYYYYYYYYYYYYYYYYYYYYYYYYYFFOOOTTOHHHHK.",
    ".KHIYYYYYIIYYYGGYYYYYYYYYYYYYYYYYYYYYYYYYYIIIOOOTTOHHHHHK..",
    ".KHJFFYIIYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYFFOOOTTOHHHHHHGHK.",
    ".KHJJJFFYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYFFOOOTTOHHHHHHYYGHK.",
    ".KHJJJJJFFIIIYYYYYYYYYYYYYYYYYYYYYYYYFFOOOTTOHHHHHHYYYGGOHK",
    ".KHHJTJJJJFFYYYYYYYYYYYYYYYYYYYYYYIIIOOOTTOHHHHHHFYYYYGGOHK",
    ".KHHHHTTJJJJFFYYYYYYYYYYYYYYYYYYYFFOOOTTOHHHHHHYYYYYYGGOOHK",
    "..KHHHHHTTJJJJFFIIIYYYYYYYYYYYYFFOOOTTOHHHHHHYYYYYYYGGGOHK.",
    ".KHFHHHHHHTTJJJJFFYYYYYYYYYYYIIIOOTTOHHHHHHFYGGGGGGGGOOOHK.",
    ".KHFFFHHHHHHTTJJJJFFYYYYYYYFFOOOTTOHHHHHHFFYYYGGGGGOOOOHHK.",
    "KHYFFFFFHHHHHHTTJJJJFFIIIFFOOOTTOHHHHHHYYYYYYYGGOOOOOHHHHK.",
    "KHYYFFFFYYHHHHHHTTJJJJFFFOOOTTOHHHHHHYYYYYYYYGGGOHHHHHHHK..",
    "KHYYYYYYYYFFHHHHHHTTJJJYOOTTOHHHHHHFYYGGGGGGGGOOOHHHHHHK...",
    ".KHYYYYYYYFFFFHHHHHHTTJYTTOHHHHHHYYYYYYGGGGGOOOOHHHHHKK....",
    ".KHGGGGGGYFFFFFFHHHHHHTTOHHHHHHYYYYYYYGGGOOOOOHHHHHKK......",
    ".KHHGGGGGYYFFFFYYFHHHHHHHHHHHFYGGGGGGGGOOOHHHHHHHKK........",
    ".KHHHHOOOYYYYYYYYFFFHHHHHHHFFYYYGGGGGOOOOHHHHHHKK..........",
    "..KHHHHHHHYYYYYYYFFFFFHHHYYYYYYYGGOOOOOHHHHHHKK............",
    "...KHHHHHHGGGGGGYYFFFFYYYYYYYYYGGGOHHHHHHHHKK..............",
    "....KKHHHHHGGGGGYYYYYYYYGGGGGGGGOOOHHHHHHKK................",
    "......KKHHHHHOOOOYYYYYYYGGGGGGOOOOHHHHHKK..................",
    "........KKHHHHHHHGGGGGGGGOOOOOOOHHHHHKK....................",
    "..........KKHHHHHHGGGGGOOOOHHHHHHHHKK......................",
    "............KKHHHHHHOOOOOHHHHHHHHKK........................",
    "..............KKHHHHHHHHHHHHHHHKK..........................",
    "................KKHHHHHHHHHHHKK............................",
    "..................KKHHHHHHHKK..............................",
    "....................KKHHHKK................................",
    "......................KKK.................................."
  ] };
  const filling = { x: 2, y: 20, rows: [
    "...............................................HHHHH.....",
    ".............................................HHFFFYYHH...",
    "............................................HFFFFFFYYGH..",
    "...........................................HFFFFFFFYYYGH.",
    "........................................HHHHFFFFFFFYYYGH.",
    "......................................HHFFFYFFFFFFYYYGGOH",
    ".....HHHHH...........................HFFFFFYYFFFFYYYYGGOH",
    "...HHFFFYYHH.....................HHHHFFFFFFYYYYYYYYYGGOOH",
    "..HFFFFFFYYGH..................HHFFFYFFFFFFFYYYYYYYGGGOH.",
    ".HFFFFFFFYYYGH................HFFFFFYFFFFFFYGGGGGGGGOOOH.",
    ".HFFFFFFFYYYGHHHH............HFFFPPPYYFFFFYYYGGGGGOOOOH..",
    "HYFFFFFFYYYGFFFYYHH.......HHHHFFPPPPYYYYYYYYYGGOOOOOHH...",
    "HYYFFFFYYYFFFFFFYYGH....HHFFFYFPPFFPPYYYYYYYGGGOHHHH.....",
    "HYYYYYYYYFFFPPPRRYYGHHHHFFFFFYYPPPPPRGGGGGGGGOOOH........",
    ".HYYYYYYYFFPPPPPRRYFFFYFFFFFFYYRPPPRRRGGGGGOOOOH.........",
    ".HGGGGGGYFPPFFPPRFFFFFFFFFFFFFYRRRRRREEMOOOOOHH..........",
    "..HGGGGGYYPPPPPRFFFFFFYFFFFFFYGERRREEEMMOHHHH............",
    "...HHOOOYYRPPPRRFFFFFFYYFFFFYYYGEEEEEMMOH................",
    ".....HHHHYRRRRRYFFFFFFYYYYYYYYYGGMMMMMHH.................",
    "........HGERRREYYFFFFYYYYYYYYYGGGOHHHH...................",
    ".........HGEEEEYYYYYYYYGGGGGGGGOOOH......................",
    "..........HHMMMMYYYYYYYGGGGGGOOOOH.......................",
    "............HHHHGGGGGGGGOOOOOOOHH........................",
    "................HGGGGGOOOOHHHHH..........................",
    ".................HHOOOOOHH...............................",
    "...................HHHHH................................."
  ] };
  const top = { x: 2, y: 4, rows: [
    "................................KKKKK....................",
    "..............................KKMMMMMKK..................",
    "....................KKKKK....KMMRRRRRMMK.................",
    "..................KKMMMMMKK.KMRRRPPRRRRMK................",
    ".................KMMRRRRRMMKMRRRPPPREPPRMK...............",
    "................KMRRRPPRRRRMRPPRPPRRPPPREMK..............",
    "..............KKMRRRPPPREPMRPWWRRRREPPRREMMKK............",
    ".......KKKKKKKNMRPPRPPRRPPMRPWWREEEMRRREMEMHHKK..........",
    "......KNNNNNNNMRPWWRRRREPPMRRRREMPPRREEMEEMYYHHKK........",
    ".......KLLNNNNMRPWWREEEMRRMRMMMMMPPREPPREMMYYYYHHKK......",
    "........KNLLLNMRRRREMPPRREMMRRRRRMMRPPPREMMYYYYYYHHKK....",
    ".........KNNNLMRRPPRPPPREMRRRPPRRRRMPPRREMMIIYYYYYYHHKK..",
    "..........KNNNMRPPPRPPRRMRRRPPPREPPRMRREMMMYYIIYYYYYYHHK.",
    "..........KNNNMRPPRRRRRMRPPRPPRRPPPREMEMMMYYYYYIIYYYYYIHK",
    "........KKHHNNMERRREMEMRPWWRRRREPPRREMMMMYYYYYYYYYYYFIOHK",
    "......KKHHYYYNNMEEEMEPMRPWWREEEMRRREMEMMYYYYYYYYYYFFOOOHK",
    "....KKHHYYYYYYNNMEEEEPMRRRREMPPRREEMEEMYYYYYYYYIIIOOOTOHK",
    "..KKHHYYYYYYIIYYYMMMMRMRRPPRPPPREPPREMMYYYYYYYFFOOOTTOHHK",
    ".KHHYYYYYYIIYYYGGYMMMMMRPPPRPPRRPPPREMMYYYYYFFOOOTTOHHHHK",
    "KHIYYYYYIIYYYGGYYYYYMMMRPPRRRRREPPRREMMYYIIIOOOTTOHHHHHK.",
    "KHJFFYIIYYYYYYYYYYYYYYMERRREMEPPRRREMMMYFFOOOTTOHHHHHHK..",
    "KHJJJFFYYYYYYYYYYYYYYYYMEEEMEPPPREEMMMFFOOOTTOHHHHHHKK...",
    "KHJJJJJFFIIIYYYYYYYYYYYYMEEEEPPRREMMMFOOOTTOHHHHHHKK.....",
    "KHHJTJJJJFFYYYYYYYYYYYYYYMMMMRRREMMMOOOTTOHHHHHHKK.......",
    "KHHHHTTJJJJFFYYYYYYYYYYYYYMMMMEEMMMOOTTOHHHHHHKK.........",
    ".KHHHHHTTJJJJFFIIIYYYYYYYYYYMMMMMOOTTOHHHHHHKK...........",
    "..KHHHHHHTTJJJJFFYYYYYYYYYYYIIIOOTTOHHHHHHKK.............",
    "...KKHHHHHHTTJJJJFFYYYYYYYFFOOOTTOHHHHHHKK...............",
    ".....KKHHHHHHTTJJJJFFIIIFFOOOTTOHHHHHHKK.................",
    ".......KKHHHHHHTTJJJJFFFOOOTTOHHHHHHKK...................",
    ".........KKHHHHHHTTJJJYOOTTOHHHHHHKK.....................",
    "...........KKHHHHHHTTJYTTOHHHHHHKK.......................",
    ".............KKHHHHHHTTOHHHHHHKK.........................",
    "...............KKHHHHHHHHHHHKK...........................",
    ".................KKHHHHHHHKK.............................",
    "...................KKHHHKK...............................",
    ".....................KKK................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 11, 1, 1);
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
    const lift=pulse(t,3,13,17,27),squish=pulse(t,24,28,32,46);
    paint(pastry);
    stretch(filling,29,40,1+.14*squish,1-.22*squish);
    paint(top,-Math.round(1.5*lift),-Math.round(7*lift)+Math.round(2*squish));
    for(const [x,start,dir] of [[10,26,-1],[50,28,1],[47,33,1]]){
      const v=t-start;
      if(v<0||v>11)continue;
      const px=x+dir*Math.round(v*.73),py=21+Math.round(.28*v*v);
      disc("H",px,py,2);
      disc("T",px,py-1,1);
    }
    return canvas;
  };
})();
return millefeuille_iso;
},
function(){
const dovecote_iso = (() => {
  // 庭の鳩小屋　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55", T: "#ea9647", F: "#fff2ce",
    I: "#ffdf9e", J: "#aa5128"
  };
  const house = { x: 0, y: -2, rows: [
    ".......................KKKKK.......................",
    "......................KHHHHHK......................",
    ".....................KHYFFYGHK.....................",
    "....................KHYFFFYYOHK....................",
    "....................KHFFFFYGOHK....................",
    "................KKKKKHYYYYYGOHKKKKK................",
    "..............KKKKKKKHGYYYGOHHKKKKKKK..............",
    "............KKKKNNNNNHOGGGOHHHNNNNNKKKK............",
    "..........KKKKNNNNNUUUHHOHHHHVNNNNNNNKKKK..........",
    "........KKKKNNNNNNUULLLHHHHHNVVVNNNNNNNKKKK........",
    "......KKKKNNNNNNNUULULUVLUUVNNVVVNNNNNNNNKKKK......",
    "....KKKKNNNNNNNUUULUULUVLUUVVNNNVVNNNNNNNNNKKKK....",
    "..KKKKNNNNNNNNUULLUULUVLUUUUVNNNNVVVNNNNNNNNNKKKK..",
    ".KKKNNNNNNNNNUULUUUULUVLUUUUVVNNNNVVVNNNNNNNNNNKKK.",
    "KKNNNNNNNNNUUULUUUULUVLUUUUUUVNNNNNNVVVNNNNNNNNNVKK",
    "KKNNNNNNNNUULLUUUUULUVLUUUUUUVNNNNNNNVVVNNNNNNNNVKK",
    "KKNNNNNNNUULUUUUUULUUVLUUUUUUVVNNNNNNNVVVNNNNNNNVKK",
    "KKNNNNNUULLUUUUUUULUVLUUUUUUUUVNNNNNNNNNVVVNNNNNVKK",
    "KKNNNNUULUUUUUUUUULUVLUUUUUUUUVVNNNNNNNNNVVVNNNNVKK",
    "KKNNNUULUUUUUUUUULUNNNNNNNNNNNNVNNNNNNNNNNVVVNNNVKK",
    "KKNUULLUUUUUUUUUULULLLLLLLLLLLUVNNNNNNNNNNNNVVVNVKK",
    "KKUULUUUUUUUUUUULUULUUUUUUUUUUUVVNNNNNNNNNNNNVVVNKK",
    "KKVUUUUUUUUUUUUULUVLUUUUNUUUUUUUVNNNNNNNNNNNNNVNVKK",
    "KKVVVUUUUUUUUUULUUVLUUUUNUUUUUUUVNNNNNNNNNNNNNVVVKK",
    "KKVVVVVUUUUUUUULUULUUUUUNUUUUUUUVVNNNNNNNNNVVVVVVKK",
    ".KKVVVVVVUUUUULUUVLUUUUUNUUUUUUUUVNNNNNNNVVVVVVVKK.",
    "..KKKVVVVVVUUULUULUUUUUUNUUUUUUUUVVNNNNVVVVVVVKKK..",
    "...KKKKVVVVVVUUUVLUUUUUUNUUUUUUUUUVNNVVVVVVVKKKK...",
    "....KTOKKVVVVVVUVLLLLLLLLLLLLLLLLLVVVVVVVVKKHTK....",
    "..KKKTOFTKKVVVVVNNNNNNNNNNNNNNNNNNVVVVVVKKHJHTKKK..",
    ".KKKITOFTTTKKVVVNNNNNNNNNNNNNNNNNNVVVVKKKKHJHTIKKK.",
    "KKIIITOFTTTOFKKVNNNNNNNNNNNNNNNNNNVVKKKKKKHJHTIIHKK",
    "KKIIITOFTTTOFTTKKKKKKKKKKKKKKKKKKKKKHKKKKKHJHTIIHKK",
    "KKIIITOFTTTOFTTTOFHKKKKKKKKKKKKKHIHTHKKKKKHJHTIIHKK",
    "KKIIITOFTTTOFTTTOFHKKKKKKKKKKKKKHIHTHKKKKKHJHTIIHKK",
    "KKIIITOFTTTOFTTTOFHKKKKKKKKKKKKKHIHTHHKKKHHJHTIIHKK",
    "KKIIITOFTTTOFTTTOFHKKKKKKKKKKKKKHIHTJHKKKHJJHTIIHKK",
    "KKIIITTTTTTOFTTTOFHHKKKKKKKKKKKHHIHTJJHHHJJJJJIIHKK",
    "KKOFIITTTTTOFTTTOFIHKKKKHKKKKKKHIIHTJJJHTJJJJIIIHKK",
    "KKOOFFIITTTOFTTTOFIHHKHHIHHKKKHHIIHTJJJHTJJIIIFJHKK",
    "KKOOOOFFIITTTTTTOFIIHHIIIIIHHHHFIIHTJJJJJIIIFFJJHKK",
    "KKOOOOOOFFIITTTTOFHHIIIIIIIIIHHFIIHTJJJIIIFFJJJJHKK",
    "KKOOOOOOOOFFIITTTHFIIIIIIIIIIIIHHIJJJIIIFFJJJJJJHKK",
    ".KKOOOOOOOOOFFIITHJFFIIIIIIIIIIIIHHIIIFFJJJJJJJJKK.",
    "..KKKOOOOOOOOOFFIHHJJFFIIIIIIIIIIIIHHFJJJJJJJJKKK..",
    "...KKKKOOOOOOOOOFHHHHJJFFIIIIIIIIIIIIHHJJJJJKKKK...",
    ".....KKKKOOOOOOOJJHHHHHJJFFIIIIIIIIIIIFHJJKKKK.....",
    ".......KKKKOOOOOJJJHHHHHHJJFFIIIIIIIFFOHKKKK.......",
    ".........KKKKOOOJJJJJHHHHHHJJFFIIIFFOOHHKK.........",
    "...........KKKKOJJJJJJJHHHHHHJJFFFOOHHHHK..........",
    ".............KKKKKKKKKKKKHHHHHHJIOHHHHHK...........",
    "...............KKKKOTITTJTTHHHHHHHHHHHK............",
    ".................KKOTITTJTTTOHHHHHHHKK.............",
    ".................KKOTITTJTTTOOJHHHKK...............",
    ".................KKOTITTJTTTOOJHKK.................",
    ".................KKOTITTJTTTOOJHKK.................",
    ".................KKOTITTJTTTOOJHKK.................",
    ".................KKOTITTTJTTOOJHKK.................",
    ".................KKOTTTTTJTTOOJHKK.................",
    ".................KKJTTTTTTTTOOJHKK.................",
    ".................KKJOOTTTTTTOJHHKK.................",
    "..................KKOOOOOOOJJJHKK..................",
    "...................KKKOOOOOJJKKK...................",
    "....................KKKKKKKKKKK....................",
    "......................KKKKKKK......................"
  ] };
  const bird = { x: 17, y: 22, rows: [
    "......................KKKKK..........",
    "....................KKWWWWWKK........",
    "...................KWWWWWWWWCK.......",
    "..................KWWWWWWWWWCCK......",
    "..................KWWWWWWWWWCCK......",
    "...............KKKWWWWWWWWKKCCAK.....",
    ".............KKCWWWWWWWWWKWKKCAK.....",
    "...........KKWWWWWWWWWWWWKKKKOAK.....",
    "....KKKK..KCWWWWWWWWWWWWWWKKCGOOK....",
    "..KKSSSSKKCWWWWWWWCWWWWWCCCCAOGGOKK..",
    ".KSCCCSSSSCWWWWWWWWCCCCCCCAAAOOOGGOK.",
    "KSSSSSCCCCCWWWWWWWCACCCCAAASSOOOOOOOK",
    ".KSSSSSSSCCCCCCCCCCCAAAAASSSSKKKKKKK.",
    "..KSSSSSSACCCCCCCCCCAASSSSSBK........",
    "...KSSSSSSACCCCCCCAAAAASSBBK.........",
    "....KSSSSSSAAAAAAAAAASSSBBBK.........",
    ".....KSSSSSSSAAAAASSSSSBBBK..........",
    "......KKKSSSSSSSSSSSBBBBKK...........",
    ".........KKKKKKBBBBBBBJK.............",
    "...............KKOKKKKJKK............",
    "................KOKKKKJJJK...........",
    "................KOOOOKKKK............",
    ".................KKKK................"
  ] };
  const wing = { x: 16, y: 27, rows: [
    "...KKKK................",
    "..KAAAAKKK.............",
    ".KSWWAAAAAKK...........",
    ".KSAAWWWAAAAKKKKKKK....",
    ".KSSSAAAWWAAAAWWWCCKK..",
    ".KBSSAAAAAWWWWWWWWCCAK.",
    "KBBBSWWWAAAWWWWWWWCCCAK",
    ".KBBSAAAWWWWWWWWWWCCAAK",
    "..KBSSSSAAACWWWWCCCCAAK",
    "...KBSSAAAACCCCCCCCAASK",
    "....KBSWWWWACCCCAAAASSK",
    ".....KSAAAAAAAAAAASSSK.",
    ".....KSSSSSSSSSSSSSKK..",
    "......KSSSSSSSSSSBBK...",
    ".......KKBBBBBBBBBK....",
    ".........KKKKKKKKK....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 10, 1, 1);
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
    const t = frame % 64;
    const flight=pulse(t,9,21,46,56);
    paint(house);
    if(flight>0){
      const dx=-Math.round(11*(1-flight));
      const flap=Math.sin(t*Math.PI/6)*pulse(t,20,25,39,46);
      const size=.43+.57*flight;
      stretch(bird,35,34,size,size,dx);
      if(flight===1) turn(wing,34,35,(.41+flap*.63)*180/Math.PI,0,0,true);
      else stretch(wing,34,35,size,size,dx);
    }
    return canvas;
  };
})();
return dovecote_iso;
},
function(){
const lilyvalley_iso = (() => {
  // 初夏のすずらん　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    s: "#7182a5", V: "#154336", N: "#237942", U: "#4db349",
    L: "#adec55", l: "#cef58a"
  };
  const foliage = { x: -2, y: 0, rows: [
    "...................................KKKKKKK...............",
    ".................................KKVLLLLLVKKKK...........",
    "..............................KKKVLLVVVVVLLLLVKK.........",
    "............................KKVVLLVVVVVVVVVVVLLVK........",
    "...........................KVVLLVVVVVKKKVVLVVVVLVK.......",
    "..........................KVLLVVUUVKK...KKKLVVVVLVKK.....",
    ".........................KVLVVUUKUK........KLKVVVLLVK....",
    ".........................KLVVVKK.KUK.......KLKKVVVVLVK...",
    "........................KVLVVK...KUK........KLKKVVVLVK...",
    ".......................KVLVVVK...KUK........KLK.KKVVLVK..",
    "......................KVLVVVK.....K..........K...KVVLVK..",
    "......................KLVVVK......................KVLVK..",
    ".....................KVLVVK.......................KVVLVK.",
    ".....................KLVVNK.......................KVVLVK.",
    ".KK..................KLNNNK........................KVLVK.",
    "KNNKK...............KVNVVKNK.......................KVVLK.",
    "KNUNNKK.............KVLVVKNK.......................KVVLVK",
    ".KUUUNNKK...........KLVVKKNK.......................KVVVVK",
    ".KNUUUNNNKK........KVLVVK.K.........................KVVVK",
    "..KUULUNNNNK.......KVLVVK...........................KVVVK",
    "..KNUULUUNNNK......KLVVK.............................KKK.",
    "...KUULLUUNNNK.....KLVVK.................................",
    "...KUUULLUUUNNKK...KLVVK...........................K.....",
    "...KNUULLLUUUNNNK..KLVVK..........................KVK....",
    "...KNUUULLLLUUNNNK.KLVVKK.......................KKVVVK...",
    "....KNUUULLLLUUNNNKKLNNNNK.....................KVVVUVK...",
    "....KNUUULLLLLUNNNNKLVVKNK....................KVVVLVVK...",
    "....KNUUUULLLLLUNNNNLVVKKNK.................KKVVVLUVVK...",
    "....KNNUUULLLLLLUNNNNVVKKNK...............KKVVVVULVVK....",
    "....KNNUUUULLLLLUUNNNVVKKNK.............KKVVVVVULVVVK....",
    ".....KNNUUULLLLLLUUNNNVKKNK..........KKKVVVVVUULUVVVK....",
    ".....KNNUVUULLLLLUUUNNVK.KNK.......KKVVVVVVUUULUVVVVK....",
    ".....KNNNUVUULLLLLUUNNNK.KNK.....KKVVVVVVUUUUULVVNVVK....",
    ".....KNNNUVUUULLLLUUUNNNK.K.....KVVVVVUUUUllULUVNNVVK....",
    ".....KNNNUUVUUULLLLUUUNNK......KVVVVUUUUllUULUVNNVVVK....",
    "......KNNNUVUUUULLLUUUNNNK....KVVVUUUUllUULLUVNNNVVVK....",
    "......KNNNUUVUUULLLLUUUNNK....KVVUUUllUUULUUUVNNVVVK.....",
    "......KNNNNUVUUUULLLUUUNNNK..KVVVUUlUUUULUUUVNNNVVVK.....",
    ".......KNNNUUVUUUULLLUUNNNK.KVVVUUlUUULLUUUVNNNNVVVK.....",
    ".......KNNNNUVUUUUULLUUUNNNKKVVVUUlUULUUUUUNNNNVVVVK.....",
    "........KNNNNUVUUUUULLUUNNNKVVVUUlUULUUUUUNNNNNVVVK......",
    "........KNNNNNVUUUUUULUUNNNVVVUUlUULUUUUUNNNNNVVVVK......",
    ".........KNNNNNVUUUUUULUUNNVVVUlUUULUUUUNNNNNNVVVK.......",
    "..........KNNNNNVUUUUULUUNVVVUUUUULUUUUNNNNNNVVVVK.......",
    "..........KNNNNNNVUUUUULUNVVVUUUULUUUUNNNNNNNVVVK........",
    "...........KNNNNNNVUUUULUUVVVUUUULUUUNNNNNNNVVVK.........",
    "...........KNNNNNNNVUUUULUVVUUUULUUUNNNNNNNVVVVK.........",
    "............KNNNNNNNVUUULVVVUUULUUUNNNNNNNVVVVK..........",
    ".............KNNNNNNVNUUUVVVUUULUUVNNNNNNVVVVVK..........",
    "..............KKNNNNNVNUUVVVUULUUVNNNNNNVVVVVK...........",
    "................KKNNNNVNNVVUULUUVNNNNNNVVVVVK............",
    "..................KKNNNVNVVUULUVNNNNNNVVVVVK.............",
    "....................KNNNVVVULUVNNNNNVVVVVKK..............",
    ".....................KKNVVVLUVNNNNVVVVVVK................",
    ".......................KVVULVNNNVVVVVVVK.................",
    ".......................KVVLVNNVVVVVVVKK..................",
    ".......................KVVVVVVVVVVVKK....................",
    "........................KVVVVVVVVKK......................",
    ".........................KKVVVVKK........................",
    "...........................KKKK.........................."
  ] };
  const bell = { x: -7, y: -2, rows: [
    "......KKK......",
    ".....KVVVK.....",
    "....KVULUVK....",
    "...KVUULLNVK...",
    "..KBCWWWWCBK...",
    "..KCWWWWWWAK...",
    "..KCWWWWWWCBK..",
    ".KBCWWWWWWCBK..",
    ".KCWWWWWWWACBK.",
    "KACWWWCCWWWWCAK",
    "KCWWCAssACWWCAK",
    "KBCCCAGYGACCCBK",
    ".KABsBYGGBsBAK.",
    "..KKKKOGKKKKK..",
    "......KK......."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 10, 1, 1);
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
    const t = frame % 72;
    paint(foliage);
    const flowers=[[24,32],[24,18],[32,8],[44,8],[51,19]];
    flowers.forEach(([x,y],i)=>{
      const age=t-8*i;
      const swing=Math.sin(age*.38)*pulse(age,0,5,15,29);
      turn(bell,0,0,(swing*.38-.14)*180/Math.PI,x,y,true);
      if(age>9&&age<23){
        const px=x+3+Math.round(2*Math.sin(age*.44)),py=y+age;
        disc("G",px,py,1);
        dot(px,py-1,"Y");
      }
    });
    return canvas;
  };
})();
return lilyvalley_iso;
},
function(){
const levelmeter_iso = (() => {
  // 電波の強さ　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", b: "#2a56ae",
    c: "#258ee8", w: "#f1f9ff", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55", d: "#64ceff", n: "#bcf4ff",
    Q: "#0b5263"
  };
  const aerial = { x: -1, y: 17, rows: [
    ".......KKKKK.......",
    ".....KKQQQQQKK.....",
    "....KQQdddddQQK....",
    "...KQCCCCCdddcQK...",
    "..KQCCCCCCCdddcQK..",
    ".KQdCCWWWCCdddcbQK.",
    ".KQCCCWWWCCdddcbQK.",
    "KQdCCCCCCCdddccbbQK",
    "KQddCCCCCddddccbQQK",
    "KQddddddddddcccbQQK",
    "KQcddddddddcccbbQQK",
    "KQcdddddddcccbbQQQK",
    ".KQcccccccccbbbQQK.",
    ".KQbccccccbbbbQQQK.",
    "..KQbbbbbbbbQQQQK..",
    "...KQQbbbbQQQQQK...",
    "....KQQQQQQQQQK....",
    ".....KAQQQQQBK.....",
    ".....KAWCCCABK.....",
    ".....KAWCCCABK.....",
    ".....KAWCCCABK.....",
    ".....KAWCCCABK.....",
    ".....KAWCCCABK.....",
    ".....KAWCCCABK.....",
    ".....KAWCCCABK.....",
    ".....KAWCCCABK.....",
    ".....KAWCCCABK.....",
    ".....KAWCCCABK.....",
    ".....KAWCCCABK.....",
    ".....KAWCCCABK.....",
    ".....KAWCCCABK.....",
    ".....KAWCCCABK.....",
    ".....KAWCCCABK.....",
    ".....KAWCCCABK.....",
    ".....KAWCCCABK.....",
    ".....KAWCCCABK.....",
    ".....KACCCCABK.....",
    ".....KBCCCCADK.....",
    ".....KBAAAABDK.....",
    "......KAAAABK......",
    ".......KKKKK......."
  ] };
  const arc = { x: -2, y: 10, rows: [
    "........QQQQQQQ.......",
    ".....QQQccnnnncQQQ....",
    "....QccnnnccccnnccQ...",
    "..QQccncccccccccnncQ..",
    ".QccnnccccQQQcccccccQ.",
    "QccncccQQQ...QQQcccccQ",
    "QcccccQ.........QccccQ",
    "QcccQQ...........QcccQ",
    ".QQQ..............QQQ."
  ] };
  const echo = { x: -5, y: 2, rows: [
    "..........QQQQQQQQQQ.........",
    "........QQddCCCCCdddQQ.......",
    "......QQCCCCdddddCCCddQQ.....",
    ".....QdCddddddddddddddddQ....",
    "...QQdCdddddQQQQQQdddddddQ...",
    "..QdCCddddQQ......QQddddddQ..",
    ".QdCddddQQ..........QQdddddQ.",
    "QdCddddQ..............QdddddQ",
    "QddddQQ................QddddQ",
    "QdddQ...................QdddQ",
    ".QQQ.....................QQQ."
  ] };
  const bar0 = { x: 16, y: 39, rows: [
    "..KKKKKKK..",
    ".KCCCCCACK.",
    "KCAAAAAAACK",
    "KAAAAAAAAAK",
    "KASSAAASSAK",
    "KAwCSSSAABK",
    "KAwCAAASSBK",
    "KAwCAAASSBK",
    "KACCAAASSBK",
    "KACCAAASSBK",
    "KACCAAASSBK",
    "KBAAAAASSDK",
    "KBSSSSSBDDK",
    ".KSSSSSBDK.",
    "..KKKKKKK.."
  ] };
  const lit0 = { x: 16, y: 39, rows: [
    "..KKKKKKK..",
    ".KLWWWWLLK.",
    "KLLLLLLLLLK",
    "KLLLLLLLLLK",
    "KLUULLLUULK",
    "KLWLUUULLNK",
    "KLWLLLLUUNK",
    "KLWLLLLUUNK",
    "KLLLLLLUUNK",
    "KLLLLLLUUNK",
    "KLLLLLLUUNK",
    "KNLLLLLUUVK",
    "KNUUUUUNVVK",
    ".KUUUUUNVK.",
    "..KKKKKKK.."
  ] };
  const bar1 = { x: 27, y: 27, rows: [
    "..KKKKKKK..",
    ".KCCCCCACK.",
    "KCAAAAAAACK",
    "KAAAAAAAAAK",
    "KASSAAASSAK",
    "KAwCSSSAABK",
    "KAwCAAASSBK",
    "KAwCAAASSBK",
    "KAwCAAASSBK",
    "KAwCAAASSBK",
    "KACCAAASSBK",
    "KACCAAASSBK",
    "KACCAAASSBK",
    "KACCAAASSBK",
    "KACCAAASSBK",
    "KACCAAASSBK",
    "KACCAAASSBK",
    "KACCAAASSBK",
    "KBAAAAASSDK",
    "KBSSSSSBDDK",
    ".KSSSSSBDK.",
    "..KKKKKKK.."
  ] };
  const lit1 = { x: 27, y: 27, rows: [
    "..KKKKKKK..",
    ".KLWWWWLLK.",
    "KLLLLLLLLLK",
    "KLLLLLLLLLK",
    "KLUULLLUULK",
    "KLWLUUULLNK",
    "KLWLLLLUUNK",
    "KLWLLLLUUNK",
    "KLWLLLLUUNK",
    "KLWLLLLUUNK",
    "KLLLLLLUUNK",
    "KLLLLLLUUNK",
    "KLLLLLLUUNK",
    "KLLLLLLUUNK",
    "KLLLLLLUUNK",
    "KLLLLLLUUNK",
    "KLLLLLLUUNK",
    "KLLLLLLUUNK",
    "KNLLLLLUUVK",
    "KNUUUUUNVVK",
    ".KUUUUUNVK.",
    "..KKKKKKK.."
  ] };
  const bar2 = { x: 38, y: 15, rows: [
    "..KKKKKKK..",
    ".KCCCCCACK.",
    "KCAAAAAAACK",
    "KAAAAAAAAAK",
    "KASSAAASSAK",
    "KAwCSSSAABK",
    "KAwCAAASSBK",
    "KAwCAAASSBK",
    "KAwCAAASSBK",
    "KAwCAAASSBK",
    "KAwCAAASSBK",
    "KAwCAAASSBK",
    "KACCAAASSBK",
    "KACCAAASSBK",
    "KACCAAASSBK",
    "KACCAAASSBK",
    "KACCAAASSBK",
    "KACCAAASSBK",
    "KACCAAASSBK",
    "KACCAAASSBK",
    "KACCAAASSBK",
    "KACCAAASSBK",
    "KACCAAASSBK",
    "KACCAAASSBK",
    "KACCAAASSBK",
    "KBAAAAASSDK",
    "KBSSSSSBDDK",
    ".KSSSSSBDK.",
    "..KKKKKKK.."
  ] };
  const lit2 = { x: 38, y: 15, rows: [
    "..KKKKKKK..",
    ".KLWWWWLLK.",
    "KLLLLLLLLLK",
    "KLLLLLLLLLK",
    "KLUULLLUULK",
    "KLWLUUULLNK",
    "KLWLLLLUUNK",
    "KLWLLLLUUNK",
    "KLWLLLLUUNK",
    "KLWLLLLUUNK",
    "KLWLLLLUUNK",
    "KLWLLLLUUNK",
    "KLLLLLLUUNK",
    "KLLLLLLUUNK",
    "KLLLLLLUUNK",
    "KLLLLLLUUNK",
    "KLLLLLLUUNK",
    "KLLLLLLUUNK",
    "KLLLLLLUUNK",
    "KLLLLLLUUNK",
    "KLLLLLLUUNK",
    "KLLLLLLUUNK",
    "KLLLLLLUUNK",
    "KLLLLLLUUNK",
    "KLLLLLLUUNK",
    "KNLLLLLUUVK",
    "KNUUUUUNVVK",
    ".KUUUUUNVK.",
    "..KKKKKKK.."
  ] };
  const bar3 = { x: 49, y: 3, rows: [
    "..KKKKKKK..",
    ".KCCCCCACK.",
    "KCAAAAAAACK",
    "KAAAAAAAAAK",
    "KASSAAASSAK",
    "KAwCSSSAABK",
    "KAwCAAASSBK",
    "KAwCAAASSBK",
    "KAwCAAASSBK",
    "KAwCAAASSBK",
    "KAwCAAASSBK",
    "KAwCAAASSBK",
    "KAwCAAASSBK",
    "KAwCAAASSBK",
    "KACCAAASSBK",
    "KACCAAASSBK",
    "KACCAAASSBK",
    "KACCAAASSBK",
    "KACCAAASSBK",
    "KACCAAASSBK",
    "KACCAAASSBK",
    "KACCAAASSBK",
    "KACCAAASSBK",
    "KACCAAASSBK",
    "KACCAAASSBK",
    "KACCAAASSBK",
    "KACCAAASSBK",
    "KACCAAASSBK",
    "KACCAAASSBK",
    "KACCAAASSBK",
    "KACCAAASSBK",
    "KACCAAASSBK",
    "KBAAAAASSDK",
    "KBSSSSSBDDK",
    ".KSSSSSBDK.",
    "..KKKKKKK.."
  ] };
  const lit3 = { x: 49, y: 3, rows: [
    "..KKKKKKK..",
    ".KLWWWWLLK.",
    "KLLLLLLLLLK",
    "KLLLLLLLLLK",
    "KLUULLLUULK",
    "KLWLUUULLNK",
    "KLWLLLLUUNK",
    "KLWLLLLUUNK",
    "KLWLLLLUUNK",
    "KLWLLLLUUNK",
    "KLWLLLLUUNK",
    "KLWLLLLUUNK",
    "KLWLLLLUUNK",
    "KLWLLLLUUNK",
    "KLLLLLLUUNK",
    "KLLLLLLUUNK",
    "KLLLLLLUUNK",
    "KLLLLLLUUNK",
    "KLLLLLLUUNK",
    "KLLLLLLUUNK",
    "KLLLLLLUUNK",
    "KLLLLLLUUNK",
    "KLLLLLLUUNK",
    "KLLLLLLUUNK",
    "KLLLLLLUUNK",
    "KLLLLLLUUNK",
    "KLLLLLLUUNK",
    "KLLLLLLUUNK",
    "KLLLLLLUUNK",
    "KLLLLLLUUNK",
    "KLLLLLLUUNK",
    "KLLLLLLUUNK",
    "KNLLLLLUUVK",
    "KNUUUUUNVVK",
    ".KUUUUUNVK.",
    "..KKKKKKK.."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 11, 1, 1);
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
    const t = frame % 64;
    const k=(t+33)%64;
    paint(aerial);
    const bars=[bar0,bar1,bar2,bar3],lights=[lit0,lit1,lit2,lit3];
    for(let i=3;i>=0;i--){
      const age=k-i*11;
      paint(bars[i]);
      if(age>3&&k<57) stretch(lights[i],0,53-i*5,1,Math.min(1,(age-3)/6));
    }
    if(k<46){
      if(k%11<8) paint(arc);
      if(k%11>=3) paint(echo);
    }
    return canvas;
  };
})();
return levelmeter_iso;
},
function(){
const repairaxe_iso = (() => {
  // 装備を修理　58コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", b: "#455173",
    T: "#ea9647", F: "#fff2ce", I: "#ffdf9e", J: "#a84d2f",
    j: "#ffd29e"
  };
  const haft = { x: 2, y: 29, rows: [
    "..................KK.......",
    ".................KHTK......",
    "................KHTTK......",
    "...............KHTHIKKK....",
    "..............KHHTITHHHK...",
    ".............KHHTHHTHHTK...",
    ".............KOTHHHTTTHKKK.",
    "............KOTIHHHTHHHHHHK",
    "...........KOTITTHHHHHHHHHK",
    "..........KOTITTTOOHHHHHHHK",
    ".........KOTITTTOOOJHHHHHK.",
    "...KKK..KOTITTTOOOJJHHHKK..",
    "..KHHHKKOOITTTOOOJJHHKK....",
    ".KHOOOHKOTITTOOOJJHHK......",
    "KHHGOOOHTITTTOOJJHHK.......",
    "KHHOGOOOHHTTOOOJHHK........",
    "KHHHOGOOOOHOOOJJHK.........",
    ".KHHHOGGOOOHOJJHHK.........",
    "..KHHHOOGOOOHJHHK..........",
    ".KOTHHHHOGOOOHHK...........",
    "KOOITHHHHOGOOHHK...........",
    "KOITTTHHHHOOOHHK...........",
    "KOOOOOOOHHHHHHHK...........",
    "KHOOOOOJJHHHHHK............",
    "KHHOOOJJHHHHHK.............",
    ".KHHHJHHHKKKK..............",
    "..KHHHHHK..................",
    "...KKKKK..................."
  ] };
  const head = { x: 11, y: 1, rows: [
    ".......K.......................................",
    "......KKKK.....................................",
    ".....KKDKKK....................................",
    ".....KKCDDKKK..................................",
    "....KKDCCBDKKKK................................",
    "....KKCWCAADDKKKKK.............KKKKK...........",
    "...KKDCWCCAADDDKKKKKKKK.......KOOjJJK..........",
    "...KKDWCCCAAABDDDDKKKKHKK....KOjjTjJJK.........",
    "..KKDCWCCCAAAAABDDDDDHHHHKK.KjjTTTOjJHK........",
    "..KKDCWCCAAAAAAAAABDHHOHHHHKjTTTTTOOjHK........",
    ".KKDDWCICAAAAAAAAAAHHOYOOHHHHTTTTOOOJjK........",
    ".KKDDWCIAAAAAAAAAAHHOYOYYOOHHHTTOOOJJHK........",
    ".KKDCWICAAAAAAAAAAHOYOOYYGYOOHHOOOJJHHK........",
    ".KKDWCICAAAAAAAAAHOYOYYYYYGGYOOHOJJHHK.........",
    ".KKDWCIAAAAAAAAAHOYOYFFFYYGGOYHHJJHHK..........",
    "KKDCCICAAAAAAAAHOYOOYFFFYYGGOOHHHHHK...........",
    "KKDCCIAAAAAAAAAHHOOGYYYYYGGGOHHHHHK............",
    "KKDBCCAAAAAAAAAHHHHGYYYYGGGOOHHHHHK............",
    "KKDDDBAAAAAAAAHHHHHGGGGGGGGOOHHHHHHK...........",
    ".KKDDDDBAAAAAAHHHHHHGGGGGOOOHHHHHHK............",
    "..KKKDDDDBAAAAHHHHHHOOOOOOOHHHHHHKK............",
    "...KKKKDDDDBAbAHHHHHHOOOOHHHHHHHDKK............",
    ".....KKKKDDDDBbBHHHHHHHHHHHHHHHHDDKK...........",
    ".......KKKKDDDBbBHHHHHHHHHHHHHHSBBDKKK.........",
    ".........KKKKDDBbBHHHHHHHHHHHHAASBBBKKKK.......",
    "...........KKKKDDbbHHHHHHHHHHAAAASBBBBKKKKK....",
    "..........KHHIHKDDBbHHHHHHHHAAAAAAABBBBBKKKKK..",
    ".........KHHIHHHKDDBbSAHHHHAAAAAAAAAASSBBBDKKK.",
    ".........KHHIHHHKDDDSbAAAAAAAAAAAAAAAASSSCCCCKK",
    ".........KHIHHHHHKDDDbAAAAAAAAAAAAASSSSSCWCCDKK",
    ".........KIHHHHHHHKDDSbAAAAAAAASSSSSSSSSWCCCKK.",
    "..........KKKHHHHHHKDDbAAAAASSSSSSSSSSSCWCCDKK.",
    "............KHHHHHHHKDSbAAAASSSSSSSSSSCWCCCKK..",
    "............KHHHHHHHKDDbAAASSSSSSSSSSCWCCCDKK..",
    ".............KKKHHHKKKDbSASSSSSSSSSSWWCCCDKK...",
    "...............KHKK.KKDSbSSSSSSSSSCWWWCCCDKK...",
    "................K....KKDbSSSSSSSSCWWWCCCDKK....",
    ".....................KKDSbSSSSSSCWWWCCCDKK.....",
    ".....................KKDSbSSSSCCWWWCCCDDKK.....",
    ".....................KKDDSSSCCCWCWCCCDDKK......",
    "......................KKDSCCCWWCCCCDDDKK.......",
    "......................KKCCCWWCCCCCDDDKK........",
    "......................KKCWWCCCCCCDDKKK.........",
    "......................KKDCCCCCCDDDKKK..........",
    ".......................KKCCCCDDDKKK............",
    ".......................KKCCDDDKKKK.............",
    ".......................KKDDKKKKK...............",
    "........................KKKKKK.................",
    ".........................KK...................."
  ] };
  const wrapOne = { x: 13, y: 22, rows: [
    "....K................",
    "..KKSKK..............",
    ".KCCCSSK.............",
    "KACWCCSSK............",
    "KACCWCCSSK...........",
    "KAACCWCCSSK..........",
    "KBAACCWCCSSK.........",
    "KBBAACCWCCSSK........",
    ".KBBAACCWCCSSK.......",
    "..KBBAACCWCCSSK......",
    "...KBBAACCWCCSSK.....",
    "....KBBAACCWCCSSK....",
    ".....KBBAACCWCCSSK...",
    "......KBBAACCWCCSSK..",
    ".......KBBAACCWCCSSK.",
    "........KBBAACCWCASBK",
    ".........KBBAACCCASSK",
    "..........KBBAAAAASBK",
    "...........KBBAAASSBK",
    "............KBBBSBBBK",
    ".............KBBBBBK.",
    "..............KKKKK.."
  ] };
  const wrapTwo = { x: 12, y: 24, rows: [
    "...................K....",
    ".................KKAKK..",
    "...............KKFFFAAK.",
    ".............KKFFFWFIABK",
    "............KFFFWWFFIAAK",
    "..........KKFFWWFFFIIABK",
    "........KKFFFWFFFIIIAABK",
    ".......KFFFWWFFIIIIAABBK",
    ".....KKFFWWFFFIIIAABBBK.",
    "...KKFFFWFFFIIIAABBBBK..",
    "..KFFFWWFFIIIIAABBBKK...",
    ".KFFWWFFFIIIAABBBKK.....",
    "KIFWFFFIIIAABBBBK.......",
    "KIFFFIIIIAABBBKK........",
    "KIIIIIIAABBBKK..........",
    "KBIIIAABBBBK............",
    "KBBBABBBBKK.............",
    ".KBBBBBKK...............",
    "..KKKKK................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 10, 1, 1);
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
    const t = frame % 58;
    const join=pulse(t,4,16,51,57),gap=Math.round((1-join)*3);
    paint(haft,-gap,gap);
    paint(head,gap,-gap);
    if(t>15&&t<51){
      stretch(wrapOne,23,33,1,Math.min(1,(t-15)/6));
      if(t>22) stretch(wrapTwo,23,33,Math.min(1,(t-22)/6),1);
      if(t>31&&t<44){
        const k=t-32;
        star(39+k,42-Math.round(k*.83),k<3||k>8?2:4,"Y");
      }
    }
    return canvas;
  };
})();
return repairaxe_iso;
},
function(){
const paperclipnote_iso = (() => {
  // コメントを追加　52コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", c: "#258ee8", T: "#ea9647", d: "#64ceff",
    F: "#fff2ce", I: "#ffdf9e", n: "#bcf4ff", Q: "#0b5263"
  };
  const note = { x: -1, y: 3, rows: [
    "...............................KKKKK.................",
    ".............................KKHHHHHK................",
    "...........................KKHHYYFYYHK...............",
    ".........................KKHHYYFFWFFYHK..............",
    ".......................KKHHYYFFWWFWWFHK..............",
    ".....................KKHHYYFFWWFFFFFFYHK.............",
    "...................KKHHYYFFWWFFFFFFFFFYHK............",
    ".................KKHHYYFFWWFFFFFFFFFFFYGHK...........",
    "...............KKHHYYFFWWFFFFFFFFFFFFFFYHK...........",
    ".............KKHHYYFFWWFFFFFFFFFFFFFFYYYYHK..........",
    "...........KKHHYYFFWWFFFFFFFFFFFFFFYYYYYYGHK.........",
    ".........KKHHYYFFWWFFFFFFFFFFFFFFYYYYYYYYYHK.........",
    ".......KKHHYYFFWWFFFFFFFFFFFFFFYYYYYYYYYYYYHK........",
    ".....KKHHYYFFWWFFFFFFFFFFFFFFYYYYYYYYYYYYYYGHK.......",
    "...KKHHYYFFWWFFFFFFFFFFFFFFYYYYYYYYYYYYYYYYYGHK......",
    "..KHHYYFFWWFFFFFFFFFFFFFFYYYYYYYYYYYYYYYYYYYGHK......",
    ".KHYYFFWWFFFFFFFFFFFFFFYYGYYYYYYYYYYYYYYYYYYYGHK.....",
    "KHYFFWWFFFFFFFFFFFFFFYYGGGGYYYYYYYYGYYYYYYYYYYGHK....",
    "KHGYFFFFFFFFFFFFFFFYYGGGGGYYYYYYYGGGGYYYYYYYYYGHK....",
    "KHGYFFFFFFFFFFFFFYYGGGGGGYYYYYYGGGGGYYYYYYYYYYYGHK...",
    "KHGGYFFFFFFFFFFYYGGGGGGYYYYYYGGGGGGYYYYYYYYYYYYYGHK..",
    "KHGGGYFFFFFFFYYGGGGGGYYYYYYGGGGGGYYYYYYYYYYYYYYYGGHK.",
    "KHTGGYFFFFFYYGGGGGGYYYYYYGGGGGGYYYYYYYYYYYYYYYYYYGHK.",
    "KHTGGGYFFYYYGGGGGYYYYYYGGGGGGYYYYYYYYYYYYYYYYYYYYGGHK",
    "KHTTGGGYYYYYYGGYYYYYYGGGGGGYYYYYYYYYYYYYYYYYYYYYGGGHK",
    "KHTTTGGYYYYYYYYYYYYGGGGGGYYYYYYYYYYYYYYYYYYYYYYIGGGHK",
    ".KHTTGGGYYYYYYYYYGGGGGGYYYYYYYYYYYYYYYYYYYYYYIIGGGGHK",
    ".KHTTTGGGYYYYYYYGGGGGYYYYYYGYYYYYYYYYYYYYYYIIGGGGGOHK",
    "..KHTTTGGGIYYYYGGGGYYYYYYGGGGYYYYYYYYYYYYIIGGGGGOOOHK",
    "...KHTTGGGYIYYYYGYYYYYYGGGGGYYYYYYYYYYYIIGGGGGOOOOOHK",
    "...KHTTTGGGIYYYYYYYYYGGGGGGYYYYYYYYYYIIGGGGGOOOOOOOHK",
    "....KHTTTGGGIYYYYYYYGGGGGYYYYYYYYYYIIGGGGGOOOOOOOOHK.",
    ".....KHTTGGGIYYYYYYGGGGYYYYYYYYYYIIGGGGGOOOOOOOOHHK..",
    ".....KHTTTGGGIYYYYYYGYYYYYYYYYYIIGGGGGOOOOOOOOHHKK...",
    "......KHTTTGGGIYYYYYYYYYYYYYYIIGGGGGOOOOOOOOHHKK.....",
    ".......KHTTGGGIYYYYYYYYYYYYIIGGGGGGOOOOOOOHHKK.......",
    ".......KHTTTGGGIYYYYYYYYYIIGGGGGGOOOOOOOHHKK.........",
    "........KHTTTGGIYYYYYYYIIGGGGGGOOOOOOOHHKK...........",
    ".........KHTTGGGIIYYYIIGGGGGGOOOOOOOHHKK.............",
    ".........KHTTTGGGYIIIGGGGGGOOOOOOOOHKK...............",
    "..........KHTTTGGGGGGGGGGOOOOOOOOHHK.................",
    "...........KHTTGGGGGGGGOOOOOOOOHHKK..................",
    "...........KHTTTGGGGGOOOOOOOOHHKK....................",
    "............KHTTTOOOOOOOOOOHHKK......................",
    ".............KHTTOOOOOOOOHHKK........................",
    ".............KHTTOOOOOOHHKK..........................",
    "..............KHTOOOOHHKK............................",
    "...............KHHHHHKK..............................",
    "................KKKKK................................"
  ] };
  const tab = { x: 32, y: 17, rows: [
    ".......HH..........",
    "......HOIH.........",
    "......HIFIH........",
    "......HFWFIH.......",
    ".....HIWFFFIH......",
    "....HIFWFFFIIH.....",
    "...HIIWFFFFFIH.....",
    "...HIFWFFFFFFIH....",
    "..HIIWFFFFFFIIIH...",
    ".HIIWFFFFFIIIIIIH..",
    ".HIIWFFFFIIIIIIIIH.",
    ".HIWFFFFIIIIIIIOOOH",
    ".HIFFFIIIIIIIOOOOH.",
    ".HFFFIIIIIIOOOOHH..",
    "HIFIIIIIIOOOOHH....",
    "HIIIIIIOOOOHH......",
    "HIIIIOOOOOH........",
    "HIIOOOOOHH.........",
    ".HOOOOHH...........",
    "HOOOHH.............",
    "HOHH...............",
    ".H................."
  ] };
  const clip = { x: 5, y: 2, rows: [
    "........KKKK...........",
    "......KKccccKKK........",
    "....KKccddcccccK.......",
    "...KccddccdddcccK......",
    "...KddcccnnccdccK......",
    "..KcdccnnQQnndcccK.....",
    "..KdcnnQQKKQQcdcccK....",
    ".KcdcnQKKKKKKQcdccK....",
    ".KdccnQKKcccccQdcccK...",
    "KQdcnQK.KdddccccdcccK..",
    "KQdcncKKcdccdccccdccK..",
    "KQcdncKKdccccdccQdcccK.",
    ".KQdccQQcdccQdccccdccK.",
    ".KQdcccKQdccccdccQdccQK",
    ".KQcdccKQcdccQcccQdccQK",
    "..KQdccQKQdcccQQQcdccQK",
    "..KQcccQKQcdccKQcdcccQK",
    "...KQQQK.KQdccccdcccQK.",
    "....KQK..KQcddddcccQK..",
    ".....K....KQccccccQK...",
    "...........KQQQQQQK....",
    "............KQQQQK.....",
    ".............KKKK......"
  ] };
  const chat = { x: 21, y: 19, rows: [
    "............KKKKKKKKKKKKK.............",
    ".........KKKWWWWWWWWWWWWWKKK..........",
    ".......KKWWWWWWWWWWWWWWWWWWWKK........",
    "......KWWWWWWWWWWWWWWWWWWWWWWWK.......",
    ".....KWWWWWWWWWWQQQQQWWWWWWWWWWK......",
    "....KWWWWWWWWWWQndddcQWWWWWWWWWWK.....",
    "...KWWWWWWWWWWWQndddcQWWWWWWWWWWWK....",
    "..KWWWWWWWWWWWWQndddcQWWWWWWWWWWWWK...",
    ".KWWWWWWWWWWWWWQndddcQWWWWWWWWWWWWWK..",
    ".KWWWWWWWWWWWWWQndddcQWWWWWWWWWWWWWK..",
    "KWWWWWWWWWQQQQQQndddcQQQQQQWWWWWWWWWK.",
    "KWWWWWWWWQnnnnnnnddddnnnnncQWWWWWWWWK.",
    "KWWWWWWWWQdddddddddddddddccQWWWWWWWWAK",
    "KWWWWWWWWQdddddddddddddddccQWWWWWWWWAK",
    "KWWWWWWWWQdddddddddddddddccQWWWWWWWWAK",
    "KWWWWWWWWQccccccddddcccccccQWWWWWWWWAK",
    "KWWWWWWWWWQQQQQQddddcQQQQQQWWWWWWWWWAK",
    "KBWWWWWWWWWWWWWQddddcQWWWWWWWWWWWWWAAK",
    ".KWWWWWWWWWWWWWQddddcQWWWWWWWWWWWWWAAK",
    ".KBWWWWWWWWWWWWQddddcQWWWWWWWWWWWWAAAK",
    "..KBWWWWWWWWWWWQcccccQWWWWWWWWWWWAAAK.",
    "..KBBWWWWWWWWWWQcccccQWWWWWWWWWWAAAAK.",
    "...KBBWWWWWWWWWWQQQQQWWWWWWWWWWAAAAK..",
    "....KBWWWCWWWWWWWWWWWWWWWWWWWWAAAAK...",
    ".....KWWWCWWWWWWWWWWWWWWWWWWAAAAAK....",
    ".....KWWCWWWWWWWWWWWWWWWWAAAAAAAK.....",
    ".....KWWCWWWWWWWAAAAAAAAAAAAAAAK......",
    "....KWWCWWWWWWAAAAAAAAAAAAAAAKK.......",
    "....KCCWWWWWWAAAAAAAAAAAAAKKK.........",
    "...KCWWWWWWAAAAAAKKKKKKKKK............",
    "..KCWWWWWBAAAAAKK.....................",
    "..KWWWBBBBBAAAK.......................",
    ".KWWBBBBBBBAKK........................",
    ".KBBBBBBBBKK..........................",
    "..KBBBBKKK............................",
    "..KBBKK...............................",
    "...KK................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 10, 1, 1);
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
    const t = frame % 52;
    const k=(t+24)%52;
    const flat=pulse(k,3,14,41,49);
    const pop=pulse(k,11,18,37,44)+.09*pulse(k,16,19,20,23);
    paint(note);
    paint(clip);
    if(flat<1) stretch(tab,47,30,1-flat,1-flat);
    if(pop>0) stretch(chat,27,45,pop,pop);
    return canvas;
  };
})();
return paperclipnote_iso;
}
]);
