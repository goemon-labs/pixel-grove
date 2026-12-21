window.pixelBatch("291-iso",[
function(){
const fortuneteller_iso = (() => {
  // 星読みの占い師　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 93;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", W: "#fffefd", R: "#f43c49",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", b: "#2a56ae", s: "#f39964",
    a: "#202e63", c: "#258ee8", t: "#ffdab3", i: "#cbb7ff",
    h: "#9c6cfa", g: "#7241b1", X: "#3bd7bf", d: "#64ceff",
    z: "#9cffe7", n: "#bcf4ff", f: "#49266a"
  };
  const reader = { x: -6, y: -13, rows: [
    "................KKKKKKKKKKKKK.............................",
    ".............KKKKKKKKKKKKKKKKKKK..........................",
    "..........KKKKKKiiiiiiiiiiiihKKKKKK.......................",
    ".........KKKKiiiiiiiiiiiiiiiiiihKKKKK.....................",
    ".......KKKiiiiiiiiiiiiiiiiiiiiiihhhKKKK...................",
    "......KKKiiiiiiiiiiiiiiiiiiiiiiiihhhgKKKK.................",
    ".....KKiiiiiiiiiiiiiiiiiiiiiiiiiihhhhggKKK................",
    "....KKiiiiiiiiiiiiiiiiiiiiiiiiiiihhhhggggKK...............",
    "...KKiiiiiiiiiiiiiiiiiiiiiiiiiiiihhhhgggggKK..............",
    "...KKiiiiiiiiiiiiiiiiiiiiiiiiiiihhhhhggggggKK.............",
    "..KKiiiiiiiiiiiiiiiiiiiiiiiiiiiihhhhiiihhgggKK............",
    "..KKiigiiiiiiiiiiiiiiiiiiiiiiiHHHHHihhhhhhgggKK...........",
    "..KKighggiiiiiiiiiiiiiiiiiiiiHYYYGGHhhhhhhhggKK...........",
    ".KKhghhhhggiiiiiiiiiiiiiiiiiHYYYYYGGHhhhhhhggfKK..........",
    ".KKghhhhhhhggiiiiiiiiiiiihhHYYPPPRRGGHhhhhhhgfKK..........",
    "KKghhhhhhhhhhggiiiiiiiihhiHYYRPPPRRRGOHghhfhhffKK.........",
    "KKgghhhhhhhhhhhggihhhhhiihHYYPPWPRRRGOHggfgggffKK.........",
    "KKgggghhhhhhhhhhhggghiihhHGYRPPPPRRRMOHHfggggffKK.........",
    "KKggggGhhhhhhhhhhhiiihhhhHGYRPPPRRRRMOHHgggggffKK.........",
    "KKgggOOGghhhhhhiiihhhhhhhHGYRRRRRRRRMOHHgggGfffKK.........",
    ".KKgggOOGgghhiihhhhhhhhhhHGGRRRRRRRMMOHHgGGOOfKK..........",
    ".KKggggOOGiiihhhhhhhhhhhhHOGRRRRRRMMMHHHYOOOffKK..........",
    "..KKggggOOGGhhhhhhhhhhhhhhHGGRRRRMMMHHHOOOOgfKK...........",
    "..KKgggggOOOYhhYhhhhhhggggHOOMMMMMMMHHHOOggffKK...........",
    "...KKgghhhOOGGhGhhhhggggggGHOOMMMMMHHHOgggffKK............",
    "....KKggghhOOOGGGGggYffYGGYOHHOOHHHHHgggfffKK.............",
    ".....KKgggggOOOOOOGGGGGOOOOOOHHHHHHHgggfffKsK.............",
    ".....KDKfgggggOOOOOOOOOOOOOgggHHHHHgggfffKssK.............",
    ".....KDDKKfgggggggOOOOOgggggggggggggfffKKsssHK............",
    ".....KDDDDKKfffggggggggfgggggggffffffKKsssHHHK............",
    ".....KDDDDDDKKKfffffffffffffffffffKKKssssHYGGHK...........",
    ".....KDDDDDDDDDKKKKfffffffffffKKKKttssssHYYYGGHK..........",
    ".....KDDDDDDDDDDDDDKKKKKKKKKKKtttttsssssHYYYGGHK..........",
    ".....KDDDDDDDDDHHHDtttttttttttttttssDssHGYYYGGOHK.........",
    ".....KDDDDDDDDHYGGHttttDtttttttDtssssDDHGYGGGGHHK.........",
    ".....KDDDDDDDHYYYGGHttttDtttttDtssssssKHGGGGGOHHK.........",
    "......KDDDDDDHYYYGGHtttttDDDDDssssssssssHGGGOOHK..........",
    "......KDDDDDHGYYYGGOHttttKKKKsssssssssssHOOOOHHK..........",
    ".......KDDDDHGYGGGGHHPPPPPssssssssssssssHHHHHHKK..........",
    ".......KDDDDHGGGGGOHHPPPPPPssssssssssssHHHHHHKhhKK........",
    "........KDDDDHGGGOOHsPPPPPssssssssssssHHHHHKKhhhhhKK......",
    ".........KDDDHOOOOHHsssssssssssRRRRssHHHHHKhhhhhhhhgK.....",
    "..........KDDDHHHHHssssssssssssssssHHHHHHKhhhhhhhhhhgK....",
    "...........KKDDHHHDssssssssssssssHHHHHHHKhhhhhhhhhhhggK...",
    "............KKKKDDDDHHssssssssHHHHHHHHHKhhhhhhhhhhhhggK...",
    "............KKKKKKKKKKHHHHHHHHHHHHHHHKKhhhhhhhhhhhhgggfK..",
    "...........KfffKKKKKKKKKKHHHHHHHHHKKKhhhhhhhhhhhhhhgggfK..",
    "..........KfffgggKKKKKKKKKKKKKKKKKhhhhhhhhhhhhhhhhggggfK..",
    "..........KfffggghgKKKKKKKKKKKGGOghhhhhhhhhhhhhhhggggffK..",
    ".........KfffgggghhgggggggGYYGGOHgghhhhhhhhhhhhhggggfffK..",
    ".........KfffggghhhhggggggGGGGGOHgghhhhhhhhhhhgggggfffK...",
    ".........KffgggghhhhhgggggOGGGOHHgggghhhhhhhggggggffffK...",
    "........KfffggghhhhhhhggggfOOOOHfgggggggggggggggfffffK....",
    "........KffgggghhhhhhhhggfffHHHffggggfggggggggfffffffK....",
    "........KffggghhhhhhhhhhgffffffffgggggfffffffffffffffK....",
    "........KfgggghhhhhhhhhgggffffffffggggffffffffffffffffK...",
    ".......KffggghhhhhhhhhhgggffffffffggggfffffffffffffffffK..",
    ".......KfgggghhhhhhhhhggggffffffffggggfffffffffffffffffK..",
    ".......KfggghhhhhhhhhhggggffffffffgggggfffffffffffffffffK.",
    ".......KfggghhhhhhhhhggggggffffffffggggfffffffffffffffffK.",
    "......KfggghhhhhhhhhgggggggffffffffggggffffffffffffffffffK",
    "......KfggghhhhhhhhhgggggggffffffffggggfffffffffffffKKKKK.",
    "......KfgGGhhhhhhhhgggggggggfffffffggggfffffKKKKKKKK......",
    "......KgGGGYYhhhhhhgggggggggffffffffgggfKKKK..............",
    ".....KfggGGGGYYghhggggggggggffffffffggGGK.................",
    ".....KffgggGGGGYYYggggggggggfffffffGGGGGGK................",
    "......KfffgggGGGGGYYYYGGgggggffGGGGGGGGGK.................",
    ".......KKfffgggGGGGGGGYYYYGGGGGGGGGGGGggK.................",
    ".........KffffffgGGGGGGGGGGGGGGGGGGgfffK..................",
    "..........KKffffffffffggGGGGGGGfffffffK...................",
    "............KKKfffffffffffffffffffffffK...................",
    "...............KKKKffffffffffffffffKKK....................",
    "...................KKKKKfffffKKKKKK.......................",
    "........................KKKKK............................."
  ] };
  const hands = { x: 1, y: 33, rows: [
    "........KKKKKKK...............................................",
    "......KKhhhhhhhKK.............................................",
    ".....KiiiiiihhhhhK.............................KKKKKKKKKKKK...",
    "....KiiiiiiiihhhhhK..........................KKiiKKtttttYYGK..",
    "...KiiiiiiiiiihhhhhK........................KiiiKttttttttsGGK.",
    "..KiiiiiiiiiiihhhhhgK......................KiiiKtttttttttssGK.",
    ".KhiiiiiiiiiihhhhKKKKKKKK.................KiiiKttttttttttsssOK",
    ".KhiiiiiiiiiihhhKYYGtttttKK..............KhiiiKttttHHtttHsssOK",
    ".KhiiiiiiiiihhhKYYttttttttsK.............KiiiiKttttttHHHtsssOK",
    "KhhiiiiiiiihhhhKYtttttttttssK............KhiiiKtttttttttssssOK",
    "KhhhiiiiiihhhhKYttttttttttsssK...........KhiiiKttttttttssssHHK",
    "KhhhhhhhhhhhhhKYtttHtttHHtsssK...........KhhhhKststttssssssHHK",
    "KhhhhhhhhhhhhhKYttttHHHtttsssK...........KhhhhKsssssssssssHHHK",
    "KhhhhhhhhhhhhhKGtttttttttssssK...........KghhhhKssssssssHHHHK.",
    ".KhhhhhhhhhhhhKGttttttttssssHK............KggghhKHssssHHHHHHK.",
    ".KhhhhhhhhhhhhKGstttttssssssHK.............KgggggKKHHHHHHHHK..",
    ".KghhhhhhhhhhhKOsssssssssssHHK..............KfggggfKKKKKKKK...",
    "..KghhhffhhhgggKOssssssssHHHK................KKfffffffKK......",
    "...KggghgffgggfKHOHssssHHHHK...................KKKKKKK........",
    "....KggggggfffffKHHHHHHHHKK...................................",
    ".....KffggfffffffKKKKKKKK.....................................",
    "......KKfffffffKK.............................................",
    "........KKKKKKK..............................................."
  ] };
  const crystal = { x: 24, y: 26, rows: [
    "..........KKKKKKKKK..........",
    "........KKdddddddddKK........",
    "......KKdddddddddddddKK......",
    ".....KdnnnnnnnddddddddcK.....",
    "....KnnnnnnnnnnnddddddccK....",
    "...KnnnnWWWndddddddddddcbK...",
    "..KdnnnWWWWddddddddddddccbK..",
    "..KnnnWWWnddddddddddddddcbK..",
    ".KdnnWWWndddddddddddddddcbaK.",
    ".KdnnWWndddddddddddddddddbbK.",
    "KdddnnWndddddddddddddddddbbaK",
    "KdddnnnndddddddddddddddddbbaK",
    "KddddnWWdddddddddddddddddbbaK",
    "KdddddWWdddddddddddddddddbaaK",
    "KdddddddddddddddddddddddbbaaK",
    "KdXdddddddddddddddddddddbbaaK",
    "KddXddddddddddddddddddnbbaXaK",
    "KcddXddddddddddddddddnnbaXaaK",
    "KccdXzddddddddddddddnnbzXaaaK",
    ".KccdXzzddddddddddddbbzXaaaK.",
    ".KbcccXXzzddddddddbbzzXaaaaK.",
    "..KbccccXXzzzzzzzzzzbXaaaaK..",
    "..KbbbccccXXccbbbXXXXaaaaaK..",
    "...KabbbbbbbXXXXXaaaaaaaaK...",
    "....KabbbbbbbbbaaaaaaaaaK....",
    ".....KaaaaaaaaaaaaaaaaaK.....",
    "......KKaaaaaaaaaaaaaKK......",
    "........KKaaaaaaaaaKK........",
    "..........KKKKKKKKK.........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 18, y + 22, 1, 1);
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
    const t = frame % 48;
    const rise=-Math.round(3+3*Math.sin(t*Math.PI/24));
    paint(reader);
    paint(hands);
    paint(crystal,3,3+rise);
    const k=t%24;
    const x=35+Math.round(12*k/23);
    const y=45+rise-Math.round(6*k/23);
    const radius=Math.round(1+3*Math.sin(Math.PI*k/24));
    line("W",x-radius,y,x+radius,y);
    line("W",x,y-radius,x,y+radius);
    return canvas;
  };
})();
return fortuneteller_iso;
},
function(){
const chestnutimp_iso = (() => {
  // いがぐり小僧　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 88;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", O: "#ca7026", H: "#733828",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55",
    T: "#ea9647", I: "#ffdf9e", J: "#aa5128"
  };
  const nut = { x: 7, y: 2, rows: [
    ".....................K........................",
    "....................KJK.......................",
    "...................KJJJK......................",
    "...................KJJJK......................",
    "..................KJJTJJK.....................",
    "..................KJJTJJK.....................",
    ".................KJJTTTJJK....................",
    ".................KJJTTTJJK....................",
    "................KJJTTITTJJK...................",
    "...............KJJJTTITTJJKKK.................",
    ".............KKJJJTTITTTJJJOJKK...............",
    "............KJJJJTTITTTTTJJJJOJKK.............",
    "..........KKJJJJJTTITTTTTJJJJJOOJKK...........",
    ".........KOJJJJJTTITTTTTTTJJJJJOJJJK..........",
    "........KTJJJJJTTITTTTTTTTTJJJJJJJJJK.........",
    ".......KTTJJJJTTTTTTTTTTTTTTJJJJJJJJJK........",
    "......KTTJJJJTTTTTTOOOOOOOOOOOJJJJJJJJK.......",
    ".....KOTJJJJJTTOOOOOOOOOOOOOOOOOOOJJJJJK......",
    "....KOTTJJJJTOOOOOOOOOOOOOOOOOOOOOOOJJJJK.....",
    "...KOOTJJJJOOOOOOOOOOOOOOOOOOKKKOOOOOOJJJK....",
    "...KOTTJJJOOOOOOOOOOOOOOOOOOKKWWKOOOOOOJJK....",
    "..KOOTJJJOOOOOOOOOKKKOOOOOOOKKWWKOOOOOOOJHK...",
    "..KOOJJJOOOOOOOOOKKWWKOOOOOOKKKKKOOOOOOOOJK...",
    "..KOOJJJOOOOOOOOOKKWWKOOOOOOKHHHKOOOOOOOOJK...",
    ".KOOJJJJOOOOOOOOOKKKKKOOOOOOOKKKOOOOOOOOOJHK..",
    ".KOOOOTTOOOOOOOOOKHHHKOOOOOOOOOOOOOOOOOOOJHK..",
    ".KOOOOOTOOOOOOOOOOKKKOOOOOOOOOPPPOOOOOOOOJHK..",
    ".KOOOOOOOOOOOOOOOOOOOOOOOOOOOPPPPPOOOOOOOHHK..",
    ".KOOOOOOOOOOOOPPPPPOOOOHHHOOOOPPPOOOOOOOOHHK..",
    ".KJOOOOOOOOOOOPPPPPOOOHHHHHOOOOOOOOOOOOOJHHK..",
    ".KJOOOOOOOOOOOPPPPPOOHHHHHHHIIIOOOOOOOOJHHHK..",
    ".KJOOOOOOOOOOOOOOOOIIHHRRRHHIIIIIIIOOOJJHHHK..",
    ".KJJOOOOOOOOOOOOIIIIIIHRRRHIIIIIIIIIIJJHHHHK..",
    "..KJJOOOOOOOOOIIIIIIIIIHHHIIIIIIIIIIIIJHHHK...",
    "..KJJJJOOOOOOIIIIIIIIIIIIIIIIIIIIIIIIIIHHHK...",
    "..KJJJJJJJOIIIIIIIIIIIIIIIIIIIIIIIIIIIIHHHK...",
    "...KJJJJJJJIIIIIIIIIIIIIIIIIIIIIIIIIIIIHHK....",
    "...KJJJJJJIIIIIIIIIIIIIIIIIIIIIIIIIIIIIHHKK...",
    "....KJJJJJIIIIIIIIIIIIIIIIIIIIIIIIIIIIHHKRRK..",
    ".....KJJJJIIIIIIJIIIIIIIIIIIIIIIIIIIIIHKRRRRK.",
    ".....KKJJJIIIIIIJIIITIIIITIIIIIIIIIIHHKRRRRRRK",
    "...KKERKJJJIIIIIIJIITIIIITIIIIIIIIIHHKRRRRRRRK",
    "..KERRRPKJJJIIIIIJIIITIIITIIIIIIIHHHKRRRRRRRRK",
    ".KERRRPPPKHJJJIIIIIIITIIITIIIIHHHHHKRRRRRRRRRK",
    ".KERRRRPPPKKHHHJJJIIIIIIIIHHHHHHHKKRRRRRRRRRMK",
    "KEERRRRRPPPPKKHHHHHHHHHHHHHHHHHKKERRRRRRRREEMK",
    "KEERRRRRRRPPPPKKHHHHHHHHHHHHHKKEEEEEEEEEEEEMMK",
    "KEEERRRRRRRRRRRRKKKKKKKKKKKKKMMMEEEEEEEEEMMMK.",
    "KMEEERRRRRRRRRRRRRRRRRK.....KKMMMMMMMMMMMMMK..",
    "KMMEEERRRRRRRRRRRRRRRRK.......KKKMMMMMMMMKK...",
    ".KMMEEEERRRRRRRRRRRRRMK..........KKKKKKKK.....",
    ".KMMMEEEEEERRRRRRRREEMK.......................",
    "..KMMMMEEEEEEEEEEEEEMMK.......................",
    "...KKMMMMEEEEEEEEEMMMK........................",
    ".....KKMMMMMMMMMMMMMK.........................",
    ".......KKKMMMMMMMMKK..........................",
    "..........KKKKKKKK............................"
  ] };
  const left = { x: -2, y: 0, rows: [
    "......................K...........",
    ".....................KNKK.........",
    ".....................KNNVK........",
    ".....................KNNNVK..K....",
    ".....................KNNNVVKKUKKK.",
    ".........KK..........KNNUUUUUUUUUK",
    "........KNVKKKK....KKUUUUUUUUUULUK",
    ".........KNNVVVKKKKUUUUUULUUUUULUK",
    ".........KLNNNVVVUUUULLLLLLLLLULUK",
    ".........KVLLNNVUUULLLLLLLLLLLLLUK",
    "..........KUULLUULLLULLLLLLLLLLLUK",
    "..........KVUUULLLLLVULULLLLLLKKK.",
    "..........KVUUUUUUULLUULLLLLLLK...",
    "..........KVVUUUVVVLLVUUULLLLLK...",
    "..........KUVVVVVVLLLVUUUULULLK...",
    "......KKKKUUVVVVLLLLLVVUUUUULLK...",
    "..KKKKVVVVULVVLLLLLLLVVUUUVVLLKKK.",
    ".KNNNVVVVUUVULLLLLLLLLVVVVVVLLLLUK",
    "..KNNNNNNUUUVUULLLLLLLVVVVLLLLULUK",
    "...KNNNNUUUUVUUUULLLLLVVLLLLLUULUK",
    "....KKNNUUUUUVUUUUUUULLLLLLLUUULUK",
    ".....KKNUUUUUVVUUUVVVLLLLLLUUUULUK",
    "....KUUUUUUUUVVVVVUVLLLLLUUUUUULUK",
    "....KVUUUUUUUUVVVVVUUUUUUUUULUKKK.",
    ".....KVUUUUUUUVVUUUUUUUUUUUULUK...",
    ".....KVVUUUUUUUUUUUVUUUUUUUULUK...",
    ".....KVVVUUUVVVUUUUVUUUUUUUUUUK...",
    "....KVVVVVVVVVUUUUUVVUUUVVVUUUK...",
    "..KKVVVUVVVVUUUUUUUUVVVVVVUUUUKKK.",
    ".KVNNNNUVVUUUUUUUUUUVVVVUUUUUUUUUK",
    "KNNNNNNNUUUUUUUUUUUUVVUUUUUUUUUUUK",
    ".KKKNNNNUUUNNNUUUUUUUUUUUUUUUUUUUK",
    "....KKKNNUUVVNNNNNNNNUUUUUUUUUUUUK",
    ".......KNNUUVVVNNNVVVUUUUUUUUUUUUK",
    ".......KNNNUUVVVVVVVUUUUUUUUUUUUUK",
    ".......KNNNNUVVVVVUUUUUUUUUUUUKKK.",
    ".......KVNNNNNVVUUUUUUUUUUUUUNK...",
    "......KVVNNNNNNNNNUUVNNUUUNNUNK...",
    "......KVVVNNNNNNNNNNVNNNNNNNUNK...",
    ".....KVVNNNNNNNNNNNNNVNNNVVVUNK...",
    ".....KVNNNNNNNNNNNNNNVVVVVVNUNKKK.",
    "....KVNNNNNNNNNNNNNNNVVVVNNNNNNUNK",
    "....KNNNNKKKKNNNNNNNNVVNNNNNNNNUNK",
    "...KNNKKK....KVNNNNNNNNNNNNNNNNUNK",
    "....KK........KVVNNNNNNNNNNNNNNUVK",
    "...............KVVVVVVVNNVVVVVVUVK",
    "...............KVVVVVVVVVVVVVVVUVK",
    "...............KVNNVVVVVVVVVUVKKK.",
    "...............KVNNNNVVVVVVVVVK...",
    "...............KVNNKKKKKVVVVVVK...",
    "...............KNNK.....KKVVVVK...",
    "...............KNK........KVVNK...",
    "................K..........KVNK...",
    "...........................KVNK...",
    "............................KNK...",
    ".............................K...."
  ] };
  const right = { x: 26, y: 0, rows: [
    "............K......................",
    "..........KKNK.....................",
    ".........KNNVK.....................",
    ".KKKKK..KNNNVK.....................",
    "KUUUUUKKNNNVVK.....................",
    ".KKKUUUUUUUVVK.....................",
    "...KULUUUUUUUNKK......KKK..........",
    "...KULUUUUUUUUUNKKKKKKNNNK.........",
    "...KULUUUUUUUUUUNNNNNNNNLK.........",
    "...KULUUUUUUUULUUNNNNNLLVK.........",
    ".KKKULUUUUUUULUUUNNNLLUUVK.........",
    "KLLLUUUUUUUULUVUUULLUUUVK..........",
    "KLLLUUUUUULLUUUUUUUUUUUVK..........",
    "KLLLUUUUULUUUVUUVVVUUUVVK..........",
    "KLLLUUUULUUUUVUUUVVVVVVVK..........",
    "KLLLUUUUUUUUVVUUUUUVVVVNVKKKKK.....",
    "KLLUUUVVVUUUVVUUUUUNNVVLNNNNNNKKKK.",
    ".KKKULUVVVVVVUUUUUUNLLUVNVNNNNNNNNK",
    "...KULUUUVVVVUUUUULLUUVNNVNNNNNVVK.",
    "...KULUUUUUVVUUULLUUUUVNNNVVVVVKK..",
    "...KULUUUUUUUUUUUUUUUVVNNNVVVVK....",
    "...KULUUUUUUUUVVVUUUVVNNNNVVVK.....",
    ".KKKULUUUUUUUUUVUVVVVVNNNNVVUUK....",
    "KULUUUUUUUUUUUUUVVVVVNNNUUUUUVK....",
    "KULUUUUUUUUUUUUUVNNVVNUUUUUUVK.....",
    "KULUUUUUUUUUUUUVNNNNUUUUUUUVVK.....",
    "KUUUUUUUUUUUUUUVNNNNVVVUUUVVNK.....",
    "KUUUUUUUVVVUUUVVNNNNNVVVVVVVNNK....",
    "KUUUUUUUUVVVVVVVNNNNNNNVVVVVNNNKK..",
    ".KKKUUUUUUUVVVVNNNNNNNNVVVVVNNNNNK.",
    "...KUUUUUUUNNVVNNNNNNUUUUVVVVVVVNNK",
    "...KUUUUUUNNNNNNUUUUUNNNVVVVVVVKKK.",
    "...KUUUUNNNNNNNNNNNNNNVVVVVVKKK....",
    "...KUUUNNNNNNNVVVNNNVVVVVVVK.......",
    ".KKKUUNNNNNNNNNVVVVVVVVVVVVK.......",
    "KUUNNNNNNNNNNNNNNVVVVVVVVVVK.......",
    "KNUNNNNNNNNNUUUNNNVVVVVVVVNK.......",
    "KNUNNNNNNUUUNNVNNVVVVVVVVVNK.......",
    "KNUNNNNNNNNNNNVVVVVVVVVVVNNNK......",
    "KNUNNNNVVVNNNVVVVVVVVVVVVNNNK......",
    "KNUNNNNNVVVVVVVVVVVVVVVVVVNNNK.....",
    ".KKKNUNNNNVVVVVVVVVVVVVVVVVNNK.....",
    "...KNUNNNVVVVVVVVVVVVVKKKVVVNNK....",
    "...KNUNVVVVVVVVVVVVVVK...KKKVNK....",
    "...KVUVVVVVVVVVVVVVVK.......KK.....",
    "...KVUVVVVVVVVVVVVVNK..............",
    ".KKKVUVVVVVVVVVVVVNNK..............",
    "KVUVVVVVVVVVVVVVVNNNK..............",
    "KVVVVVVVVVVVVVVVVNNNK..............",
    "KVVVVVVVVVVKKKKKVVNNK..............",
    "KVVVVVNNNKK.....KVNNK..............",
    ".KKKVNNNK........KVNK..............",
    "...KVNNK..........KNK..............",
    "....KNNK...........K...............",
    "....KNK............................",
    ".....K............................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 18, 1, 1);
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
    const age=(t+14)%36;
    const y=-Math.round(Math.max(0,(age-4)*(21-age)/9));
    const open=Math.min(1,Math.max(0,Math.min(age-6,32-age)/4));
    paint(nut,0,y);
    for(const part of [left,right]){
      const w=part.rows[0].length;
      const width=w-Math.round((part===left?8:11)*open);
      const x0=part.x+Math.round((part===left?-3:15)*open);
      const sample=(i,j)=>part.rows[j]?.[Math.round(i*(w-1)/(width-1))]||".";
      const inside=c=>c!=="."&&c!=="K";
      for(let j=0;j<part.rows.length;j++){
        for(let i=0;i<width;i++){
          const c=sample(i,j);
          if(inside(c))dot(x0+i,part.y+j+y,c);
          else if([sample(i-1,j),sample(i+1,j),sample(i,j-1),sample(i,j+1)].some(inside)){
            dot(x0+i,part.y+j+y,"K");
          }
        }
      }
    }
    return canvas;
  };
})();
return chestnutimp_iso;
},
function(){
const kangaroo_iso = (() => {
  // 親子のカンガルー　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 96;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", W: "#fffefd", P: "#ff8980",
    G: "#ffbf2f", O: "#ca7026", H: "#733828", p: "#ff90b5",
    T: "#ea9647", I: "#ffdf9e", J: "#aa5128"
  };
  const parent = { x: -14, y: -9, rows: [
    "............................KKK..............................K...........",
    "...........................KHHHKKK.........................KKHK..........",
    "...........................KHHHHHHK......................KKHOHK..........",
    "...........................KTTTTTHHK....................KHHOOHHK.........",
    "..........................KHTTTTTTHHK..................KHHOOOHHK.........",
    "..........................KHHTTTTTTHHK.................KHHOOpHHK.........",
    "..........................KHHTTpTTTTTHK...............KHHOOppHHK.........",
    "..........................KHHTTpppTTTTHK..KKKKKKKKK..KHHOOppOHHK.........",
    "...........................KHHTTppppTTTKKKTTTTTTTTTKKKHOOpppOHK..........",
    "...........................KHHTTpppppKKTTTTTTTTTTTTTTOKKppppOHK..........",
    "............................KHTTTpppKTTTTTTTTTTTTTTTTTOOKpppOHK..........",
    "............................KHHTTppKTTTTTTTTTTTTTTTTTTOOOKpOHHK..........",
    ".............................KHTTTKTTTTTTTTTTTTTTTTTTTTOOJKOHK...........",
    ".............................KHHTKTTTTTTTTTTTTTTTTTTTTTOOOJKHK...........",
    "..............................KHKTTTTTTTTTTTTTTTTTTTTTTOOOJJK............",
    "..............................KHKTTTTTTTTTTTTTTTTTTTTTTOOOJJK............",
    "...............................KTTTTTTTTTTTTTTTTTTTTTTOOOKKJHK...........",
    "...............................KTTTTTTTTTTTTTKKKTTTTTTOOKKWKHK...........",
    "...............................KTTTTTTTTTTTTKKWWKTIIIIIIKKKKHKKKKK.......",
    "...............................KTTTTTTTTTTTTKKWWKIIIIIIIKHHKIDDDDHK......",
    "...............................KTTTTTTTTTTTTKKKKKIIIIIIIIKKIDDDDDHHK.....",
    "...............................KTTTTTTTTTTTTKHHHKIIIIIIIIIIDDDHHDHHKK....",
    "...............................KOTTTTTTTTTIIIKKKIIIIIIIIIIIHDDDDHHHKK....",
    "...............................KOOTTTTTTTTIIIIIIIIIIIIIIIIIHHDHHHHKKK....",
    "...............................KOOOTTTTPPPPPIIIIIIIIIIIIIIIIHHHHHKKK.....",
    "................................KOOOOOPPPPPPPIIIIIIIIIIIIIIIIHKKKKK......",
    "................................KJOOOOOPPPPPIIIIIIIIIIIIIIIIIHIIIIK......",
    ".................................KJOOOOOOIIIIIIIIIIIIIIIIIIIHIIIIK.......",
    "..................................KJJJOOOIIIIIIIIIIIIHHIIIIHHIIIIK.......",
    "...................................KJJJJJJIIIIIIIIIIIIIHHHHIIIIKK........",
    "..................................KTKHJJJJJIIIIIIIIIIIIIIIIIIIK..........",
    ".................................KTTTKKHHHHHIIIIIIIIIIIIIIIIKK...........",
    ".................................KTTTTTKKKHHHHHIIIIIIIIIIKKK.KKK.........",
    "................................KTTTTTTTTTKKKKKKKKKKKKKKKIIKKTTOK........",
    "................................KTTTTTTTTTIIIIIIIIIIIIIIIIIITTTTOK.......",
    "...............................KTTTTTTTTTTIIIIIIIIIIIIIIIIITTTTTOJK......",
    "...............................KTTKKKKKKKIIIIIIIIIIIIIIIIIITTTTTOJK......",
    "..............................KJKKOOOOOOOKKIIIIIIIIIIIIIIIITTTTOOJK......",
    "..............................KKTTTTTTOOOOOKIIIIIIIIIIIIIIOTTTTOOJHK.....",
    ".............................KKTTTTTTTTOOOOOKKIIIIIIIIIHHHOTTTOOOJHK.....",
    "............................KOTTTTTTTTTTOOOOOJKIIIIIIHHHHHOOOOOOJJHK.....",
    "............................KTTTTTTTTTTTOOOOOOKIIIHHHHHHHHHOOOOOJHK......",
    "...........................KTTTTTTTTTTTTOOOOOOJKHHHHHHHHHHHOOOJJJHK......",
    "..........................KOTTTTTTTTTTTTOOOOOOOJKHHHHHHHHHHJJJJJHHK......",
    "..........................KOTTTTTTTTTTTOOOOOOOOJKIHHHHHHHHHHJJHHHHHK.....",
    "..........................KOTTTTTTTTTTTOOOOOOOOJKIIHHHHHHHHHHHHHHHHK.....",
    ".........................KOOTTTTTTTTTTOOOOOOOOOJJKIHHHHHHHHHHHHHHHHK.....",
    ".........................KOOTTTTTTTTTTOOOOOOOOOJJKIIHHHHHHHHHHHHHKK......",
    ".........................KOOTTTTTTTTTOOOOOOOOOJJJKIIIHHHHHHHHIKKK........",
    ".........................KOOOTTTTTTOOOOOOOOOOOJJHKIIIIHHHIIIIIK..........",
    ".........................KOOOOOOOOOOOOOOOOOOOOJJHKIIIIIIIIIIIIK..........",
    ".........................KOOOOOOOOOOOOOOOOOOOJJJHKIIIIIIIIIIIKK..........",
    ".KK.....................KKOOOOOOOOOOOOOOOOOOOJJJHKIIIIIIIIIIIKTKKK.......",
    "KHHKKK...............KKKHKOOOOOOOOOOOOOOOOOOJJJHHKIIIIIIIIIIKIITTTKK.....",
    ".KHOOHKKK..........KKHHJTKOOOOOOOOOOOOOOOOOJJJJHHKIIIIIIIIIKTTTIIITTK....",
    "..KHJOOOOKKKKKKKKKKJJJTTOOKOOOOOOOOOOOOOOOJJJJHHKIIIIIIIIIIKTTTTTJTTTKK..",
    "...KKHJJJOTTTOOOOOTTTTOOOOKOOOOOOOOOOOOOOJJJJHHHKIIIIIIIIKKTTTTTTTJTTTTK.",
    ".....KHHJJJJJTTTTTOOOOOOOOKJOOOOOOOOOOOOJJJJHHHHKIIIIIIIKTTTTTTTTTJTTTTK.",
    "......KHHHJJJJJJJOOOOOOOOJJKJOOOOJJOOOJJJJJHHHHKKHHHKKKKJJTTTTTTTTTJTTTK.",
    ".......KKHHHJJJJJJJJJOOJJJJJKJJJOOJJJJJJJJJJHHKTTKKKHHJJJJJJJJTTTTTJTTJJK",
    ".........KKHHHJJJJJJJJJJJJJJKHJJJJJJJJJJJHHHHHKIITTTKKHHHJJJJJJJJJJJJJJHK",
    "...........KKKHHJJJJJJHHHHHHHKKJJJJJJJHHHHHHKKTTTIIITTKKHHHHHJJJJJJJJHHK.",
    "..............KKKKKKHHHHHHHKKKKKHHHHHHHHHHHKTTTTTTTJTTTKKKKKHHHHHHHHHHK..",
    "....................KKKKKKK.....KKHHHHHHHKKTTTTTTTTTJTTTTK..KKKKKKKKKK...",
    "..................................KKKKKKKTTTTTTTTTTTJTTTTK...............",
    "...................................KHHJJJJJJTTTTTTTTTJTTTK...............",
    "....................................KKHHJJJJJJJJTTTTTJTTJJK..............",
    "......................................KKHHHJJJJJJJJJJJJJJHK..............",
    "........................................KKHHHHHJJJJJJJJHHK...............",
    "..........................................KKKKHHHHHHHHHHK................",
    "..............................................KKKKKKKKKK................."
  ] };
  const joey = { x: 33, y: 19, rows: [
    "....................K....",
    "..................KKJK...",
    ".KK..............KJJJK...",
    "KJTK.............KJpJK...",
    "KJTTKK..........KJJpJK...",
    "KJJTpTK.KKKKKKK.KJpJJK...",
    ".KJTTpTKOTTOOOOKKJpJJK...",
    ".KJJTpTTTTTTTOOOOpJJJK...",
    "..KJOTTTTTTTTOOOOOJJK....",
    "..KJTTTTTTTTTOOOOOOJK....",
    "..KOTTTTTTKKTOOOOKKJK....",
    ".KOOTTTTTKWWKOOOOWKJHK...",
    ".KOOTTTTTKKKKIIIIKKIHKK..",
    ".KOOOOOOOOKKIIIIIIIIDDDK.",
    ".KOOOOPPPOIIIIIIIIIDDDHKK",
    ".KOOOPPPPPIIIIIIIIIIHHKK.",
    "..KOOOPPPIIIIIIIIIIIIKK..",
    "...KOOOOOIIIIIIIIIIIK....",
    "...KJJJOOJJIIIIIIIHK.....",
    "....KKJJJJJJHHHHHKK......",
    "......KKHHHHHHHKK........",
    "........KKKKKKK.........."
  ] };
  const pouch = { x: 22, y: 21, rows: [
    "....KKK..........................",
    "...KJJJK.........................",
    "..KTTTJJK........................",
    ".KOTTTOJJK.......................",
    ".KOTTTTJJK.......................",
    "KHOTTTTOJJK......................",
    "KHOOTTTTJJK......................",
    ".KHOTTTTOJJKK....................",
    ".KHOOTTTTTJJJK...................",
    "..KHOTTTTTTTTOKK.................",
    "..KHOOTTTTTTTTOOK................",
    "...KHOOOTTTTTTOOJK...............",
    "...KHHOOTTTTTOOOJHK..............",
    "....KHHOTTTTOOOJJHK..........KK..",
    ".....KHJOOOJOOJJHHKKKK....KKKJJK.",
    "......KKJOOOJJJHHKJJJJKKKKGJJGGGK",
    ".......KKJJJJJJHKGGGGGJJJJJGGGGJK",
    ".......KJKKHHHKKGGGGGGGGGGGGGIJK.",
    ".......KJJTKKKIIIIIIIGGGGGIIITJK.",
    ".......KJJTTTTIIIIIIIIIIIIIIIJK..",
    ".......KJJTTTTIIIIIIIIIIIIIIJJK..",
    ".......KJJTTTTTIIIIIIIIIIIITJK...",
    "........KJJTTTTIIIIIIIIIIIIJJK...",
    "........KJJJTTTTIIIIIIIIIIJJK....",
    ".........KJJJJTTTIIIIIIITJJK.....",
    ".........KJJJJJTTTIITTTJJJK......",
    "..........KJJJJJJJTTTTJJKK.......",
    "...........KKJJJJJJJJJJK.........",
    ".............KKKJJJJKKK..........",
    "................KKKK............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 25, y + 24, 1, 1);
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
    const y=-Math.round(Math.max(0,(t-6)*(24-t)/14));
    const peek=Math.min(1,Math.max(0,Math.min(t-13,42-t)/6));
    paint(parent,0,y);
    if(peek>0)paint(joey,1,y+2+Math.round((1-peek)*7));
    paint(pouch,0,y+1);
    return canvas;
  };
})();
return kangaroo_iso;
},
function(){
const starring_iso = (() => {
  // 双星の指輪　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#bf3275", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", b: "#2a56ae",
    a: "#202e63", c: "#258ee8", m: "#981859", p: "#ff90b5",
    u: "#e9488d", d: "#64ceff", F: "#fff2ce", I: "#ffdf9e",
    n: "#bcf4ff"
  };
  const ring = { x: 1, y: 12, rows: [
    "..............................KKKKKKK....................",
    "........................KKKKKKOOOOOOOKKKKKK..............",
    "....................KKKKOOOOOOOOOOOOOOOOOOOKKK...........",
    "..................KKOOOOOOOOOOOOOOOOOOOOOOOOOOKK.........",
    "...............KKKOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOK........",
    ".............KKOOOOOOOOOOOOOOOOOOOOOOOOOOOOOYYYYYKK......",
    "............KOOOOOOOOOOOOOOOOOOOOHHOOOOYYYYYYYYYYYYK.....",
    "..........KKOOOOOOOOOOOOOOHHHHHHHHHHHHHHHYYYYYYYYYYYK....",
    ".........KOOOOOOOOOOOOOOOOHHHHHHHHHHHHHHHHHHYYYYYYYYYK...",
    "........KOOOOOOOOOOOOOOOOOHHHHHHHHHHHHHHHHHHHHYYYYYYYYK..",
    ".......KOOOOOOOOOOOOOOOOOOHHHHHHHHHHHHHHHHHHHHHYYYYYYYK..",
    "......KOOOOOOOOOOOOOOOOOOOHHHHHHHHHHHHHHHHHHHHHHYYYYYYYK.",
    ".....KOOOOOYYYOOOOOOOOOOOOHHHHHHHHHHHHHHHHHHHHHHHYYYYYYK.",
    "....KOYYYYYYOOOOOOOOOOOOOHHHHHHHHHHHHHHHHHHHHHHHHYYYYYYK.",
    "...KYYYYYYYOOOOOOOOOOOHHHHHHHHHHHKKHHHHHHHHHHHHHHHYYYYYYK",
    "...KYYYYYYOOOOOOOOOHHHHHHKKKKKKKK..KKKKKKHHHHHHHHHYYYYYYK",
    "..KYYYYYYOOOOOOOOHHHHHKKK................KKKHHHHHHYYYYYYK",
    ".KYYYYYYYOOOOOOHHHHKKK......................KKHHHHYYYYYYK",
    ".KYYYYYYOOOOOOHHHKK...........................KHHHYYYYYYK",
    ".KYYYYYYOOOOHHHKK..............................KHYYYYYYOK",
    "KYYYYYYOOOOHHHK.................................KYYYYYYOK",
    "KYYYYYYOOOHHKK.................................KYYYYYYYOK",
    "KYYYYYYOOHHK...................................KYYYYYYOOK",
    "KYYYYYYOOHK...................................KYYYYYYYOOK",
    "KYYYYYYOHK...................................KYYYYYYYYOOK",
    "KOYYYYYYHK.................................KKYYYYYYYFYOOK",
    "KOYYYYYYK.................................KYYYYYYYYFFYOOK",
    "KOYIYYYYYK..............................KKYYYYYYYYFFFYOK.",
    "KOOYIYYYYYK...........................KKYYYYYYYYYYFFFYOK.",
    "KOOYYIYYYYYKK......................KKKGYYYYYYYYYYYFFFOOK.",
    "KOOOYIYYYYYYYKKK................KKKGGGGYYYYYYYYYYYFFFOK..",
    "KHOOOYIFFYYYYYYYKKKKKK..KKKKKKKKGGGGGGGGYYYYYYYYYYFFOK...",
    "KHOOOOYIIFFYYYYYYYYYGGKKGGGGGGGGGGGGGGGGYYYYGYYYYYFOOK...",
    ".KOOOOOOYIIFFFFFYYYYGGGGFFFFGGGGGGGGGGGGYYGGGYYYYYOOK....",
    ".KOOOOOOGYYYYIIIFFFFFFFFGGGGGGGGGGGGGGGGGGGGGYYYYOOK.....",
    ".KOOOOOOGGGYYYYYYYYYYGGGGGGGGGGGGGGGGGGGGGGGGYYYOOK......",
    "..KOOOOOGGGGGGYYYYYYYGGGGGGGGGGGGGGGGGGGGGGGOYYOOK.......",
    "..KOOOOOGGGGGGYYYFFFYGGGGGGGGGGGGGGGGGGGGGOOOOOOK........",
    "...KOOOOOGGGGGYYYFFFFFFYYYGGGGGGGGGGGGGOOOOOOOOK.........",
    "....KOOOOOOGGGYYYYFFFFFYYYYYGGGGGGGGGOOOOOOOOKK..........",
    ".....KOOOOOOOOGYYYYFFFFFYYYYYGGGGOOOOOOOOOOOK............",
    "......KKOOOOOOOOYYYYFFFFFYYYYYOOOOOOOOOOOOKK.............",
    "........KOOOOOOOOYYYFFFFFFYYYYOOOOOOOOOKKK...............",
    ".........KKOOOOOOOOOFFFFFFFOOOOOOOOOOKK..................",
    "...........KKKOOOOOOOOOOOOOOOOOOOKKKK....................",
    "..............KKKKKKOOOOOOOKKKKKK........................",
    "....................KKKKKKK.............................."
  ] };
  const stones = { x: -1, y: -6, rows: [
    "..................K..........................................",
    ".................KFK.........................................",
    ".................KFGK........................................",
    "................KFFGGK.......................................",
    "................KFFGGK.......................................",
    "................KFYaGGK......................................",
    "...............KFFYnaGGK.....................................",
    "...............KFFancaGGK....................................",
    "...............KFFnncaGGGK...................................",
    "..............KFFYnnccaGGK...................................",
    "..............KFFanncccaGGKKKKKKKKKKKKKK......K..............",
    "..............KFFnnnccccaGFFFFFFFFFFFFOOK....KFK.............",
    ".............KFFYnnnncccaFFFFFFFFFFFOOOHK...KFFK.............",
    "..........KKKOFFnnnnncccddddddddbbaaOOHHHK..KFmGK............",
    "......KKKKOOOOYnnnnnnccddddddbbbbaaOOOHHHK.KFmFGK............",
    "...KKKOOOOYYnnnnnnnnWWdddbbbbbbbbaOOOHHHK.KFmFFmGK...........",
    ".KKOOOYYannnnnnnnnnWWddbbbbbbbbbaOOOHHHK.KFFFFuuGK...........",
    "KOOGGGannnnnnnnnnnddddddbbbbbbbaKKKKKKKKKKFmFFuuGHK..........",
    "KHGGGGGacccccccccccddddddbbbbbaKOOOmmmmmmmmFFuuumGK..........",
    ".KHHGGGGGacccccccccdddddcccbbbaKHGGFFFFFFFFWWuuuumFKKK.......",
    ".KHHHGGGGGacccccccdddddaccccaaGOKGGGuFFFFFWWppppppmmmmKKK....",
    "..KHHHHGGGGGaccccdddcdaaacccaaGGKHGGGuuuuppppppMMppppmmmOKK..",
    "...KKHHHHGGGGYacdddcccaaaacccaaGHKHGGuuuuuppppppMMMMMMMOOOOK.",
    ".....KHHHHGGGGaddddcccaaaaaccaaGGKHHGGuuuupppppMMMMMMMOOOOHK.",
    "......KKHHHHGOaddddccccaaaaaccaGGKKHGGGuppupppuuMMMMOOOOHHHHK",
    "........KKHHOOadddcccccaaaaaacaaGHKKHGOppuuupmuumMOOOOOHHHHHK",
    "..........KHOOadddcccccaaaaaaaaaGGK.KOpppuuummmummOOOHHHHHHK.",
    "...........KOOaddcccccOGaaaaaaaaGGKKOOppuuuummmummGHHHHHHKK..",
    "...........KOOaddcccaOOOGGGaaaaaaGHKOmpuuuuummmmmmGHHHHHK....",
    "...........KOOaddccOOOOOGGGGGGGaaGGKOppuuuOOmmmmmmGHHHKK.....",
    "...........KOOadccOOOOOHHGGGGGGGGGKOmpuOOOOOGGmmmmGHKK.......",
    "...........KOOadaOOOOHHHHHHHGGGGGGKOOOOOOOOOGGGmmmGHK........",
    "...........KOOaOOOOOHHHHHHHHHHHGGKOOOOOOOHHHGGGGGmGHK........",
    "...........KOOOOOOOHHHHHKKHHHHHHHKOOOHHHHHHHHHGGGGGHK........",
    "...........KOOOOOHHHHHKK..KKKHHHHKHHHHHHHHHHHHHGGGGHK........",
    "...........KOOOOHHHHHK.......KKKHHKHHHHHHHKKKHHHGGGHK........",
    "...........KOOOHHHHHK...........KKKHHHKKKK...KKHHHGHK........",
    "...........KOHHHHHKK...............KKK.........KHHHHK........",
    "...........KHHHHHK..............................KHHHK........",
    "............KHHHK................................KKHK........",
    "............KHKK...................................K.........",
    ".............K..............................................."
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
    paint(ring);
    paint(stones);
    const progress=(1-Math.cos(t*Math.PI/24))/2;
    const x=Math.round(20+progress*23);
    const y=Math.round(13+progress*4-5*Math.sin(progress*Math.PI));
    star(x,y,3,"W");
    if(t>11&&t<30){
      const a=Math.PI*(t-11)/19;
      star(29-Math.round(24*Math.cos(a)),34+Math.round(16*Math.sin(a)+5*Math.cos(a)),2,"F","F");
    }
    return canvas;
  };
})();
return starring_iso;
},
function(){
const yakitori_iso = (() => {
  // 屋台の焼き鳥　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 90;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", C: "#daeaff", W: "#fffefd", G: "#ffbf2f",
    O: "#ca7026", H: "#733828", V: "#154336", N: "#206248",
    U: "#4db349", L: "#adec55", T: "#ea9647", I: "#ffdf9e",
    J: "#aa5128"
  };
  const rear = { x: -6, y: -1, rows: [
    "............................................KKKK.....",
    ".......................................KKKKKOOOOK....",
    "......................................KOOOOTTTTOOK...",
    ".....................................KOTIIITTTOOOOK..",
    "....................................KOIIIIITTOOOOOKK.",
    "...................................KOTIGTTTTTOJJOOOKK",
    "..................................KOTTTTTTTTOOOOJJOOK",
    "..................................KKKKTTTTTOOOOOGOJJK",
    ".............................KKKKKOOOOKTTTTTTOGGOOJJK",
    "............................KOOOOTTTTOOKTTTTGGOOOOJJK",
    "...........................KOTTTTTTTOOOKTTOOOOOOOOJHK",
    "..........................KOTTIIITTTOOOOKHHHOOOOJJJHK",
    "..........................KOTITTTJJJOOOOOKOHJJJJJJJHK",
    ".........................KOTITTTTTOOJOOOOKJJHOJJJJHK.",
    "...................KKKKKKOTITTTTTTOOHJOOOOKOHHHHJHHK.",
    "..................KNLNNNKOOTTTTTTOOOOHHOOJKJJJJJHHK..",
    ".................KULLIUNNKOTTTTTTTTOOOOHOJKJHHHHHK...",
    ".................KLLLLIUNNKOHTTTTTTTIIOHJJKHHKKKK....",
    "................KVULLLLIINNKTHTTOOOOGOOOJHKKK........",
    "................KVUULLLLLINNKKOOOOOOOOJJJHK..........",
    "................KVUUULLLLLINNNKHOOJJJJJJJHK..........",
    ".................KKKKULLLLLIUNNKHHOOJJJJHK...........",
    "............KKKKKOOOOKULLLLLIINNKHJJJJJJHK...........",
    "...........KOOOOTTTTOOKULLLLLLINNKJJJJJHK............",
    ".........KKOTTTTTTTOOOOKULLLLLLINNKJJJHHK............",
    "........KOOTTTIIIIGOOOOOKUULLLLLLLLKHHHK.............",
    ".......KOTTTIITTTTOGGOOOOKUULLLIIILVKKK..............",
    "......KOTTTITTTTTOHHOOOOOOKUVLIIILVVK................",
    "......KJOTJTTTTTOOOOHHOOOJKULIIILNVVK................",
    "......KJOJJJTTTTTTOOOOHOJJKVLLLNNVVVK................",
    "......KJJOJJJTTTTTTOOOHOJJKVNNNVVVVK.................",
    "......KHJJJJJJJOOOOOOOHJJHKKVVVVVVVK.................",
    "......KHJJOJJJJJOOOOOJHJJHK.KKVVVKK..................",
    "......KHJJJOJJJJJHJJJHJJJHK...KKK....................",
    "......KHHJJOOJJJJJHHHJJJHK...........................",
    ".......KHHJJJOOOJJJJJJJHK............................",
    "......KKKKHHJJJJJJJJJHHK.............................",
    ".....KHIGHKHHJJJJHHHHHK..............................",
    "....KHIHHHHKKHHHHHKKKK...............................",
    "..KKIIHHHHK..KKKKK...................................",
    ".KHIGHHHKK...........................................",
    "KHIHHHHK.............................................",
    "KHHHHHK..............................................",
    "KHHHKK...............................................",
    ".KKK................................................."
  ] };
  const spit = { x: 8, y: 15, rows: [
    ".....................................................K..",
    "...................................................KKGK.",
    "..................................................KGGGGK",
    ".................................................KGIGGHK",
    "...............................................KKIIGGHHK",
    "..............................................KGIGGHHHK.",
    ".............................................KGIGGHHKK..",
    "...........................................KKIIGGHHK....",
    "..........................................KGIGGHHHK.....",
    ".........................................KGIGGHHKK......",
    ".......................................KKIIGGHHK........",
    "......................................KGIGGHHHK.........",
    ".....................................KGIGGHHKK..........",
    "...................................KKIIGGHHK............",
    "..................................KGIGGHHHK.............",
    ".................................KGIGGHHKK..............",
    "...............................KKIIGGHHK................",
    "..............................KGIGGHHHK.................",
    ".............................KGIGGHHKK..................",
    "...........................KKIIGGHHK....................",
    "..........................KGIGGHHHK.....................",
    ".........................KGIGGHHKK......................",
    ".......................KKIIGGHHK........................",
    "......................KGIGGHHHK.........................",
    ".....................KIIGGHHKK..........................",
    "...................KKIGGGHHK............................",
    "..................KGIGGHHHK.............................",
    ".................KIIGGHHKK..............................",
    "...............KKIGGGHHK................................",
    "..............KGIGGHHHK.................................",
    ".............KIIGGHHKK..................................",
    "...........KKIGGGHHK....................................",
    "..........KGIGGHHHK.....................................",
    ".........KIIGGHHKK......................................",
    ".......KKIGGGHHK........................................",
    "......KGIGGHHHK.........................................",
    ".....KIIGGHHKK..........................................",
    "...KKIGGGHHK............................................",
    "..KGIGGHHHK.............................................",
    ".KIIGGHHKK..............................................",
    "KIGGGHHK................................................",
    "KHGHHHK.................................................",
    "KHHHKK..................................................",
    ".KKK...................................................."
  ] };
  const upper = { x: 16, y: 13, rows: [
    ".......................................KKKK.....",
    "..................................KKKKKOOOOK....",
    ".................................KOOOOTTTTOOK...",
    "................................KOTIIITTTOOOOK..",
    "...............................KOIIIIITTOOOOOK..",
    "..............................KOTIGTTTTTOJJOOOK.",
    ".............................KOTTTTTTTTOOOOJJOOK",
    ".............................KKKKTTTTTOOOOOGOJJK",
    "........................KKKKKOOOOKTTTTTTOGGOOJJK",
    ".......................KOOOOTTTTOOKTTTTGGOOOOJJK",
    "......................KOTTTTTTTOOOKTTOOOOOOOOJHK",
    ".....................KOTTIIITTTOOOOKHHHOOOOJJJHK",
    ".....................KOTITTTJJJOOOOOKOHJJJJJJJHK",
    "....................KOTITTTTTOOJOOOOKJJHOJJJJHK.",
    "..............KKKKKKOTITTTTTTOOHJOOOOKOHHHHJHHK.",
    ".............KNLNNNKOOTTTTTTOOOOHHOOJKJJJJJHHK..",
    "............KULLIUNNKOTTTTTTTTOOOOHOJKJHHHHHK...",
    "............KLLLLIUNNKOHTTTTTTTIIOHJJKHHKKKK....",
    "...........KVULLLLIINNKTHTTOOOOGOOOJHKKK........",
    "...........KVUULLLLLINNKKOOOOOOOOJJJHK..........",
    "...........KVUUULLLLLINNNKHOOJJJJJJJHK..........",
    "...........KKKKUULLLLLIUNNKHHOOJJJJHK...........",
    "......KKKKKOOOOKUULLLLLIINNKHJJJJJJHK...........",
    ".....KOOOOTTTTOOKUULLLLLLINNKJJJJJHK............",
    "...KKOTTTTTTTOOOOKUULLLLLLINNKJJJHHK............",
    "..KOOTTTIIIIGOOOOOKUUULLLLLLLLKHHHK.............",
    ".KOTTTIITTTTOGGOOOOKUUULLLIIILVKKK..............",
    "KOTTTITTTTTOHHOOOOOOKUUVLIIILVVK................",
    "KJOTJTTTTTOOOOHHOOOJKVULIIILNVVK................",
    "KJOJJJTTTTTTOOOOHOJJKVVLLLNNVVVK................",
    "KJJOJJJTTTTTTOOOHOJJKKVNNNVVVVK.................",
    "KHJJJJJJJOOOOOOOHJJHK.KVVVVVVVK.................",
    "KHJJOJJJJJOOOOOJHJJHK..KKVVVKK..................",
    "KHJJJOJJJJJHJJJHJJJHK....KKK....................",
    "KHHJJOOJJJJJHHHJJJHK............................",
    ".KHHJJJOOOJJJJJJJHK.............................",
    "..KKHHJJJJJJJJJHHK..............................",
    "....KHHJJJJHHHHHK...............................",
    ".....KKHHHHHKKKK................................",
    ".......KKKKK...................................."
  ] };
  const lower = { x: 16, y: 13, rows: [
    ".......................................KKKK.....",
    "..................................KKKKKOOOOK....",
    ".................................KOOOOIIITOOK...",
    "................................KOIIIIIIIIIOOK..",
    "...............................KOIIIIIIIHIIIOK..",
    "..............................KOTJIIIIIIIHHOOOK.",
    ".............................KOTTIJIITTOOOOHJOOK",
    ".............................KKKKIIJJTOOOOOHOJJK",
    "........................KKKKKOOOOKIITJTTOGGOHJJK",
    ".......................KOOOOTTTTOOKTTTJGGOOOHJJK",
    "......................KOTTTTIIIOOOKTTOOJOOOOHJHK",
    ".....................KOTIIIIIIIIIOOKHHHJOOOJJJHK",
    ".....................KOTIIIIIIHIIIOOKOHJJJJJJJHK",
    "....................KOTJIIIIIIIHHOOOKJJHOJJJJHK.",
    "..............KKKKKKOTIIJIITTOOHJHOOOKOHHHHJHHK.",
    ".............KNLNNNKOOIIIJJTOOOOHHOOJKJJJJJHHK..",
    "............KULLIUNNKOTTIITJTTOOOOHOJKJHHHHHK...",
    "............KLLLLIUNNKOHTTTTJTTIIOHJJKHHKKKK....",
    "...........KVULLLLIINNKTHTTOOJOGOOHJHKKK........",
    "...........KVUULLLLLINNKKOOOOJOOOJJJHK..........",
    "...........KVUUULLLLLINNNKHOOJJJJJJJHK..........",
    "...........KKKKUULLLLLIUNNKHHOOJJJJHK...........",
    "......KKKKKOOOOKUULLLLLIINNKHJJJJJJHK...........",
    ".....KOOOOIIITOOKUULLLLLLINNKJJJJJHK............",
    "...KKOIIIIIIIIIOOKUULLLLLLINNKJJJHHK............",
    "..KOOTIIIIIIHIIIOOKUUULLLLLLLLKHHHK.............",
    ".KOTTJIIIIIIIHHOOOOKUUULLLIIILVKKK..............",
    "KOTTTIJIITTOHHOHOOOOKUUVLIIILVVK................",
    "KJOTIIIJJTOOOOHHOOOJKVULIIILNVVK................",
    "KJOJJJIITJTTOOOOHOJJKVVLLLNNVVVK................",
    "KJJOJJJTTTJTTOOOHOJJKKVNNNVVVVK.................",
    "KHJJJJJJJOOJOOOOHJJHK.KVVVVVVVK.................",
    "KHJJOJJJJJOJOOOJHJJHK..KKVVVKK..................",
    "KHJJJOJJJJJHJJJHJJJHK....KKK....................",
    "KHHJJOOJJJJJHHHJJJHK............................",
    ".KHHJJJOOOJJJJJJJHK.............................",
    "..KKHHJJJJJJJJJHHK..............................",
    "....KHHJJJJHHHHHK...............................",
    ".....KKHHHHHKKKK................................",
    ".......KKKKK...................................."
  ] };
  const steam = { x: 0, y: 0, rows: [
    ".CC.",
    "CC..",
    "CW..",
    "WW..",
    ".WW.",
    "..WC",
    "..CC",
    "..CW",
    ".WW.",
    ".W..",
    ".C.."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 17, y + 17, 1, 1);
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
    paint(rear,-2,-1);
    paint(spit);
    const k=Math.min(1,Math.max(0,(t-7)/28));
    const c=Math.cos(k*Math.PI*2);
    const meat=c>=0?upper:lower;
    const thickness=0.65+0.35*Math.abs(c);
    const sample=(x,y)=>{
      const d=(3*x+4*y-254)*(1/thickness-1)/25;
      const row=meat.rows[y+Math.round(d*4)-meat.y];
      return row?.[x+Math.round(d*3)-meat.x]||".";
    };
    for(let y=meat.y;y<meat.y+meat.rows.length;y++){
      for(let x=meat.x;x<meat.x+meat.rows[0].length;x++){
        const color=sample(x,y);
        if(color!==".")dot(x,y,color);
        else if([sample(x-1,y),sample(x+1,y),sample(x,y-1),sample(x,y+1)].some(v=>v!=="."&&v!=="K"))dot(x,y,"K");
      }
    }
    for(let i=0;i<2;i++){
      const age=t-15-6*i;
      if(age>0&&age<15)paint(steam,13+i*8+Math.round(Math.sin(age/2)),10-age);
    }
    return canvas;
  };
})();
return yakitori_iso;
},
function(){
const coupon_iso = (() => {
  // 割引クーポン　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 95;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", T: "#ea9647", F: "#fff2ce",
    I: "#ffdf9e", J: "#aa5128"
  };
  const ticket = { x: -1, y: 7, rows: [
    ".......................................K......",
    ".....................................KKHK.....",
    "...................................KKYYHK.....",
    ".................................KKTYYGHK.....",
    "...............................KKYYTGGGGGK....",
    ".............................KKYYYGTGGTTGK....",
    "...........................KKYYYGGGTTTGGHK....",
    ".........................KKYYYGGGGTTTGGGHK....",
    ".......................KKYYYGGGGTTGGTGGGHK....",
    ".....................KKYYYGGGGTTGGGGTGGGGK....",
    "...................KKYYYGGGGTTGGGGGGTGGGGGK...",
    ".................KKYYYGGGGTTGGGGGGGGTGGGGGK...",
    "...............KKYYYGGGGTTGGGGGGGGGGGTGGGHK...",
    ".............KKYYYGGGGTWGGGGGGGGGGGGGTGGGHK...",
    "...........KKYYYGGGGTTGWFGGGGGGGGGGGGTGGGGK...",
    ".........KKYYYGGGGTTGGWWFGGGGGGGGGGWWTGGGGGK..",
    ".......KKYYYGGGGTTGGGGWWFFGGGGGGGWWFGTGGGGGK..",
    ".....KKYYYGGGGTTGGGGGGWWFFFGGGFWWFFJJGTGGGHK..",
    "....KTYYGGGGTTGGGGGGGWWWWFFFFWWFFFFJJGTGGGHK..",
    "...KYTGGGGTTGGGGGGGGGWWWWWWFWFFFFFFJGGTGGGHK..",
    "..KYGTGGTTGGGGGGGGGGGWWWWFFFFFFFFFJGGGTGGGGGK.",
    ".KYGGTTTGGGGGGGGGGGGGWWWWFFFFFFFFJJGGGTGGGGGK.",
    ".KYGTTTGGGGGGGGGGGGGWWWWWFFFFFFFFJGGGGTTGGGHK.",
    "KYTTGGTGGGGGGGGGGGWWWWWWWWFFFFFFJGGGGGGTGGGHK.",
    "KOYYGGTGGGGGGGGGGWWWWWWWWIFFFFFFJGGGGGGTGGGHK.",
    "KJYYGGTGGGGGGGGWWWWWWWWFWIIIFFFFGFGGGGGTGGGGK.",
    "KHYYGGTGGGGGGWWWWWWFFFFWWIIIFFFFFFGGGGGTGGGGGK",
    ".KYYGGGTGGGGWFWFFFFFFFWWFIIIIIIIFFGGGGGTGGTTHK",
    ".KYYOOOTOOGGGJFJFFFFFWWWFIIIIIIIFFFGGGGTTTGGHK",
    ".KOOOOOOOOGGJGJJJJFFWWWFFFIIIIIIFIFGGGTTTGGGHK",
    ".KJOJOJJOOGOGGGGJJJFWWWFFFFFFFFFFFFGTTGGTGOOGK",
    ".KHJHJHHJOOOGGGGGGJWWWWFFFJJJJJJJJJJGGGGTOOOOK",
    "..KHKHKKHJOGGGGGGGGFWWFFFJGJGJJJTJGJGGOOTOOOJK",
    "...K.K..KHOGGGGGGGGFWFFFJJGGGGTTGGGGOOOOOOJJHK",
    ".........KOGGGGGGGGWWFFJGGGGTTGGGGOOOOOOJJHHK.",
    "........KOOGGGGGGGGWFFJJGGTTGGGGOOOOOOJJHHKK..",
    "........KOGGGGGGGGWWFJJGTTGGGGOOOOOOJJHHKK....",
    ".......KTTGGGGGGGGWFJJTTGGGGOOOOOOJJHHKK......",
    "......KOOTGGGGGGGGFJJJGGGGOOOOOOJJHHKK........",
    ".....KKOGTGGGGGGGGTJGGGGOOOOOOJJHHKK..........",
    "....KOOGGTGGGGGGTTGJGGOOOOOOJJHHKK............",
    "....KYYGGTGGGGTTGGGGOOOOOOJJHHKK..............",
    "....KYYGGTGGTTGGGGOOOOOOJJHHKK................",
    "....KYYGGTTTGGGGOOOOOOJJHHKK..................",
    "....KYYGTTTGGGOOOOOOJJHHKK....................",
    "....KYTTGGTGOOOOOOJJHHKK......................",
    "....KOYYGGTOOOOOJJHHKK........................",
    "....KJOYOOTOOOJJHHKK..........................",
    "....KHJOOOOOJJHHKK............................",
    ".....KHJJOJJHHKK..............................",
    "......KHHJHHKK................................",
    ".......KKHKK..................................",
    ".........K...................................."
  ] };
  const stub = { x: 38, y: 1, rows: [
    "............KKKK.......",
    "..........KKTYYOKK.....",
    "........KKYYTGGOOTK....",
    "......KKYYYGTGGTTOK....",
    "....KKYYYGGGTTTGOOK....",
    "..KKYTYGGGGTTTGGOOK....",
    ".KYYYTGGGTTGGTGGOOK....",
    "KHYGGTGTTGGGGTGGOOK....",
    "KHGGGTTGGGGGGTGGOOOK...",
    "KGGTTGTGGGGGGTGGOOOK...",
    "KOGGGGTGGIIGGGTOOJJK...",
    "KJGGGGTGGIIIGGTOOHHK...",
    "KHHGGGTGGGIIGOOJJKK....",
    ".KHGGGTTGGIIOOJHHK.....",
    ".KHGGGGTGGIIOOHKK......",
    ".KGGGGGTGGIIOJK........",
    ".KOGGGGTGGIIIOK........",
    ".KJHGGGTGGGIIOK........",
    ".KHHGGGTTGGIIOK...K.K..",
    "..KHGGGGTGGIIOOKKKOKOK.",
    "..KGGGGGTGGIIOOTTOOOOK.",
    "..KOGGGGTGGIIGGGTGGOOK.",
    "..KJHGGGTGGIIIGGTGGOOK.",
    "..KHHGGGTGGGIIGGTGGOOK.",
    "...KHGGGGTGGIIGGTGGOOTK",
    "...KGGGGGTGGIGGGTGGTTOK",
    "...KOGGGGTGGGGGGTTTGOOK",
    "...KJGGGGTGGGGGTTTGGOJK",
    "...KHHGGGTGGGTTGGTGOOHK",
    "....KHGGGTGTTGGGGTOOJK.",
    "....KGGGGTTGGGGOOTOJHK.",
    "....KGGTTGTGGOOOOOOHK..",
    "....KOGGGGTOOOOOOJJK...",
    "....KJHGGOTOOOOJJHHK...",
    "....KHHOOOTOOJJHHKK....",
    ".....KHOOOOJJHHKK......",
    ".....KGOOJJHHKK........",
    ".....KOJJHHKK..........",
    ".....KJHHKK............",
    ".....KHKK..............",
    "......K................"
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
    const t = frame % 60;
    paint(ticket);
    if(t<44){
      const k=Math.max(0,t-15);
      const drop=Math.round(k*k/32);
      const sway=Math.round(Math.sin(k/4)*2);
      const angle=0.19*Math.sin(k/5);
      turn(stub,49,18,angle*180/Math.PI,Math.min(3,k)+sway+Math.round(drop*0.27)+Math.min(2,Math.floor(k/6)),drop,true);
      if(!k)for(let j=0;j<28;j++){
        const x=39+Math.round(j*0.182);
        line("G",x-2,9+j,x+1,9+j);
        if(j%6<3)line("H",x-1,9+j,x,9+j);
      }
    }
    if(t>14&&t<21){
      const v=5+(t-14)*4;
      star(38+Math.round(v*0.16),8+Math.round(v*0.88),2,"W");
    }
    return canvas;
  };
})();
return coupon_iso;
},
function(){
const monstera_iso = (() => {
  // 窓辺のモンステラ　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 88;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", H: "#733828", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", J: "#aa5128"
  };
  const pot = { x: 8, y: 28, rows: [
    "..............KKKKKKKKKKKKKKK..............",
    ".........KKKKKWWWWWWWWWWWWWWWKKKKK.........",
    "......KKKWWWWWWWWWWWWWWWWWWWWWWWWWKKK......",
    "....KKWWWWWWWSSSSSSSSSSSSSSSSSWWWWWWWKK....",
    "...KWWWWWSSSSSHHHHHHHHHHHHHHHSSSSSWWWWWK...",
    "..KWWWWSSHHHHHHHHHHHHHHHHHHHHHHHHHSSWWWWK..",
    ".KWWWSSHHHHHHHHHHHHJJJJJHHHHHHHHHHHHSSWWWK.",
    ".KWWSSHHHHJJJJJJJJJJJJJJJJJJJJJJJHHHHSSWWK.",
    "KCWWSHHJHHJJJHJJJJJJJJJJJJJJHHJJJJJJHHSWWCK",
    "KAWWSSHJJHJJJJJJJJJJJJJJJJJHJJJHJJJJHSSWWBK",
    "KACWWSSJJJJJJJJJJJJJJJJJJJJJJJJJJJJJSSWWCBK",
    "KAACWWWSSHJJJJJJJJJJJJJJJJJJJJJJJHSSWWWCBBK",
    "KSAACCWWWSSSSSHHHHHJJJJJHHHHHSSSSSWWWCCBBBK",
    "KSAACCCCWWWWWSSSSSSSSSSSSSSSSSWWWWWCCSSBBBK",
    ".KSACCCCCCCWWWWWWWWWWWWWWWWWWWWWCCSSSSSBBK.",
    ".KSSCCCCCCCCCCCCCCWWWWWWWCCCCAAAAASSSSSBBK.",
    "..KSSACCCCCCCCCCCCCCCCCCCCCCAAAAAASSSBBBK..",
    "...KSAAAACCCCCCCCCCCCCCCCCCCAAAAAABBBBBK...",
    "....KWAAAAAAAACCCCCCCCCCCCCCASSSSSBBBBK....",
    "....KWWWWAAAAAAAAAAAAAAAAAASSSSSSSASSBK....",
    "....KAWWWWWWWWAAAAAAAAAAAAASSCAAAAASSBK....",
    "....KAWWWWWWWWWWWWWWWWWWWWWCCCAAAAASBBK....",
    ".....KAWWWWWWWWWWWWWWWWWWWWCCCAAAASSBK.....",
    ".....KAWWWWWWWWWWWWWWWWWWWWCCCAAAASSBK.....",
    ".....KAWWWWWWWWWWWWWWWWWWWWCCCAAAASSBK.....",
    ".....KAWWWWWWWWWWWWWWWWWWWWCCAAAAASSBK.....",
    ".....KWAWWWWWWWWWWWWWWWWWWCCCAAAAASBBK.....",
    "......KAWWWWWWWWWWWWWWWWWWCCCAAAAASBK......",
    "......KAAWWWWWWWWWWWWWWWWWCCCAAAAASBK......",
    "......KACAWWWWWWWWWWWWWWWWCCCAAAABBBK......",
    "......KACCACWWWWWWWWWWWWWWCCCAABBBBBK......",
    ".......KCCCCCCCCWWWWWWWWWWCAASSBBBBK.......",
    "........KKCCCCCCCCCCCCCAACCCASSBBKK........",
    "..........KKCCCCCCCCCCCCCAAAASSKK..........",
    "............KKKKCCCCCCCAAAAKKKK............",
    "................KKKKKKKKKKK................"
  ] };
  const fronds = { x: -4, y: 0, rows: [
    "........KKKK........................................................",
    ".......KVVVVKKKK....................................................",
    ".......KVVVNVVVVK.......................................KK..........",
    ".......KVVNNNNVVVK....................................KKVVK.........",
    "....K.KVVNNNNUNNVVK...K.............................KKVVVVK.........",
    "...KVK.KVNLUUUUNNNVK.KVK.......................K...KVVVVVNK.........",
    "..KVVVK.KUULNUUUNNVVKKVVK.....................KVK.KVVVVNNNK.........",
    ".KVVNVK.KUULNNUUUNNVVKVVVK...................KVVK.KVVNNNNNK.........",
    "KVVNNNK..KUULNNKUUNVVKVVVVK.................KVVVKKVVNNNUUK..........",
    "KVNNNNK..KUULNK.KUUVVKVNVVVK...............KVVVVKKVVNNUULK......K...",
    "KVVNUNK...KUULK.KUUNVVVNNVVVK.............KVVNVVKVVNNUUULK....KKVK..",
    "KVVNNUNK..KUUUK.KUUNVVNNNNVVK............KVVVNVVKVNNUUULNK...KVVVVK.",
    "KVVVNUUUKKKUUULKNNUUNVNNNNVVVK...........KVVNNVVVNNUUUULK.KKKVVVNVK.",
    "KVVVNNUUNUKKUUNLNNNUNVNNNNNVVK..........KVVVNNVVVNUUUULNKKVVVVNNNVK.",
    ".KVVVNNUUUNKUUNLNNNNNVNUNNNNVK..........KVVNNNVVNNUUULNNNVVVVNNNNVVK",
    "..KVVNNUUUUNUUUNLNNNNNNUUNNNVK..........KVVNNNVNNUUUULNNVVVNNUNNNVVK",
    "...KVVNNUUUUUUUUULNNNNUUUNNNVVK.........KVNNNNNKUUUULNNNVNNUUNNNNVVK",
    "....KVVNNUUUUUUNNNLNNNUUUUNNVVK........KVVNNNNK.KUUULNNVNUUUNNNNNVK.",
    ".....KVVNNUUUUUUNNLNNUUUUUNNVVK........KVNNNNNUKUUULNNNUUUUNNNNNVVK.",
    "....KKKVVVNUUUUUNNNLNNUUKUNNVVK........KVNNNNUUUUULNNUUUUUNNNNNVVVK.",
    "..KKVVKKKVVNVUUUUNNNLNUK.KNNVVK.......KVVNNNNUUUULUUUUUUUNNNNNNVVK..",
    ".KVVVVVVVKVVNVVUUUNNNLUK.KNNVK........KVVNNNUUUULUUUUUUUUUNNNNVVVK..",
    "..KVNNNVVVVKVNNVVUUNNNLKKKNNVK........KVVNNNUUULUUUUUUUNNNNNNVVVK...",
    "..KVVNNNNNNVVVNNUVVUUNNLKNNVVK........KVVNNUUULUUUUUUNNNNNNVVVKK....",
    "...KVVUUUUUUNNNVNUUVVUNLUNNVK.........KVVNNUULUUUNNNNNNNKKKKKK......",
    "....KVVUUUUUUUUUUUUUUVUULNNVK..........KVNUULUUNNNNNKKKK......K.....",
    "....KVVVUUUUUUUUUUUUUUUUULNKK..........KVNULUUUUNNNK...KKK...KVK....",
    ".....KVVVNUUUUUUUUUUUUUUUNVKNK.........KVNLUUUUUUUK...KNNNKKKVVK....",
    "......KVVVNNNNNNNNNNNNNNNNKKNNK........KVNNNNUUUUUUKKKUUNNNNVVK.....",
    ".......KKVVVNNNNNNNNNNNNVVVVKNK........KVVVNNNNUUUUUNNNNNNNVVVK.....",
    ".........KVVVVVVNNNNVVVVVVKKNNNK......KNKVVVVNNNNNNNNNNNNNVVVK......",
    "..........KKVVVVVVVVVVVVKKKVNNNK......KNNKVVVVVVNNNNNNVVVVVKK.......",
    "............KKKKVVVVVVKK...KVNNNK....KNNNVKKVVVVVVVVVVVVVKK.........",
    "................KKKKKK.....KVVNNNK..KNNNVVK.KVVVVVVVVVVKK...........",
    "............................KVNNNK..KNNNVK...KKKKKKKKKK.............",
    ".............................KVNNNKKNNNVK...........................",
    ".............................KVNNNKKNNNVK...........................",
    "..............................KVNNNNNNVK............................",
    "..............................KVVNVVNVVK............................",
    "...............................KVVVVVVK.............................",
    "................................KKKKKK.............................."
  ] };
  const young = { x: 11, y: -6, rows: [
    "................VV..................",
    "..............VVVNVVV...............",
    "............VVVNNUNVVV..............",
    "...........VVNNNUULNNVV.............",
    "...........VNNUULLLUNNVV............",
    "..........VVNUULLLLUUNVVV...........",
    "..........VNNUULLNLUUUNVV...........",
    "......V..VVNNULLLNUUUUNVV...........",
    "....VVVV.VNNUULLLNUUUUNVV.....V.....",
    "...VVNVV.VNNULLLLNUUUUNNV...VVVV....",
    "...VVNNVV.VNULLLLNUUUUNNV..VVVVV....",
    "...VVNUNVVVNULLLLNUUUUNNV.VVVNVVV...",
    "...VNNUUNVVNNULLLNUUUUNN.VVVNNNVV...",
    "...VNNULUNVVNULLLNLUUUNV.VVNNUNNV...",
    "...VNNULUUNVNULLLNLUUUNVVVNNUUNNV...",
    "...VVNNULUUN..LLLNLUUNNVVNNUUNNVV...",
    "....VNNULUUU..ULLNLUUNNVVNUUUNNVV...",
    "VV...VNNULUU...LLNLLUNNVNUUUUNNVV...",
    "VVVV..VNNLUUU..LLLNLUNVNNUUUNNVV...V",
    ".VVVVV.VNULUU..LLLNLUNNNUUUUNNV..VVV",
    ".VVVVVVVNNULUUUULLNLUNNUULUNNV.VVVVV",
    ".VNNVVVVVNNULUUULLNLUNUULUUNVVVVNNVV",
    "..VNNNNVVVNUULUULLNLUUUL..NVVVNNNNV.",
    "..VNNUUNNNNNULUUULNLUUL...VNNNUUNVV.",
    "...VNNUUUUNNNULUULNUULU..NNNUUUNNVV.",
    "...VVNNUUUUUUUULULNULUUUNUUUUUNNVV..",
    "....VVNUUUULUUUULLNLUUUUUULLUNNNV...",
    "....VVNNUUUULLUUUUNUUUULLLUUNNNVV...",
    ".....VVNNNUUUULLUUNLLLLUUUUNNNVV....",
    ".......VVNNNUUUULLNUUUUUUNNNVVV.....",
    "........VVVNNNUUUUNUUUNNNNVVVV......",
    ".........VVVVVNNUUUNNNNNVVVV........",
    "...........VVVVVNNNNNVVVVV..........",
    "...............VVVVVVV.............."
  ] };
  const stem = { x: 28, y: 25, rows: [
    "VNV",
    "VNV",
    "VNV",
    "VNV",
    "VNV",
    "VNV",
    "VNV",
    "VNV",
    "VNV",
    "VNV",
    "VNV",
    "VNV",
    "VNV",
    "VVV",
    "VVV"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 15, 1, 1);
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
    paint(pot);
    paint(fronds);
    paint(stem);
    const curl=Math.sin(t*Math.PI/60)**2;
    const width=Math.round(young.rows[0].length*(1-0.81*curl));
    young.rows.forEach((row,j)=>{
      for(let x=0;x<width;x++){
        const i=Math.round(x*(row.length-1)/(width-1));
        let c=row[i];
        if(width<14){
          const center=Math.floor(width/2), offset=x-center;
          const reach=Math.min(center-1,Math.floor((j+1)/4)+1,Math.floor((young.rows.length-j)/4)+1);
          if(Math.abs(offset)>reach)continue;
          c=Math.abs(offset)===reach?"V":offset>0?"N":offset===-1?"L":"U";
          if(j<=4&&j-offset<2)c="V";
          if(j===4-offset&&offset<1)c="N";
        }
        if(c===".")continue;
        const bend=Math.round(curl**4*Math.sin(j*Math.PI/33)*2);
        dot(29+x-Math.floor(width/2)+bend,young.y+j,c);
      }
    });
    return canvas;
  };
})();
return monstera_iso;
},
function(){
const clapperboard_iso = (() => {
  // 撮影開始　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 99;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", Y: "#fff28a",
    O: "#ca7026", H: "#733828", q: "#363047"
  };
  const slate = { x: -1, y: -1, rows: [
    ".............................................K.......",
    "...........................................KKBKK.....",
    ".........................................KKBBBBBKK...",
    ".......................................KKBBBBBBBBBKK.",
    ".....................................KKBBBBBBBBBBBqqK",
    "...................................KKBBBBBBBBBBBqqqqK",
    ".................................KKBBBBBBBBBBBqqDDqqK",
    "...............................KKBBBBBBBBBBBqqDDDDqqK",
    ".............................KKBBBBBBBBBBBqqDDDDDDqqK",
    "...........................KKBBBBBBBBBBBqqDDDDDDDDqqK",
    ".........................KKBBBBBBBBBBBqqDDDDDDDDDDqqK",
    ".......................KKBBBBBBBBBBBqqDDDDDDDDDDDDqqK",
    ".....................KKBBBBBBBBBBBqqDDDDDDDDDDDDDDqqK",
    "...................KKBBBBBBBBBBBqqDDDDDDDDDDDDDDDDqqK",
    ".................KKBBBBBBBBBBBqqDDDDDDDDDDDDDDDDDDqqK",
    "...............KKBBBBBBBBBBBqqDDDDDDDDDDDDDDDDDDDDqqK",
    ".............KKBBBBBBBBBBBqqDDDDDDDDDDDDDDDDDDDDBDqqK",
    "...........KKBBBBBBBBBBBqqDDDDDDDDDDDDDDDDDDDDBBBDqqK",
    ".........KKBBBBBBBBBBBqqDDDDDDDDDDDDDDDDDDDDBBSSBDqqK",
    ".......KKBBBBBBBBBBBqqDDDDDDDDDDDDDDDDDDDDBBSSDDBDqqK",
    ".....KKBBBBBBBBBBBqqDDDDDDDDDDDDDDDDDDDDBBSSDDDDBDqqK",
    "...KKBBBBBBBBBBBqqDDDDDDDDDDDDDDDDDDDDBBSSDDDDDDBDqqK",
    ".KKBBBBBBBBBBBqqDDDDDDDDDDDDDDDDDDDDBBSSDDDDDDDDBDqqK",
    "KSBBBBBBBBBBqqDDDDDDDDDDDDDDDDDDDDBBSSDDDDDDDDDDBDqqK",
    "KDSSBBBBBBqqDDDDDDDDDDDDDDDDDDDDBBSSBBDDDDDDDDDDBDqqK",
    "KDDDSSBBqqDDDDDDDDDDDDDDDDDDDDBBSSDDBBDDDDDDDDDDBDqqK",
    "KDDDDDSqDDDDDDDDDDDDDDDDDDDDBBSSDDDDBBDDDDDDDDDDBDqqK",
    "KDDDDDDqDDDDDDDDDDDDDDDDDDBBSSDDDDDDBBDDDDDDDDSDBDqqK",
    "KDDDDDDqDDDDDDDDDDDDDDDDBBSSDDDDDDDDBBDDDDDDSSBDBDqqK",
    "KDDDDDDqDDDDDDDDDDDDDDBBSSDDDDDDDDDDBBDDDDSSBBDDBDqqK",
    "KDDDDDDqDDDDDDDDDDDDBBSSDDDDDDDDDDDDBBDDSSBBDDDDBDqqK",
    "KDDDDDDqDDDDDDDDDDBBSSBDDDDDDDDDDDDDBBSSBBDDDDDDBDqqK",
    "KDDDDDDqDDDDDDDDBBSSDBBDDDDDDDDDDDDDSSBBDDDDDDDDBDqqK",
    "KDDBDDDqDDDDDDBBSSDDDBBDDDDDDDDDDDSSBBDDDDDDDDDDBDqqK",
    "KDDBDDDqDDDDBBSSDDDDDBBDDDDDDDDDSSBBDDDDDDDDDDBBqqqqK",
    "KDDBDDDqDDBBSSDDDDDDDBBDDDDDDDSSBBDDDDDDBBDDBBqqqqqqK",
    "KDDBDDDqSBDSDDDDDDDDDBBDDDDDSSBBDDDDDDBBDDBBqqqqqqqK.",
    "KDDBDDDqSDDDDDDDDDDDDBBDDDSSBBDDDDDDBBDDBBqqqqqqqKK..",
    "KDDBDDDqSDDDDDDDDDDDDBBDSSBBDDDDDDBBDDBBqqqqqqqKK....",
    "KDDBDDDqSDDDDDDDDDDDDBSSBBDDDDDDBBDDBBqqqqqqqKK......",
    "KDDBDDDqSDDDDDDDDDDDSSBBDDDDDDBBDDBBqqqqqqqKK........",
    "KDDBDDDqSDDDDDDDDDSSBBDDDDDDBBDDBBqqqqqqqKK..........",
    "KDDBDDDqSDDDDDDDSSBBDDDDDDBBDDBBqqqqqqqKK............",
    "KDDBDDDqSDDDDDSSBBDDDDDDBBDDBBqqqqqqqKK..............",
    "KDDBDDDqSDDDSSBBDDDDDDBBDDBBqqqqqqqKK................",
    "KDDBDDDqSDDSBBDDDDDDBBDDBBqqqqqqqKK..................",
    "KDDBDDDqSDDBDDDDDDBBDDBBqqqqqqqKK....................",
    "KDDBDDDqSDDDDDDDBBDDBBqqqqqqqKK......................",
    "KDDBDDDqSDDDDDBBDDBBqqqqqqqKK........................",
    "KDDBDDDqSDDDBBDDBBqqqqqqqKK..........................",
    "KDDBDDDqSDDDDDBBqqqqqqqKK............................",
    "KDDBDDDqSDDDBBqqqqqqqKK..............................",
    "KDDBDDDqSDBBqqqqqqqKK................................",
    "KqDDDDDqBBqqqqqqqKK..................................",
    "KqqqDDDqqqqqqqqKK....................................",
    ".KqqqqDqqqqqqKK......................................",
    "..KKqqqqqqqKK........................................",
    "....KKqqqKK..........................................",
    "......KKK............................................"
  ] };
  const claps = { x: -1, y: -1, rows: [
    ".............................................K.......",
    "..........................................KKKBKK.....",
    "........................................KKWBBBBBKK...",
    "......................................KKWWCWWBBBBBKK.",
    ".....................................KWWCCCCCWWBBBDDK",
    "...................................KKBBCCCCCCCCWCDDDK",
    "................................KKKBBBBBBCCCCCCCDDDDK",
    "..............................KKWBBBBBBBBBBCCCCCDDDDK",
    "............................KKWWCWWBBBBBBBDDCCCCDDDDK",
    "...........................KWWCCCCCWWBBBDDDCCCCDDDDAK",
    ".........................KKBBCCCCCCCCWCDDDDCCCCDDDqAK",
    "......................KKKBBBBBBCCCCCCCDDDDCCCCDDqqAAK",
    "....................KKWBBBBBBBBBBCCCCCDDDDCCAAqqqqqqK",
    "..................KKWWCWWBBBBBBBDDCCCCDDDDAAAAqqqqqK.",
    ".................KWWCCCCCWWBBBDDDCCCCDDDDAAAAqqqqKK..",
    "...............KKBBCCCCCCCCWCDDDDCCCCDDDqAAAqqqKK....",
    "............KKKBBBBBBCCCCCCCDDDDCCCCDDqqAAqqqKK......",
    "..........KKWBBBBBBBBBBCCCCCDDDDCCAAqqqqqqqKK........",
    "........KKWWCWWBBBBBBBDDCCCCDDDDAAAAqqqqqKK..........",
    ".......KWWCCCCCWWBBBDDDCCCCDDDDAAAAqqqqKK............",
    ".....KKBBCCCCCCCCWCDDDDCCCCDDDqAAAqqqKK..............",
    "...KKBBBBBBCCCCCCCDDDDCCCCDDqqAAqqqKK................",
    ".KKBBBBBBBBBBCCCCCDDDDCCAAqqqqqqqKK..................",
    "KSBBBBBBBBBBDDCCCCDDDDAAAAqqqqqKK....................",
    "KDSSBBBBBBDDDCCCCDDDDAAAAqqqqKK......................",
    "KDDDSSBBDDDDDCCCCDDDqAAAqqqKK........................",
    "KDDDDDSDDDDDCCCCDDqqAAqqqKK..........................",
    "KDDDDDDDDDDDCCAAqqqqqqqKK............................",
    "KDDDDDDDDDDDAAAAqqqqqKK..............................",
    "KDDDDDDDDDDAAAAqqqqKK................................",
    "KqDDDDDDDDqAAAqqqKK..................................",
    "KqqqDDDDqqAAqqqKK....................................",
    ".KqqqqDqqqqqqKK......................................",
    "..KKqqqqqqqKK........................................",
    "....KKqqqKK..........................................",
    "......KKK............................................"
  ] };
  const top = { x: -1, y: -10, rows: [
    ".............................................K.......",
    "..........................................KKKBKK.....",
    "........................................KKWBBBBBKK...",
    "......................................KKWWCWWBBBBBKK.",
    ".....................................KWWCCCCCWWBBBBBK",
    "...................................KKBBCCCCCCCCWWBBBK",
    "................................KKKBBBBBBCCCCCWWWWBBK",
    "..............................KKWBBBBBBBBBBCWWWWWWWBK",
    "............................KKWWCWWBBBBBBBBBBWWWWWWBK",
    "...........................KWWCCCCCWWBBBBBBBBWWWWWCCK",
    ".........................KKBBCCCCCCCCWWBBBBBBBWWCCCCK",
    "......................KKKBBBBBBCCCCCWWWWBBBBBBBCCCCCK",
    "....................KKWBBBBBBBBBBCWWWWWWWBBBBBqCCCqqK",
    "..................KKWWCWWBBBBBBBBBBWWWWWWBBBqqqqqqqK.",
    ".................KWWCCCCCWWBBBBBBBBWWWWWCCqqqqqqqKK..",
    "...............KKBBCCCCCCCCWWBBBBBBBWWCCCCCqqqqKK....",
    "............KKKBBBBBBCCCCCWWWWBBBBBBBCCCCCqqqKK......",
    "..........KKWBBBBBBBBBBCWWWWWWWBBBBBqCCCqqqKK........",
    "........KKWWCWWBBBBBBBBBBWWWWWWBBBqqqqqqqKK..........",
    ".......KWWCCCCCWWBBBBBBBBWWWWWCCqqqqqqqKK............",
    ".....KKBBCCCCCCCCWWBBBBBBBWWCCCCCqqqqKK..............",
    "...KKBBBBBBCCCCCWWWWBBBBBBBCCCCCqqqKK................",
    ".KKBBBBBBBBBBCWWWWWWWBBBBBqCCCqqqKK..................",
    "KSBBBBBBBBBBBBBWWWWWWBBBqqqqqqqKK....................",
    "KDSSBBBBBBBBBBBWWWWWCCqqqqqqqKK......................",
    "KDDDSSBBBBBBBBBBWWCCCCCqqqqKK........................",
    "KDDDDDSBBBBBBBBBBCCCCCqqqKK..........................",
    "KDDDDDDBBBBBBBBBqCCCqqqKK............................",
    "KDDDDDDBBBBBBBqqqqqqqKK..............................",
    "KDDDDDDBBBBBqqqqqqqKK................................",
    "KqDDDDDBBBqqqqqqqKK..................................",
    "KqqqDDDBqqqqqqqKK....................................",
    ".KqqqqDqqqqqqKK......................................",
    "..KKqqqqqqqKK........................................",
    "....KKqqqKK..........................................",
    "......KKK............................................"
  ] };
  const hinge = { x: 3, y: 17, rows: [
    ".....KKKKK.......",
    "....KDDDDDK......",
    "...KDDSSSSDK.....",
    "..KDBSWWABBDK....",
    ".KDBSWWWASBBDK...",
    ".KDSAWWWASBBBDK..",
    ".KDSAAAAASBBBDDK.",
    ".KDSSAASSBDBBBDDK",
    ".KDSBSSSBDBBBBBDK",
    ".KDSBBDDDBBWWABDK",
    "KDDSBBBBBBBAASBDK",
    "KDDSBBBBBBBSSBBDK",
    "KDDSBWWABBBBBDDDK",
    "KDDSBAASBBBDDDKK.",
    "KDDBBSSBBDDDKK...",
    "KDDBBBBDDDKK.....",
    ".KDBBDDDKK.......",
    "..KKDDKK.........",
    "....KK..........."
  ] };
  const impact = { x: 49, y: -17, rows: [
    "....HH...........",
    "...HYOHHH........",
    "...HYYYOOH.......",
    "..HYYYYOOH.......",
    "..HYYYOOH........",
    "..HYYYOOH........",
    ".HYYYOOH.........",
    ".HYYYOOH.........",
    ".HYYOOH..........",
    "HYYYOOH.......H..",
    "HYYOOH......HHYH.",
    "HOOOOH.....HYYYH.",
    ".HHHH....HHYYYYOH",
    ".......HHYYYYYOOH",
    "......HYYYYYOOOOH",
    ".....HYYYYOOOOHH.",
    ".....HOYOOOHHH...",
    ".....HOOHHH......",
    "......HH........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 18, y + 31, 1, 1);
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
    const age=(t+11)%36;
    const open=Math.min(1,Math.max(0,Math.min((age-3)/8,(19-age)/3)));
    paint(slate);
    paint(claps);
    turn(top,10,23,-0.41*open*180/Math.PI,0,0,true);
    paint(hinge);
    if(age>=19&&age<23)paint(impact,Math.floor((age-19)/2));
    return canvas;
  };
})();
return clapperboard_iso;
},
function(){
const unlockedbadge_iso = (() => {
  // 達成バッジ　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 88;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    M: "#7e1933", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", b: "#2a56ae", a: "#202e63", c: "#258ee8",
    J: "#aa5128"
  };
  const left = { x: 4, y: 28, rows: [
    "..........KKK................",
    ".........KaaaKKKKKK..........",
    ".........KabbbaaaaaKKKKKK....",
    "........KaabbbbbbbbaaaaaaKKK.",
    "........KabbbccbbbbbbbbbaaaaK",
    "........KabbbccccccbbbbbbbbaK",
    ".......KaabbccccccccccbbbbbK.",
    ".......KabbbYcccccccccbbbbaK.",
    ".......KabbYYYcccccccbbbbbaK.",
    "......KaabbYYYcccccccbbbbbK..",
    "......KabbYYYccccccccbbbbaK..",
    "......KabbYYYcccccccbbbbbaK..",
    ".....KaabbYYYcccccccbbbbbK...",
    ".....KabbYYYcccccccbbbbbaK...",
    ".....KabbYYYcccccccbbbbbaK...",
    "....KaabcYYYcccccccbbbbbK....",
    "....KabbYYYcccccccbbbbbaK....",
    "....KabcYYYcccccccbbbbbaK....",
    "...KaabYYYccccccccbbbbbaK....",
    "...KabbYYYcccccccbbbbbaK.....",
    "...KabcYYYcccccccbbbbbaK.....",
    "..KaabYYYcccccccbbbbbbaK.....",
    "..KabcYYYccabcccbbbbbaK......",
    "..KabccYcaaaabbbbbbbbaK......",
    ".KaacccbaaaKaabbbbbbbaK......",
    ".KabcbaaaKK.KaabbbbbaK.......",
    ".KabaaaKK...KaabbbbbaK.......",
    "KaaaaKK......KaabbbbaK.......",
    "KaaKK.........KaabbaK........",
    ".KK............KaabaK........",
    "...............KaaaaK........",
    "................KaaK.........",
    ".................KaK.........",
    "..................K.........."
  ] };
  const right = { x: 23, y: 25, rows: [
    ".................KK...........",
    ".............KKKKaaK..........",
    "..........KKKaaabbaK..........",
    ".......KKKaaabbbbbaaK.........",
    "...KKKKaaaabbbbbbbbaK.........",
    ".KKaaaaabbbbccbbbbbaaK........",
    "KaaaabbbccccccbbYbbbaK........",
    "KaabbccccccccccYYYbbaK........",
    ".KabbccccccccccYYYbbaaK.......",
    ".KaabbccccccccccYYYbbaK.......",
    "..KabbccccccccccYYYbbaaK......",
    "..KaabbccccccccccYYYbbaK......",
    "..KaabbccccccccccYYYbbaK......",
    "...KaabbcccccccccbYYYbbaK.....",
    "...KaabbccccccccccYYYbbaK.....",
    "....KabbccccccccccbYYYbaaK....",
    "....KaabbccccccccccYYYbbaK....",
    "....KaabbccccccccccbYYYbaK....",
    ".....KaabbccccccccccYYYbbaK...",
    ".....KaabbccccccccccbYYYbaK...",
    "......KaabcccccccccbbYYYbaaK..",
    "......KaabbcccccccabbbYbbbaK..",
    "......KaabbccccccbaaabbbbbaK..",
    ".......KaabbcccccaKKaaabbbbaK.",
    ".......KaabbccccaK..KKaaabbaK.",
    "........KaabbccaaK....KKKaaaaK",
    "........KaabbcbaK........KKaaK",
    "........KaaabbaK...........KK.",
    ".........KaabaK...............",
    ".........KaaaaK...............",
    "..........KaaK................",
    "..........KaK.................",
    "...........K.................."
  ] };
  const medal = { x: -1, y: -5, rows: [
    "..............................K..........................",
    ".............................KGK........K................",
    "...........................KKWGGK.....KKGK...............",
    "..........................KJWYGGGK..KKWWGK...............",
    "....................KKK..KJJWYGGGGKKWWYGGGK..............",
    "...................KGGGKKJJWYYGGGGWWYYYGGGK...KKK........",
    ".................KKOGGGGGGWYYYGGGGYYYYGGGGGKKKWWGK.......",
    "................KOOWYGGGGHHHHHHHHHHHHHGGGGWWWWYGGK.......",
    "...............KHOOWYGGHHHHYYYYYYYYYYHHHHYYYYYGGGK.......",
    "...............KOOOWYHHHYYYYYYJJJYYYYYYYHHHYYGGGGK.......",
    "..............KHOOWHHHYYYJJJJJJJJJJJJJYYYYHHGGGGGK.......",
    "............KKKHGGHHYYYJJWJOOOOOOOOOJJJJYYYHHGGGWWKK.....",
    "...........KGGGGHHHYYJJWWOOOOGGGGGGGGOOJJJYYHHGYYYWWKK...",
    ".........KKOWGGHHYYYJWWOOOGGGGYYGGGGGGGGOJJYYHHYYYYYWGK..",
    "........KOOOWYHHYYJJWOOOGGYYYYGGGGGGGGGGGGJJYYHHYYYGGGK..",
    ".......KHOOOWYHYYJJWOOGGYYGGGGGGGGGGGGGGGGGJJYYHHGGGGK...",
    ".......KHOOOWHHYYWWOOGGYGGGGGGGGGGGGGGGGGGGGJJYYHGGGGK...",
    ".......KHOOOHHYYWOOOGGYGGGGGGGGGGGGGGGGGGGGGGJJYHHGGK....",
    ".......KHOOGHYYWOOOGGYGGGGGGGGGGGGGGGGGGGGGGGGJYYHYWK....",
    ".......KHGGHHYWJOOGGYGGGGGGGGGGGGGGGGGGGGGGGGGJJYHHYWK...",
    "......KKGGGHYYWOOGGYGGGGGGGGGGGGGGGGGGGGGGGGGGGJYYHYYWK..",
    ".....KOGGGHHYWJOOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGJYYHYYYWK.",
    "....KOOGGGHHWJOOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGYYHYYYYWK",
    "...KOOOOGGHYYJOOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGJYHHOOOK.",
    "..KHOOOOGGHYYOOOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGJYHHOOK..",
    "..KHHOOOOGHYYOOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGJYHHOK...",
    "...KHOOOOHHYJOOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGJYHHK....",
    "...KHHOOOHHYJOOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGYYHGK....",
    "....KHOOOHHYJOOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGYYHGGK...",
    "....KOOOOHHYJOOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGYYHGGK...",
    "...KOOOOOGHYYOOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOYHHGGGK..",
    "..KOOOGGGGHYYOOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGYYHHOOOK..",
    ".KOOOOOGGGHYYOOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGYYHOOOK...",
    "KHHOOOOOGGHHYJOOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGJYHHOOK....",
    ".KHHOOOOOGGHYYOOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGYYHOJK.....",
    "..KHHOOOOOOHHYJOOGGGGGGGGGGGGGGGGGGGGGGGGGGGGYYHHJK......",
    "...KHHOOOOOOHYYOOGGGGGGGGGGGGGGGGGGGGGGGGGGGOYHHGK.......",
    "....KHOOOOOOHHYYOOGGGGGGGGGGGGGGGGGGGGGGGGGOYYHGGK.......",
    "....KOOOOOGGGHHYYOOGGGGGGGGGGGGGGGGGGGGGGGOYYHHGGK.......",
    "...KHOOOGGGGGGHHYYOOGGGGGGGGGGGGGGGGGGGGGOYYHHOOGK.......",
    "...KOOOOOGGGGGOHHYYOOGGGGGGGGGGGGGGGGGGOYYHHHOOOOK.......",
    "..KHOOOOOOOGGOOOHHYYOOOGGGGGGGGGGGGGGOOYYHHOOOJJK........",
    "..KHHHOOOOOOOOOOOHHYYYOOOOGGGGGGGGOOOYYHHHGJJJJK.........",
    "...KKHHHOOOOOOOOGGHHHYYYYOOOOOOOOOYYYHHHGGJJHKK..........",
    ".....KKHHOOOOOOGGGGGHHHHYYYYYYYYYYHHHHOOGGKKK............",
    ".......KHOOOOOGGGGGOOOOHHHHHHHHHHHHHOOOOGGK..............",
    ".......KHOOOOGGGOOOOOOOGGGGOOOOGGGGOOOOOOK...............",
    ".......KHOOOOOOOOOOOOOGGGGGOOOOGGGJJJOOOOK...............",
    ".......KHOOOOOHOOOOOOOGGGGJOOOOGGJJJJJJJK................",
    ".......KHHHHKKHHOOOOOGGGJJJJOOOGGHJJJJJK.................",
    "........KKKK..KHOOOOOGJJJJJJJOOGKHHHHKK..................",
    "..............KHHOOOOJKHHJJJJJOK.KKKK....................",
    "...............KHOOOKK.KHHJJJJK..........................",
    "...............KHHKK....KHHJJK...........................",
    "................KK.......KHKK............................",
    "..........................K.............................."
  ] };
  const crown = { x: 14, y: 7, rows: [
    "................HH..............",
    "...............HCCH.............",
    "..............HCCCH.........H...",
    ".............HHCWWCH.......HCH..",
    ".............HCWWCH.......HHCCH.",
    "............HHHCWCH.......HCWCH.",
    ".............HHCCCHH.....HHCWWCH",
    "....HH.......HHCCWHH.....HCWWCH.",
    "...HCCH.....HHHWWWCHH...HHHCCCH.",
    "..HCCCH.....HHCWWWWHH....HHCCH..",
    ".HHCWWCH...HHHWWWWWCHH...HWWHH..",
    ".HCWWCH....HHCWWWWWWCH.HHWWCHH..",
    "HHHCWCH...HHCWWWWWWWCHHHWWWCH...",
    ".HHCCWWH..HHCWWWRRWWWCHWWWCCH...",
    ".HHHCCWWHHHCWWWRRRMWWCWWWWCHH...",
    "..HHHCWWWHHCWWMWRRRMWWWWWCCHH...",
    "..HHHCCWWWHWWMRRRRMWWWWWWCCHH...",
    "..HHHHCWWWWWWWMRRMMWWWWWCCCH....",
    "...HHHCWWWWWWWWMRMWWWWCCCCHH....",
    "...HHHCCWWWWWWWMMCCCCCCCCCHH....",
    "...HHHCCWWWCCCCCMCCCCCWWWWH.....",
    "....HHHCCCCCCCCCCWWWWWCCCCH.....",
    "....HHHCCCCWWWWWWCCCCCHHHH......",
    "....HHHWWWWCCCCCCHHHHHHHH.......",
    ".....HHCCCCHHHHHHHHHH...........",
    ".....HHHHHHHHHHH................",
    "......HHHH......................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 14, 1, 1);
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
    const t = frame % 56;
    const age=(t+31)%56;
    const spread=Math.min(1,Math.max(0,Math.min(age-2,51-age)/9));
    turn(left,23,33,(-0.26+0.58*spread)*180/Math.PI,0,4,true);
    turn(right,34,30,(0.26-0.58*spread)*180/Math.PI,0,4,true);
    paint(medal);
    if(age>8){
      const h=Math.max(0,15-age);
      const y=[0,-2,-3,-2,0][age-15]||0;
      paint(crown,0,y-Math.round(h*h/3));
    }
    if(age>=20&&age<31)star(12,16,5-Math.abs(age-25),"W");
    return canvas;
  };
})();
return unlockedbadge_iso;
},
function(){
const inbox_iso = (() => {
  // 受信トレイ　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 89;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", b: "#2a56ae",
    a: "#202e63", c: "#258ee8", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55", d: "#64ceff", n: "#bcf4ff"
  };
  const tray = { x: -1, y: 13, rows: [
    ".........................................KKKKKK..................",
    ".......................................KKccccccKK................",
    ".....................................KKccddddddccKK..............",
    "...................................KKccddccccccddccKK............",
    ".................................KKccddccccccccccddccKK..........",
    "...............................KKccddccccccaaccccccddccKK........",
    ".............................KKccddccccccaaaaaaccccccddccKK......",
    "...........................KKccddccccccaaaaabaaaaccccccddccKK....",
    ".........................KKccddccccccaaaaaaabaaaaaaccccccddccKK..",
    ".......................KKccddccccccaaaaaaaaabaaaaaaaaccccccddccK.",
    ".....................KKccddccccccaaaaaaaaaaabaaaaaaaaaacccccccbK.",
    "...................KKccddccccccaaaaaaaaaaaaabaaaaaaaaaaaaccccbbaK",
    ".................KKccddccccccaaaaaaaaaaaaaaabaaaaaaaaaaaaaabbbbaK",
    "...............KKccddccccccaaaaaaaaaaaaaaaaabaaaaaaaaaaaaaabbbbaK",
    ".............KKccddccccccaaaaaaaaaaaaaaaaaaabaaaaaaaaaaaaaabbbbaK",
    "...........KKccddccccccaaaaaaaaaaaaaaaaaaaaabaaaaaaaaaaaaabbbbbaK",
    ".........KKccddccccccaaaaaaaaaaaaaaaaaaaaaDDDDDaaaaaaaaaaabbbbbaK",
    ".......KKccddccccccaaaaaaaaaaaaaaaaaaaaaDDDDDDDDDaaaaaaaaabbbbbaK",
    ".....KKccddccccccaaaaaaaaaaaaaaaaaaaaaDDDDDDDDDDDDDaaaaaaabbbbbaK",
    "...KKccddccccccaaaaaaaaaaaaaaaaaaaaaDDDDDDDDDDDDDDDDDaaaabbbbbbaK",
    ".KKccddccccccaaaaaaaaaaaaaaaaaaaaaDDDDDDDDDDDDDDDDDDDDDaabbbbbbaK",
    "KbcddccccccaaaaaaaaaaaaaaaaaaaaaDDDDDDDDDDDDDDDDDDDDDDDDDbbbbbbK.",
    "KbbccccccaaaaaaaaaaaaaaaaaaaaaDDDDDDDDDDDDDDDDDDDDDDDDDabbbbbbbK.",
    "KbbbcccaaaaaaaaaaaaaaaaaaaaaDDDDDDDDDDDDDDDDDDDDDDDDDabbbbbbbbbK.",
    "KbbbccaaaaaaaaaaaaaaaaaaaaDDDDDDDDDDDDDDDDDDDDDDDDDabbbbbbbbbbbK.",
    "KabbbcaaaaaaaaaaaaaaaaaaDDDDDDDDDDDDDDDDDDDDDDDDDabbbbbbbbbbbbaK.",
    "KabbbbaaaaaaaaaaaaaaaaDDDDDDDDDDDDDDDDDDDDDDDDDabbbbbbbbbbbbaaaK.",
    "KabbbbaaaaaaaaaaaaaaDDDDDDDDDDDDDDDDDDDDDDDDDabbbbbbbbbbbbaaaaaK.",
    "KabbbbaaaaaaaaaaaaDDDDDDDDDDDDDDDDDDDDDDDDDabbbbbbbbbbbbaaaaaaaK.",
    "KabbbbaaaaaaaaaaDDDDDDDDDDDDDDDDDDDDDDDDDabbbbbbbbbbbbaaaaaaaKK..",
    ".KbbbbaaaaaaaaDDDDDDDDDDDDDDDDDDDDDDDDDabbbbbbbbbbbbaaaaaaaKK....",
    ".KbbbbaaaaaaDDDDDDDDDDDDDDDDDDDDDDDDDabbbbbbbbbbbbaaaaaaaKK......",
    ".KabbbaaaaDDDDDDDDDDDDDDDDDDDDDDDDDabbbbbbbbbbbbaaaaaaaKK........",
    ".KabbbaaDDDDDDDDDDDDDDDDDDDDDDDDDabbbbbbbbbbbbaaaaaaaKK..........",
    ".KabbbbbaDDDDDDDDDDDDDDDDDDDDDDabbbbbbbbbbbbaaaaaaaKK............",
    ".KabbbbbbbaDDDDDDDDDDDDDDDDDDabbbbbbbbbbbbaaaaaaaKK..............",
    ".KaaabbbbbbbaDDDDDDDDDDDDDDabbbbbbbbbbbbaaaaaaaKK................",
    ".KaaaaabbbbbbbbDDDDDDDDDDabbbbbbbbbbbbaaaaaaaKK..................",
    ".KaaaaaaabbbbbbbbDDDDDDabbbbbbbbbbbbaaaaaaaKK....................",
    "..KaaaaaaaabbbbbbbbDDabbbbbbbbbbbbaaaaaaaKK......................",
    "...KKaaaaaaaabbbbbbbbbbbbbbbbbbbaaaaaaaKK........................",
    ".....KKaaaaaaaabbbbbbbbbbbbbbbaaaaaaaKK..........................",
    ".......KKaaaaaaaabbbbbbbbbbbaaaaaaaKK............................",
    ".........KKaaaaaaaabbbbbbbaaaaaaaKK..............................",
    "...........KKaaaaaaaabbbaaaaaaaKK................................",
    ".............KKaaaaaaaaaaaaaaKK..................................",
    "...............KKaaaaaaaaaaKK....................................",
    ".................KKaaaaaaKK......................................",
    "...................KKKKKK........................................"
  ] };
  const sheet = { x: -1, y: -17, rows: [
    "................................KKK..",
    "..............................KKBBBK.",
    "............................KKBBCABBK",
    "..........................KKBBWWCABBK",
    "........................KKBBWWWWCABBK",
    "......................KKBBWWWWWWCABBK",
    "....................KKBBWWWWWWWWCABBK",
    "..................KKBBWWWWWWWWWWCABBK",
    "................KKBBWWWWWWWWWWWWCABBK",
    "..............KKBBWWWWWWWWWWWWWWCABBK",
    "............KKBBWWWWWWWWWWnWWWWWCABBK",
    "..........KKBBWWWWWWWWWWnnnWWWWWCABBK",
    "........KKBBWWWWWWWWWWnnnnnWWWWWCABBK",
    "......KKBBWWWWWWWWWWnnnnnnWWWWWWCABBK",
    "....KKBBWWWWWWWWWWnnnnnnWWWWWWWWCABBK",
    "...KBBWWWWWWWWWWcnnnnnWWWWWWWWWWCABBK",
    "..KBWWWWWWWWWWcccnnnWWWWWWWWAWWWCABBK",
    ".KCWWWWWWWWWcccccnWWWWWWWWAAAWWWCABBK",
    "KBCWWWWWWWccccccWWWWWWWWAAAAWWWWCABBK",
    "KBCWWWWWccccccWWWWWWWWAAAAWWWWWWCABBK",
    "KSCWWWccccccWWWWWWWWAAAAWWWWWWWWCABBK",
    "KSCWWWccccWWWWWWWWAAAAWWWWWWAWWWCABBK",
    "KSCWWWccWWWWWWWWAAAAWWWWWWAAAWWWCABBK",
    "KSCWWWWWWWWWWWAAAAWWWWWWAAAAWWWWCABBK",
    "KSCWWWWWWWWWAAAAWWWWWWAAAAWWWWWWCABBK",
    "KSCWWWWWWWAAAAWWWWWWAAAAWWWWWWWWCABBK",
    "KSCWWWWWAAAAWWWWWWAAAAWWWWWWWWWWCABBK",
    "KSCWWWAAAAWWWWWWAAAAWWWWWWWWWWWWCABBK",
    "KSCWWWAAWWWWWWAAAAWWWWWWWWWWWWWWCABBK",
    "KSCWWWWWWWWWAAAAWWWWWWWWWWWWWWWWCABBK",
    "KSCWWWWWWWAAAAWWWWWWAWWWWWWWWWWWCABBK",
    "KSCWWWWWAAAAWWWWWWAAAWWWWWWWWWWWCABBK",
    "KSCWWWAAAAWWWWWWAAAAWWWWWWWWWWWWCABBK",
    "KSCWWWAAWWWWWWAAAAWWWWWWWWWWWWCCAABBK",
    "KSCWWWWWWWWWAAAAWWWWWWWWWWWWCCAABBBK.",
    "KSCWWWWWWWAAAAWWWWWWWWWWWWCCAASSBBK..",
    "KSCWWWWWAAAAWWWWWWWWWWWWCCAASSBBBBK..",
    "KSCWWWAAAAWWWWWWWWWWWWCCAASSBBBBKK...",
    "KSCWWWAAWWWWWWWWWWWWCCAASSBBBBKK.....",
    "KSCWWWWWWWWWWWWWWWCCAASSBBBBKK.......",
    "KSCWWWWWWWWWWWWWCCAASSBBBBKK.........",
    "KSCWWWWWWWWWWWCCAASSBBBBKK...........",
    "KSCWWWWWWWWWCCAASSBBBBKK.............",
    "KSCWWWWWWWCCAASSBBBBKK...............",
    "KSCWWWWWCCAASSBBBBKK.................",
    "KSCWWWCCAASSBBBBKK...................",
    "KSCWCCAASSBBBBKK.....................",
    "KSCCAASSBBBBKK.......................",
    "KSSASSBBBBKK.........................",
    "KBBSBBBBKK...........................",
    "KBBBBBKK.............................",
    "KBBBKK...............................",
    ".KKK................................."
  ] };
  const face = { x: -1, y: 21, rows: [
    "..............................................................K.",
    "............................................................KKaK",
    "..........................................................KKaaaK",
    "........................................................KKaanbaK",
    "......................................................KKaannddaK",
    "....................................................KKaanndddbaK",
    "..................................................KKaannddddcbaK",
    ".................................................KaannddddcccbaK",
    ".................................................KanddddcccccbaK",
    ".................................................KdnddcccccccbaK",
    "....K...........................................KandcccccccccbaK",
    "..KKcKK.........................................KandcccccccccbaK",
    ".KccddcKK......................................KadddcccccccccbaK",
    "KcddccddcKK....................................KandccccccccccbaK",
    "KcccccccddcKK.................................KKdndccccccccccbaK",
    "KcccccccccddcKK.................KKK.........KKaandcccccccccccbaK",
    "KbccccccccccddcKK.............KKaaaK......KKaannddccccccccccbbaK",
    "KbbbccccccccccddcKK.........KKaanaaKK...KKaanndddcccccccccccbbaK",
    "KbbbbbccccccccccddcKK.....KKaanndndaaKKKaannddddccccccccccccbbaK",
    "KbbbbbbbccccccccccddcKK.KKaanndddnnaaKaannddddcccccccccccccbbaK.",
    "KbbbbbbbbbccccccccccddcKaanndddddddndannddddccccccccccccbbbbaaK.",
    "KabbbbbbbbbbccccccccccaannddddcccddnnnddddccccccccccccbbbbbaaK..",
    "KabbbbbbbbbbbbcccccccabnddddccccccddddddccccccccccccbbbbbbaaK...",
    "KabbbbbbbbbbbbbbcccccaddddcccccccccdddccccccccccccbbbbbbaaaaK...",
    "KabbbbbbbbbbbbbbbbcccabdccccccccccccccccccccccccbbbbbbaaaaKK....",
    "KabbbbbbbbbbbbbbbbbbcabcccccccccccccccccccccccbbbbbbaaaaKK......",
    "KabbbbbbbbbbbbbbbbcbbabcccccccccccccccccccccbbbbbbaaaaKK........",
    "KabbbbbbbbbbbbbbbbcbbabcccccccccccccccccccbbbbbbaaaaKK..........",
    "KaabbbbbbbbbbbbbbbcbbabcccccccccccccccccbbbbbbaaaaKK............",
    "KaaabbbbbbbbbbbbbbcbbabcccccccccccccccbbbbbbaaaaKK..............",
    "KaababbbbbbbbbbbbbcbbabcccccccccccccbbbbbbaaaaKK................",
    "KaaababbbbbbbbbbbbcbbabcccccccccccbbbbbbaaaaKK..................",
    ".KaaabaabbbbbbbbbbcbbabcccccccccbbbbbbaaaaKK....................",
    ".KaaaaabaabbbbbbbbcbbabcccccccbbbbbbaaaaKK......................",
    "..KaaaaaabaabbbbbbcbbabcccccbbbbbbaaaaKK........................",
    "...KaaaaaaabaabbbbcbbabcccbcbbbbaaaaKK..........................",
    "....KKaaaaaaabaabbbbbabbbcbbbbaaaaKK............................",
    "......KKaaaaaaabaabbbabbbbbbaaaaKK..............................",
    "........KKaaaaaaabaabaabbbaaaaKK................................",
    "..........KKaaaaaaabbaaaaaaaKK..................................",
    "............KKaaaaaaaaaaaaKK....................................",
    "..............KKaaaaaaaaKK......................................",
    "................KKaaaaaaK.......................................",
    "..................KKKKKK........................................"
  ] };
  const dotGreen = { x: -11, y: -11, rows: [
    "........KKKKKKK........",
    "......KKLLLLLLUKK......",
    "....KKLLLLLLLLLUUKK....",
    "...KLLLLLLLLLLLLUUUK...",
    "..KLLLLLLLLLLLLLUUUUK..",
    "..KLLLLLLLLLLLLLUUUUK..",
    ".KLLLLLLLLLLLLLLUUUUNK.",
    ".KLLLLLLLLLLLLLLUUUUUK.",
    "KLLLLLLLLLLLLLLLUUUUUNK",
    "KLLLLLLLLLLLLLLUUUUUNNK",
    "KLLLLLLLLLLLLLLUUUUUNNK",
    "KULLLLLLLLLLLLUUUUUUNVK",
    "KULLLLLLLLLLUUUUUUUNNVK",
    "KUULLLLLLLLUUUUUUUUNNVK",
    "KUUUUULUUUUUUUUUUUNNVVK",
    ".KUUUUUUUUUUUUUUUNNVVK.",
    ".KUUUUUUUUUUUUUUNNNVVK.",
    "..KUUUUUUUUUUUNNNVVVK..",
    "..KNUUUUUUUUNNNNVVVVK..",
    "...KNNNNNNNNNNVVVVVK...",
    "....KKVNNNNNVVVVVKK....",
    "......KKVVVVVVVKK......",
    "........KKKKKKK........"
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
    const age=(t+36)%56;
    paint(tray);
    for(let i=0;i<2;i++){
      const k=age-i*16;
      if(k<0)continue;
      const drop=Math.min(28-i*7,Math.floor(k*k/6));
      each(sheet,(x,y,c)=>{
        const u=13+i*3+x,v=11+drop+y;
        if(v<=60-Math.floor(u/2))dot(u,v,c);
      });
    }
    paint(face);
    if(age>=30){
      const r=Math.min(10,2+2*(age-30));
      const width=2*r+1;
      const sample=(i,j)=>{
        const row=dotGreen.rows[Math.round(j*(dotGreen.rows.length-1)/(width-1))];
        return row?.[Math.round(i*(row.length-1)/(width-1))]||".";
      };
      for(let j=0;j<width;j++){
        for(let i=0;i<width;i++){
          const c=r===2?[".KKK.","KLLUK","KLUUK","KUNNK",".KKK."][j][i]:sample(i,j);
          if(c!==".")dot(52-r+i,7-r+j,c);
          else if(r>2&&[sample(i-1,j),sample(i+1,j),sample(i,j-1),sample(i,j+1)].some(v=>v!=="."&&v!=="K")){
            dot(52-r+i,7-r+j,"K");
          }
        }
      }
    }
    return canvas;
  };
})();
return inbox_iso;
}
]);
