window.pixelBatch("31-16bit",[
function(){
const ranger_16bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", P: "#ff9381", G: "#ffbf2f",
    Y: "#fff28a", O: "#cf792a", H: "#562923", V: "#143933",
    N: "#1b6746", U: "#36a95d", L: "#83d978", J: "#8d4627",
    F: "#f19c68", I: "#ffdaac"
  };

  const cape = { x: 8, y: 40, rows: [
    "......................KKK......",
    "....................KKKKKK.....",
    "..................KKKKKVKKK....",
    "................KKKKKVVVVKKK...",
    ".............KKKKKKVVVVVVVKKK..",
    "...........KKKKKKNNNNNNVVVVKKK.",
    ".........KKKKKVNNUUNNNVVVVVVKKK",
    ".......KKKKKVLLUUUNNNVVVVVVVVKK",
    ".....KKKKKVLLUUUNNNNVVVVVVVVKKK",
    "....KKKKVLLUUUUNNNNVVVVVVVVVKK.",
    "....KKVUUUUUUNNNNNVVVVVVVVVKKK.",
    "...KKKNUUUUNNNNNNVVVVVVVVVKKK..",
    "...KKVUUUNNNNNNNVVVVVVVVVVKK...",
    "..KKKUUNNNNNNVVVVVVVVVVVVKKK...",
    "..KKVNUNNNNNNNVVVVVVVVVVVKK....",
    "..KKNUNNNVNNNNNVVVVVVVVVKKK....",
    ".KKKUNNVVVVVNNNVVVVVVVVKKK.....",
    ".KKNNNVVVVKVVVNNVVVVVVVKK......",
    "KKKNNVVVKKKKVVVVVVVVVVKKK......",
    "KKNVVVKKKKKKKKVVVVKKKKKK.......",
    "KKVVKKKKK..KKKKKKKKKKKK........",
    "KKKKKKK......KKKKKK............",
    ".KKKK.........................."
  ] };

  const quiver = { x: 10, y: 25, rows: [
    "...KKKK....................",
    "..KKKKKKKK.................",
    "..KKAAKKKKK................",
    "..KKAWAAAKKK...............",
    ".KKKKBWAAAKKK..............",
    "KKKKKABWAAAKK..............",
    "KKCCKAABAAAKKK.............",
    "KKCWCCCABAAAKK.............",
    "KKKCWCCCABAAKK.............",
    ".KKCCWCCCAAKKKKKKK.........",
    ".KKCCWAACAAKKKKKKKK........",
    ".KKKCCAACCJJKKKGGKK........",
    "..KKCCCCCCJJKGGGGKK........",
    "..KKKCCCCKJGGGGGHKKK.......",
    "...KKKJCCGGGGGHGHHKK.......",
    "....KKKGGGGGHGGOHHKKK......",
    "....KKGYYYHGGOOHHHHKKK.....",
    "....KKGGJGGOOHHHHHHHKK.....",
    "....KKKHGOOJHHHHHHHHKKK....",
    ".....KKKOJJJJHHHHHHHHKK....",
    "......KKKJJJJJHHHHHHHKKK...",
    ".......KKHJJJJJHHHHHHHKKK..",
    ".......KKKHJJJJHHHHHHHHKK..",
    ".......KKKKHJJJJHHHHHHHKKK.",
    ".........KKKJJJJJHHHHHHHKK.",
    "..........KKKJJJJJHHHHHHKKK",
    "...........KKKJJJJJHHHHHHKK",
    "............KKHJJJJHHHHKKKK",
    "............KKKHJJJHHKKKKK.",
    ".............KKKHHKKKKKK...",
    "..............KKKKKKKK.....",
    "...............KKKK........"
  ] };

  const tunic = { x: 21, y: 38, rows: [
    "..................KKKKKKKK............",
    ".........KKKKKKKKKKKKKKKKKK...........",
    "....KKKKKKKKKKKKKKKVVVVVVKK...........",
    "...KKKKKKKVVVVVVVVVVVVVVVKK...........",
    "...KKVVVVVVVVVVVVVVVVVVVVKKK..........",
    "...KKKVVVUUUVVVVVVHHHVVVVVKKK.........",
    "...KKKKKVUUUUUVVVHGYGHVVVVVKKKK.......",
    "..KKKNNNKKVUUUUUUHGGGHVVVVVVKKKKKKKK..",
    ".KKKKUUUUNNKVUUUUHGGGHNVNNNNNNKKKKKKK.",
    ".KKKNUUUUNNKUHVVUUHHHNNVNNUUUHGHVVVKK.",
    ".KKKNUUUUNKKUUHHOVVNNNNVNNUUUHGHVVVKK.",
    ".KKNNNNNNNKKUUUUHOHNNNNVNNNNNHGHVVVKKK",
    "KKKGGGGGJKKUUUUUNHOHNNNNNNNNNHGHVVVVKK",
    "KKKJJJJJJKKKKKKKYYYGGKKKKVVVVHHHVVVVKK",
    "KKKFIIIFKKKHHHHHYHHHGHHHKVVVVVVVVVVVKK",
    "KKKFIIIFKKKHHHHHGHHHGHHHKVKKKKKKKKKKKK",
    "KKKFFFFFKKKKKKKKGGGGGKKKKVKKKKKKKKKKK.",
    ".KKKKKKKKUUUUUNNNNNNNNNNNVKKK.........",
    "..KKVVKNNUUUGGNVVNNNNNGGGVVKK.........",
    "..KKKVVNNGGGNVVVVVNGGGVVVVVKK.........",
    "...KKKDVVNNVVVKKKVVVVVVVVDKKK.........",
    "...KKHOOOVVOOHKKKKHVVVOOOOHKK.........",
    "...KKHJJJJJHHHKKKKHJJJJJHHHKK.........",
    "...KKHJJJJJHHHKKKKHJJJJJHHHKK.........",
    "...KKHJJJJJHHHKKKKHJJJJJHHHKKK........",
    "...KKHKKKKKKKKKKKKHKKKKKKKKKKK........",
    "...KKKHJJOOOJJHKKKKHJJOOOJJHKK........",
    "....KKHJJJJJJJHKKKKHJJJJJJJHKK........",
    "....KKHHHHHHHHHKKKKHHHHHHHHHKK........",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKK........",
    ".....KKKKKKKKKKK..KKKKKKKKKKK........."
  ] };

  const hood = { x: 15, y: 13, rows: [
    "..................KKKKKK................",
    "..............KKKKKKKKKKKKKK............",
    "...........KKKKKKKKVVVVKKKKKKK..........",
    ".........KKKKKKVNNNNNNNNNNNKKKKK........",
    ".......KKKKKVNNNNUUUUUUUUNNNNKKKK.......",
    ".....KKKKKVNNNNUUULLUUUUUUUNNNNKKK......",
    "....KKKKVVNNNUUULLLLUUUUUUUUUNNNKKK.....",
    "...KKKVVNNNUUULLLLLUUUUUUUUUUUNNNKKK....",
    "...KKVNNNNUUULLLLUUUUUUUUUUNNNNNNNKKK...",
    "..KKKNNNNUUUULLUUUUUUUUNNNNVVVNNNNNKK...",
    "..KKVNNNNUUUUUUUUUUUKKKKKKKOOOOVNNNKKK..",
    ".KKKNNNNUUUUUUUUUUKKKKKOOGGGGGGOVNNNKK..",
    ".KKVNNNUUUUUUUUUKKKKKOOGGGGGGGGGOVVNKK..",
    "KKKNNNUUUUUUUUUKKKKOOGYYYGGGGGGGGOVVKK..",
    "KKVNNNNNUUUUUUKKKOOYYGYYYGGGGOGGGGOVKKK.",
    "KKNNNNNNNNNUUKKOOGYYYGGGGOGGOIOGGGGOVKK.",
    "KKKVVVNNNNNNNKOOYYYYGGGGOOGOIIIOOGOOVKK.",
    ".KKKVVNNNNNNKKOYYYYGGGOIIOOIIIIIOOOOKKKK",
    "..KKVVVNNNNNKOYYYGOGOOIIIOIIIIKKKKOOKVKK",
    "..KKKVVNNNNVOGYYGOOKKKKKIIIIIIKWWKIOKVKK",
    "...KKVVNNNNVGGGGGOOKWWKKIIIIIIKWWKIIKVKK",
    "...KKKVNNNVOOGGGGOOKWWKKIIIIIIKKKKIIKVKK",
    "....KKVVNNVOOGGGOOIKKKKKIIIIIIKVVKIIKKKK",
    "....KKVVNVVOOOGGOOIKDVVKIIIIIIINNIIIKKK.",
    "....KKVVVNVVOOOGOOIINUNIIIIIIIIIPPPIVKK.",
    "....KKKVVVNVOOOOOPPPPIIIIIIIIHIIPPPKVKK.",
    ".....KKVVVVNOOKOOPPPPIIIIIHHHIIIIIKVKKK.",
    ".....KKVVVVVOVVKOKFFIIIIIIIIIIIIIKVVKK..",
    ".....KKKVVVVVVVVKKKFFIIIIIIIIIIIKVKKKK..",
    "......KKKKVVVVVVVVKKKKFFIIIIIKKVKKKKK...",
    ".......KKKKKVVVVVVVVKKKKKKKKKKKKKKK.....",
    ".........KKKKKKKKKKKKKKKKKKKKKKKK.......",
    "...........KKKKKKKKKKKKKKKKKKK.........."
  ] };

  const plume = { x: 10, y: 11, rows: [
    ".KKKKKK...............",
    "KKKKKKKKKKKK..........",
    "KKOOOOKKKKKKK.........",
    "KKOYYYYOOOOKKKK.......",
    "KKKOYWWWYYYOKKKK......",
    ".KKOOWWWWWWYOOKKK.....",
    ".KKKOYYWWWWWWYOKKK....",
    "..KKOOYYYYWWWYYOKK....",
    "..KKKKOOOYYOYYYOKKK...",
    "...KKKKKOOOYOYYYOKK...",
    ".....KKOOOOYYOYYOKKK..",
    ".....KKKOOOYYYOHHHKKK.",
    "......KKKKOOOOHGGGHKKK",
    ".......KKKKKKHGYYGGHKK",
    ".........KKKKHGYYGGHKK",
    "...........KKHGGGGGHKK",
    "...........KKKHGGGHKKK",
    "............KKKHHHKKK.",
    ".............KKKKKKK..",
    "..............KKKKK..."
  ] };

  const bow = { x: 51, y: 26, rows: [
    "....KKK.............",
    "...KKKKKK...........",
    "...KKHKKKKK.........",
    "...KKKJHKKKKK.......",
    "....KKGGJHKKKK......",
    "....KKGGGOJHKKK.....",
    "....KKKGGGOJHKK.....",
    "....KKKKGGOJJKKK....",
    "....KKKKKOOOJHKKK...",
    "....KK.KKHOOOJHKK...",
    "....KK.KKKHOOOJKKK..",
    "....KK..KKHJOOJHKK..",
    "....KK..KKKHOOOJKKK.",
    "....KK...KKHJOOJHKK.",
    "....KK...KKKHJOJHKK.",
    "....KK....KKHJOJJKKK",
    "....KK....KKGGGGGHKK",
    "....KK....KKGGGGGGKK",
    "....KK..KKKKKKKKKGKK",
    "....KK..KFIIIIFFHVKK",
    ".KKKKKKKKIIIIIIFHVKK",
    "JJJJJJGGKIFFIIIFKVKK",
    "JJJJJJGGKIIIFFFFKVKK",
    "JJJJJJGGKIIIIIIFKGKK",
    "HHHHHHGGKFFFFFFHHGKK",
    "HHHHHHGGKKKKKKKHHHKK",
    ".KKKKKKKKKKKKKKKKHKK",
    ".KKKKKKKKKKKKOOOHKKK",
    "...KK...KKKJJOOOHKK.",
    "...KK...KKHJJJHHKKK.",
    "...KK..KKKJJJHHHKK..",
    "...KK..KKJJJHHHKKK..",
    "...KK.KKKJJHHHKKK...",
    "...KKKKKJGGHHKKK....",
    "...KKKKHGGGHKKK.....",
    "...KKKHGGGKKKK......",
    "...KKKGGGKKKK.......",
    "...KKHGGKKK.........",
    "...KKKKKKK..........",
    "....KKKKK..........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const gust = frame % 28 * Math.PI / 14;
    const width = cape.rows[0].length;
    for (let i = 0; i < width; i++) {
      const flex = 1 - i / width;
      const lift = Math.round(3 * flex * Math.sin(gust - 3 * flex));
      cape.rows.forEach((row, j) => dot(cape.x + i, cape.y + j + lift, row[i]));
    }
    paint(quiver, -3, 1);
    paint(tunic);
    paint(hood, -2);
    paint(plume, -2);
    paint(bow);
    return canvas;
  };
})();
return ranger_16bit;
},
function(){
const golem_16bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 77;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#4b4147", B: "#716875", S: "#9b9193",
    A: "#beb3aa", C: "#ece0c3", W: "#fffefd", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", V: "#23462b", N: "#458436",
    U: "#83be43", L: "#cfe855"
  };

  const core = { x: 17, y: 25, rows: [
    ".............KKKKKKKKKKKKK..................",
    "..........KKKKKKKKKKKKKKKKKKKKKKKKKK........",
    "......KKKKKKKKDDDDDDDDDDDKKKKKKKKKKKK.......",
    "...KKKKKKKKDDDDDDDDDDDDDDDDDDDDDDDDKKK......",
    ".KKKKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKK....",
    "KKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBDDDKKKK...",
    "KKDDDDDDDDDDDDDDDDDDDDDDDDDDBBBBBBDDDDDKKK..",
    "KKDDDDDDDDDDDDDDDDDDDDDDBBBBBBBBBBDDDDDDKKK.",
    "KKDDDBBBBBBBDDDDDDDDBBBBBBBBBBBBBBDDDDDDDKKK",
    "KKDDDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDDDDDKK",
    "KKDDDDBBBBBBBBBBBBBBBBBBBBBBBBBBAABDDDDDDDKK",
    "KKDDDDDBAAAABBBBBBBBBBBBBBBBAAAAAABDDDDDDDKK",
    "KKDDDDDBBAAAAAAAAAABBBBBAAAAAAAAAABDDDDDDDKK",
    "KKDDDDDDBAAAAAAAAAAAAAAAAAAAAAASSBBDDDDDDDKK",
    "KKDDDDDDBBSSAAAAAAAAAADAAAAASSSSSBBDDDDDDDKK",
    "KKDDDDDDDBBSSSSSAAAADDODDASSSSSSSBBDDDDDDDKK",
    "KKDDDDDDDBBASSSSSSDDOYYGODDSSSSSBBBBDDDDDKKK",
    "KKDDDDDDDDBBASSSSDDOOYYGOODDSSSSBBBBDDDDDKK.",
    "KKDDDDDDDDBBBBSSSSDDOGGGODDSSSBBBBBBDDDDDKK.",
    "KKDDDDDDDDDBBBBBSSSDDOOODDSSBBBBBBBBDDDDDKK.",
    "KKDDDDDDDDDBBBBBBBSSDDODDSBBBBDDBBBDDDDDDKK.",
    "KKDDDDDDDDDDBDDBBBBBBDDDBBBDDDBBBBDDDDDDDKK.",
    "KKDDDDDDDDDDBBBDDDDBBBDBDDDBBBBBBDDDDDDDKKK.",
    "KKKDDDDDDDDDDBBBBBBDDDDDBBBBBBBDDDDDDDKKKK..",
    ".KKKKDDDDDDDDBBBBBBBBBBBBBBBBBDDDDDDKKKKK...",
    "..KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKKK.....",
    "..KKKDDBDDDDDDDDDDDDDDDDDDDDDDDDBDKKK.......",
    "..KKDDDBBBDDDDDDDDDDDDDDDDDDDDDBBDKK........",
    "..KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDBDKKK.......",
    "..KKDDDDDDDDDDBDDKKKKKDDDDDDDDDDBDDKKK......",
    "..KKDSSAAAAAAASDDDKKKKDSSAAAAAAASDDDKK......",
    "..KKDSSAAAAAAASSSDKKKKDSSAAAAAAASSSDKKK.....",
    "..KKDSSSSSSSSBBBBBDKKKDSSSSSSSSBBBBBDKK.....",
    "..KKDSSSSSSSSBBBBBDKKKDSSSSSSSSBBBBBDKK.....",
    "..KKKSSSSSSSSBBBBBDKKKKSSSSSSSSBBBBBDKK.....",
    "...KKDDDDDDDDBBBBBDKKKKDDDDDDDDBBBBBDKK.....",
    "...KKKDDDDDDDDDDDDDKKKKKDDDDDDDDDDDDDKK.....",
    "....KKKKKKKKKKKKKKKKK.KKKKKKKKKKKKKKKKK.....",
    ".....KKKKKKKKKKKKKKK...KKKKKKKKKKKKKKK......"
  ] };

  const shoulders = { x: 9, y: 25, rows: [
    ".......KKKKKKKKKK.......................................",
    "......KKKKKKKKKKKK..........................KKKKK.......",
    ".....KKKBBBBBBBBKKK........................KKKKKKKKK....",
    "....KKKBBBSSSSBBBKKK.....................KKKKBBBKKKKK...",
    "...KKKBSSSSSSSSSSBKKK...................KKKKBBBSSBBKKK..",
    "..KKKSSSSSSSAAAASBBKKK.................KKKBBBSSSSSBBKK..",
    ".KKKBSSAAAAAAAAAASBBKK.................KKBBSAAAAASSBKKK.",
    ".KKBSSAAAAAAAAAAAABBKK.................KKBBSAAAAASSBBKK.",
    ".KKBSSAAAAAAAAAAASSBKK.................KKBBSSSSSSSSSBKKK",
    ".KKSSAAAAAAAAAAASSSBKKK................KKBBSSSSSSSSSSBKK",
    "KKKSSAAAAAABAASSSSBBBKK................KKBBSSSSSSSSSBBKK",
    "KKSSAAAAASBSSSSSSBBBBKK................KKKBSSSSSSSSSBBKK",
    "KKSSSSSSSSBSSSSSSBBBBKK.................KKBSSSSSSSSBBBKK",
    "KKBSSSSSSBSSSSSSBBBBBKK.................KKBBBBSSSSBBBBKK",
    "KKBBBSSSSSSSSSSBBBBBKKK.................KKBBBBBBBBBBBKKK",
    "KKBBBBBSSSSBBBBBBBBKKK..................KKBBBBBBBBBBBKK.",
    "KKKBBBBBBBBBBBBBBKKKK...................KKKBBBBBBBBBBKK.",
    ".KKKKBBBBBBBBBBBKKKK.....................KKKBBBBBBBKKKK.",
    "..KKKKKKKKKKKKKKKK........................KKKKBBKKKKKK..",
    "....KKKKKKKKKKKKK..........................KKKKKKKKK....",
    ".............................................KKKK......."
  ] };

  const head = { x: 23, y: 12, rows: [
    "..............KKKKKKKKKK........",
    "......KKKKKKKKKKKKKKKKKKKK......",
    ".....KKKKKKKKKKAAAAAAAAKKKKK....",
    "...KKKKAAAAAAAAABAAAAAAAAKKKK...",
    "..KKKKAACCCCCCCBBBAAAAAAAAAKKK..",
    ".KKKDAAACCCCCCBBBBAAAAAAAAAAKKK.",
    "KKKDACCCCCCAAAABBBBAAAAAAASSDKK.",
    "KKBAAAAAAAAAAAAABBAAAAAAAAAADKK.",
    "KKBSSSAAAAAAAAAABBAAAAAAAAAASKK.",
    "KKBSSSSSAAAAAAABBAAAAAAAAAAASKK.",
    "KKBSSSSSAAAAAAABAAAAAAAAAAAASKK.",
    "KKBDSSSSKKKKAAAAAKKKKKKKKKKKBKKK",
    "KKBDDSSSKKKKKKKKKKKKKKKKKKKKBDKK",
    "KKDSDDSSKKOOOOOKKKKKKOOOOOKKBDKK",
    "KKDSDDDSKKYYGGGKKKKKKYYGGGKKBDKK",
    "KKDSDDDSKKWYYGGKKKKKKWYYGGKKDDKK",
    "KKDSSDDSKKGGGGOOKKKKKGGGOOKKDDKK",
    "KKDBSDSSSKKKKKKKKKKKKKKKKKKSDDKK",
    "KKDBBDSSSBSSBBBBBBBBBBBBBSSSDDKK",
    "KKDDBBBBSBBSSSSBBBBBBSSSSSSSDKKK",
    "KKKDDDBBBBBSSSSSSSSSSSSSSSSDKKK.",
    ".KKKDDDBBBBBSSSSSSSSSSSSSSSDKK..",
    "..KKKDDDDBBBBBBBBBBBBBBBBDDKKK..",
    "...KKKKDDDDDDDDDDDDDDDDDDDKKK...",
    "....KKKKDDDDDDDDDKKKKKKKKKKK....",
    "......KKKKKKKKKKKKKKKKKKKKK.....",
    ".......KKKKKKKKKKK.............."
  ] };

  const fist = { x: 7, y: 38, rows: [
    ".....KKKKKKKKKKKK......",
    "....KKKKKKKKKKKKKK.....",
    "...KKKDDDDDBBBBBKKKK...",
    "..KKKDBAAAAAAAAABKKKK..",
    ".KKKDBACCCCCAAAABBDKKK.",
    "KKKBBSACCCCCAAASSBBDKKK",
    "KKBBSAAAAAAAAAASSBDBDKK",
    "KKBSAAAAAAAAAASSDDDDDKK",
    "KKBBSSAAAAASSSDDAASDDKK",
    "KKBBSSSSSSSSDSDDSSSDDKK",
    "KKBBBSSSSSSDSSSDSSSDDKK",
    "KKBBBSSSSSSDSSSDDDDDDKK",
    "KKBBBBSDDSDSDDSBDDDDDKK",
    "KKBBBBSDDSSSDDBBDDDDDKK",
    "KKDBBBBDDBBBDDBBBBDDDKK",
    "KKDDBBBDDBBBDDBBBDDDKKK",
    "KKKDDDBBBBBBBBBBDDDKKK.",
    ".KKKDDDDDDDDDDDDDDDKK..",
    "..KKKKDDDDDDDDDDDDKKK..",
    "...KKKKKKKKDDDDDDKKK...",
    ".....KKKKKKKKKKKKKK....",
    "..........KKKKKKKK....."
  ] };

  const forearm = { x: 47, y: 36, rows: [
    ".......KKKKK.........",
    ".....KKKKKKKKKKK.....",
    "...KKKKKDDDKKKKKK....",
    "..KKKKDDDAAAAAAKKK...",
    ".KKKDDDBAAAAAAAAKKK..",
    ".KKDDBSACCCCCAAABKKK.",
    ".KKBBSAACCCCCAAAADKKK",
    "KKKBBDDAAAAAAAAAASDKK",
    "KKDDDDDDAAAAAASSSSDKK",
    "KKDSSSSDSSSSSSSSSBDKK",
    "KKDSSSSDDSSSSSSSSBDKK",
    "KKDSSSSDDSSSSSDSBDDKK",
    "KKDDDDDDSDDSSSDSBDKKK",
    "KKDDDDDDBDDSSBDBBDKK.",
    "KKKDDDDBBDDBBBDBDDKK.",
    ".KKKDBBBBDDBBBBDDDKK.",
    "..KKDDDDDBBBBDDDDKKK.",
    "..KKKDDDDDDDDDDDKKK..",
    "...KKKKKKDDDDDKKKK...",
    "....KKKKKKKKKKKKK....",
    "........KKKKKKK......"
  ] };

  const moss = { x: 10, y: 25, rows: [
    ".......KKK............................................",
    ".....KKNNNKKK................................KKKKK....",
    "...KKNLLLLNNNK..............................KVUUUVK...",
    "..KNUULLLLNNNNK............................KVNUUUNVK..",
    "..KNUUUUUNNNNNVK..........................KVVNNNNNVVK.",
    ".KVNNNNNNNNNNNNVK..........................KVNNNNNVVK.",
    ".KNNNVNNNVVVVVVVK..........................KVVVVVVVVVK",
    "KVNVVVVNVVVVVVVK............................KVVKKVVVK.",
    ".KVVVVVKVVVKKVVK.............................KK..KVK..",
    ".KVVVKKKVVVK.KK...................................K...",
    "..KVVK..KVK...........................................",
    "..KVK....K............................................",
    "...K.................................................."
  ] };

  const sprout = { x: 11, y: 18, rows: [
    ".......KKK.",
    ".KK...KNNNK",
    "KUUK.KNUUNK",
    "KNUUKNUUNK.",
    "KNNUNNNKK..",
    ".KKNNNNK...",
    "...KVVK....",
    "...KVVK....",
    "...KVVK....",
    "....KK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    const raise = [0,0,1,2,4,6,8,9,9,9,9,8,7,5,3,2,1,0][t] || 0;
    paint(core);
    paint(shoulders);
    paint(head);
    paint(fist);
    
    const sway = Math.sin(t * Math.PI / 10);
    sprout.rows.forEach((row, j) => {
      const dx = Math.round(2 * sway * (1 - j / sprout.rows.length));
      for (let i = 0; i < row.length; i++) dot(sprout.x + i + dx, sprout.y + j, row[i]);
    });
    paint(moss, Math.round(sway));
    paint(forearm, Math.round(raise / 5), -raise);
    return canvas;
  };
})();
return golem_16bit;
},
function(){
const penguin_16bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#313046", B: "#585972", S: "#8c93ab",
    A: "#bbc3d4", C: "#e3e8f0", W: "#fffefd", P: "#ffaca0",
    H: "#733828", V: "#22202f", L: "#d1d6df", I: "#f5f7fa"
  };

  const feet = { x: 19, y: 53, rows: [
    "...KKKKKKKKKKKK...KKKKKKKKKKKK..",
    "..KKKKKKKKKKKKKK.KKKKKKKKKKKKKK.",
    ".KKKDBBBBBBBBBKKKKKDBBBBBBBBBKKK",
    "KKKDBBBBBBSSSBBKKKDBBBBBBSSSBBKK",
    "KKDDDBBBBBBBBDDKKDDDBBBBBBBBDDKK",
    "KKKDDDDDDDDDDDKKKKDDDDDDDDDDDKKK",
    ".KKKDDDDDDDDDKKKKKKDDDDDDDDDKKK.",
    "..KKKKKKKKKKKKK..KKKKKKKKKKKKK..",
    "...KKKKKKKKKKK....KKKKKKKKKKK..."
  ] };

  const belly = { x: 16, y: 24, rows: [
    "................KKKKKKKK.............",
    "...........KKKKKKKKKKKKKKKK..........",
    ".........KKKKKKKKAAAAAAKKKKKK........",
    "........KKKKSSAAAAAAAAAAAAKKKK.......",
    "......KKKKSSAAAAAAAAAAAAAAAAKKKK.....",
    ".....KKKKSSAAAAAAAAAAAAAAAAAAKKKK....",
    "....KKKSSAAAAAAAAAAAAAAAAAAAAAAKK....",
    "...KKKSSSAAAAAAAAAAAAALLLAAAAAAKKK...",
    "...KKSSSAAAAAAAAAAALLLLLLLLLAAAAKKK..",
    "..KKKSSAAAAAAAAAALLLLLLCCCLLLLAAAKK..",
    "..KKSSSAAAAAAAAALLLLCCCCCCCCCLLAAKKK.",
    ".KKKSSAAAAAAAAALLLCCCCAAAACCCCCLAAKK.",
    ".KKSSSAAAAAAAALLLCAAAAAAAAAAACCCLAKK.",
    ".KKSSSAAAAAAAALLLCCAAAAAAAAAACCCLAKKK",
    "KKKSSAAAAAAAALLLCCCCAAAAAAAACCCCCLAKK",
    "KKSSSAAAAAAAALLLCCCCAAAACAAACCCCCLAKK",
    "KKSSSAAAAAAAALLCCCCCCAAACCACWWCCCCAKK",
    "KKSSSAAAAAAALLLCCCCCCCACCCCCWWWCCCLKK",
    "KKSSSAAAAAAALLLCCCCCCCCCCCCCCWWCCCLKK",
    "KKSSSSAAAAAALLLCCCCCCCCCCCCCCWWWCCLKK",
    "KKBSSSAAAAAALLLCCCCCCCCCCCCCCCWWCCLKK",
    "KKBSSSAAAAAALLLCCCCCCCCCCCCCCCWWCCLKK",
    "KKKSSSSAAAAAALLCCCCCCCCCCCCCCCCCCCKKK",
    ".KKBSSSAAAAAALLCCCCCCCCCCCCCCCCCCCKK.",
    ".KKBSSSSAALLLLLLCCCCCCCCCCCCCCCCCLKK.",
    ".KKKBSSSSALLLALLCCCCIIIIICCCCCCCCKKK.",
    "..KKBSSSSAAAAALLLCCCIIIIICCCCCCCLKK..",
    "..KKKBSSSSSAAAALLCCCCCCCCCCCCCCCKKK..",
    "...KKKBSSSSSAAAALLCCCCCCCCCCCCCKKK...",
    "....KKKBBSSSSSAAALLLCCCCCCCCCLKKK....",
    ".....KKKBBSSSSSSSAALLLLCCCLLBKKK.....",
    "......KKKBBBSSSSSSSSSSLLLBBBKKK......",
    ".......KKKKBBBBBBSSSBBBBBBKKKK.......",
    "........KKKKKKBBBBBBBBBKKKKKK........",
    "..........KKKKKKKKKKKKKKKKK..........",
    ".............KKKKKKKKKKK............."
  ] };

  const head = { x: 18, y: 7, rows: [
    ".......KKKK...KKKK.....................",
    "......KKKKKKKKKKKKKKKKKK...............",
    "......KKDDKKKKKDDKKKKKKKKKK............",
    "......KKKDDDDDDDDDDDDDDKKKKKK..........",
    ".....KKKKDDDDDDDDDDDDDDDDDKKKKK........",
    "....KKKDDDDDDBBBBBBBBBDDDDDDKKKK.......",
    "...KKKDDDDDBBBBBBBBBBBBBDDDDDVKKK......",
    "..KKKDDDDBBBSSBBBBBBBBBBBDBBDDVKKK.....",
    ".KKKDDDBBBSSSSDDDDDDDDDDBBBDDDDVKKK....",
    ".KKDDDBBSSSSSDDDDDDDDDDDDBBDWDDDVKKK...",
    "KKKDDDBBSSSDDDIWWWWWWWDDDBDDWWWWVVKK...",
    "KKDDDBBBDDDDIWWWWWWWWWWDDDDWWWWWWVKKK..",
    "KKDDDBBDDDAIWWWWWWWWWWWWDDDWWWWWWWVKK..",
    "KKDDBBDDDAIWWWWWKKKWWWWWDDWWWWKKWWVKK..",
    "KKDDBDDDDIIWWWWKKWWKWWWWWDWWWKWWKWWKK..",
    "KKDDDDDDAIWWWWWKKWWKWWWWWWWWWKKKKWWKK..",
    "KKDDDDDDAIWWWWWKKKKKWWWWWWWWWKKKKWWKK..",
    "KKDDDDDAIIWWWWWKDDDKWWWWWWWWWWKKWWWKK..",
    "KKVDDDDAIIWWWWWWKKKWWWWWWWWWWWWWPPWKK..",
    "KKVDDDDAAIWWWWWWWWWWWWWWWWWKKKKKPPWKK..",
    "KKVVDDDDAIIWPPPPPWWWWWWWWWKSSBBBKKKKK..",
    "KKKVVDDDAIIWPPPPPWWWWWWWWKBBBBBDDDKKKK.",
    ".KKVVVDDDAIIWWWWWWWWWWWWWKKKKKKKKKKKKKK",
    ".KKKVVVDDAAIIWWWWWWWWWWWWWKHHHDDDDKK...",
    "..KKKVVVVDAAIIIWWWWWWWWWIIAKKKKKKKK....",
    "...KKKVVVVVVAAIIIIIIIIIIAVVVVVVKKK.....",
    "....KKKVVVVVVVAAAAAAAAAVVVVVVVKKK......",
    ".....KKKKVVVVVVVVVVVVVVVVVVVKKKK.......",
    "......KKKKKVVVVVVVVVVVVVVVKKKKK........",
    "........KKKKKKVVVVVVVVVKKKKKK..........",
    "..........KKKKKKKKKKKKKKKKK............",
    ".............KKKKKKKKKKK..............."
  ] };

  const down = { x: 12, y: 32, rows: [
    ".........KKK.....",
    "........KKKKK....",
    "......KKKKBKKKK..",
    ".....KKKKSBBKKKK.",
    "....KKKDSSSSBDKKK",
    "...KKKDDSSSSSBDKK",
    "...KKDDSSSSBBBDKK",
    "..KKKDSSSBBBBBDKK",
    "..KKDDSSBBBBBDKKK",
    ".KKKDBSSBBBBBDKK.",
    ".KKDBSSBBBBBDDKK.",
    "KKKDBSBBBBBDDKKK.",
    "KKDDBBBBBBDDKKK..",
    "KKDDBBBBBDDKKK...",
    "KKDBBBBDDDDKK....",
    "KKDBBBDDDDKKK....",
    "KKDBBDDDDKKK.....",
    "KKDBDDDDKKK......",
    "KKDDDDDKKK.......",
    "KKDDDKKKK........",
    "KKKKKKKK.........",
    ".KKKKK..........."
  ] };

  const out = { x: 8, y: 32, rows: [
    "............KKKK.....",
    ".........KKKKKKKK....",
    ".......KKKKKKDBKKK...",
    "......KKKKDDBSSBKKK..",
    ".....KKKDDSSSSBBDKKK.",
    "....KKKDSSSSBBBBBDKKK",
    "...KKKBSSSSBBBBBBDDKK",
    "..KKKBBSSBBBBBBBDDKKK",
    ".KKKDBSBBBBBBBDDDKKK.",
    ".KKDBBBBBBBBDDDKKKK..",
    "KKKDBBBBBBDDDDKKKK...",
    "KKDBBBDDDDDDKKKK.....",
    "KKDDDDDDDDKKKKK......",
    "KKKKDDDDKKKKK........",
    ".KKKKKKKKKK..........",
    "...KKKKKK............"
  ] };

  const up = { x: 7, y: 29, rows: [
    "..KKKKK...............",
    ".KKKKKKKKKKK..........",
    ".KKDDDKKKKKKKKKK......",
    "KKKBBSSSDDDKKKKKKK....",
    "KKDDBBSSSSSSDDDKKKK...",
    "KKKDDBBSSSSSSSSBDKKK..",
    ".KKKDBBBBSSSSSSBBDKKK.",
    "..KKDDBBBBBBSSBBBDDKK.",
    "..KKKDDDBBBBBBBBBBDKKK",
    "...KKKKDDDDBBBBBBBDDKK",
    "....KKKKKDDDDDDDDDKKKK",
    "......KKKKKDDDKKKKKKK.",
    "........KKKKKKKKKKK...",
    "..........KKKKK......."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 32;
    const beat = [0,1,2,2,1,0,1,2,2,1,0,1,2,1][t] || 0;
    const wing = [down, out, up][beat];
    const lift = beat === 2 ? -1 : 0;
    paint(feet, 0, 1);
    wing.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        dot(69 - wing.x - i, wing.y + j + lift, row[i]);
      }
    });
    paint(belly);
    paint(wing, 0, lift);
    paint(head, 0, lift);
    return canvas;
  };
})();
return penguin_16bit;
},
function(){
const rubyblade_16bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 72;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#344771", A: "#96c0f1", C: "#d3f6ff",
    W: "#fffefd", R: "#f43c49", E: "#bf1c39", M: "#7e1933",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", L: "#95e7ff", U: "#509cef", N: "#3264c6",
    Q: "#64d3ff"
  };

  const handle = { x: 7, y: 39, rows: [
    "...............KKK........",
    "..............KKKKK.......",
    ".............KKKMKKK......",
    "............KKKMMMKKK.....",
    "...........KKKMMEMMKKK....",
    "..........KKKMMEEEMMKKK...",
    ".........KKKMOHEEEEMMKKK..",
    "........KKKMMHOHEEEEMMKKK.",
    ".......KKKMMEEHOHEEEEMMKKK",
    "......KKKMOHEEEHOHEEMMMMKK",
    ".....KKKMMHOHEEEHHHMMMMKKK",
    "...KKKKMHEEHOHEEEHHHMMKKK.",
    "..KKKKOOHHEEHOHEEMHHHKKK..",
    "..KKOGGGOHHEEHHHMMMHHKK...",
    ".KKKOWWWGOHHEEHHHMMKKKK...",
    ".KKOYWWWGGOHHEMHHHKKKK....",
    ".KKOYYYGGGGOHHMMHHKK......",
    "KKKOYYYGRRHGOHHMKKKK......",
    "KKOGYYYGRRHOOOHKKKK.......",
    "KKOGGGGGHHHOOHHKK.........",
    "KKKOOOGGGOOOHHKKK.........",
    ".KKKOOOOOOOHHKKK..........",
    "..KKKOOOHHHKKKK...........",
    "...KKKHHKKKKKK............",
    "....KKKKKKKK..............",
    ".....KKKK................."
  ] };

  const blade = { x: 19, y: 7, rows: [
    ".........................................KKKK.",
    ".....................................KKKKKKKKK",
    ".................................KKKKKKKKKCUKK",
    ".............................KKKKKKKKKCCWWUAKK",
    "...........................KKKKKKKCCWWWWLUUKKK",
    "..........................KKKKCCWWWWCLLLUUAKK.",
    ".........................KKKCWWWCCLLLLLUUUAKK.",
    "........................KKKCWWWCLLLLLLUUUABKK.",
    ".......................KKKCWWWLLLLLLLUUUAAKKK.",
    "......................KKKCWWWLLLLLLLUNUUAAKK..",
    ".....................KKKCWWWWWWLLLLUNUUAABKK..",
    "....................KKKCWWWLWWWLLLUNNUAAABKK..",
    "...................KKKCWWWLLWWWLLUNNUUAABKKK..",
    "..................KKKCWWWLLLLLLLUNNNUAAABKK...",
    ".................KKKCWWWLLLLLLLUNNNUUAAABKK...",
    "................KKKCWWWLLLLLLLQQNNUUAAABBKK...",
    "...............KKKCWWWLLLLLLLQQQNNUAACABKKK...",
    "..............KKKCWWWLLLLLLLQQQNNUAACABBKK....",
    ".............KKKCWWWLLLLLLLQQQNNUAACABBKKK....",
    "............KKKCWWWLLLLLLLQQQNNUAACABBKKK.....",
    "...........KKKCWWWLLLLLLLCQQNNUAACABBKKK......",
    "..........KKKCWWWLLLLLLLCQQNNUAACABBKKK.......",
    ".........KKKCWWWLLLLLLLCQQNNUAACABBKKK........",
    "........KKKCWWWLLLLLLLCQQNNUAACABBKKK.........",
    ".......KKKCWWWLLLLLLLCQQNNUAACABBKKK..........",
    "......KKKCWWWLLLLLLLCQQNNUAACABBKKK...........",
    ".....KKKCWWWLLLLLLLCQQNNUAACABBKKK............",
    "....KKKCWWWLLLLLLLCQQNNUAACABBKKK.............",
    "...KKKCWWWLLLLLLLCQQNNNUACABBKKK..............",
    "..KKKCWWWLLLLLLLCQQNNNUACABBKKK...............",
    ".KKKCWWWLLLLLLLQQQNNNUACABBKKK................",
    "KKKCWWWLLLLLLLQQQNNNUACABBKKK.................",
    "KKCWWWLLLLLLLQQQNNNUACABBKKK..................",
    "KKKWWLLLLLLLQQQNNNUACABBKKK...................",
    ".KKKCCLLLLLUQQNNNUACABBKKK....................",
    "..KKKCCLLLUNNNNNUACABBKKK.....................",
    "...KKCCCLUNNNNNUACABBKKK......................",
    "...KKKCCUNNNNNUACABBKKK.......................",
    "....KKKCBUUNNUACABBKKK........................",
    ".....KKKKBUUUACABBKKK.........................",
    "......KKKKBUACABBKKK..........................",
    "........KKKBBABBKKK...........................",
    ".........KKKBBBKKK............................",
    "..........KKKBKKK.............................",
    "...........KKKKK..............................",
    "............KKK..............................."
  ] };

  const guard = { x: 9, y: 22, rows: [
    "..........KKK............................",
    "........KKKKKK...........................",
    "......KKKKKHKK...........................",
    ".....KKKKHHHKK...........................",
    "....KKKHHHGHKK...........................",
    "....KKHHHGYHKK...........................",
    "...KKKHHYWYHKK...........................",
    "...KKHHYWWGHKK...........................",
    "..KKKHGYWWGOKKK..........................",
    ".KKKHHGWWGGOHKK..KKK.....................",
    "KKKKHHYYGGGOHKK.KKKKK....................",
    "KKHKHHYGGGGOHKKKKKHKKK...................",
    "KKHYHOGOGGGOHHKKKHOHKKK..................",
    "KKHGYYHOGGHGYHKKHYYOHKKK.................",
    "KKHHGYGGGHHGYYHHYYYGOHKKK................",
    "KKHHGGGGHHGGGYHYYYGGGOHKKK...............",
    "KKKHHHGGHHGGHYYYYGGGGGOHKKK..............",
    ".KKKHGGHHGGHYYYYGGGGGGGOHKKK.............",
    "..KKHHGGGHHYYYGGGGGGGGGGOHKKK............",
    "..KKKHGGGHGYYGGGGGGGGGGGGOHKKK...........",
    "...KKHHGHOOGGGGGGGGGGGGGGGOHKKK..........",
    "...KKKKHHHOOGGGGGGGGGGGGGGGOHKKK.........",
    "....KKKKKKHOOGGGGGGGGGGGGGYOOHKK.........",
    "......KKKKKHOOGGGGGGGGGGGYOOHKKK.........",
    ".........KKKHOOGGGGGGGGGYOOHKKK..........",
    "..........KKHHOGGGGGGGGYOOHKKK...........",
    "..........KKKKHOGGGGGGYOOHHKKKKKK........",
    "...........KKKKHOGGGGYOOOHYHHKKKKKKKKKKK.",
    ".............KKHHOGGGOOOHGYYHHHHKKKKKKKKK",
    ".............KKKHHOGOOOHGGGGOOOOHHHHHHHKK",
    "..............KKKKHOOOHOGGHHGGGGGGGYGHKKK",
    "...............KKKKHOHHGHHHGGGGGWWWGHHKK.",
    ".................KKHHGGHHHGGGGGYWWYHHKKK.",
    ".................KKHHGGHGGGOOGYWYYHHHKK..",
    ".................KKKHGGGGGGGGYYYGHHHKKK..",
    "..................KKHHGGHGYYOOHHHHKKKK...",
    "..................KKKKHHHGGYYHHHKKKKK....",
    "...................KKKKKHHHGYKKKKKK......",
    ".....................KKKKHHHHHKKK........",
    ".......................KKKKKKKKK.........",
    "........................KKKKKKK.........."
  ] };

  const ruby = { x: 19, y: 36, rows: [
    "......KKKKK......",
    "....KKHHHHHKK....",
    "...KHHEEEEEMHK...",
    "..KHHERPPPRRMHK..",
    ".KHHRRPPPRRREMHK.",
    ".KHRWWWPRRRRREMK.",
    "KHEPWWWRRRRRREMHK",
    "KHERWWWRRRRREEMHK",
    "KHEERRRRRRRREMMHK",
    "KHEERRRRRRREEMMHK",
    "KHEERRRRRPPEEMMHK",
    ".KMEEEEEEPPEMMHK.",
    ".KHMEEEEEEEMMHHK.",
    "..KHMMEEEMMMHHK..",
    "...KHMMMMMMHHK...",
    "....KKHHHHHKK....",
    "......KKKKK......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    paint(handle);
    const t = frame % 36;
    const sweep = (t - 4) * 6 - 32;
    blade.rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        let color = row[x];
        const d = Math.abs(x - y - sweep);
        if (color !== "." && color !== "K" && d < 6) {
          color = d <= 2 ? "W" : "C";
        }
        dot(blade.x + x, blade.y + y, color);
      }
    });
    paint(guard);
    paint(ruby);
    const flash = [1, 2, 4, 2, 1][t - 12];
    if (flash) {
      const x = 50 + t - 12, y = 14 - (t - 12);
      for (let i = -flash; i <= flash; i++) {
        dot(x + i, y, "W");
        dot(x, y + i, "W");
      }
    }
    return canvas;
  };
})();
return rubyblade_16bit;
},
function(){
const maproll_16bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", W: "#fffcdb", R: "#f43c49",
    M: "#7e1933", P: "#ff8980", G: "#ffca63", Y: "#ffe795",
    O: "#be713c", H: "#733b28", T: "#e8a758", I: "#ffebac",
    U: "#2d94bc", Q: "#73cdf1"
  };

  const map = { x: 11, y: 13, rows: [
    "....................KKKKKKKKKK...................",
    ".KKKKKKKK......KKKKKKKKKKKKKKKKKKKKKKKK..........",
    "KKKKKKKKKKKKKKKKKKKKKHHHOOOOOKKKKKKKKKKKKKKK.....",
    "KKHHHHHHKKKKKKKKHHHHOOOOIIIIITOOOOOHHHKKKKKKKKK..",
    "KKHOTTTTTHHHHHHHOOTTTIIIIIIIIIIIIIIIITOOHHHKKKKK.",
    "KKHOTTIIIIITTTTTTIIIIIIIIIIIIIIIIIIIIIIIITOHHHKK.",
    "KKHOTTIIIIIIIIIIIIIIIIIIUUUUIIIIIIIIIIIIITOOOHKK.",
    "KKHOTTIIIIIIIIIIIIIIIIQQQQQQIIIIIIIIIIIIITOOOHKK.",
    "KKHOTTIIIIIIIIIIIIIIUUQQQQQIIIIIGGGGGIIIITOOOHKK.",
    "KKHOTTIUUUUUUUUUUUUUUQQQQQQGGGGGGGGGGIIIITOOOHKK.",
    "KKHOTTIUUUQQQQQQQQQQQQQIIIYYYGGGGGGGGGIIITOOOHKK.",
    "KKHOTTIUUUQQQQQQQQQQQQIIIIYYYGGGGGGGGGIIITOOOHKK.",
    "KKHOTTIUIIIIIIIQQQWWWWIIIIIGGGGGGGGGGGGIUTOOOHKK.",
    "KKHOTTIUIIIIIIIIIQQQQQQQIIIIGGGGGGGGGGGIUTTOOHKK.",
    "KKHOTTIUGGGGGGGIIIIQWWWQQIIIGGGGGGGGGGGIUTTOOHKK.",
    "KKHOTTIUGGGGGGGIIIQQQQQQQIIGGGGGGGGGGGGIITTOOHKK.",
    "KKHOTTIUGGGGGGGIIIQQQQQQIIIGGGGGGGGGGGGIITTOOHKK.",
    "KKHOTTIUGGGGGGIIIQQQQQQIIIGGGGGGGGGGGGGIITTOOHKK.",
    "KKHOTTIIGGGGGGIIIIQQQQQQIIIIIIIGGGGGYYYIITTOOHKK.",
    "KKHOTTIIGGGGGGGGIIIQQQQQQIIIIIIIGGGGYYYIITTOOHKK.",
    "KKHOTTIIGGGGGGGGGIIIIIIQQQIIIQQIIGGGIIIIITTOOHKK.",
    "KKHOTTIIGGGGTGGGGGGIIIIIQQQQQQQIIIIIIIIIUTTOOHKK.",
    "KKKHTTIIGGGTTTTGGGGGIIIIQQQQQQQQIIIIIIIQUTTOOHKKK",
    ".KKHTTIIGGTTTTTTTGGGGIIIIQQQQQQQQQIIIIQQITTOOHHKK",
    ".KKHTTIIGTTTTTTTTTGGGIIIIQQQQQQQQQQQIQQQITTOOHHKK",
    ".KKHTTIITTTTTTTTTTGGGGIIIQQQQQQQQQQQQQQQITTOOHHKK",
    ".KKHTTIITTTTTTTTTGGGGGIIQQQQQQQQQQQQQQQQITTOOHHKK",
    ".KKHTTIIGTTTTTTTTGGGGIIIQQQQQQQQQQQQQQQQITTOOHHKK",
    ".KKHTTIIGTTTTTTTGGGGGIIIQQQQQQQQQQQQQQQQITTOOHHKK",
    ".KKHTTIIGTTTTTTTIGGGIIIQQQQQWWWWQQQQQQQQITTTOHHKK",
    ".KKHTTIIGGTTTTIIIIIIIIIQQQQQQQQQQQQQQQQQITTTOHHKK",
    ".KKHTTIIGGTTIIIIIIIIIIQQQQQQQQWWWWWQQQQQITTTOHHKK",
    ".KKHTTIIIIIIIIIIIIIIQQQQQQQQQQQUUUUUUUUUITTTOHHKK",
    ".KKHTTIIIIIIIQQQQQQQQQQQQQQUUUUUUUUUUUUIITTTOHHKK",
    ".KKHTTIIIIIIUUUQQQQQQQQUUUUUIIIIUUUUUIIIITTTOHHKK",
    ".KKHTTIUIIIUUUUUUUUUUUUUITTTTIIIIIIIIIIIITTTOHHKK",
    ".KKHTTIIIIIIIIIIIIIIIIIIITTTTIIIIIIITTTTTTTTOHHKK",
    ".KKHTTIIIIIIIIIIIIIIIIIIIIIITTOOOOOOOOTTTTTTOHHKK",
    ".KKHTTIIIIIIIIIIIIIIOOOTTTOOOOOOHHHHHOOOOOOOOHHKK",
    ".KKHOOOTTIIIIIITTTTTOOOOOOOHHHHHKKKKKHHHHHOOOHHKK",
    ".KKHOOOOOOOOOTTTTTOOOOHHHHKKKKKKKKKKKKKKKKKHHHHKK",
    ".KKHHHHHHOOOOOOOOHHHKKKKKKKKKKKKK...KKKKKKKKKKKKK",
    ".KKKKKKHHHHHHHKKKKKKKKKKKKK...............KKKKKK.",
    "..KKKKKKKKKKKKKKKKKKK............................",
    "......KKKKKKKKK.................................."
  ] };

  const rolls = { x: 7, y: 10, rows: [
    ".............................................KKKKKKKK...",
    "...KKKKKKKK.................................KKKKKKKKKK..",
    "..KKKKKKKKKK...............................KKKTYYYTTKKK.",
    ".KKKTYYYTTKKK.............................KKKYYHHHHYTKKK",
    "KKKYYHHHHYTKKK............................KKYWWOOOOHYTKK",
    "KKYWWOOOOHYTKK............................KKYWWIIIOHYTKK",
    "KKYWWIIIOHYTKK............................KKYYHIIIHHYTKK",
    "KKYYHIIIHHYTKK............................KKHYYHHHHYTHKK",
    "KKHYYHHHHYTHKK............................KKHHTYYYTTHHKK",
    "KKHHTYYYTTHHKK............................KKOHHHHHHHHHKK",
    "KKOHHHHHHHHHKK............................KKOTWWIITTOHKK",
    "KKOTWWIITTOHKK............................KKOTWWIITTOHKK",
    "KKOTWWIITTOHKK............................KKOTWWIITTOHKK",
    "KKOTWWIITTOHKK............................KKOTWWIITTOHKK",
    "KKOTWWIITTOHKK............................KKOTWWIITTOHKK",
    "KKOTWWIITTOHKK............................KKOTWWIITTOHKK",
    "KKOTWWIITTOHKK............................KKOTWWIITTOHKK",
    "KKOTWWIITTOHKK............................KKOTWWIITTOHKK",
    "KKOTWWIITTOHKK............................KKOTWWIITTOHKK",
    "KKOTWWIITTOHKK............................KKOTWWIITTOHKK",
    "KKOTWWIITTOHKK............................KKOTIIIITTOHKK",
    "KKOTIIIITTOHKK............................KKOTIIIITTOHKK",
    "KKOTIIIITTOHKK............................KKOTIIIITTOHKK",
    "KKOTIIIITTOHKK............................KKOTIIIITTOHKK",
    "KKOTIIIITTOHKK............................KKOTIIIITTOHKK",
    "KKOTIIIITTOHKK............................KKOTTTTITTOHKK",
    "KKOTTTTITTOHKK............................KKOTTTTITTOHKK",
    "KKOTTTTITTOHKK............................KKOTIIIITTOHKK",
    "KKOTIIIITTOHKK............................KKOTIIIITTOHKK",
    "KKOTIIIITTOHKK............................KKOTIIIITTOHKK",
    "KKOTIIIITTOHKK............................KKOTIIIITTOHKK",
    "KKOTIIIITTOHKK............................KKOTIIIITTOHKK",
    "KKOTIIIITTOHKK............................KKOTIIIITTOHKK",
    "KKOTIIIITTOHKK............................KKOTIIIITTOHKK",
    "KKOTIIIITTOHKK............................KKOTIIIITTOHKK",
    "KKOTIIIITTOHKK............................KKOTIIIITTOHKK",
    "KKOTIIIITTOHKK............................KKOTIIIITTOHKK",
    "KKOTIIIITTOHKK............................KKOTIIIITTOHKK",
    "KKOTIIIITTOHKK............................KKOTIIIITTOHKK",
    "KKOTIIIITTOHKK............................KKOTGGGGTTOHKK",
    "KKOTGGGGTTOHKK............................KKOTIIIITTOHKK",
    "KKOTIIIITTOHKK............................KKOTIIIITTOHKK",
    "KKOTIIIITTOHKK............................KKOTIIIITTTHKK",
    "KKOTIIIITTTHKK............................KKOTIIIITTTOKK",
    "KKOTIIIITTTOKK............................KKOTTTTTTTOKKK",
    "KKOTTTTTTTOKKK............................KKKOOOOOOOOKK.",
    "KKKOOOOOOOOKK..............................KKKOOOOOOKKK.",
    ".KKKOOOOOOKKK...............................KKKKKKKKKK..",
    "..KKKKKKKKKK.................................KKKKKKKK...",
    "...KKKKKKKK............................................."
  ] };

  const target = { x: 38, y: 23, rows: [
    ".KKK....KKK.",
    "KPPMK..KRRMK",
    "KPPRMKKRRRMK",
    "KMRRRMRRRMMK",
    ".KMRRRRRMMK.",
    "..KMRRRMMK..",
    "..KRRRRRMK..",
    ".KRRRMRRRMK.",
    "KRRRMMMRRRMK",
    "KRRMMKKMRRMK",
    "KMMMK..KMMMK",
    ".KKK....KKK."
  ] };

  const start = { x: 21, y: 40, rows: [
    ".DDD.",
    "DRWRD",
    "DRRRD",
    "DRRRD",
    ".DDD."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = (frame + 24) % 48;
    paint(map);
    paint(rolls);
    paint(start);
    const path = [[18,27],[17,23],[19,19],[23,20],[25,24],[27,28],[31,28],[33,24]];
    const count = Math.min(path.length, Math.floor(t / 3));
    for (let i = 0; i < count; i++) {
      const [x, y] = path[i];
      ctx.fillStyle = palette.D;
      ctx.fillRect(x + 7, y + 11, i === 3 || i === 5 ? 3 : 2, 2);
    }
    paint(target, -2, -1);
    return canvas;
  };
})();
return maproll_16bit;
},
function(){
const bakery_16bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 72;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", S: "#8893b6", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", R: "#f35c37", E: "#9e372a", M: "#702132",
    P: "#ffb679", G: "#ffbf2f", Y: "#fff28a", O: "#bd642e",
    H: "#603123", J: "#9c4c29", T: "#e28f48", V: "#be4731",
    U: "#75d6ef", N: "#35739c", I: "#ffe6b5", F: "#f97816",
    Z: "#ff912d"
  };

  const shop = { x: 10, y: 22, rows: [
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK",
    "KKHHHIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIHHHKK",
    "KKHHHIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIHHHKK",
    "KKHHHIIIIIIIIIIIIIIIIIIIIIHHHIIIIIIIIIIIIIIIIIHHHKK",
    "KKHHHIIIIIIIIIIIIIIIIIIIIIHJHIIIIIIIIIIIIIIIIIHHHKK",
    "KKHHHIIIIIIIIIIIIIIIIIIIIIHJHIIIIIIIIIIIIIIIIIHHHKK",
    "KKHHHIIIIIIIIIIIIIIIIIIIIIHJHIIIIIIIIIIIIIIIIIHHHKK",
    "KKHHHIIIIIIIIIIIIIIIIIIIIIHJHIIIIIIIIIIIIIIIIIHHHKK",
    "KKHHHIIIIIIIIIIIIIIIIIIIIIHJHIIIIIIIIIIIIIIIIIHHHKK",
    "KKHHHIIIIIIIIIIIIIIIIIIIIIHJHIIIIIIIIIIIIIIIIIHHHKK",
    "KKHHHIIIIIIIIIIIIIIIIIIIIIHJHIIIIIIIIIIIIIIIIIHHHKK",
    "KKHHHIIIIIIIIIIIIIIIIIIIIIHJHIIIIIIIIIIIIIIIIIHHHKK",
    "KKHOOIIIIIIIIIIIIIIIIIIIIIHJHIIIIIIIIIIIIIIIIIHHHKK",
    "KKHOOIIIIIIIIIIIIIIIIIIIIIHJHIIIIIIIIIIIIIIIIIHHHKK",
    "KKHOOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOHKK",
    "KKHOOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOHKK",
    "KKHOOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOHKK",
    "KKHOOTTKKKKKKKKKKKKKKKKKKKTTTTTTTTTTTTTTTTTTTTOOHKK",
    "KKHOOTTKHHHHHHHHHHHHHHHHHKTTTTTTTTKKKKKKKTTTTTOOHKK",
    "KKHOOIIKHUUUUUUHHUUUUUUUHKHJHIIIIKHJJJJJHKIIIIOOHKK",
    "KKHOOIIKHUCCCCUHHUUUUUUUHKHJHIIIKHHHHHHHHHKIIIOOHKK",
    "KKHOOIIKHUCCCCUHHUUUUUUUHKHJHIIKHJHCCUUNHJHKIIOOHKK",
    "KKHOOIIKHUCCUUUHHUUUUUUUHKHJHIIKJJHCCUUNHJJKIIOOHKK",
    "KKHOOIIKHUCCUUUHHUUUUUUUHKHJHIKKJJHUUUUNHJJKKIOOHKK",
    "KKHOOIIKHHHHHHHHHHHHHHHHHKHJHIKHJJHNNNNNHJJHKIOOHKK",
    "KKHOOIIKHNNNNNNHHNNNNNNNHKHJHIKHJJHNNNNNHJJHKIOOHKK",
    "KKHOOIIKHNGGGOGHHNGGGOGNHKHJHIKHJOHHHHHHHJJHKIOOHKK",
    "KKHOOIIKHGYYGOGGHGYYGOGGHKHJHIKHJOOOJJOOJJJHKIOOHKK",
    "KKHOOIIKHGYYGGGGHGYYGGGGHKHJHIKHJOOOJJOOJJJHKIOOHKK",
    "KKHOOIIKHOGGGGGONOGGGGGOHKHJHIKHJOOOJJOYYGHHKIOOHKK",
    "KKHOOIHTTTTTTTTTTTTTTTTTTOHJHIKHJOOOJJOYYGHHKIOOHKK",
    "KKHOOIHOOOOOOOOOOOOOOOOOOOHJHIKHJOOOJJOGGGHHKIOOHKK",
    "KKHOOPHHHHHHHHHHHHHHHHHHHHHPPPKHJOOOJJOHHHHHKVOOHKK",
    "KKHOOVVVVVVHVVVVVVHVVVVVVHVVVVKHJOOOJJOOJJJHKVOOHKK",
    "KKHOOVVVVVVHVVVVVVHVVVVVVHVVVVKHJOOOJJOOJJJHKVOOHKK",
    "KKHOOTTTTTTTTTVHTTTTTVHTTTTTVHKHJOOOJJOOJJJHKTOOHKK",
    "KKHOOVVVVVVVVVVHVVVVVVHVVVVVVHKHJOOOJJOOJJJHKVOOHKK",
    "KKHOOVVVVVVVVVVHVVVVVVHVVVVVVHKHJOOOJJOOJJJHKVOOHKK",
    "KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHKHHHHHHHHHHHHHKHHHHKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK."
  ] };

  const roof = { x: 7, y: 8, rows: [
    "......................................KKKKKKKKKKKK.......",
    ".....................................KKKKKKKKKKKKKK......",
    "..................KKKKKKKKKKKKKKKKKKKKKJPPPPPPPPJKK......",
    "...............KKKKKKKKKKKKKKKKKKKKKKKKJPPPPPPPPJKK......",
    "............KKKKKKKMVVVVVVVVVVVVVVVVVKKJJJJJJJJJJKK......",
    "..........KKKKKKMVVRPPPRRRRRRRRRRVVVVVVJJJJJJJJJJKK......",
    ".........KKKKVVRPPPPRRRRRRRRRRRRRRVVVVVVVMTTTTTHKKK......",
    "........KKKVRPPPRRRRRRRRRRRRRRRRRRRVVVVVVVVMTTTHKK.......",
    "........KKVRRRRRRRRRRRRRRRRRRRRRRRRVVVVVVVVVVMVHKK.......",
    ".......KKKRRRRRRRRRRRRRRRRRRRRRRRRRRVVVVVVVVVVVHKK.......",
    "......KKKVREEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEVVVKK.......",
    ".....KKKVRRRRRRRRRRRRRRRRRRRRRRRRRRRRRVVVVVVVVVVKKK......",
    ".....KKVRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRVVVVVVVVVVKKK.....",
    "....KKKRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRVVVVVVVVVMKKK....",
    "...KKKREEMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMVVVMKKK...",
    "..KKKVRRMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRVVVVMVVVMKKK..",
    "..KKVRRRMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRVVVVMVVMMKK..",
    ".KKKRRRMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRVVVMVVVMKKK.",
    "KKKVVVMVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMVVMMKKK",
    "KKMVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMMKK",
    "KKMHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHMKK",
    "KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK",
    ".KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK.",
    ".KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK.",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.."
  ] };

  const awning = { x: 9, y: 28, rows: [
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "KKOOOOOOOSSSSSSSOOOOOOOSSSSSSSOOOOOOOSSSSSSSOOOOOOOKK",
    "KKFZZZZZZCWWWWWWFZZZZZZCWWWWWWFZZZZZZCWWWWWWFZZZZZZKK",
    "KKFZZZZZZCWWWWWWFZZZZZZCWWWWWWFZZZZZZCWWWWWWFZZZZZZKK",
    "KKFZZZZZZCWWWWWWFZZZZZZCWWWWWWFZZZZZZCWWWWWWFZZZZZZKK",
    "KKFZZZZZZCWWWWWWFZZZZZZCWWWWWWFZZZZZZCWWWWWWFZZZZZZKK",
    "KKFZZZZZZCWWWWWWFZZZZZZCWWWWWWFZZZZZZCWWWWWWFZZZZZZKK",
    "KKFGGGGGFCIIIIICFGGGGGFCIIIIICFGGGGGFCIIIIICFGGGGGFKK",
    "KKFGGGGGFCIIIIICFGGGGGFCIIIIICFGGGGGFCIIIIICFGGGGGFKK",
    "KKOTTTTTOSAAAAASOTTTTTOSAAAAASOTTTTTOSAAAAASOTTTTTOKK",
    "KKKOOOOOOKSSSSSSKOOOOOOKSSSSSSKOOOOOOKSSSSSSKOOOOOOKK",
    ".KKOOOOOKKSSSSSKKOOOOOKKSSSSSKKOOOOOKKSSSSSKKOOOOOKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.."
  ] };

  const sign = { x: 17, y: 14, rows: [
    "............KKKKKKKKKKKKKKKKKKK.....",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKK....",
    "....KKKKKKKKKHHHHHHHHHHHHHHHHHKKKK..",
    "...KKKKKHHHHHHOOGGGGGGGGGGGGGGHKKKK.",
    "..KKKHHHHHOYYGGGGYYGGGGYYGYYYGGOHKKK",
    "..KKHHHOOOOYYYGOOYYYGOOYYYYYYGGOOHKK",
    ".KKKHHOGGOOOYYGOOOYYGOOOYYGGGGGGOHKK",
    "KKKHOYYYYGOOYYYGOOYYYGOOYYYGGGGOOHKK",
    "KKHOGYYYYGGOOYYGGOOYYGGOOYYGGGOOHHKK",
    "KKHOGGGGGGGOOOGGGOOOGGGOOOGGGOOOHHKK",
    "KKHOGGGGGGGGOOGGGGOOGGGGOOOOOOHHHKKK",
    "KKHHOOGGGGGGGGOOOOOOOOOOOOOHHHHKKKK.",
    "KKKKHHOOOOOOOOOOHHHHHHHHHHHHHKKKKK..",
    ".KKKKKKHHHHHHHHHHHHKKKKKKKKKKKKK....",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    "......KKKKKKKKKKKKKK................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    paint(shop);
    paint(roof);
    const t = frame % 32 * Math.PI / 16;
    const sway = Math.round(2 * Math.sin(t));
    const y = Math.round(Math.abs(Math.sin(t)));
    for (const x of [24, 42]) {
      for (let j = 0; j < 6; j++) {
        const dx = Math.round(sway * j / 5);
        dot(x + dx, 12 + j, "K");
        dot(x + dx + 1, 12 + j, "H");
      }
    }
    paint(sign, sway, -y);
    paint(awning);
    return canvas;
  };
})();
return bakery_16bit;
},
function(){
const sunflower_16bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#3a1f2b", G: "#ffbd0d", Y: "#fff98a",
    O: "#cf6926", H: "#582627", V: "#145438", N: "#37983b",
    U: "#8bcc3f", L: "#d3f459", T: "#bb5013", F: "#f28d0a",
    Z: "#ffde1e", J: "#8b4022"
  };

  const stalk = { x: 12, y: 35, rows: [
    ".....................KKKKKKK......................",
    "....................KKKKKKKKK.....................",
    "....................KKVVVVVKK.....................",
    "....................KKVVVVVKK.....................",
    "....................KKVVVVVKK.....................",
    "....................KKVVVVVKK.....................",
    "....................KKVNNVVKK................KKKK.",
    "....................KKKNNVVKK...........KKKKKKKKKK",
    ".KKKKKKKKKKKKKK......KKNNVVKK.......KKKKKKKKKKVVKK",
    "KKKKKKKKKKKKKKKKKK...KKNNNVKK......KKKKKKVVVVNNVKK",
    "KKVUUUUUUUUUVVKKKKKKKKKVNNVKK....KKKKVVUUUUUUUNKKK",
    "KKKVUULLLLLLUUUUVKKKKKKVUNVKKK..KKKKVUULLUUUUNVKK.",
    ".KKVVUUVVLLLLLUUUUVKKKKVUNVVKKKKKKVVULLLLUUVNNVKK.",
    ".KKKVVUUUVVUUUUUUUUVKKKVUNNVKKKKKVULLLVLUVVNNVVKK.",
    "..KKVVVUUUUVVUUUUUUUVKKVUNNVKKKKVUULLLVVVUNNNVKKK.",
    "..KKKVVNNNNNNVVUUUUUUVKKVUNVKKKKNUUUNVVNNNNNVVKK..",
    "...KKVVVNNNNNVNVVNNUUUVKVUNVKKKVUUUNVVVVNNNNVKKK..",
    "...KKKVVVNNNVNNNNVVNNNNVVUNVVKKNUNNVNNNNNNNVKKK...",
    "....KKVVVVNNNNNNNNVVVNNVVUNNVKVUNNVNNNNNNVVVKK....",
    "....KKKVVVVVVNNNNVNNNVNNVVNNVKNNVVNNNNNNVVVKKK....",
    ".....KKKVVVVVVVVVVVVVVVVVVNNVVNVNNNNNNVVVVKKK.....",
    "......KKKKVVVVVVVVVVVVVVVVNNVNVVVVVVVVVVKKKK......",
    ".......KKKKKVVVVVVVVVVVKKNNVVVVVVVVVVVKKKKK.......",
    ".........KKKKKKKKKKKKKKKKNNVVVVVKKKKKKKKK.........",
    "...........KKKKKKKKKKKKKVUNVVVKKKKKKKKK...........",
    "......................KKVUNVVKKKK.................",
    "......................KKVVVVKKK...................",
    "......................KKKKKKKK....................",
    ".......................KKKKKK....................."
  ] };

  const bloom = { x: 17, y: 7, rows: [
    "..................KKK..................",
    "................KKKKKKK................",
    "...........KKKKKKKKTKKKKKKKK...........",
    ".........KKKKKKKKTYZZTKKKKKKKK.........",
    "........KKKKTGTKKTYYZZTKTZTKKKK........",
    "........KKTZZGGFTYYYZZFFZZZGTKK........",
    ".....KKKKKTZZZGGTYYYFZFTZZZGTKKKKK.....",
    "....KKKKKKTZZZFGZYYZFZTTZZGGTKKKKKK....",
    "....KKTZFFFTZZFFFZZZFFTGGGFTFFFYTKKK...",
    "...KKKTZZZFFTGGFTHHHHHTGGFTZZYYYZTKK...",
    "...KKTYYZFZZTTGHHJJJDHHHFTFYYYYYZTKK...",
    "...KKKFYYYFFFHJJHHHHHJJDHHZZYYYZZTKK...",
    "...KKKFYYYZFHJHHHHHHHHHJDHHZZFFZFKKK...",
    ".KKKKKFFYZZHJHHHHHHHHHHHJDHHFFZFTKKKKK.",
    "KKKKGGGTZZZJHHHHHHHHHHHHHJDHFFTTZZZKKKK",
    "KKTTGGGFTTHJHHGOHHGOHHOJHJDDHTTZZZZGTKK",
    "KKKZZZZGFFHHHHOOHHOOHHJJHHDDHGGGZZZGTKK",
    ".KKTZZZZGHJHHHHHHHHHHHHHHHJDHHFFFGGTKKK",
    ".KKKTZTTTHJHHHHHGOHHOJHHOJJDDHTTTGTKKK.",
    "..KKKTTFFHJHHHHHOOHHJJHHJJJDDHFZTTKKK..",
    ".KKKTZZZFHDHHHHHHHHHHHHHHHDDDHZYYYTKKK.",
    ".KKTZZFFFHHJHHGOHHOJHHJDHJDDHHZZYYYTKKK",
    "KKKZYYYZZZHJHHOOHHJJHHDDHJDDHFZZYYYYTKK",
    "KKTTYYYYZZHDJHHHHHHHHHHHJDDDHFFFZZZZTKK",
    "KKKTYYYYYFTHDJHHOJHHJDHJDDDHTTZZZZZTKKK",
    ".KKKKFFZZTTHHDJJJJHHDDJDDDHHTTTTFFKKKK.",
    "..KKKKFGFFGGHHDDDJJJDDDDDHHFGGZZFKKKK..",
    "...KKKFGGZGGTHHDDDDDDDDDHHTFFZZZZTKK...",
    "...KKTGZZZZTFFFHHHDDDHHHZZFTFFZZZTKK...",
    "...KKKTZZZTTFFZZZHHHHHFFZZYZTGGGGTKK...",
    "....KKTZZFTFFZZZZFTGTTFFFZYYTFGGTKKK...",
    "....KKKKKKTZZYYYYTFGGTZZFYYYTKKKKKK....",
    ".....KKKKKTZZYYYFTFZZTTZZZYYTKKKKK.....",
    "........KKTZYYYFTGGZZZTFZZYYTKK........",
    "........KKKTZYFKKTGZZZTKFZZTKKK........",
    ".........KKKKKKKKTGGZTKKKKKKKK.........",
    "..........KKKKKKKKTTTKKKKKKKK..........",
    "................KKKKKKK................",
    ".................KKKKK................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const breeze = Math.sin(frame % 36 * Math.PI / 18);
    // 根元を残して、茎の上ほど大きくしなる。
    stalk.rows.forEach((row, j) => {
      const y = stalk.y + j + 3;
      const dx = Math.round(3 * breeze * Math.min(1, (64 - y) / 29));
      for (let i = 0; i < row.length; i++) dot(stalk.x + i + dx, y, row[i]);
    });
    paint(bloom, Math.round(3 * breeze), Math.round(breeze * breeze));
    return canvas;
  };
})();
return sunflower_16bit;
},
function(){
const lifebar_16bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453359", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", Q: "#271e3e",
    F: "#ff5356", N: "#1fd659", V: "#067f50", X: "#0cb854",
    U: "#70ff69", L: "#b4ff85", I: "#ecffca"
  };

  const casing = { x: 19, y: 27, rows: [
    "......................................KKKKKK...",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBCCCKKK.",
    "KKAAACCCCCCCCWWWWWWWWWCCCCCCCCCCCCCCCCACWWCAKKK",
    "KKAAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCABCAASBKK",
    "KKAAAAAKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBASSSBKK",
    "KKAAAAAKQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQKBSBBBSKK",
    "KKAAAAAKQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQKBBAAASKK",
    "KKAAAAAKDDDDDQDDDQDDDQDDDQDDDQDDDQDDDQKBBDDDAKK",
    "KKAAAAAKDDDDDQDDDQDDDQDDDQDDDQDDDQDDDQKBBOGHAKK",
    "KKAAAAAKDDDDDQDDDQDDDQDDDQDDDQDDDQDDDQKBBYGOAKK",
    "KKAAAAAKDDDDDQDDDQDDDQDDDQDDDQDDDQDDDQKBBGOHAKK",
    "KKAAAAAKDDDDDQDDDQDDDQDDDQDDDQDDDQDDDQKBBDDDAKK",
    "KKAAAAAKDDDDDQDDDQDDDQDDDQDDDQDDDQDDDQKBBAAASKK",
    "KKASSSSKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBSBBBSKK",
    "KKASSSSSSSSSAACCCCCCCCCAAAAAAAAAAAASSSABASSSBKK",
    "KKBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBCAASBKK",
    "KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSSBKKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBBBBBKKK.",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".....................................KKKKKKK..."
  ] };

  const cell = { x: 29, y: 33, rows: [
    "LLLU",
    "UUUN",
    "UIUN",
    "NNNX",
    "NNNX",
    "NNNX",
    "XXXV",
    "VVVV"
  ] };

  const heart = { x: 7, y: 24, rows: [
    ".....KKKKKK...KKKKKKK....",
    "....KKKKKKKK.KKKKKKKKK...",
    "...KKKEEEEKKKKKEEEEEKKK..",
    "..KKKEPPPFEKKKEFFFFEEKKK.",
    ".KKKEWWWPFFEKEFPPPPFEMKKK",
    "KKKEWWWPFFFFEFPPPFFFREMKK",
    "KKEFWWPFFFFFFFFFFFFRREMKK",
    "KKEFPPFFFFFFFFFFFFRRREMKK",
    "KKEFFFFFFFFFFFFFRRRRREMKK",
    "KKEFFFFFFFFFFFFRRRRRREMKK",
    "KKERFFFFFFFFFRRRRRRRREMKK",
    "KKEEFFFFFFRRRRRRRRRREEMKK",
    "KKMERRRRRRRRRRRRRRREEMMKK",
    "KKKEEPRRRRRRRRRRRREEEMKKK",
    ".KKMEEPRRRRRRRRRREERMMKK.",
    ".KKKMEEPRRRRRRRREERMMKKK.",
    "..KKKMMEPRRRRREEERMMKKK..",
    "...KKKMMEPRREEEERMMKKK...",
    "....KKKMMEEEEEERMMKKK....",
    ".....KKKMMMEEEMMMKKK.....",
    "......KKKMMMEMMMKKK......",
    ".......KKKMMMMMKKK.......",
    "........KKKMMMKKK........",
    ".........KKKMKKK.........",
    "..........KKKKK..........",
    "...........KKK..........."
  ] };

  const flash = { x: 9, y: 26, rows: [
    "..W..",
    "..W..",
    ".IWI.",
    "WWWWW",
    ".IWI.",
    "..W..",
    "..W.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const full = Math.min(7, 2 + Math.floor(t / 6));
    paint(casing);
    for (let i = 0; i < full; i++) paint(cell, 4 * i);
    // 回復したばかりの区画に光を置く。
    if (t >= 6 && t < 33 && t % 6 < 3) {
      paint(flash, 4 * full + 16, 6 - t % 6);
    }
    paint(heart, 0, t >= 30 && t < 34 ? -1 : 0);
    return canvas;
  };
})();
return lifebar_16bit;
},
function(){
const gift_16bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffef1", R: "#fd3649", E: "#cf1638",
    M: "#881934", P: "#ff9381", Y: "#fff28a", O: "#cb8043",
    H: "#85402b", J: "#cc732c", T: "#eab05e", I: "#ffda90",
    F: "#fff1c2"
  };

  const parcel = { x: 12, y: 30, rows: [
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "KKHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHKK",
    "KKHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHKK",
    "KKHYYYYYYYYYWWWWWWWWWWWWWWWWWWWWYYYYYYYYYHKK",
    "KKHHHHHHHHHHHHHHMMMMMMMMMMMMHHHHHHHHHHHHHHKK",
    "KKHTIFFFFFFFFFFFMEEEEEEEEEEMFFFFFFFFFIITTHKK",
    "KKHTIWWWWWWWWWFFMEEEEEEEEEEMFFFFFFFFFIITTHKK",
    "KKHTIWWWWWWWWWFFMRPPRRRRREEMFFFFFFFFFIITTHKK",
    "KKHTIWWFFFFFFFFFMRPPRRRRREEMFFFFFFFFFIITTHKK",
    "KKHTIWWFFFFFFFFFMRPPRRRRREEMFFFFFFFFFIITTHKK",
    "KKMERPPPPPPPPPPPMRPPRRRRREEMPPPPPPPPPREEEMKK",
    "KKMERPPPRRRRRRRRMRPPRRRRREEMRRRRRRRRRREEEMKK",
    "KKMERPPPRRRRRRRRMRPPRRRRREEMRRRRRRRRRREEEMKK",
    "KKMERRRRRRRRRRRRMRPPRRRRREEMRRRRRRRRRREEEMKK",
    "KKMERRRRRRRRRRRRMRPPRRRRREEMRRRRRRRRRREEEMKK",
    "KKMEEEEEEEEEEEEEMRPRRRRRREEMEEEEEEEEEEEEEMKK",
    "KKMMMMMMMMMMMMMMMRPRRRRRREEMMMMMMMMMMMMMMMKK",
    "KKHTIWWWWFFFFFFFMRPRRRRRREEMFFFFFFFFFIITTHKK",
    "KKHTIWWWWFFFFFFFMRPRRRRRREEMFFFFFFFFFIITTHKK",
    "KKHTIWWWWFFFFFFFMRPRRRRRREEMFFFFFFFFFIITTHKK",
    "KKHTIWWFFFFFFFFFMRPRRRRRREEMFFFFFFFFFIITTHKK",
    "KKHTIFFFFFFFFFFFMRPRRRRRREEMFFFFFFFFFIITTHKK",
    "KKHTIFFFFFFFFFFFMRPRRRRRREEMFFFFFFFFFIITTHKK",
    "KKHTIIIIIIIIIIIIMRPRRRRRREEMIIIIIIIIIIITTHKK",
    "KKHTIIIIIIIIIIIIMRRRRRRRREEMIIIIIIIIIIITTHKK",
    "KKHTTTTTTTTTTTTTMEEEEEEEEEEMTTTTTTTTTTTTTHKK",
    "KKHOOOOOOOOOOOOOMEEEEEEEEEEMOOOOOOOOOOOOOHKK",
    "KKHHHHHHHHHHHHHHMMMMMMMMMMMMHHHHHHHHHHHHHHKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK."
  ] };

  const lid = { x: 9, y: 19, rows: [
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".....KKKFEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEIKKK.....",
    "....KKKFEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEIKKK....",
    "...KKKFEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEIKKK...",
    "..KKKIEEEEEEEEEEEEEMEEEEEEEEEEMEEEEEEEEEEEEEIKKK..",
    ".KKKIFFFFFFFFFFFFFFMEEEEEEEEEEMFFFFFFFFFFFFIIIKKK.",
    "KKKIFFFFFFFFFFFFFFFMRRRRRRRREEMFFFFFFFFFFFFFIIIKKK",
    "KKTIWWWWWWWWWWWWWWWMPPPPPPPPPEMWWWWWWWWWWWWIIITTKK",
    "KKTIWWWWWWWWWWWWWWWMPPPPPPPPPEMWWWWWWWWWWWWIIITTKK",
    "KKTIWWWFFFFFFFFFFFFMRPPRRRRREEMFFFFFFFFFFFFIIITTKK",
    "KKTIWWWFFFFFFFFFFFFMRPPRRRRREEMFFFFFFFFFFFFIIITTKK",
    "KKTIWWWFFFFFFFFFFFFMRPPRRRRREEMFFFFFFFFFFFFIIITTKK",
    "KKTIFFFFFFFFFFFFFFFMRPPRRRRREEMFFFFFFFFFFFFIIITTKK",
    "KKTTTTTTTTTTTTTTTTTMEEEEEEEEEEMTTTTTTTTTTTTTTTTTKK",
    "KKOOOOOOOOOOOOOOOOOMMMMMMMMMMMMOOOOOOOOOOOOOOOOOKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK."
  ] };

  const streamers = { x: 18, y: 19, rows: [
    ".........KK.....................",
    ".......KKMMKKK..KKKKKK..........",
    ".....KKMMMRRRMKKMEEEMMKK........",
    "....KMMRPRRRRMMMKMEERREMKK......",
    "...KMMRPRRRRMMMK.KMERRRREMKK....",
    "...KMRPRRRRRMMK...KMMRRRRREMK...",
    "..KMRPRRRRRMKK.....KMMERRRREMK..",
    "..KMRRRRRRRMK.......KMEEERREMK..",
    ".KMRRRRRRRMK........KMMEEMMEEMK.",
    ".KMRRMMRRRMK.........KMEEMMMMMK.",
    "KMMMKKKMRMK..........KMEMMKKMMMK",
    ".KKK..KMMMK...........KMMK..KKK.",
    ".......KMK............KMK.......",
    "........K..............K........"
  ] };

  const leftLoop = { x: 12, y: 9, rows: [
    "....KKKKKKKK...........",
    "...KKKKKKKKKKK.........",
    "..KKKRRRREMKKKKK.......",
    ".KKKRWWWPRREMKKKK......",
    "KKKRWWPPPPPRREMKKK.....",
    "KKRRPPPPPPPPPREMKKK....",
    "KKRRPPPRRRRPPPREMKKK...",
    "KKRRRRRRMMMRRPPRRMKKK..",
    "KKRRRRMKKKKKMRRRRRMKKK.",
    "KKEERRKKKKKKKKMRRRRMKKK",
    "KKMEEMMMKKKKKKKMRREEMKK",
    "KKKMPPPMMMMMMMMMMEEEMKK",
    ".KKKRRRPPPRMMMMMMMEEMKK",
    "..KKKMRRRRRRREEEEEEEMKK",
    "...KKKKMMMRRRMMMMMMMMKK",
    "....KKKKKKKMMMMMMKKKKKK",
    "......KKKKKKKKKKKKKKKK.",
    "..........KKKKKKKK....."
  ] };

  const rightLoop = { x: 33, y: 9, rows: [
    "...........KKKKKKKK....",
    ".........KKKKKKKKKKK...",
    ".......KKKKKMERRRRKKK..",
    "......KKKKMERRPWWWRKKK.",
    ".....KKKMERRPPPPPWWRKKK",
    "....KKKMERPPPPPPPPPRRKK",
    "...KKKMERPPPRRRRPPPRRKK",
    "..KKKMRRPPRRMMMRRRRRRKK",
    ".KKKMRRRRRMKKKKKMRRRRKK",
    "KKKMRRRRMKKKKKKKKRREEKK",
    "KKMEERRMKKKKKKKMMMEEMKK",
    "KKMEEEMMMMMMMMMMPPPMKKK",
    "KKMEEMMMMMMMRPPPRRRKKK.",
    "KKMEEEEEEERRRRRRRMKKK..",
    "KKMMMMMMMMRRRMMMKKKK...",
    "KKKKKKMMMMMMKKKKKKK....",
    ".KKKKKKKKKKKKKKKK......",
    ".....KKKKKKKK.........."
  ] };

  const knot = { x: 28, y: 16, rows: [
    "...KKKKKK...",
    "..KMMMMMMK..",
    ".KMRRRRRRMK.",
    "KMRPPPRRREMK",
    "KMRPWRRRREMK",
    "KMRRRRRRREMK",
    "KMRRRRREEEMK",
    "KMREEEEEEMMK",
    ".KMMMMMMMMK.",
    "..KKKKKKKK.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const lift = [0, 0, 0, 1, 2, 3, 3, 2, 1, 0, 1, 1, 0][t] || 0;
    const spring = [0, 1, 1, 0, 0, -1, -1, -1, -1, 1, 1, 0, -1, 0][t] || 0;
    paint(parcel);
    paint(lid, 0, -lift);
    paint(streamers, 0, -lift);
    paint(leftLoop, spring, Math.min(0, spring) - lift);
    paint(rightLoop, -spring, Math.min(0, spring) - lift);
    paint(knot, 0, -lift);
    return canvas;
  };
})();
return gift_16bit;
},
function(){
const cloudsync_16bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 72;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", A: "#80c1f4", C: "#b9f2ff", W: "#fffefd",
    V: "#1d428e", N: "#1d79db", U: "#2aa9fc", L: "#63d5ff"
  };

  const cloud = { x: 7, y: 10, rows: [
    ".......................KKKKKKKKK..........................",
    "....................KKKKKKKKKKKKKK........................",
    "..................KKKKKKCCCCCCCKKKKK......................",
    ".................KKKKLCCCCCCCCCCCKKKKK....................",
    "................KKKLLCCCCCCCCCCCCCUKKKK...................",
    "...............KKKLCCCWWWWWCCCCCCCCCUKKK..................",
    "..............KKKLCCCWWWWWWCCCCCCCCCCUKKK.................",
    ".............KKKLCCCWWWCCCCCCCCCCCCCCCUKKK................",
    "............KKKLCCWWWWCCCCCLLLLLCCCCCCUUKK................",
    "............KKLCCWWWWCCLLLLLLLLLLLLLCCCUKKKK..............",
    "...........KKKCCCWWCCCLLLLLLLLLLLLLLLLLUUKKKK.............",
    ".........KKKKUCCCCCCCLLLLLLLLLLLLLLLLLLUUUUKKKKKK.........",
    ".......KKKKKKLCCCCCCLLLLLLLLLLLLLLLLLLLUUULUKKKKKK........",
    ".....KKKKKUUUCCCCCCLLLLLLLLLLLLLLLLLLLLLLLWWWCCUKKKK......",
    "....KKKKULCCCCCCCCCLLLLLLLLLLLLLLLLLLLLLCCWWWCCCUKKKK.....",
    "...KKKULLCCCCCCCCCLLLLLLLLLLLLLLLLLLLLLLLCCCCCCCCUUKK.....",
    "..KKKULCWWWWCCCCCCCLLLLLLLLLLLLLLLLLLLLLLCCLLLLCCCUKKK....",
    "..KKULCCWWWWLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUKK....",
    ".KKKLLCWWCLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUKKK...",
    "KKKULCCWWLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUNKKK..",
    "KKUULCCCLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUNKK..",
    "KKULCCCCLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUUKKK.",
    "KKUUCCCLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUUUNKK.",
    "KKUULCCLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUUUUUNKKK",
    "KKUULLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUUUUUUUUUUUUNNKK",
    "KKNUULLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUUUUUUUUUUUNNKK",
    "KKNNUULLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUUUUUUUUUUUUUNNKK",
    "KKKNUUULLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUUUUUUUUUUUUUUUNNKK",
    ".KKNNUUUULLLLLLLLLLLLLLLLLLLLLLLLLUUUUUUUUUUUUUUUUUUUNNNKK",
    ".KKNNNUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNNUUNNNKKK",
    ".KKKNNNNUUULLLUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNNNNNNNKK.",
    "..KKKNNNNNUUUUUUUNNNNNNNNNNNNNNNNNNNNNNNNNUUUUUNNNNNNNKKK.",
    "...KKKNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNKK..",
    "....KKKVVVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVVVKKK..",
    ".....KKKVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVKKK...",
    "......KKKKVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVKKKK....",
    ".......KKKKKKKVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVKKKKKKK.....",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    ".............KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..........."
  ] };

  const large = { x: 22, y: 30, rows: [
    "............KKKK............",
    "...........KKKKKK...........",
    "..........KKKCAKKK..........",
    ".........KKKWWCAKKK.........",
    "........KKKWWWWCAKKK........",
    ".......KKKWWWWWWCAKKK.......",
    "......KKKWWWWWWWWCAKKK......",
    ".....KKKWWWWWWWWWWCAKKK.....",
    "....KKKWWWWWWWWWWWWCAKKK....",
    "...KKKWWWWWWWWWWWWWWCAKKK...",
    "..KKKWWWWWWWWWWWWWWWWCAKKK..",
    ".KKKWWWWWWWWWWWWWWWWWWCAKKK.",
    "KKKWWWWWWWWWWWWWWWWWWWWCAKKK",
    "KKWWWWWWWWWWWWWWWWWWWWWWCAKK",
    "KKCCCCCCCCCCCCCCCCCCCCCCCAKK",
    "KKAAAAAAAAAAAAAAAAAAAAAAAAKK",
    "KKKKKKKKKWWWWWWWWCAKKKKKKKKK",
    ".KKKKKKKKWWWWWWWWCAKKKKKKKK.",
    ".......KKWWWWWWWWCAKK.......",
    ".......KKWWWWWWWWCAKK.......",
    ".......KKWWWWWWWWCAKK.......",
    ".......KKWWWWWWWWCAKK.......",
    ".......KKWWWWWWWWCAKK.......",
    ".......KKWWWWWWWWCAKK.......",
    ".......KKWWWWWWWWCAKK.......",
    ".......KKWWWWWWWWCAKK.......",
    ".......KKWWWWWWWWCAKK.......",
    ".......KKWWWWWWWWCAKK.......",
    ".......KKCCCCCCCCCAKK.......",
    ".......KKAAAAAAAAAAKK.......",
    ".......KKKKKKKKKKKKKK.......",
    "........KKKKKKKKKKKK........"
  ] };

  const medium = { x: 24, y: 32, rows: [
    "..........KKKK..........",
    ".........KKKKKK.........",
    "........KKKCAKKK........",
    ".......KKKWWCAKKK.......",
    "......KKKWWWWCAKKK......",
    ".....KKKWWWWWWCAKKK.....",
    "....KKKWWWWWWWWCAKKK....",
    "...KKKWWWWWWWWWWCAKKK...",
    "..KKKWWWWWWWWWWWWCAKKK..",
    ".KKKWWWWWWWWWWWWWWCAKKK.",
    "KKKWWWWWWWWWWWWWWWWCAKKK",
    "KKWWWWWWWWWWWWWWWWWWCAKK",
    "KKCCCCCCCCCCCCCCCCCCCAKK",
    "KKAAAAAAAAAAAAAAAAAAAAKK",
    "KKKKKKKKWWWWWWCAKKKKKKKK",
    ".KKKKKKKWWWWWWCAKKKKKKK.",
    "......KKWWWWWWCAKK......",
    "......KKWWWWWWCAKK......",
    "......KKWWWWWWCAKK......",
    "......KKWWWWWWCAKK......",
    "......KKWWWWWWCAKK......",
    "......KKWWWWWWCAKK......",
    "......KKWWWWWWCAKK......",
    "......KKWWWWWWCAKK......",
    "......KKCCCCCCCAKK......",
    "......KKAAAAAAAAKK......",
    "......KKKKKKKKKKKK......",
    ".......KKKKKKKKKK......."
  ] };

  const small = { x: 26, y: 34, rows: [
    "........KKKK........",
    ".......KKKKKK.......",
    "......KKKCAKKK......",
    ".....KKKWWCAKKK.....",
    "....KKKWWWWCAKKK....",
    "...KKKWWWWWWCAKKK...",
    "..KKKWWWWWWWWCAKKK..",
    ".KKKWWWWWWWWWWCAKKK.",
    "KKKWWWWWWWWWWWWCAKKK",
    "KKWWWWWWWWWWWWWWCAKK",
    "KKCCCCCCCCCCCCCCCAKK",
    "KKAAAAAAAAAAAAAAAAKK",
    "KKKKKKKWWWWCAKKKKKKK",
    ".KKKKKKWWWWCAKKKKKK.",
    ".....KKWWWWCAKK.....",
    ".....KKWWWWCAKK.....",
    ".....KKWWWWCAKK.....",
    ".....KKWWWWCAKK.....",
    ".....KKWWWWCAKK.....",
    ".....KKWWWWCAKK.....",
    ".....KKCCCCCAKK.....",
    ".....KKAAAAAAKK.....",
    ".....KKKKKKKKKK.....",
    "......KKKKKKKK......"
  ] };

  const mini = { x: 28, y: 37, rows: [
    "......KKKK......",
    ".....KKKKKK.....",
    "....KKKWAKKK....",
    "...KKKWWWAKKK...",
    "..KKKWWWWWAKKK..",
    ".KKKWWWWWWWAKKK.",
    "KKKWWWWWWWWWAKKK",
    "KKWWWWWWWWWWWAKK",
    "KKAAAAAAAAAAAAKK",
    "KKKKKKWWWAKKKKKK",
    ".KKKKKWWWAKKKKK.",
    "....KKWWWAKK....",
    "....KKWWWAKK....",
    "....KKWWWAKK....",
    "....KKWWWAKK....",
    "....KKAAAAKK....",
    "....KKKKKKKK....",
    ".....KKKKKK....."
  ] };

  const tiny = { x: 30, y: 39, rows: [
    "....KKKK....",
    "...KKKKKK...",
    "..KKKWAKKK..",
    ".KKKWWWAKKK.",
    "KKKWWWWWAKKK",
    "KKWWWWWWWAKK",
    "KKAAAAAAAAKK",
    "KKKKWWWAKKKK",
    ".KKKWWWAKKK.",
    "..KKWWWAKK..",
    "..KKWWWAKK..",
    "..KKAAAAKK..",
    "..KKKKKKKK..",
    "...KKKKKK..."
  ] };

  const shine = { x: 32, y: 25, rows: [
    "...W...",
    "...W...",
    "..CWC..",
    ".WWWWW.",
    "WWWWWWW",
    "..CWC..",
    "...W...",
    "...W..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    paint(cloud);
    const t = frame % 36;
    // 雲の中で矢印が光に変わり、次の矢印が下から現れる。
    if (t < 11) {
      paint(large, 0, [0, 0, 0, 0, -1, -2, -3, -5, -7, -9, -11][t]);
    } else if (t < 17) {
      paint([medium, medium, small, mini, mini, tiny][t - 11], 0, -t - 1);
    } else if (t <= 20) {
      paint(shine, 0, 17 - t);
    } else if (t >= 24) {
      const entry = [tiny, mini, mini, small, small, medium, medium];
      paint(entry[t - 24] || large, 0, Math.max(0, 31 - t) * 2);
    }
    return canvas;
  };
})();
return cloudsync_16bit;
}
]);
