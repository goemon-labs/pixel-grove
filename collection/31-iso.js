window.pixelBatch("31-iso",[
function(){
const ranger_iso = (() => {
  // 森の弓使い　28コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", S: "#8893b6", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", P: "#ff9381", G: "#ffbf2f", Y: "#fff28a",
    O: "#cf792a", H: "#562923", s: "#7182a5", v: "#984229",
    o: "#ee9627", y: "#fff8bb", V: "#143933", N: "#1b6746",
    U: "#36a95d", L: "#83d978", l: "#cef58a", F: "#f19c68",
    I: "#ffdaac", J: "#8d4627", k: "#b56b42", n: "#257c51"
  };
  const cape = { x: -1, y: 28, rows: [
    ".........................K............",
    "........................KVK...........",
    "......................KKVVVK..........",
    ".....................KVVVVVVK.........",
    "....................KVNNVVVVVK........",
    "...................KVNNNNNVVVVKK......",
    ".................KKNNNNUUUNNNVVVK.....",
    "................KVNUUUUUUNNNNNNVVK....",
    "...............KVUUUUUUUNNNNNNNNNVK...",
    "..............KVUUUUUUUUNNNNNNNNVVVK..",
    "............KKNUULLUUUUNNNNNNNNVVVVVK.",
    "...........KVULLLUUUUUNNNNNNNNVVVVVVVK",
    "..........KVULUUUUUUUNNNnNNNNVVVVVVVK.",
    "........KKNLLUUUUUUNNNNnNNNNVVVVVVVK..",
    ".......KVULUUUUUUNNNNNnNNNVVVVVVVVK...",
    "......KVULUUUUUUNNNNNnNNNVVVVVVVVVK...",
    ".....KVNUUUUUUNNNNNNnNNNVVVVVVVVVK....",
    ".....KVUUUUUNNNNNNnnNNNVVVVVVVVVK.....",
    "....KVNUUUUNNNNNNnNNNNVVVVVVVVVK......",
    "....KVUUUUNNNNNNnNNNNVVVVVVVVVK.......",
    "...KVNUUUNNNNNNnNNNNVVVVVVVVVK........",
    "...KNUUNNNNNNNnNNNNVVVVVVVVVK.........",
    "..KVNUNNNNVVVNNNNNVVVVVVVVVK..........",
    "..KNUNNNVVVVVVVNNVVVVVVVVVVK..........",
    ".KVNNNVVVVVVVVVVVVVVVVVVVVK...........",
    ".KNNVVVVVKKKVVVVVVVVVVVVVK............",
    "KVVVKKKKK...KKVVVVVVVVVVK.............",
    ".KKK..........KKVVVVKKKK..............",
    "................KKKK.................."
  ] };
  const quiver = { x: -1, y: 20, rows: [
    "......KK.....................",
    ".....KAAKKK..................",
    ".....KAWWAAKK................",
    "......KCWWWAAK...............",
    "......KsCWWWWAK..............",
    ".KK...KAsCWWWWK..............",
    "KAAKKKKAAsCWWWAK.............",
    "KAWWAAKKAAsCWWWAK............",
    ".KCWWWAAKAAsAWWAKK...........",
    ".KsCWWWWAKAsCAWKKGK..........",
    ".KAsCWWWWKAAsCKGGGGK.........",
    ".KAAsCWWWAKAKKGGGGOK.........",
    "..KAAsCWWWKKYGGGGOOK.........",
    "..KAAAsAWKYYGGGOOOHK.........",
    "...KAAsKKYGGGGOOHHHHK........",
    "....KAKYYGGGOOOJHHHHHK.......",
    ".....KYGGGOOOJJJJHHHHK.......",
    "....KGGGGOOJJJJJJHHHHHK......",
    "....KOGOOOJJJJJJJJHHHHHK.....",
    "....KOOOJJkJJJJJJJHHHHHK.....",
    ".....KKKKJJkJJJJJJJHHHHHK....",
    ".........KJJkJJJJJJHHHHHHK...",
    "..........KJJkJJJJJJHHHHHK...",
    "...........KJkJJJJJJHHHHHHK..",
    "...........KJJkJJJJHHHHHHHHK.",
    "............KJJkJJHHHHHHHHHK.",
    ".............KJJJHHHHHHHHHHHK",
    "..............KJHHHHHHHHHHHK.",
    "...............KHHHHHHHHHKK..",
    "................KHHHHHHHK....",
    ".................KHHHHKK.....",
    "..................KHKK.......",
    "...................K........."
  ] };
  const body = { x: 12, y: 26, rows: [
    "................KKKKKKKKK................",
    "......KKKKKKKKKKVVVVVVVVVK...............",
    ".....KVVVVVVVVVVVVVVVVVVVVK..............",
    ".....KVVVVVVVVVVVVVVVVVVVVVK.............",
    "....KVVVNNNNNVVVVVVVVVVVVVVVK............",
    "....KVVVNNNNNNNNNNNNNVVVVVVVVK...........",
    "...KVVVVNNNNNNNNNNNNNNNNNNVVVVK....KKK...",
    "...KVVVUHNNNNNNNNNNNNNNNNNVVVVVKKKKVVVK..",
    "..KVLLLLUUUNNNNNNNNNNNNNNNVVVVVVVVHHHGGK.",
    "..KLLLLLLUUUNNNNNNNNNNGNNVVVVLLLLLHHHGGK.",
    ".KULLLLLLUUUNONNNNNNYYYGOVVVVUUUUUHHHGGK.",
    ".KLLLLLLLUUUNHONNNNNYYYGGVVVVUUUUUHHHGGK.",
    "KVULLLLUUUUUNHHONNNGYYYGOHVVVVVVVVHHHGGVK",
    "KUULUUUUUUUUNVHHOONNGGGOOVVVVVVVVVHHHGGVK",
    ".KUUUUUUUUUNNUHHHHONOOOHHVVVVVVVVVVVVVKK.",
    ".KUUUUUUUUNNVUUUHHHONNHNNVVVVVVVVVVVKK...",
    ".KGYYYYGGGGVVUUUUHHHHNNNNNHHHHVVVVKK.....",
    ".KGGGGGGGGGVUUUUUUHHHHGHHHHHHHVVKK.......",
    ".KHHHHIHHHHkkkkHUUGYGGGHHHHHHHVK.........",
    ".KHHIIIIIHHHHHHkkHGGHHGHHHHHVVKK.........",
    ".KHIIIIFIFHHHHHHHHGGHHGHNNNNNVKHK........",
    ".KFIIIIIFFJUUUHHHHOGGGONNNNNVVKHHKK......",
    "..KFIIFFFJUUUUUUNNNNNNNNNNVGGKHHHHHK.....",
    "...KFFFFJUUUUUUUNNNNNNNNVGGVVKkvvvHHK....",
    "...KVGJNNNUUUUUNNNNNNNVGGVVVKvvvvvvHK....",
    "...KVVVGGGGNNNNNNNNNVGGVVVKKvvvvvvHHK....",
    "....KKKVVVVGGGGNNNVGGVVVKKHHHvHHHHHHK....",
    ".....KvKKKKVVVVGGGGVVVKKHHHHHHHHHHKK.....",
    ".....KHHHHHKKKKKVVVVKKKKKKHHHHHHKK.......",
    ".....KHHHHHHHvHHKKKK......KKKKKK.........",
    ".....KHHHvvkkkkvvvHHK....................",
    ".....KHHvvvvvvvvvvvHK....................",
    ".....KHHHvvvvvvvvvHHK....................",
    ".....KHHHHHHHvHHHHHHK....................",
    ".....KHHHHHHHHHHHHKK.....................",
    "......KKKKHHHHHHKK.......................",
    "..........KKKKKK........................."
  ] };
  const hood = { x: 5, y: 3, rows: [
    "...................KKKKKK...................",
    "................KKKVVVVVVKKKKK..............",
    "............KKKKVVVVVVNNNNVVVVKK............",
    "..........KKVVVVNNNNNNNUUUUNNVVVK...........",
    ".........KVVVNNNNUUUUUUUUUUUUNNNVKK.........",
    "........KVVVNNUUUUUllLLUUUUUUUUUNNVKK.......",
    ".......KVVNNUUULlllUUUUUUUUUUUUUUUNVVK......",
    "......KVVNNUULLUUUUUUUUUUUUUUUUUUUUNVVK.....",
    ".....KVVNNUULUUUUUUUUUUUUUUUUUUUUUUUNVVK....",
    "....KVNNUULLUUUUUUUUUUUUUUUUUUUUKKUUUVVK....",
    "...KVNNUULUUUUUUUUUUUUUUUUUUUKKKKOOKNNVVK...",
    "...KVNNUUUUUUUUUUUUUUUUUUUKKKKKOOGGOKKNVK...",
    "...KVNNUUUUUUUUUUUUUUUUUKKKKOOGGGGGGOOKKVK..",
    "...KNNUUUUUUUUUUUUUUUUKKKOGGGGGGGGGGGOOKVK..",
    "...KNNUUUUUUUUUUUUUUUKKOGGYYGGGGGGOOGGOKVVK.",
    "..KVNNUUUUUUUUUUUUUUKOGGyYGGGGOGGOOOOOOKKVK.",
    "..KVNNUUUUUUUUUUUUKOGYyyGGGGGOOGOOIOOOOOKVVK",
    "..KVNUUUUUUUUUUUUKGYyyGGOGGOIIIOOIIKKOOOKVVK",
    "..KVNUUUUUUUUUUKKGYGGGGOOGOIIIIOIIKKWKIOKVVK",
    "..KNNUUUUUUUUUKOGYGGGGOOOIIIIIIIIIKKKKIFKVVK",
    "..KNNNUUUUUUUKOOYGGGGOIKKKIIIIIIIIKNNKIFKVVK",
    "..KNNNNNUUUUNKOYGGGGOOKKWWKIIIIIIIIKKIIIKKVK",
    ".KVNNNNNNNUNKOYGGOGOOIKKWWKIIIIIIIIIIIIIKKK.",
    ".KVNNNNNNNNNKGGGOOOOOIKKKKKIIIIIIIIIPPPIKKK.",
    ".KVNNNNNNNNKOGOOOOOOIIKNNNKIIIIIIIIIPPPIKVK.",
    ".KVNNNNNNNNKGOOOOOOOIIIKKKIIIIIIIIIIIIIFKVK.",
    "KVVNNNNNNNKGOOOOOOOPPPPIIIIIIIIIHIIIIIIKVK..",
    "KVVNNNNNVVKOOKKOOOOPPPPIIIIIIHHHIIIIIIFVK...",
    "KVVVVVVVVKOKKKOOOOFFIIIIIIIIIIIIIIIIIFVK....",
    ".KKKKKVVVVVKKKOOOKFFFFIIIIIIIIIIIIIFFKK.....",
    "......KKVVVVVVOKKKKKFFFFIIIIIIIIIFFKKK......",
    "........KKVVVVVVVVKKKKKFFFFFFFFFFKKKK.......",
    "..........KKVVVVVVVVVVKKKKKKKKKKKKK.........",
    "............KKKKVVVVVVVVVVVKKKKKK...........",
    "................KKKKKKKVVVVVKKK.............",
    ".......................KKKKK................"
  ] };
  const plume = { x: 0, y: -1, rows: [
    ".KKKKK.................",
    "KOOOOOKKKKK............",
    "KOYYYYOOOOOKK..........",
    "KOYWWYYYYYOOOK.........",
    ".KOYWWWWWYYYOOKK.......",
    ".KOYYYWWWWWWYOOOK......",
    ".KOOYYOYWWWWWYYOOK.....",
    ".KOOYYYOOYWWWWYYOOK....",
    "..KOOYYYYOOWWWWYYOK....",
    "...KOOYYYYYOOWWWYOOK...",
    "....KOOOYYYYYOYWWYOK...",
    "....KOOOOYYYYYOYYYOOK..",
    ".....KOOOOOOOOYOOYYOK..",
    "......KOOOOOOOOOYYYGOK.",
    ".......KKKKOOOOOWWYYGK.",
    ".........KOOOOOYWWYGGOK",
    "..........KKOOOGYYGGOOK",
    "............KKKGGGGOOHK",
    "...............KOOOOHK.",
    "................KHHHK..",
    ".................KKK..."
  ] };
  const bow = { x: 47, y: 15, rows: [
    ".KK.............",
    "KHHKKK..........",
    ".KHoJHK.........",
    ".KHHGJHK........",
    ".KKGGGJHKK......",
    ".KSKGGGJJHK.....",
    ".KSKKGGGJJHK....",
    ".KSKKHGGGJJHK...",
    ".KSK.KHGJoJHK...",
    ".KSK.KHJJoJJHK..",
    ".KSK..KHJJoJHK..",
    ".KSK..KHJJoJJHK.",
    ".KSK...KHJJoJHK.",
    ".KSK...KHJJoJJK.",
    ".KSK....KHJJoJHK",
    ".KSK....KYYYGGGK",
    ".KSK....KGGGGGGK",
    ".KSK...KKGGGGGGK",
    ".KSKKKKIKKKVVVVK",
    ".KSKIIIIIIFKKVVK",
    ".KKIIIIIIFFFFKVK",
    ".KKIIIIIIIFFKVVK",
    ".KFIIIIIIFFFJKVK",
    ".KKIIIIIFFFFFKVK",
    ".KKFFFFFFFJJKVVK",
    ".KSKFFFFFJJKVVVK",
    ".KSKKKKJKKKVVVVK",
    ".KSK...KKGGGGGGK",
    ".KSK....KGGGGGGK",
    ".KSK....KGGGGGGK",
    ".KSK...KHJJoHHK.",
    ".KSK...KJJoJHHK.",
    ".KSK...KJJoHHK..",
    ".KSK..KJJoJHHK..",
    ".KSK..KJJoHHK...",
    ".KSK.KJJoJHHK...",
    ".KSK.KJGJHHK....",
    ".KSKKJGGGHK.....",
    ".KSKKGGGHK......",
    ".KSKGGGHK.......",
    ".KKGGGHK........",
    ".KKJGHK.........",
    ".KHHHK..........",
    "KHHKK...........",
    ".KK............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 9, 1, 1);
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
    const t = frame % 28;
    const gust = t * Math.PI / 14;
    each(cape, (x,y,c,i) => {
      const flex = 1 - i / cape.rows[0].length;
      dot(x, y + Math.round(3 * flex * Math.sin(gust - 3 * flex)), c);
    });
    paint(quiver);
    paint(body);
    paint(hood);
    paint(plume);
    paint(bow);
    return canvas;
  };
})();
return ranger_iso;
},
function(){
const golem_iso = (() => {
  // 苔岩のゴーレム　40コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#4b4147", B: "#716875", S: "#9b9193",
    A: "#beb3aa", C: "#ece0c3", W: "#fffefd", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", V: "#23462b", N: "#458436",
    U: "#83be43", L: "#cfe855", l: "#cef58a"
  };
  const core = { x: 10, y: 20, rows: [
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKK...........",
    "....KDAAAAAAAAAAAAAAAAAAAAAAAAAAAAK..........",
    "...KDAACCCCCCCCCCCCCCCAAAAAAAAAAAAAK.........",
    "...KDACCCCCCCCCCCCCCCAAAAAAAAAAAAAAAK........",
    "..KDAACCCCCCCCCCCCCCAAAAAAAAAAAAAAAAAK.......",
    "..KDACCCCCCCCCCCCCCAAAAAAAAAAAAAAAAAADK......",
    ".KDACCCCCCCCCCCCCCAAAAAAAAAAAAAAAAAAAADK.....",
    ".KDACCCCCCCCCCCCCCAAAAAAAAAAAAAAAAAAAAADK....",
    "KDACCCCCCCCCCCCCCCCCAAAAAAAAAAAAAAAAASADK....",
    "KAAACCCCCCCCCCCCCCCCCCAAAAAAAAAAAAASSASDK....",
    "KAAACCCCCCCCCAAAAAAAAAAAAAAAAAAAASSAASSDK....",
    "KDAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSAASDDSDK....",
    "KDAAAAAAAAAAAAAAAAAAAAAAAAAAASSAASDDDDSDK....",
    "KDDAAAAAAAAAAAAAAAAAAAAAAAASSAADDDDDDDSDK....",
    "KDDAAAAAAAAAAAAAAAAAAAAADODAADDDDDDDDDSDK....",
    "KDDDAAAAAADDAAAAAAAAAAADOYGDDDDDDDDDDSBDK....",
    "KDDDAAAAAAADDDDAAAAAAADOGYYGDDDDDDDDDSDK.....",
    ".KDDBBAAAAADDDDDDDDAADOYWWYGOODDDAADDSDK.....",
    ".KDDBBBBBBAADDDDDDDDDDOGYYGOODDAADDDDSDK.....",
    ".KDDDBBBBBBBDDADDDDDDDDOGGOODAADDDDDSSDK.....",
    ".KDDDBBBBBBBBDDAADDDDDDDOOOAADDDDDSSSSDK.....",
    ".KDDDBBBBBBBBDDDDAAAADDDDOADDDDDSSSSSSDK.....",
    ".KDDDBBBBBBBBBDDDDDDDAAAADDDDDDSSSSSBBDKKK...",
    ".KDDDDBBBBBBBBDDDDDDDDDDDDDDDSSSBBBBDDDKAAKK.",
    ".KDDDDBBBBBBBBBBBDDDDDDDDDDSBBBBBDDDDDDKAAADK",
    ".KDDDDBBBBBBBBBBBBBBBSDDDBBBBBDDDDDDDDKAASADK",
    ".KDDDDDDDDBBBBBBBBBBBSSBBBBDDDDDDDDDKKAASASDK",
    "..KDDDDDDDDDDDDDDDBBBBBBDDDDDDDDDDKKAAASASSDK",
    "...KKDDDDDDDDDDDDDDDDDDDDDDKKKKKKKAAASSSSSDDK",
    "...KDKKDDDDDDDKKKKKKKKKKKKKAAAAAAAAASASBSSDK.",
    "..KDACCKKKKKKKAAAAAAAAASADKAAAAAAAASASBSBBDK.",
    "..KAAACCCCCCCCCCAAAAASSASDKAAAAAAAASSBSSBDDK.",
    "..KDAACCCCCAAAAAAAAASAASSDKBBAAAAAAABSSBDDDK.",
    "..KDDAAAAAAAAAAAAAASASSSDDKDBBBAAAASSSBDDDK..",
    "..KDDAAAAAAAAAAAASSABSSSDKDDDDBBBASSBDDDKK...",
    "...KDDAAAAAAAAAASASBSBSBDKDDDDDDDDBBDDKK.....",
    "...KDDDAAAAAAAAASSBSSSBDDKKDDDDDDDDDKK.......",
    "...KDDDBBAAAAAAAABSSBDDDDK.KKDDDKKKK.........",
    "...KDDDDBBBAAAAASSSBDDDDK....KKK.............",
    "...KDDDDDDBBBAASSBBDDDKK.....................",
    "....KDDDDDDDDDBBBDDDKK.......................",
    ".....KKDDDDDDDDDDKKK.........................",
    ".......KKDDDKKKKK............................",
    ".........KKK................................."
  ] };
  const shoulders = { x: -1, y: 15, rows: [
    "..............................................KKKKKKKKK.......",
    ".............................................KDAAAAAAAAKK.....",
    "............................................KDAACCCCCAAAAKK...",
    "...........................................KDAACCCCAAAAAAAAKK.",
    "..........................................KDACCCCAAAAAAAAAAADK",
    ".........................................KDACCCCCCCAAAAAAASADK",
    ".....KKKKKKKKKKKKK.......................KAAACCCCCCCCAAAASASDK",
    "....KDAAAAAAAAAAAAKK.....................KDAACCCCAAAAAAASASSDK",
    "...KDAACCCCCCCAAAAADK....................KDDAAAAAAAAAAASASSSDK",
    "..KDAACCCCCCCAAAAAAAAKK..................KDDAAAAAAAAAASASSSBDK",
    "..KDACCCCCCAAAAAAAAAAADK.................KDDDAAAAAAAASSSSSSDK.",
    ".KDACCCCCCAAAAAAAAAAAAADK.................KDDBAAAAAAASSSSSSDK.",
    "KDACCCCCCCCCAAAAAAAAASADK.................KDDBBBAAAAAASSSBSDK.",
    "KAAACCCCCCCCCCAAAAAASASDK.................KDDDBBBAAAASSSBSBDK.",
    "KDAACCCCCAAAAAAAAAASASSDK.................KDDDBBBBBASSSBSSDDK.",
    "KDAAAAAAAAAAAAAAASSASSSDK.................KDDDDBBBBBSSBSSDDDK.",
    "KDDAAAAAAAAAAAAASASSSSSDK.................KDDDDBBBBBSSSSDDDK..",
    "KDDAAAAAAAAAAAASASSSSSDDK.................KDDDDDDBBBSSBDDKK...",
    "KDDDAAAAAAAAAASASSSSSSDK...................KDDDDDDDDBBDKK.....",
    ".KDDBAAAAAAAAASSSSSSSSDK....................KKDDDDDDDKK.......",
    ".KDDDBBAAAAAAAASSSBSSSDK......................KKDDKKK.........",
    ".KDDDBBBBAAAAASSSBSBSBDK........................KK............",
    ".KDDDBBBBBBAASSSBSSSBDDK......................................",
    ".KDDDDBBBBBBBSSBSSBDDDDK......................................",
    ".KDDDDBBBBBBBSSSSBDDDDK.......................................",
    ".KDDDDDDBBBBBSSBBDDDKK........................................",
    "..KDDDDDDDDDBBBDDDKK..........................................",
    "...KKDDDDDDDDDDKKK............................................",
    ".....KKDDDKKKKK...............................................",
    ".......KKK...................................................."
  ] };
  const head = { x: 13, y: -1, rows: [
    "...............KKKKKKKKK............",
    ".............KKAAAAAAABAKK..........",
    "...........KKAAACCCCCBCAAAKK........",
    ".........KKAAACCCCCCBCAAAAAAKK......",
    ".......KKAAACWWCCCCBAAAAAAAAADKK....",
    ".....KKAAACWWCCCCCSAAAAAAAAAAAADKK..",
    "...KKAAACWWCCCCCCAASBAAAAAAAAAAAADK.",
    ".KKAAACWWCCCCCCAACCSCBAAAAAAAAAAAADK",
    "KDAACWWCCCCCCCCCCCSCBAAAAAAAAAAAASDK",
    "KDDAACCCCCCCCCCCCSABAAAAAAAAAAASSSDK",
    "KDBBDAACCCCCCCCASABAAAAAAAAAASSSSSDK",
    "KDBSBBAAACCCAAASABAAAAAAAAASSSKKKKKK",
    "KDBSSSBAAAAAAASABAAAAAAAASSSKKKKKKKK",
    "KDBSSSSSBAAAAAAABAAAAAASSSKKKKKKKKKK",
    "KDBBSSSSSSAAAAAAABAAASSSKKKKKOOOOKKK",
    "KDDBSSSSSSSAAAAAABASSSKKKKKKGYYGGKKK",
    "KDDBSSSSSSSSBAAAASBSKKKKKKKKYWYGGKKK",
    "KDDBSSSSSSSSBBBSSSBKKKKKKKKKYYGGOKKK",
    ".KDBBSSSSSSSBKKKKKKKKKKKKKKKGGOOKKKK",
    ".KDBBSSSSSSSBKKKKOOOOOKKKKKKKKKKKKKK",
    ".KDBDSSSSSSSBKKOOGYYGGKKKKKKKKKKKSDK",
    ".KDBBDDSSSSSSKKGGWWYYGKKKKKKKKKBBSDK",
    ".KDBBBSDDSSSSKKGGYYGGOKKKKKKKBBBBSDK",
    ".KDDBBSSDSSSSKKGGGGOOOKKKKKBBBBBBDDK",
    ".KDDBBSDSSSSSKKOOOKKKKKKKBBBBBBBDDDK",
    ".KDDBBBSDSSSSKKKKKKKKKKBBBBBBBDDDDK.",
    ".KDDBBBBBDSSSKKKKKKKKBBBBBBBSDDDDK..",
    ".KDDBBBBBBDSSBKKKKKBBBBBBBSSDDDDK...",
    ".KDDDDBBBBBDBBBKKBBBBBBBSSDDDDDK....",
    "..KDDDDDBBBBBBBBSSBBBBSSDDDDDKK.....",
    "...KKDDDDDBBBBBBSSBBSSDDDDDKK.......",
    ".....KKDDDDDBBBBSSSSDDDDDKK.........",
    ".......KKDDDDDBBSSDDDDDKK...........",
    ".........KKDDDDDDDDDDKK.............",
    "...........KKKDDDDDKK...............",
    "..............KKKKK................."
  ] };
  const fist = { x: -1, y: 35, rows: [
    ".....KKKKKKKKKKKKKKK.......",
    "....KDAAAAAAAAAAAAAAKK.....",
    "...KDAACCCCCCCCAAAAAADK....",
    "..KDAACCCCCCCCAAAAAAAAAKK..",
    "..KDACCCCCCCAAAAAAAAAAAADK.",
    ".KDACCCCCCCAAAAAAAAAAAAAADK",
    "KDACCCCCCCCCCAAAAAAAAAASADK",
    "KAAACCCCCCCCCCCAAAAAAASADDK",
    "KDAACCCCCCAAAAAAAAAAASDDSDK",
    "KDAAADAAAAAAAAAAADAAADSSSDK",
    "KDDAADAAAAAAAAAADDAASDSSSDK",
    "KDDAAADAAAAAAADDADSSSDSSDDK",
    "KDDDAAADAAAAADAAADSSSDSSDK.",
    ".KDDBBDAAAAADAASSDSSDSSSDK.",
    ".KDDDBDBAAAADAAASDSBDSSSDK.",
    ".KDDDDBBBBAADAASSDBSDSSBDK.",
    ".KDDDBBBBBBBDASSSDSSSBBDDK.",
    ".KDDDDBBBBBBDBSSBSSBBDDDDK.",
    ".KDDDDBBBBBBDBSSSSBBDDDDK..",
    ".KDDDDDDDBBBDBSSBBDDDDKK...",
    "..KDDDDDDDDDDBBBDDDDKK.....",
    "...KKDDDDDDDDDDDDKKK.......",
    ".....KKDDDDKKKKKK..........",
    ".......KKKK................"
  ] };
  const arm = { x: 39, y: 29, rows: [
    ".....KKKKKKKKKKK.......",
    "....KDAAAAAAAAAAKK.....",
    "...KDAACCCCCCAAAAAKK...",
    "..KDAACCCCCAAAAAAAAAKK.",
    ".KDACCCCCAAAAAAAAAAAADK",
    "KDACCCCCCCCAAAAAAAASADK",
    "KAAACCCCCCCCCAAAAASASDK",
    "KDAACCCCCAAAAAAAASASSDK",
    "KDDAAAAAAAAAAAASSSSSSDK",
    "KDDDAAAAAAAAAASADSSSDDK",
    "KDDBDDAAAAAAASDADSSDDDK",
    "KDDDBADAAAAADDASDSSDDK.",
    ".KDDBBBDDAAADASSDSSDDK.",
    ".KDDDBBBBDAADSSSDBSDDK.",
    ".KDDDBBBBDBADSSSDSBDDK.",
    ".KDDDBBBBDBBDSSBDSBDDK.",
    ".KDDDDBBBDBBDSBSDBDDDK.",
    ".KDDDDBBBDBBDSSSDDDDK..",
    ".KDDDDDDBDBBDSBDDDKK...",
    "..KDDDDDDDDDDBDDKK.....",
    "...KKDDDDDDDDDKK.......",
    ".....KKDDDKKKK.........",
    ".......KKK............."
  ] };
  const moss = { x: 0, y: 13, rows: [
    "....................................................VVVV......",
    "..................................................VVLLllV.....",
    "................................................VVLLLLllUVV...",
    "...............................................VLLLLUUUUULUV..",
    "..............................................VLLLULUUUUULLUV.",
    ".............................................VLLULUUULLLLLUUNV",
    ".............................................VULUUUNUUULLUUNNV",
    ".........VVVV................................VUUUNNNVNUUUUNNVV",
    ".......VVLLllV................................VNNNVNNNVNNNNVV.",
    ".....VVLLLUllUVV...............................VVNNVVNNNVNNVV.",
    "...VVLLUUUUULLLUVV..............................VNNVVVVVVVVVV.",
    "..VLLLLUUUUULLLLLUV.............................VVVVVV.VVVVVV.",
    ".VLLLULUUULLLLLLLLUV.............................VVV.....VVV..",
    "VLLULUUUNUUULLLLLUUNV.........................................",
    "VULUUUNNNVNUUULLUUNNV.........................................",
    "VUUUNNNVNNNVNUUUUNNVV.........................................",
    ".VNNNVNNVVNNNVNNNNVV..........................................",
    "..VVNNNNVVVVVVVVNNVV..........................................",
    "...VNNVVVVV.VVVVNNVV..........................................",
    "...VNNVVV.....VVNNV...........................................",
    "....VV..........VV............................................"
  ] };
  const sprout = { x: 4, y: 13, rows: [
    "..........VVV.",
    "..VV....VVNNNV",
    ".VVVV..VNULUNV",
    "VNUUNVVNLLUNNV",
    "VNULUNNUUNNVV.",
    ".VNNUUUNNVVV..",
    "..VVVUNVVV....",
    "...VVVNV......",
    "....VVNV......",
    "....VVNV......",
    ".....VV......."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 9, 1, 1);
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
    const t = frame % 40;
    const raise = [0,0,1,2,4,6,8,9,9,9,9,8,7,5,3,2,1,0][t] || 0;
    paint(core);
    paint(shoulders);
    paint(head);
    paint(fist);
    const sway = Math.sin(t * Math.PI / 10);
    each(sprout,(x,y,c,i,j) => dot(x+Math.round(2*sway*(1-j/sprout.rows.length)),y,c));
    paint(moss,Math.round(sway));
    paint(arm,Math.round(raise/5),-raise);
    return canvas;
  };
})();
return golem_iso;
},
function(){
const penguin_iso = (() => {
  // 皇帝ペンギンのひな　32コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#313046", B: "#585972", S: "#8c93ab",
    A: "#bbc3d4", C: "#e3e8f0", W: "#fffefd", P: "#ffaca0",
    H: "#733828", b: "#455173", V: "#22202f", L: "#d1d6df",
    I: "#f5f7fa"
  };
  const feet = { x: 12, y: 45, rows: [
    ".............................KKK.........",
    ".........................KKKKVVVKK.......",
    "......................KKKVVVVVVVVVKK.....",
    ".....................KVVVVVVBBBBBBVVKK...",
    ".....................KBBBBBBBBBBBBBBBVKK.",
    ".....................KBBBBBBBDBBBBBBBBBVK",
    ".........KKK........KVBBSSSSSDBBBBBBVVVK.",
    ".....KKKKVVVKK......KVBBBBBBBBDBBBVVVVVK.",
    "..KKKVVVVVVVVVKK....KVVVBBBBBBDBBBVVVVK..",
    ".KVVVVVVBBBBBBVVKK...KKVVVVVVVVVVVVKKK...",
    ".KBBBBBBBBBBBBBBBVKK...KKVVVVVVVVVK......",
    ".KBBBBBBBDBBBBBBBBBVK....KKKKKKKKK.......",
    "KVBBSSSSSDBBBBBBVVVK.....................",
    "KVBBBBBBBBDBBBVVVVVK.....................",
    "KVVVBBBBBBDBBBVVVVK......................",
    ".KKVVVVVVVVVVVVKKK.......................",
    "...KKVVVVVVVVVK..........................",
    ".....KKKKKKKKK..........................."
  ] };
  const belly = { x: 6, y: 16, rows: [
    "......................K......................",
    "................KKKKKKAKKKKKK................",
    ".............KKKALLLLLLAAAAAAKKK.............",
    "...........KKALLLLLLLLLLLLAAAAAAKK...........",
    "..........KALLLLLLLLLLLLLLLAAAAAASK..........",
    ".........KLLLLLLLLLLLLLLLLLLAAAAAASK.........",
    "........KLLLLLLLLLLLLLLLLLLLAAAAAAASK........",
    ".......KLLLLLLLLLLLLLLLLLAAAAAAAAAAASK.......",
    "......KLLLLLLLLLLLLLLLLAAAAAAAAAAAAASSK......",
    ".....KLLLLLLLLLLLLLLLLAAAAAAAAAAAAAAASSK.....",
    "....KLLLLLLLLLLLLLLLLLAAAAAAAAAAAAAAASSSK....",
    "...KALLLLLLLLLLLLLLLLLAAAAAAAAAAAAAAAASSSK...",
    "...KLLLLLLLLLLLLLLLLLLAAAAAAAAAAAAAAAAASSK...",
    "..KALLLLLLLLLLLLLALLLLCCCCCCCCCCCCCCCCCISBK..",
    "..KALLLLLLLLLLLLAALLLLCCCCCCCCCCCCCCCCCIISK..",
    ".KAALLLLSSSLLLLLAALLLLCCCCCCCCCCCCSSSCCIISBK.",
    ".KALLLLLLSSSSSSAAALLLLCCCCCCCSSSSSSSSSCIIIBK.",
    ".KAALLLLLLSSSSSSSSSLLLCCSSSSSSSSSSSSSSSSIIBK.",
    ".KAALLLLLLSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSIBK.",
    ".KAALLLLLLLSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSIK.",
    ".KAAALLLLLLLSSSSSASSSSSSSSSSSSSSSAAASSSIIIIK.",
    "KAAAAALLLLLLLLAASSAASSSASSSSSSAAASCCCCCIIIIBK",
    ".KAAAAALLLLLLLAAAALLAAASAASSAACCCCCCCCCIIIIK.",
    ".KAAAAAAAALLLLAAAALLLLCCACAACLCCCCCCCCCIIIIK.",
    ".KAAAAAAAAAAAAAAAALLLLCCCAACLLCCCCCCCCCIIIIK.",
    ".KAAAAAAAAAAAAAAAALLLLCLCCCCLCCCCCCCCWCIIIIK.",
    ".KSAAAAAAAAAAAAAAALLLLCCCCCCCCCCCCCCCWCIIIIK.",
    ".KSAAAAAAAAAAAAAAALLLLCCCCCCCCCCCCCCCWCIIIIK.",
    "..KSAAAAAAAAAAAAAALLLLCCCCCCCCCCCCCCWICIIIK..",
    "..KSSAAAAAAAAAAAAALLLLCCCCCCCCCCCCCCWICIIIK..",
    "...KSSSAAAAAAAAAAALLLLCCCCCCCCCCCCCCICCIIIK..",
    "...KSSSSSAAAAAAAAALLLLCCCCCCCCCCCCCCICCIIK...",
    "....KSSSSSSSSSSSAALLLLCCCCCCCCCCCCCICCCIIK...",
    ".....KSSSSSSSSSSSALLLLLLLLLLLLLLLIILLLLLK....",
    "......KSSSSSSSSSSSLLLLLLLLLLLLLIILLLLLLK.....",
    ".......KSSSSSSSSSSSLLLLLLLLLLLLLLLLLLLK......",
    "........KBSSSSSSSSSSAAAAAAAAAAAAAAAAAK.......",
    ".........KBBBBSSSSSSBAAAAAAAAAAAAAAAK........",
    "..........KBBBBBSSSBBBBAAAAAAAAAAAKK.........",
    "...........KKBBBBBBSSSBBBAAAAAAAKK...........",
    ".............KKKBBBBBBBBBBBBBKKK.............",
    "................KKKKKKBKKKKKK................",
    "......................K......................"
  ] };
  const head = { x: 8, y: -1, rows: [
    "............KK...............................",
    "......KK...KDDKKKKKKKKKKKKK..................",
    ".....KDDKKKKDDDDDBBBBDDDDDDKKK...............",
    ".....KDDDDDDKDDDDDDBBBBBBDDDDDKKK............",
    ".....KDDDDDDDDDDDDDDBBBBBBDDDDDDDK...........",
    "......KDDDDDDDDDDDbbbbbBBBBDDDDDDDKK.........",
    "......KDDDDDDDBBBBBBBBBbbbbbDDDDDDDDK........",
    ".....KBDDDDDBBBBBBBBBBBBBBBBbbDDDDDDDK.......",
    "....KBBBBBBBBBBSSBBBBBBBBBBBDDbbDDDDDDK......",
    "...KBBBBBBBBSASBBBBBBBBBBBBBDDDDDDDDDDDK.....",
    "..KDBBBBBBSAABBBBBBBBBBBBBBBDDDDDDDDDDDDK....",
    "..KBBBBBBSABBBBBBBBBBBBBBBBDDDDDDWWWWWDDK....",
    ".KDBBBBSSBBBBBBBBBBBBWBBBBBDDDDDWWWWWWWDDK...",
    ".KDBBBSBBBBBBBBBWWWWWWWWWWWDDDDWWWWWWWWWDK...",
    ".KDBBBBBBBBBBBCWWWWWWWWWWWWWWDWWWWWKKWWWWK...",
    "KDDBBBBBBBBBBCCWWWWWWWWWWWWWWWWWWWKKWKWWWDK..",
    "KDDBBBBBBBBBCCCWWWWWWWWWWWWWWWWWWWKKKKWWWWK..",
    "KDDDBBBBBBBACCCWWWKKKWWWWWWWWWWWWWKBBKWWWWK..",
    "KDDDDBBBBBBACCCWWKKWWKWWWWWWWWWWWWWKKWWWWWK..",
    "KDDDDDDBBBAACCCWWKKWWKWWWWWWWWWWWWWWWWWWWWK..",
    "KDDDDDDDDDAACCCWWKKKKKWWWWWWWWWKKKKKKPPPWWK..",
    "KDDDDDDDDDAACCCWWKBBBKWWWWWWWWKDBBBBBKKPWWK..",
    ".KDDDDDDDAAACCCWWWKKKWWWWWWWWKDBSSSBBBDKKWK..",
    ".KDDDDDDDDAACCCWWWWWWWWWWWWWKBSSBBBSSBBBDKK..",
    ".KDDDDDDDDAACPPPPPWWWWWWWWWKBBBBBBBBBBBBBDDK.",
    "..KDDDDDDDAACPPPPPWWWWWWWWWKKKKKBBBBBBBKKKKDK",
    "..KDDDDDDDDACCCWWWWWWWWWWWWWKDDHHHKKKKKDDDDDK",
    "...KDDDDDDDACCCWWWWWWWWWWWWWKDDDDDDDDKKKKKKK.",
    "....KDDDDDDDCCCWWIIWWWWWWWWWWKKDDDDKKVK......",
    ".....KDDDDDDDCCCCCCIIIIIIIICCCDKKKKVVK.......",
    "......KDDDDDDDCCCCCCCCCCCCCCCDVVVVVVK........",
    ".......KKDDDDDDDAAAAAAAAAAADVVVVVVKK.........",
    ".........KVDDDDDDDDDDADDDVVVVVVVVK...........",
    "..........KKKVVVDDVVVVVVVVVVVVKKK............",
    ".............KKKVVVVVVVVVVVKKK...............",
    "................KKKKKKKKKKK.................."
  ] };
  const down = { x: 4, y: 31, rows: [
    "............KKK....",
    "........KKKKDDDK...",
    ".......KDDDDDBBDK..",
    "......KDDDBSSBBDDK.",
    "......KDDBSASSSBDDK",
    ".....KDDBSASSSBBDDK",
    "....KDDBSASSBBBBBDK",
    "....KDDSASBBBBBBBDK",
    "...KDDSASBBBBBBBDDK",
    "..KDDBASBBBBBBBBDK.",
    "..KDBSSSBBBBBBBDDK.",
    ".KDDBSSBBBBBBBDDK..",
    ".KDDSSBBBBBBBBDDK..",
    ".KDBSBBBBBBBBDDK...",
    ".KDBBBBBBBBBDDDK...",
    ".KDBBBBBBBBDDDK....",
    ".KDBBBBBBBDDDK.....",
    "KDBBBBBBDDDDK......",
    "KDBBBBBDDDDK.......",
    "KDBBBBDDDDK........",
    "KDDDDDDDKK.........",
    "KDDDDDDK...........",
    ".KKDDDK............",
    "...KKK............."
  ] };
  const mid = { x: 0, y: 31, rows: [
    "..............KKK.....",
    "...........KKKDDDK....",
    "..........KDDDSSBBK...",
    ".........KDDSSSSSSSK..",
    "........KDSSASSSSBBBK.",
    "......KKDSSASSBBBBBBDK",
    ".....KDDSAASBBBBBBBBBK",
    "....KDDSASSBBBBBBBBBDK",
    "...KDDBSSBBBBBBBBBBDDK",
    "..KDDBSSBBBBBBBBBBDDDK",
    "..KDDSSBBBBBBBBBDDDDDK",
    ".KDDSBBBBBBBBBBDDDDDK.",
    ".KDDBBBBBBBBBDDDDDKK..",
    ".KDBBBBBBBDDDDDDDK....",
    ".KDBBBBDDDDDDDDKK.....",
    "KDBBDDDDDDDDDKK.......",
    "KDDDDDDDDDKKK.........",
    ".KKDDDKKKK............",
    "...KKK................"
  ] };
  const up = { x: -1, y: 28, rows: [
    "....KKKK................",
    ".KKKBBBBKKKK............",
    "KBBAAASSSBBDKKKK........",
    "KSSSSSAAAASBBBDDKK......",
    "KDBSSSSSSSSSSSBBBDK.....",
    "KDDBBBSSSSSSSSSSBBBKK...",
    ".KDBBBBBBSSSSSSSSBBBDK..",
    "..KDBBBBBBBBSSSSSSBBBDK.",
    "...KDDBBBBBBBBBBSSSBBBDK",
    "....KDDDBBBBBBBBBBBBBDDK",
    ".....KKDDDBBBBBBBBBBDDK.",
    ".......KKDDDDDDBBBBDDDK.",
    ".........KKDDDDDDDDDDK..",
    "...........KKDDDDDDDDK..",
    ".............KKKKKKKK..."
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 32;
    const beat = [0,1,2,2,1,0,1,2,2,1,0,1,2,1][t] || 0;
    const lift = beat === 2 ? -1 : 0;
    const wing = [down,mid,up][beat];
    paint(feet);
    each(wing, (x,y,c) => dot(59-x,y-4+lift,c));
    paint(belly);
    paint(wing,0,lift);
    paint(head,0,lift);
    return canvas;
  };
})();
return penguin_iso;
},
function(){
const rubyblade_iso = (() => {
  // 紅玉の剣　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#344771", A: "#96c0f1", C: "#d3f6ff",
    W: "#fffefd", R: "#f43c49", E: "#bf1c39", M: "#7e1933",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", p: "#ff635d", h: "#512531", o: "#ee9627",
    N: "#3264c6", U: "#509cef", L: "#95e7ff", Q: "#64d3ff"
  };
  const grip = { x: -1, y: 26, rows: [
    "........................K.....",
    "......................KKhKK...",
    "....................KKhEhhhK..",
    "...................KhEEREMhhK.",
    "................K.KMERREEEhhK.",
    "...............KoKEEREEEEMMhhK",
    ".............K.KhoRREEEEMMhhK.",
    "............KoKMEhoEEEEMMMhhK.",
    "..........K.KhoEREhoEMMMMhhK..",
    ".........KoKMEhoEEEhMMMhhhK...",
    ".......K.KhoEREhoEMhMMhhKK....",
    "......KoKMEhoEEEhMMMhhhK......",
    "...KKKGhoEREhoEEhMMhhhK.......",
    "..KYYYYYGGEEEhMMMhhhKK........",
    ".KYYYWWWGGOEEhMMhhhK..........",
    "KGYYWYYYGGOHMMhhhKK...........",
    "KGYWYYYGGGOOMhhhK.............",
    "KGYYYYGGGGOHhhKK..............",
    "KGGGGGGGGOOHhK................",
    "KOGGGGGOOOOHK.................",
    ".KOOOOOOOOHK..................",
    "..KHOOOOHHK...................",
    "...KKKHKKK....................",
    "......K......................."
  ] };
  const blade = { x: 14, y: -1, rows: [
    "..............................................KK.",
    "...........................................KKKWWK",
    "........................................KKKWWWLBK",
    "....................................KKKKWWWWLLABK",
    ".................................KKKWWWWWWLLNNBBK",
    "...............................KKWWWWWWWLLLUNBBK.",
    ".............................KKWWWWWWWLLLLUNCBBK.",
    "............................KWWWWWWWLLLLUUNCBBK..",
    "..........................KKWWWWWWLLLLLUUNACBK...",
    ".........................KWWWWWWLLLLLLUUNACBBK...",
    ".......................KKWWWWWLLLLLLUUUNNCBBK....",
    "......................KWWWWWWLLLLLWUUUNNCCBK.....",
    "....................KKWWWWWWLLLLQWUUUNNACBBK.....",
    "...................KWWWWWWLLLLQQUUUUNNACBBK......",
    ".................KKWWWWWWLLLLQWUUUUNNACCBK.......",
    "................KCWWWWWLLLLLQUUUUNNNACCBBK.......",
    "..............KKWWWWWWLLLLQQUUUUNNNCCCBBK........",
    ".............KCWWWWWLLLLWQLUUUUNNACACBBK.........",
    "...........KKWWWWWWLLLLQQUUUUUNNACCBBBK..........",
    "..........KCWWWWWWLLLWQLUUUUUNNCCCBBKK...........",
    "........KKWWWWWWLLLLWQLUUUUNNNCACBBK.............",
    ".......KCWWWWWWLLLWQQUUUUUNNNCCBBBK..............",
    ".....KKWWWWWWLLLLWQLUUUUUNNCCCBBKK...............",
    "....KCWWWWWWLLLLQQLUUUUUNNCACBBK.................",
    "..KKWWWWWWLLLLWQLUUUUUUNNCCCBBK..................",
    ".KCWWWWWWLLLLQQLUUUUUNNCCCBBBK...................",
    "KCCCWWWWLLLLQLLUUUUUNNCACBBKK....................",
    ".KCCLWLLLLWQLUUUUUUNNCCCBBK......................",
    "..KCCLLLLQQLUUUUUUNCCCBBBK.......................",
    "...KCALLQLLUUUUUUNCACBBKK........................",
    "....KCAALNNNUUUNNCCCBBK..........................",
    ".....KCCANNNNUNCCCCBBK...........................",
    "......KCCAANNNCACBBBK............................",
    ".......KCCAAANCCBBKK.............................",
    "........KCCCACCBBK...............................",
    ".........KCCCBBBK................................",
    "..........KCBBKK.................................",
    "...........KBK...................................",
    "............K...................................."
  ] };
  const guard = { x: 8, y: 7, rows: [
    "..........K...............................",
    ".........KHK..............................",
    "........KOHK..............................",
    "......KKOGK...............................",
    ".....KHOGGK...............................",
    "....KHOGYHK.K.............................",
    "...KHOYYYHKKHK............................",
    "..KHOYWYGKHHHK............................",
    "..KHGYWYGHHOHK............................",
    ".KHOYWYYHHOOHK............................",
    ".KHOYWYYOOGOHK.K..........................",
    ".KHOWYYGOGHOK.KHK.........................",
    ".KOYYYYGGHGOKKHHK.........................",
    "KHOYYYYGHGGHKHOYK.........................",
    "KHOYYYGHGGOHHYYGYK........................",
    "KHHHYYGHGGOGYGGGGYK.......................",
    ".KHOHGGHGGGYGGGGGGYK......................",
    ".KHOOHHGHYYGGGGGGGGYK.....................",
    ".KHHOOGHYGGGGGGGGGGGYK....................",
    "..KHOOYYGGGGGGGGGGGGYK....................",
    "..KHHYoGGGGGGGGGGGGGGYK...................",
    "...KHooGGGGGGGGGGGGGGGYK..................",
    "...KHoooGGGGGGGGGGGGGGGYK.................",
    "....KHooGGGGGGGGGGGGGGGGYK................",
    "....KHooGGGGGGGGGGGGGGGGGYK...............",
    "....KHoooGGGGGGGGGGGGGGGGGK...............",
    "....KHoooGGGGGGGGGGGGGGGGooKKK............",
    ".....KHoooGGGGGGGGGGGGGoooooHHK...........",
    ".....KHHooooGGGGGGGGGoooooHHHHK...........",
    "......KHHoooooGGGGGoooooHHHHHK.........KK.",
    ".......KHHooooooGoooooHHHOOHHKK.....KKKHHK",
    "........KKHHooooooooHHHGOOOHHHHKKKKKHHOHK.",
    "..........KHHoooooHHHHGGGOOOOOOHHHHYYGHHK.",
    "...........KHHooHHHHGGGGYYYGOOOWWWYGGHHK..",
    "............KKHHHHOGGGGHHHGYYYYYGGGGOHK...",
    "..............KHKHHOGGGHGGHHHHHHHHGOHHK...",
    "...............K.KHHOOHGGGGGGGGGGGOHHK....",
    "..................KHHHHOGGGGGGOOOHHHK.....",
    "...................KKHHHHOOOOHHHHHKK......",
    ".....................KHHHHHHHHHHKK........",
    "......................KKKKHHHHKK..........",
    "..........................KKKK............"
  ] };
  const ruby = { x: 15, y: 23, rows: [
    ".....HHHHHHH......",
    "....HMRRRMMMH.....",
    "...HMRPPPPPRMH....",
    "..HRRWWPPPRRRMH...",
    ".HRWWWPPPPRRRRMH..",
    "HRPWWPPPPRRRRRRH..",
    "HRRRRPPPRRRRRRRRH.",
    "HMRRRRRRRRRRRpREMH",
    "HMRRRRRRRRRRpEpMMH",
    ".HMMRRRRRRppEEMMH.",
    ".HMMEEERRpEEEEMMH.",
    ".HMMMRREEEEEEMMH..",
    ".HMMMEERRREEMMMH..",
    "..HMMMMMMMMMMMH...",
    "...HHMMMMMMMHH....",
    ".....HHMMMHH......",
    ".......HHH........"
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
    paint(grip);
    const sweep = (t-4)*6-32;
    each(blade,(x,y,c,i,j) => {
      const d = Math.abs(i-j-sweep);
      dot(x,y,c!=="K" && d<6 ? (d<=2 ? "W":"C") : c);
    });
    paint(guard);
    paint(ruby);
    const flash = [1,2,4,2,1][t-12];
    if (flash) star(47+t-12,5-(t-12),flash,"W");
    return canvas;
  };
})();
return rubyblade_iso;
},
function(){
const maproll_iso = (() => {
  // 開いた宝の地図　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", W: "#fffcdb", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffca63",
    Y: "#ffe795", O: "#be713c", H: "#733b28", m: "#571e33",
    U: "#2d94bc", T: "#e8a758", I: "#ffebac", Q: "#73cdf1"
  };
  const map = { x: 2, y: 0, rows: [
    ".....................................KK...................",
    "...................................KKHHK..................",
    ".................................KKHHOOHK.................",
    "...............................KKHHOOGGOK.................",
    ".............................KKHHOOGGIIGOK................",
    "...........................KKHHOOGGIIIIIGHK...............",
    ".........................KKHHOOGGIIIIIIIIOK...............",
    ".......................KKHHOOGGIIIIITIIIIIOK..............",
    ".....................KKHHOGGGIIIIITTIIGIIIGOK.............",
    "...................KKHHOGGGIIIIITTIIGGGGGIIGK.............",
    ".................KKHHOGGGIIIIITTIIGGGGGGGGGIGK............",
    "...............KKHOOGGGIIIITTTIIIGGGGGGGGGGGIOK...........",
    ".............KKHOOGGGIIIITTIIIYYYGGGGGGGGGGGGIOK..........",
    "...........KKHOOGGGIIIUTTIIYYYYUUGGGGGGGGGGGGIIOK.........",
    ".........KKHOGGGGIIIUTTUUYYUUUUUGGGGGGGGGGGGGGIGK.........",
    ".......KKHOGGGGIIIUTTQQQQUUUQQQUGGGGGGGGGGGGGGGIGK........",
    ".....KKHOGGGGIIIUTTQQQQQQQQQQQUUGGGGGGGGGGGGGGGIIGK.......",
    "...KKHOGGGGIIIUTTQQQQQQQQQQQQQUUGGGGGGGGGGGGGGGGIIOK......",
    ".KKHOGGGGIIIUTTQWWWWQQQQWWWQQUUYGGGGGGGGGGGGGGGGGIIOK.....",
    "KHOGGGGIIIUTTQWWQQQQQQQQQQQQQUUGGGGGGGGGGGGGGGGGGIIIK.....",
    "KHHOGIIIUQQQWWQQQQQQQQQQQQQQUUYGGGGGGGGGGGGGGGGGGGIIGK....",
    ".KHHOGIIIUUQQQQQQQQQQQQQQQQQUYYGGGGGGGGGGGGGGGGGGIIIIGK...",
    ".KHHHOGIIIYUUQQQQUUQQQQQQQQQQUYYGGGGGGGGYYYGGGGYYUIIIIOK..",
    "..KHHHGGIIIYYUUUUUUYQQQQQQQQQUUYYGGGGGYYYYYYYYYUUUUIIIIK..",
    "..KHHHOGIIIYYYYUUYTYYQQQQQQQQUUYYYGGUUUYYYYYYUQQUUUIIIGGK.",
    "...KHHHOGIIIYYYYYTIITYQQQQQQQQQUUUUUUUQQUYYUQQQUUUIIGGGOOK",
    "...KHHHHOGIIIYYYIIIIIITUQQQQQQQQQUUUQQQQQUQQQUUOIIGGGOOOK.",
    "...KHHHHHOGIIIYTTIIIIIITUQQQQQQQQQQQQQQQQQQUUUOIGGGOOOKK..",
    "....KHHHHHOGIIYTTTIIIIITYYUQQQQQQQQQQQQQQQUUOOIGGOOOKK....",
    "....KHHHHHHOGIIYTTIIIIIITYYYUQQQQQWWQQQQUUIOIGGGOOKK......",
    ".....KHHHHHHOGIITTTIIITTTYYUUUUQQWWWWQUUIOOGGGOOKK........",
    ".....KHHHHHHHGIIITTTTTTTYYUUUUUUQQQQUUIOOIGGOOKK..........",
    "......KHHHHHHOGIITTTTTTYUUUUUUUQQQQUIOOIGGOOOK............",
    ".......KHHHHHHOGIIITTTUUUUUUUUUQQUIOOIGGOOOKK.............",
    "........KKHHHHHOGIIIYUUUUUUUUUQUIOOIGGGOOKK...............",
    "..........KHHHHHOGIIIYUUUUUUUUIOOIIGGOOHK.................",
    "...........KHHHHHOGIIIYUUUUUYOOIIGGOOHKK..................",
    "............KHHHHHOGIIIYYUYOOIIGGOOHHK....................",
    ".............KHHHHHOIIIIYIOIIIGGOOHKK.....................",
    "..............KKHHHHGIIIIIIIGGOOHHK.......................",
    "................KHHHOGIIIIGGOOHHKK........................",
    ".................KHHHOGIGGOOHHKK..........................",
    "..................KHHHOGOOHHHK............................",
    "...................KHHHOHHHKK.............................",
    "....................KKHHHHK...............................",
    "......................KHKK................................",
    ".......................K.................................."
  ] };
  const rolls = { x: 0, y: -1, rows: [
    "......................................KKKKK....................",
    ".....................................KIGTOHK...................",
    "....................................KWIIWWOHK..................",
    "...................................KYIWWIGWWHK.................",
    "...................................KGYIWIGTOHHK................",
    "...................................KTGYWIIGTOHHK...............",
    "...................................KOTYIWIIGTOHK...............",
    "...................................KHOGYIWIIGTOHK..............",
    "....................................KHTGYIWIGTOHHK.............",
    ".....................................KOTGYWIIGTOHHK............",
    ".....................................KHOTYIWIIGTOHK............",
    "......................................KHOGYIWIIGTOHK...........",
    ".......................................KHTGYIWIGTOHHK..........",
    "........................................KOTGYWIIGTOHHK.........",
    "........................................KHOTYIWIIGTOHK.........",
    "...KKKKK.................................KHOGYIWIIGTOHK........",
    "..KIGTOHK.................................KHTGYIWIGTOHHK.......",
    ".KWIIWWOHK.................................KOTGYWIIGTOHHK......",
    "KYIWWIGWWHK................................KHOTYIWIIGTOHK......",
    "KGYIWIGTOHHK................................KHOGYIWIIGTOHK.....",
    "KTGYWIIGTOHHK................................KHTGYIWIGTOHHK....",
    "KOTYIWIIGTOHK.................................KOTGYWIIGTOHHK...",
    "KHOGYIWIIGTOHK................................KHOTYIWIIGTOHK...",
    ".KHTGYIWIGTOHHK................................KHOGYIWIHHHHHK..",
    "..KOTGYWIIGTOHHK................................KHTGYIHIIIIIHK.",
    "..KHOTYIWIIGTOHK.................................KOTGHIIOOOOIHK",
    "...KHOGYIWIIGTOHK................................KHOTIOHHHHOGGK",
    "....KHTGYIWIGTOHHK................................KHOGOHTTTHGGK",
    ".....KOTGYWIIGTOHHK................................KHGOHGGGOGGK",
    ".....KHOTYIWIIGTOHK.................................KHTOOHOOGHK",
    "......KHOGYIWIIGTOHK.................................KHGTTTGHK.",
    ".......KHTGYIWIGTOHHK.................................KHHHHHK..",
    "........KOTGYWIIGTOHHK.................................KKKKK...",
    "........KHOTYIWIIGTOHK.........................................",
    ".........KHOGYIWIIGTOHK........................................",
    "..........KHTGYIWIGTOHHK.......................................",
    "...........KOTGYWIIGTOHHK......................................",
    "...........KHOTYIWIIGTOHK......................................",
    "............KHOGYIWIHHHHHK.....................................",
    ".............KHTGYIHIIIIIHK....................................",
    "..............KOTGHIIOOOOIHK...................................",
    "..............KHOTIOHHHHOGGK...................................",
    "...............KHOGOHTTTHGGK...................................",
    "................KHGOHGGGOGGK...................................",
    ".................KHTOOHOOGHK...................................",
    "..................KHGTTTGHK....................................",
    "...................KHHHHHK.....................................",
    "....................KKKKK......................................"
  ] };
  const start = { x: 23, y: 29, rows: [
    ".DDD.",
    "DRWRD",
    "DRRRD",
    "DERRD",
    ".DDD."
  ] };
  const target = { x: 33, y: 11, rows: [
    "........m....",
    ".......mRm...",
    "..m...mRRRm..",
    ".mPmm.mPPRm..",
    "mRRPRmRRRMm..",
    "mMRRPRRRRMm..",
    "mMMRRRRRMm...",
    ".mMMMRRRRRm..",
    "..mmRRRRRRRm.",
    "...mRRRMRRRRm",
    "..mRRRMMMMRMm",
    "..mRRRMmmMMMm",
    "..mMRMm..mmm.",
    "..mMMMm......",
    "...mmm......."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 16, 1, 1);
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
    paint(map);
    paint(rolls);
    paint(start);
    const path = [[26,27],[22,25],[21,21],[25,19],[28,22],[30,26],[34,26],[33,22]];
    const count = Math.min(path.length,Math.floor((t+24)%48/3));
    for (let i=0;i<count;i++) {
      const [x,y] = path[i];
      line("D",x,y,x+(i===3||i===5?1:0),y,2);
    }
    paint(target);
    return canvas;
  };
})();
return maproll_iso;
},
function(){
const bakery_iso = (() => {
  // 焼きたてパン屋　32コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 83;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", S: "#8893b6", C: "#daeaff", W: "#fffefd",
    R: "#f35c37", E: "#9e372a", M: "#702132", P: "#ffb679",
    G: "#ffbf2f", Y: "#fff28a", O: "#bd642e", H: "#603123",
    h: "#512531", V: "#be4731", N: "#35739c", U: "#75d6ef",
    Z: "#ff912d", T: "#e28f48", F: "#f97816", I: "#ffe6b5",
    J: "#9c4c29"
  };
  const shop = { x: 2, y: 14, rows: [
    "......................................................K.",
    "........KK..........................................KKTK",
    ".......KIIK.......................................KKTTHK",
    ".......KJIIK....................................KKTTHHHK",
    "......KIJJIK..................................KKTTHHHHHK",
    ".....KIIJJIIK...............................KKTTHHHHTHHK",
    "....KIIIJJIIIK............................KKTTHHHHTTTHHK",
    "...KIIIIJJIIIK..........................KKTTHHHHTTTTTHHK",
    ".KKIIIIIJJIIIK........................KKTTHHHHTTTTTTTHHK",
    "KHHIIIIIJJIIIIK.....................KKTTHHHHTTTTTTTTTHHK",
    "KHHHHIIIJJIIIIIK..................KKTTHHHHTTTTTTTTTTTHHK",
    "KIHHOHHIJJIIIIIK................KKTTHHHHTTTTTTTTTTHHIHHK",
    "KTHHOOHHJJIIIIIIK.............KKTTHHHHTTTTTTTTTTHHOHIHHK",
    "KTHHOOIHHJHIIIIIIK..........KKTTHHHHTTTTTTTTTTHHOOOHIHHK",
    "KTHHOOTIIHHHHIIIIK........KKTTHHHHTTTTTTTTTTHHOOJJOHIHHK",
    "KTHHOOTTTIIHHHHIIIK.....KKTTHHHHTTTTTTTTTTHHOOJJHHOHIHHK",
    "KTHHOOHTTTTIIHHHHIHKK.KKTTHHHHTTTTTTTTTTTHOOJJHHUHOHIHHK",
    "KTHHTOHHHTTTTIIHHHHHHKTTHHHHTTTTTTTTTTHHIHOJHHHCUHOHIHHK",
    "KTHHTTHNNHHTTTTIOHHHHTHHHHTTTTTTTTTTHHNHIHOHUUHUUHOHIHHK",
    "KTHHTTHUUNHHHTTTOOHHHHHHTTTTTTTTTTHHNNNHIHOHUUHUUHOHIHHK",
    "KTHHTTHUUUHNNHHTOOHHHHHTTTTTTTTTHHNNNNNHIHOHUCHUUHOHIHHK",
    "KTHHTTHUUUHCUNNHOOHHHHHTTTTTTTHHHNNNUUCHIHOHCUHUHHOHIHHK",
    "KTHHTTHUCCHUWUNHOOHHHHHTTTTTHHNHHNUUUUHHIHOHUUHHJJGHIHHK",
    "KTHHTTHHHUHWUUNHTOHHHHHTTTHHNNCHHUUUHHNHIHOHHHJJOYGHIHHK",
    "KTHHTTHUWHHUUUNHTTHHHHHTHHNNNNUHHUHHCUNHIHOHJJJJOGOHVHHK",
    "KTHHTTHUUUHHHUNHTTHHHHHTHNNNUCWHHHUUUUNHIHOJOJJJOJOHVHHK",
    "KTHHTTHNNUHUUHHHTTHHHHHIHNUUCUHHHUUCUUYHIHOJOJJJOJOHEHHK",
    "KTHHTTHNNNHUUUNHTTHHHHHIHUUUHHUHHUCUYYGOIHOJOJJJOJOHTHHK",
    "KTHHTTHHHNHNNUNHTTHHHHHIHUHHWUUHHUUUYYOHIHOJOJJJOJOHVHHK",
    "KTHHTOOHHHHNNNNHTTHHHHHIHHCUUUUHYYOYGGHHTHOJOJJJJJOHMHHK",
    "KVVHTOOOOHHHHNNHTTHHHHHIHUUWUUUYYGNNHHTTTHOJOJJJOOHHMHK.",
    "KVVJVTTOOOOHHHHHTTHHHHHIHCWUYUYYGOHHTTTTHHOJJJOOHHHHKK..",
    "KVVJVVVTTOOOOHHHTTHHHHHIHUYYGONGHHTTTTHHEHOJOOHHHHKK....",
    "KEEJVOOVVTTOOOOHTTHHHHHIHUYYONHHTTTTHHEETHOOHHHHKK......",
    "KVVEEVVOVJVTTOOOOTHHHHHIHYGGHHTTTTHHEETTVHHHHHKK........",
    "KMMVVEJVVJVVVTTOOTHHHHHIHNHHTTTTHHEJETVVMHHHKK..........",
    "KMMMMVJEEJVOOVVTTTHHHHHIHHTTTTHHEETVEVMMMHKK............",
    ".KKMMMJVVEEVVOVJVTHHHHHITTTTHHEETTVVMMMMKK..............",
    "...KKMMMMVVEJVVJVVVHHHHTTTHHEJETVVMMMMKK................",
    ".....KKMMMMVJEEJVOOVVHVTHHEETVEVMMMMKK..................",
    ".......KKMMMJVVEEVVOVHVHEETTVVMMMMKK....................",
    ".........KKMMMMVVEJVVHEJETVVMMMMKK......................",
    "...........KKMMMMVJEEHVVEVMMMMKK........................",
    ".............KKMMMJVVHVVMMMMKK..........................",
    "...............KKMMMMHMMMMKK............................",
    ".................KKMMHMMKK..............................",
    "...................KKHKK................................",
    ".....................K.................................."
  ] };
  const roof = { x: -1, y: -4, rows: [
    ".............................................K................",
    "...........................................KKPK...............",
    ".........................................KKPPVVK..............",
    ".......................................KKPPVVVVK..............",
    ".....................................KKPPVVVVRVVK.............",
    "...................................KKPPVVVVRRRRVVK............",
    ".................................KKPPVVVVRRRRPPRVK............",
    "...............................KKPPVVVVRRRRPPRRREVK...........",
    ".............................KKPPVVVVRRRRPPRRREERVVK..........",
    "...........................KKPPVVVVRVRRPPRRREERRRRVVK.........",
    ".........................KKPPVVVVRRRRVPRRRVERRRRPPRVVK........",
    ".......................KKPPVVVVRRRRPPVRREERVRRPPRRREVVK.......",
    ".....................KKPPVVVVRRRRPPRRRVERRRRVPRRREERRVK.......",
    "...................KKPPVVVVRVRRPPRRREERRRRPPVRREERRRRRVK......",
    ".................KKPPVVVVRRRRVPRRRVERRRRPPRRRVERRRRPPRRVK.....",
    "...............KKPPVVVVRRRRPPVRREERVRRPPRRREERRRRPPRRRERVK....",
    ".............KKPPVVVVRRRRPPRRRVERRRRVPRRRVERRRRPPRRREERRVVK...",
    "...........KKPPVVVVRVRRPPRRREERRRRPPVRREERVRRPPRRREERRRRRVVK..",
    "..........KPPVVVVRRRRVPRRRVERRRRPPRRRVERRRRVPRRRVERRRRPPRRVK..",
    ".........KVVVVVRRRRPPVRREERVRRPPRRREERRRRPPVRREERVRRPPRRRERVK.",
    "........KKOVVRRRRPPRRRVERRRRVPRRRVERRRRPPRRRVERRRRVPRRREERVOVK",
    ".......KOOHHHORPPRRREERRRRPPVRREERVRRPPRRREERRRRPPVRREERVOOHHK",
    "......KOVHHHHOPRRRVERRRRPPRRRVERRRRVPRRRVERRRRPPRRRVERVOOHHHHK",
    ".....KOVHHHHHHOREERVRRPPRRREERRRRPPVRREERVRRPPRRREERVOOHHHHHHK",
    "...KKOHHHHHHHHHORRRRVPRRRVERRRRPPRRRVERRRRVPRRREERVOOHHHHHHHHK",
    "..KOOHHHHHHHHHHHORPPVRREERVRRPPRRREERRRRPPVRREERVOOHHHHHHHHHHK",
    ".KOVHHHHHHHHHHHHOPRRRVERRRRVPRRRVERRRRPPRRRVERVOOHHHHHHHHHHKK.",
    "KOVHHHHHHHHHKHHHHOREERRRRPPVRREERVRRPPRRREERVOOHHHHHHHHHHKK...",
    "KHHHHHHHHHKK.KHHHHORRRRPPRRRVERRRRVPRRREERVOOHHHHHHHHHHKK.....",
    "KHHHHHHHKK...KHHHHHORPPRRREERRRRPPVRREERVOOHHHHHHHHHHKK.......",
    ".KHHHHKK......KHHHHHORRRVERRRRPPRRRVERVOOHHHHHHHHHHKK.........",
    ".KHHKK.........KHHHHOREERVRRPPRRREERVOOHHHHHHHHHHKK...........",
    "..KK............KHHHHORRRRVPRRREERVOOHHHHHHHHHHKK.............",
    ".................KHHHHORPPVRREERVOOHHHHHHHHHHKK...............",
    "..................KHHHHORRRVERVOOHHHHHHHHHHKK.................",
    "..................KHHHHOREERVOOHHHHHHHHHHKK...................",
    "...................KHHHHORVOOHHHHHHHHHHKK.....................",
    "....................KHHHHOOHHHHHHHHHHKK.......................",
    ".....................KHHHHHHHHHHHHHKK.........................",
    "......................KHHHHHHHHHHKK...........................",
    "......................KHHHHHHHHKK.............................",
    ".......................KHHHHHKK...............................",
    "........................KHHKK.................................",
    ".........................KK..................................."
  ] };
  const sign = { x: 21, y: 8, rows: [
    "......................KK....",
    "....................KKHHKKK.",
    "..................KKHHHHHHHK",
    "................KKHHHHYOHHHK",
    "..............KKHHOHYYYYOOHK",
    "............KKHHHOIOOYYGGOHK",
    "..........KKHHOHYYOIOOGGOOHK",
    "........KKHHHOIOOYYOIOOOOHHK",
    "......KKHHOHYYOIOOGGGOOOOHK.",
    "....KKHHHOIOOYYOIOOGOOOOHHK.",
    "...KHHOHYYOIOOGGGOOOOOHHHK..",
    "..KHHOIOOYYOIOOGOOOOHHHHK...",
    "..KHHYOIOOGGGOOOOOHHHHKK....",
    ".KHHYYYOIOOGOOOOHHHHKK......",
    ".KHGGYGGGOOOOOHHHHKK........",
    "KHOOGGGGOOOOHHHHKK..........",
    "KHOOOGOOOOHHHHKK............",
    "KHOOOOOOHHHHKK..............",
    "KHOOOOHHHHKK................",
    "KHHHHHHHKK..................",
    ".KKHHHKK....................",
    "...KKK......................"
  ] };
  const awning = { x: 22, y: 16, rows: [
    "...................................h.....",
    ".................................hhOh....",
    "...............................hhOOOZh...",
    ".............................hhOOOZZPh...",
    "...........................hhCCOZZPPPPh..",
    ".........................hhCCCWWPPPPPPZh.",
    ".......................hhOCCWWWWPPPPZZZh.",
    ".....................hhOOOZWWWWWWPZZZZZFh",
    "...................hhOOOZZPWWWWWWWZZZFFFh",
    ".................hhCCOZZPPPPWWWWWWZFFFFOh",
    "...............hhCCCWWPPPPPPZWWWWCCFFFFh.",
    ".............hhOCCWWWWPPPPZZZWWCCCCOFOOh.",
    "...........hhOOOZWWWWWWPZZZZZFCCCCShOhh..",
    ".........hhOOOZZPWWWWWWWZZZFFFCCCSh.h....",
    ".......hhCCOZZPPPPWWWWWWZFFFFOSSSh.......",
    ".....hhCCCWWPPPPPPZWWWWCCFFFFhhhh........",
    "...hhOCCWWWWPPPPZZZWWCCCCOFOOh...........",
    ".hhOOOZWWWWWWPZZZZZFCCCCShOhh............",
    "hOOOZZPWWWWWWWZZZFFFCCCSh.h..............",
    "hOZZPPPPWWWWWWZFFFFOSSSh.................",
    ".hPPPPPPZWWWWCCFFFFhhhh..................",
    ".hPPPPZZZWWCCCCOFOOh.....................",
    "..hPZZZZZFCCCCShOhh......................",
    "...hZZZFFFCCCSh.h........................",
    "...hZFFFFOSSSh...........................",
    "....hFFFFhhhh............................",
    "....hOFOOh...............................",
    ".....hOhh................................",
    "......h.................................."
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
    const t = frame % 32;
    paint(shop);
    paint(roof);
    const swing = Math.sin(t*Math.PI/16);
    const sway = Math.round(2*swing);
    const lift = Math.round(Math.abs(swing));
    for (const [x,y] of [[27,15],[41,8]]) {
      line("K",x,y,x+sway,y+6-lift,2);
      line("O",x,y,x+sway,y+6-lift);
    }
    paint(sign,sway,-lift);
    paint(awning);
    return canvas;
  };
})();
return bakery_iso;
},
function(){
const sunflower_iso = (() => {
  // ひまわり　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 83;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#3a1f2b", G: "#ffbd0d", Y: "#fff98a",
    O: "#cf6926", H: "#582627", V: "#145438", N: "#37983b",
    U: "#8bcc3f", L: "#d3f459", Z: "#ffde1e", T: "#bb5013",
    F: "#f28d0a", J: "#8b4022"
  };
  const stalk = { x: -1, y: 24, rows: [
    "..........................KKK...........................",
    ".........................KVVVK..........................",
    "........................KVVVVVK.........................",
    "........................KVVVVVK.........................",
    "........................KNNNVVK.........................",
    ".......................KVNUNVVK.........................",
    ".......................KVNUNVVK.........................",
    ".......................KNUNNVK..........................",
    ".......................KNUNNVK..........................",
    ".......................KNUNVVK............KKK...........",
    "......................KVUNNVVK........KKKKVVVKKK........",
    "......................KNUNNVVK......KKVVVVVUUUVVKKKKKKK.",
    "......................KNUNNVK......KVVVUULLLLLUUUUVVVVVK",
    "......................KUNNVVK.....KVVUULLUUUUUUUUUUUNVK.",
    "......................KUNNVVK.....KVULLUUUUUUUUUVVNNVVK.",
    ".....................KNUNNVVK....KVULUUUUUUUUVVVNNNVVK..",
    "...........KKKK......KUNNNVVK...KVVUUUUUUUVVVNNNNNNVVK..",
    ".......KKKKVVVVKKKK..KUNNVVK...KVNUUUUUVVVNNNNNNNNVVK...",
    ".....KKVVVUUUNVVVVVK.KUNNVVK...KNUUUVVVNNNNNNNNNNVVVK...",
    "....KVVVNULLLUUUUNVVKKUNNVVK..KVVNVVNNNNNNNNNNNNVVVK....",
    "....KVNUULUUNLLLUUNVVKUNNVVK...KVVVNNNNNNNNNNNVVVVK.....",
    "...KVNULLUUUUNUUUUUNVKUNNVVK..KVUVVVVVNNNNNNNVVVVK......",
    "...KVULUUUVVUNUUUUUUNVNUNNVVKKUUVKKVVVVVVNNVVVVKK.......",
    "..KVNUUUUNNNVVNVUUUUUVVUNNVVVUVVK..KKVVVVVVVVVK.........",
    "..KVUUNNNVVNNNNNVVVUUUVVNNVVUVVK.....KKKKKKKKK..........",
    ".KVNNVVVVVVVNNNNNNUVVUUVNNVUVVK.........................",
    ".KVVVVVKKVVVVNNNNUNNNVNNVVUVKK..........................",
    "KVVKKKK..KKVVVNNUNNNNNVVVVVVK...........................",
    ".KK........KVVVNNNNNNNNUVVVVK...........................",
    "............KVVVVVNNNNKUNVVVK...........................",
    ".............KKVVVVVVKKUNVVVK...........................",
    "...............KKKKKK.KUNNVVVK..........................",
    "......................KNUNNVVK..........................",
    ".......................KUNNVVK..........................",
    ".......................KUNNVVK..........................",
    ".......................KUNNVVK..........................",
    ".......................KUNNVVK..........................",
    ".......................KNNNVVK..........................",
    "........................KVVVK...........................",
    ".........................KKK............................"
  ] };
  const bloom = { x: 1, y: -2, rows: [
    "........................K........................",
    ".......................KHK.......................",
    "..................KKK.KHZHK.KKK..................",
    ".............KK..KTTTKHZZOHKTTTK..KK.............",
    "............KHHKKTYYYTHZZOHTZYYTKKHHK............",
    "...........KHZZHHTZYYYTFFOTZZYYTHHZZHK...........",
    "...........KHZZOTZZGGGGTFTZZZGGYTZZZHK...........",
    "..........KKHZZZTZZGGGGTFTZZGGGGTZZOHKK..........",
    ".........KTTTZFFTZZGGGGGTZZZGGGGTFFOTTTK.........",
    "........KTYYYTTFTZZZGGGFTFZZGGGGTFTTZZZTK........",
    ".......KTZYYGGGTTZZFFFFTFFFFFFGGTTZZZZYYTK.......",
    ".....KKKTZZGGGGGTFFFFFFTFFFFFFFTFZZZZGYYTKKK.....",
    "....KHHHTZZZGGGFFTFFFFFTOOFFFFTFFFZZGGGYTHHHK....",
    "...KHZZOOTZZZGFFFTFOOOTTTOOTTTFFFFFGGGGTZZZZHK...",
    "...KHZZZFTZZZFFFFTOTOOOGOJJJJJTHFFFFGGGTFZZZHK...",
    "....KHZZFFTZFFFFFOOOOGGDJJJGDJJJHFFFFGTFFZOHK....",
    "....KHTTTTTFFFFFTOOGGJDDGDJDDODJJHJFFTTTTTTHK....",
    "...KTTYGGGGTFFFOOOOJJJGDDDGDJDDJODHTTFZZZZZTTK...",
    "..KTYYGGGGGFTFOOOOJGDJDDGDDDDJODDDJHFFZZZZZZYTK..",
    "..KTYYGGGGFFFTTOOJJDDJJJDDDDDJDDODJJDFFZGGGYYTK..",
    "..KTZZZGGGFFFOTOJJGDGDGDJDDJJJODDDJDDFFGGGGYYTK..",
    "...KTZZZZZFFFTTJJJDDDDDDODJJODDDODHHHDFGGGGYTK...",
    "..KHHTZZZZFFFTTJGDJJGDODDDODDDJJDDJDHDFGGGGTHHK..",
    ".KHOOOTTZFFFOTTJDDGDDDDDJJDDODJJDJDDHDFFGTTFZZHK.",
    "KHZZZFFFTTFFOTTJJJDDJODODJJJDDJDDDDHJDFTTFFFZZZHK",
    ".KHZZFTTGFTTTTTJJGDJJDDDDODJJJDJJDHHDDTFZTTFZZHK.",
    "..KHHTGGGGFFFHTJJDDODJDDJDDODDDHDDJDDDFZZZZTHHK..",
    "...KTYGGGGFFFHHHGDJDDODJJODDDJJDJDDDDDFZZZZZTK...",
    "..KTYYGGGGFFFOHHDDODJDDODDDJDHDDDDDJDFFGGGZZZTK..",
    "..KTYYGGGZFFFOHHHHDDJODDDJJDDJDJDJDDDFFGGGGYYTK..",
    "..KTYZZZZZZFFFOHHHHODDDODHDDHDDDDDDDTFGGGGGYYTK..",
    "...KTTZZZZZFTTTOJHHDDODDDHHJDHDDDDDFFTGGGGYTTK...",
    "....KHTTTTTTFFFFDJJDHDDHHJDDDJDDJDDFFFTTTTTHK....",
    "....KHOZFFTGFFFFFOJJDDDJDDJDDDDDDDFFFZTFFZZHK....",
    "...KHZZZFTGGGFFFFFODDDDDDDDDDDDDFFFFZZZTFZZZHK...",
    "...KHZZZZTGGGGFFFFFTOODDDDDDDOFTFFFGZZZTOOZZHK...",
    "....KHHHTYGGGZZFFFTFFFFOOTFFFFFTFFGGGZZZTHHHK....",
    ".....KKKTYYGZZZZFTFFFFFFFTFFFFFFTGGGGGZZTKKK.....",
    ".......KTYYZZZZTTGGFFFFFFTFFFFZZTTGGGYYZTK.......",
    "........KTZZZTTFTGGGGZZFTFGGGZZZTFTTYYYTK........",
    ".........KTTTOFFTGGGGZZZTGGGGGZZTFFZTTTK.........",
    "..........KKHOZZTGGGGZZTFTGGGGZZTZZZHKK..........",
    "...........KHZZZTYGGZZZTFTGGGGZZTOZZHK...........",
    "...........KHZZHHTYYZZTOFFTYYYZTHHZZHK...........",
    "............KHHKKTYYZTHOZZHTYYYTKKHHK............",
    ".............KK..KTTTKHOZZHKTTTK..KK.............",
    "..................KKK.KHZHK.KKK..................",
    ".......................KHK.......................",
    "........................K........................"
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
  function each(part, plot) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") plot(part.x + i, part.y + j, row[i], i, j);
      }
    });
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const breeze = Math.sin(t*Math.PI/18);
    each(stalk,(x,y,c) => {
      const shift = Math.round(3*breeze*Math.min(1,(60-y)/29));
      dot(x+shift,y,c);
    });
    paint(bloom,Math.round(3*breeze),Math.round(breeze*breeze));
    return canvas;
  };
})();
return sunflower_iso;
},
function(){
const lifebar_iso = (() => {
  // ハートの体力計　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 84;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453359", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", p: "#ff635d",
    V: "#067f50", N: "#1fd659", U: "#70ff69", L: "#b4ff85",
    X: "#0cb854", F: "#ff5356", I: "#ecffca", Q: "#271e3e"
  };
  const casing = { x: 13, y: 2, rows: [
    "........................................KKKKKK....",
    "......................................KKBBSSBBK...",
    "....................................KKBBSSSSSSSKK.",
    "..................................KKBBSSSSSSASSBBK",
    "................................KKBBSSSSSSWCAWWSBK",
    "..............................KKBBSSSSSSWWCCAAWSBK",
    "............................KKBBSSSSSSWWCCSSAAASBK",
    "..........................KKBBSSSSSSWWCCBBSSAAASBK",
    "........................KKBBSSSSSSWWCCBBKBSSHAASBK",
    "......................KKBBSSSSSSWWCCBBKKKBSSGHHSBK",
    "....................KKBBSSSSSSWWCCBBKKQQKBSHYGHSBK",
    "..................KKBBBSSSSSWWCCBBKKQQDQKBHGGGASBK",
    "................KKBBBSSSSSWWCCBBKKQQDDDQKBHGOHASBK",
    "..............KKBBBSSSSSWWCCBBKKQQDQDDDQKBSHHAASBK",
    "............KKBBBSSSSSWWCCBBKKQQDDDQDDDQKBSSAAASBK",
    "..........KKBBBSSSSSWWCCBBKKQQDQDDDQDDDQKBSSAAASBK",
    "........KKBBBSSSSSWWCCBBKKQQDDDQDDDQDDDQKBSSAASSBK",
    "......KKBBBSSSSSWWCCBBKKQQDQDDDQDDDQDDDQKBSSAASBK.",
    "....KKBBBSSSSSWWCCBBKKQQDDDQDDDQDDDQDDKKBBSSASBBK.",
    "..KKBBBSSSSSCWCCBBKKQQDQDDDQDDDQDDDQKKBBCCAASSBK..",
    ".KBBBSSSSSCCCCBBKKQQDDDQDDDQDDDQDDKKBBCCAASSBBK...",
    "KBBSSSSSCCCCBBKKQQDQDDDQDDDQDDDQKKBBCCAASSBBBBK...",
    "KBSSSSCCCCBBKKQQDDDQDDDQDDDQDDKKBBCCAASSBBBBKK....",
    "KBBSCCCCBBKKQQDQDDDQDDDQDDDQKKBBCCAASSBBBBKK......",
    "KBBACCBBKKQQDDDQDDDQDDDQDDKKBBCCAASSBBBBKK........",
    "KBBACCBKQQDQDDDQDDDQDDDQKKBBCCAASSBBBBKK..........",
    "KBBSAABKDDDQDDDQDDDQDDKKBBCCAASSBBBBKK............",
    "KBBSAABKDDDQDDDQDDDQKKBBCCAASSBBBBKK..............",
    "KBBSAABKDDDQDDDQDDKKBBCCAASSBBBBKK................",
    "KBBSSABKDDDQDDDQKKBBCCAASSBBBBKK..................",
    "KBBSSABKDDDQDDKKBBCCAASSBBBBKK....................",
    "KBBSSABKDDDQKKBBCCAASSBBBBKK......................",
    "KBBSSABKDDKKBBCCAASSBBBBKK........................",
    "KBBSSSBKKKBBCCAASSBBBBKK..........................",
    "KBBSSSBKBBCCAASSBBBBKK............................",
    "KBBSSSBBCCAASSBBBBKK..............................",
    "KBBSSSSCAASSBBBBKK................................",
    "KBBSSSSASSBBBBKK..................................",
    "KBBSSSSSBBBBKK....................................",
    "KBBSSSBBBBKK......................................",
    "KBBSBBBBKK........................................",
    "KBBBBBKK..........................................",
    "KBBBKK............................................",
    "KBKK..............................................",
    ".K................................................"
  ] };
  const heart = { x: -1, y: 16, rows: [
    "..................KKKKKKK.....",
    ".................KMMMMMMMK....",
    "....KKKKKK......KMMMEEEEEMK...",
    "...KMMEEMMK....KMMMEPPPPPEMK..",
    "..KMMEEPPEEKK.KMMMEPRFFRRPEMK.",
    "..KMEEPPPPPEMKMMMEPRWWWFFFPEMK",
    ".KMEEPPPPPPPEMMMERPFFFFFFFRREK",
    "KMEEPPPPPPPPPPMEEPFFFFFFFFFREK",
    "KMEEPPPWWWPPPPPEPFFFFFFFFFFREK",
    "KMEERPWWWWFFPPPRFFFFFFFFFFRREK",
    "KMMERPWWWFFFFFPFFFFFFFFFFRRREK",
    "KMMEERWWFFFFFFFFFFFFFFFFFRRREK",
    "KMMEERRFFFFFFFFFFFFFFFFFRRRREK",
    "KMMEERRFFFFFFFFFFFFFFFFRRRRREK",
    "KMMEEpRRFFFFFFFFFFFFFFRRRRREEK",
    "KMMMEEpRFFFFFFFFFFFFRRRRRREEK.",
    "KMMMEERpRFFFFFFFFFFRRRRRRREK..",
    "KMMMEERRpRRFFFFFFRRRRRRRREEK..",
    ".KMMMEERRppRRFFRRRRRRRRREEK...",
    ".KMMMMEERRRpRRRRRRRRRRREEK....",
    "..KMMMMEEERRpRRRRRRRRREEMK....",
    "...KMMMMEEERRpRRRRRRREEMK.....",
    "....KMMMMMEERRppRRRREEMK......",
    ".....KKMMMMEERRRRRREEMK.......",
    ".......KMMMMEEERRREEMK........",
    "........KMMMMEEEREEMK.........",
    ".........KMMMMEEEEKK..........",
    "..........KMMMMEEK............",
    "...........KKMMEK.............",
    ".............KMK..............",
    "..............K..............."
  ] };
  const cell = { x: 25, y: 24, rows: [
    "..LU",
    "LLUN",
    "UUUN",
    "UINX",
    "NNNX",
    "NNNX",
    "NNXV",
    "XXVV",
    "VV.."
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
    const full = Math.min(7,2+Math.floor(t/6));
    paint(casing);
    for (let i=0;i<full;i++) paint(cell,4*i,-2*i);
    if (t>=6 && t<33 && t%6<3) {
      star(23+4*full,29-2*full-t%6,3,"W","I");
    }
    paint(heart,-3,t>=30 && t<34 ? -1 : 0);
    return canvas;
  };
})();
return lifebar_iso;
},
function(){
const gift_iso = (() => {
  // 贈り物の箱　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffef1", R: "#fd3649", E: "#cf1638", M: "#881934",
    P: "#ff9381", O: "#cb8043", H: "#85402b", m: "#571e33",
    p: "#ff635d", h: "#512531", T: "#eab05e", F: "#fff1c2",
    I: "#ffda90"
  };
  const parcel = { x: 2, y: 14, rows: [
    "...........................h...........................",
    ".........................hhFhh.........................",
    ".......................hhFFFFFhh.......................",
    ".....................hhFFFFFFFFFhh.....................",
    "...................hhFFFFFFFFFFFFFhh...................",
    ".................hhFFFFFFFFFFFFFFFFFhh.................",
    "...............hhFFFFFFFFFFFFFFFFFFFFFhh...............",
    ".............hhFFFFFFFFFFFFFFFFFFFFFFFFFhh.............",
    "...........hhFFFFFFFFFFFFFFFFFFFFFFFFFFFFFhh...........",
    ".........hhFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFhh.........",
    ".......hhFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFhh.......",
    ".....hhFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFhh.....",
    "...hhFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFhh...",
    ".hhFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFhh.",
    "hIFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIh",
    "hOOOFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFTTIh",
    "hOOOOOFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFTTTTIh",
    "hOOOOOOOFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFTTTTTTIh",
    "hOIIOOOOOOFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFTTTTTTFFIh",
    "hOIIIIOOOOOMFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFMTTTTTFFFFIh",
    "hOIIIIIIOOOMMMFFFFFFFFFFFFFFFFFFFFFFFFFFFMMMTTTFFFFFFIh",
    "hOIIIIIIIIOMMMMMFFFFFFFFFFFFFFFFFFFFFFFMMMMMTFFFFFFFFIh",
    "hOIIIIIIIIIEMMMMMMFFFFFFFFFFFFFFFFFFFMMMMMMRFFFFFFFFFIh",
    "hORRIIIIIIIREEMMMMMOFFFFFFFFFFFFFFFTMMMMMRRPFFFFFFFPPIh",
    "hOEERRIIIIIREEEEMMMOOOFFFFFFFFFFFTTTMMMRRRRPFFFFFPPRRIh",
    "hOEEEERRIIIREEEEEEMOOOOOFFFFFFFTTTTTMRRRRRRPFFFPPRRRRIh",
    "hOEEEEEERRIREEEEEREIOOOOOOFFFTTTTTTFRPRRRRRPFPPRRRRRRIh",
    "hOEEEEEEEERREEEEEREIIIOOOOOTTTTTTFFFRPRRRRRPPRRRRRRRRIh",
    "hOMMEEEEEEEREEEEEREIIIIIOOOTTTTFFFFFRPRRRRRPRRRRRRRMMIh",
    "hOIIMMEEEEEREEEEEREIIIIIIIOTTFFFFFFFRPRRRRRPRRRRRMMFFIh",
    "hOIIIIMMEEEREEEEEREIIIIIIIIFFFFFFFFFRPRRRRRPRRRMMFFFFIh",
    "hOIIIIIIMMEREEEEERERIIIIIIFWWFFFFFFPRPRRRRRPRMMFFFFFFIh",
    "hOIIIIIIIIMREEEEEREERRIIIIFWWFFFFPPRRPRRRRRPMFFFFFFFFIh",
    "hOIIIIIIIIIREEEEEREEEERRIIFWWFFPPRRRRPRRRRRPFFFFFFFFFIh",
    "hOIIIIIIIIIREEEEEREEEEEERRFWWPPRRRRRRPRRRRRPFFFFFFFFFIh",
    "hOIIIIIIIIIREEEEEREEEEEEEERPPRRRRRRRRPRRRRRPFFFFFFFFFIh",
    "hHOOIIIIIIIREEEEEREMEEEEEEERRRRRRRRMRPRRRRRPFFFFFFFIIHh",
    "hHHHOOIIIIIREEEEEREIMMEEEEERRRRRRMMFRPRRRRRPFFFFFIIHHHh",
    ".hHHHHOOIIIREEEEEREIIIMMEEERRRRMMFFFRPRRRRRPFFFIIHHHHh.",
    "..hhHHHHOOIEEEEEEREIIIIIMMERRMMFFFFFRPRRRRRRFIIHHHHhh..",
    "....hhHHHHOMEEEEEREIIIIIIIMMMFFFFFFFRPRRRRRMIHHHHhh....",
    "......hhHHHMMMEEEREIIIIIIIFWWFFFFFFFRPRRRMMMHHHhh......",
    "........hhHHMMMMEEEIIIIIIIFWWFFFFFFFRRRMMMMHHhh........",
    "..........hhHHMMMMEIIIIIIIFWWFFFFFFFRMMMMHHhh..........",
    "............hhHHMMMOIIIIIIFWWFFFFFFIMMMHHhh............",
    "..............hhHHMHOOIIIIFWWFFFFIIHMHHhh..............",
    "................hhHHHHOOIIFWWFFIIHHHHhh................",
    "..................hhHHHHOOIFFIIHHHHhh..................",
    "....................hhHHHHOFIHHHHhh....................",
    "......................hhHHHHHHHhh......................",
    "........................hhHHHhh........................",
    "..........................hhh.........................."
  ] };
  const lid = { x: -1, y: 8, rows: [
    ".............................hhh.............................",
    "...........................hhWWWhh...........................",
    ".........................hhWWWWWWWhh.........................",
    ".......................hhWWWWWWWWWWWhh.......................",
    ".....................hhWWWWWWWWWWWWWWWhh.....................",
    "...................hhWWWWWWWWWWWWWWWWWWWhh...................",
    ".................hhPPWWWWWWWWWWWWWWWWWWWEEhh.................",
    "...............hhRRRPPPWWWWWWWWWWWWWWWEEEppphh...............",
    ".............hhRRRRRRRPPPWWWWWWWWWWWEEEppppppphh.............",
    "...........hhRRRRRRRRRRRPPPWWWWWWWEEEppppppppppphh...........",
    ".........hhWPPPRRRRRRRRRRRPPPWWWEEEpppppppppppEEEWhh.........",
    ".......hhWWWWWPPPRRRRRRRRRRRPPPEEpppppppppppEEEWWWWWhh.......",
    ".....hhWWWWWWWWWPPPRRRRRRRRRRRPPPpppppppppEEEWWWWWWWWWhh.....",
    "...hhWWWWWWWWWWWWWPPPRRRRRRRRRRRPPPpppppEEEWWWWWWWWWWWWWhh...",
    ".hhWWWWWWWWWWWWWWWWWPPPRRRRRRRRRRRPPPpEEEWWWWWWWWWWWWWWWWWhh.",
    "hWWWWWWWWWWWWWWWWWWWWWPPPRRRRRRRRRRRPPPWWWWWWWWWWWWWWWWWWWWWh",
    "hTTWWWWWWWWWWWWWWWWWEEEpPPPRRRRRRRRRRRPPPWWWWWWWWWWWWWWWWWFFh",
    "hTTTTWWWWWWWWWWWWWEEEpppppPPPRRRRRRRRRRRPPPWWWWWWWWWWWWWFFFFh",
    "hTTTTTTWWWWWWWWWEEEpppppppppPPPRRRRRRRRRRRPPPWWWWWWWWWFFFFFFh",
    "hTTTTTTTTWWWWWEEEpppppppppppEEPPPRRRRRRRRRRRPPPWWWWWFFFFFFFFh",
    "hTTTTTTTTTTWPEEpppppppppppEEEWWWPPPRRRRRRRRRRRPPPWFFFFFFFFFFh",
    "hHHTTTTTTTTTEPPpppppppppEEEWWWWWWWPPPRRRRRRRRRPPRFFFFFFFFFHHh",
    "hHHHHTTTTTTTEEEPPpppppEEEWWWWWWWWWWWPPPRRRRRPPRRRFFFFFFFHHHHh",
    ".hhHHHHTTTTTEEEEEPPpEEEWWWWWWWWWWWWWWWPPPRPPRRRRRFFFFFHHHHhh.",
    "...hhHHHHTTTEEEEEERPEWWWWWWWWWWWWWWWWWWWWPPRRRRRRFFFHHHHhh...",
    ".....hhHHHHTEEEEEERETWWWWWWWWWWWWWWWWWWWFRPRRRRRRFHHHHhh.....",
    ".......hhHHHMEEEEERETTTWWWWWWWWWWWWWWWFFFRPRRRRRMHHHhh.......",
    ".........hhHMMMEEERETTTTTWWWWWWWWWWWFFFFFRPRRRMMMHhh.........",
    "...........hhMMMMERETTTTTTTWWWWWWWFFFFFFFRPRMMMMhh...........",
    ".............hhMMMMETTTTTTTTTWWWFFFFFFFFFRMMMMhh.............",
    "...............hhMMMHTTTTTTTTTWFFFFFFFFFHMMMhh...............",
    ".................hhMHHHTTTTTTTWFFFFFFFHHHMhh.................",
    "...................hhHHHHTTTTTWFFFFFHHHHhh...................",
    ".....................hhHHHHTTTWFFFHHHHhh.....................",
    ".......................hhHHHHTWFHHHHhh.......................",
    ".........................hhHHHHHHHhh.........................",
    "...........................hhHHHhh...........................",
    ".............................hhh............................."
  ] };
  const tails = { x: 8, y: 20, rows: [
    "...................mmmmmmmmmm..............",
    ".................mmMMMMMMMMMMmm............",
    "...............mmMMRRRRRRRMMMMMmm..........",
    ".............mmMMRRRRRRRRRRRMMMMMm.........",
    "...........mmMMRPRRRRRRRRRRRRRMMMMmm.......",
    ".........mmMMRPPRRRRMMRRRRRRPRRRMMMMm......",
    ".......mmMMRPPRRRRRMMmMMMRRRRPPRRRMMMmm....",
    ".....mmMMRPPRRRRRRMMm.mMMMMRRRRPPRRRMMMmm..",
    "...mmMMRPPRRRRRRRMMm...mmMMMRRRRRPPRRRMMMm.",
    ".mmMMRPPRRRRRRRMMMm......mMMMRRRRRRRMMMMMMm",
    "mMMRRRRRRRRRRRMMmm........mMMMMRRRRMMMMmmm.",
    ".mmmMMMRRRRRRMMm...........mmMMMRRRMmmm....",
    "....mmmRRRRMMMm..............mmMMRRRm......",
    ".....mRRMMMMmm.................mMMMRMm.....",
    ".....mMMMMmm....................mmMMMm.....",
    "....mMMmmm........................mmMm.....",
    ".....mm.............................m......"
  ] };
  const left = { x: 4, y: 7, rows: [
    "....mmmmmmm.................",
    "...mMMMMMMMmm...............",
    "..mMMRpppRRMMm..............",
    "..mMRpPWWWPPRMmm............",
    ".mMRpPWpppppPpMMm...........",
    "mMRpPWpppppppPPMMmm.........",
    "mMpPpppppppppppPRMMm........",
    "mMppppRmmmppppppPpMMm.......",
    ".mMppRmmmmmmmRRRpppMMm......",
    ".mMpRmmmmmmmmmmRRRRRMMm.....",
    ".mMRRRmmmmmmmmmmmRRRRMMm....",
    ".mMMRREEmmmmmmmmmmRRRRRMm...",
    "..mMMMREEEEmmmmmmmmmRRRRm...",
    "...mMMMMEEEEEEEEEmmmmmRRRm..",
    "....mmMMMEEEEEEEEEEEEEERRRm.",
    "......mMMMEEEEEEEEEEEMRRRRRm",
    ".......mmMMMMEEEEEMMMMMMMMm.",
    ".........mmmmMMMMMMMMMMMMMm.",
    ".............mmmmmmMMMMMMm..",
    "...................mmmmmm..."
  ] };
  const right = { x: 27, y: 5, rows: [
    ".................mmmmmmm....",
    "...............mmMMMMMMMm...",
    "..............mMMEERRREMMm..",
    "............mmMEPPWWWPREMm..",
    "...........mMMRPRRRRRWPREMm.",
    ".........mmMMPPRRRRRRRWPREMm",
    "........mMMEPRRRRRRRRRRRPRMm",
    ".......mMMRPRRRRRRmmmERRRRMm",
    "......mMMRRREEEmmmmmmmERRMm.",
    ".....mMMEEEEEmmmmmmmmmmERMm.",
    "....mMMEEEEmmmmmmmmmmmEEEMm.",
    "...mMEEEEEmmmmmmmmmmEEEEMMm.",
    "...mEEEEmmmmmmmmmEEEEEMMMm..",
    "..mEEEmmmmmEEEEEEEEEMMMMm...",
    ".mEEEEEEEEEEEEEEEEEMMMmm....",
    "mEEEEEMEEEEEEEEEEEMMMm......",
    ".mMMMMMMMMEEEEEMMMMmm.......",
    ".mMMMMMMMMMMMMMmmmm.........",
    "..mMMMMMMmmmmmm.............",
    "...mmmmmm..................."
  ] };
  const knot = { x: 22, y: 15, rows: [
    ".......m.......",
    "....mmmpmmm....",
    "...mPPPPppRm...",
    "..mPPWWPPppRm..",
    ".mPPPPPPpppREm.",
    ".mpPPPPpppRREm.",
    "mRppppppppRREMm",
    ".mppppppRRREMm.",
    ".mRRRRRRRREEMm.",
    "..mRRRREEEMMm..",
    "...mEEEEMMMm...",
    "....mmmMmmm....",
    ".......m......."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 7, 1, 1);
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
    const lift = [0,0,0,1,2,3,3,2,1,0,1,1,0][t] || 0;
    const spring = [0,1,1,0,0,-1,-1,-1,-1,1,1,0,-1,0][t] || 0;
    paint(parcel);
    paint(lid,0,-lift);
    paint(tails,0,-lift);
    paint(left,spring,Math.min(0,spring)-lift);
    paint(right,-spring,Math.min(0,spring)-lift);
    paint(knot,0,-lift);
    return canvas;
  };
})();
return gift_iso;
},
function(){
const cloudsync_iso = (() => {
  // クラウドに保存　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 83;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", A: "#80c1f4", C: "#b9f2ff", W: "#fffefd",
    V: "#1d428e", N: "#1d79db", U: "#2aa9fc", L: "#63d5ff"
  };
  const cloud = { x: -3, y: 0, rows: [
    "..........................KKKKKKKKKKK.............................",
    "........................KKCCCCCCCCCCCKK...........................",
    "......................KKCCCCCCCCCCCCCCCKK.........................",
    ".....................KCCCCCCCCWWWWWCCCCCCK........................",
    "....................KCCCCCCWWCWWWWWCCCCCCCK.......................",
    "...................KCCCCCWWWWWCCCCCCCCCCCCCK......................",
    "..................KCCCCWWWWWWCCCCCCCCCCCCCCCK.....................",
    ".................KCCCCWWWWWCCCLLCCCCCCCCCCLLLK....................",
    "................KCCCCWWWWCLCCCCCLLLLCCCCLLLLLLK...................",
    "................KCCCWWWLLLCLLLLLLLLLLLCCLLLLLLKKKKKKK.............",
    "...............KCCCCWWWLCCLLLLLLLLLLLLLLCCLLLLCCCCCCCKKK..........",
    "...............KCCCWWWLCLLLLLLLLLLLLLLLLLLLCCCCCCCCCCCCCK.........",
    "..............KNCCWWWLCLLLLLLLLLLLLLLLLLLLLLCCCCCCCCCCCCCK........",
    ".............KNCCWWWCLLLLLLLLLLLLLLLLLLLLLLLLCCCCCCCCCCCCCK.......",
    ".............KNCCCWCLLLLLLLLLLLLLLLLLLLLLLLLLCCCCCCCCCCCCLLK......",
    "............KNNCCCCCLLLLLLLLLLLLLLLLLLLLLLLLLLCCCCCCCCCCLLLLK.....",
    "............KNNCCCCLLLLLLLLLLLLLLLLLLLLLLLLLLLCCCCCCCLLLCLLLLK....",
    "..........KKKCCCCCCLLLLLLLLLLLLLLLLLLLLLLLLLLLLCCCCLLCCCCCLLLK....",
    ".........KCCCCCCCLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLCLLCCCCCCCCCUK....",
    "........KCCCCLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLCCCCCCCCCCCCK...",
    ".......KCCCLLCCCLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLCCCCCCCCCCK..",
    "......KCCCCCCLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLCCCCCCLLK..",
    ".....KCCCCWWWWLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLCCCLLLLLK.",
    "....KCCCCWCLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLCLLLLLLLK.",
    "....KCCCWCCLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUK",
    "...KCCCWCCCCLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUULLUUUK",
    "...KCCCCCCCCLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUUUUUUUUUUUK",
    "..KNCCCCCCCCLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUUUUUUUUUUUUUUUUUK",
    ".KNNCCCCCCCLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUUUUUUUUUUUUUUUUUUUUUUUNK",
    ".KNNCCCCCLLLLLLLLLLLLLLLLLLLUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNNK",
    "KNNNCCCLLLLLLLLLLLLLLLUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNNNK",
    "KNNNCLLLLLLLLCLLLLLUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNNNNK",
    "KNNNLLLLLLLLLLLUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNNNNK.",
    "KNNNLLLLLALLUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNUNNNNK.",
    "KNNNNLLLLUAAUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNUUNNNNK..",
    "KVVVVLLUUUUUAAUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNNUUNNNNNVK..",
    "KVVVVVUUUUUUUUAAAAAAUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNNNNUUNNNNNVVK...",
    "KVVVVVVUUUUUUUNNNNNUUUUUUUUUUUUUUUUUUUUUUUUUNNNNNUUUUNNNNNVVVVK...",
    "KVVVVVVVUUUUNNNNNNNNUUUUUUUUUUUUUUUUUUNNNNNNNNUUUNNNNNVVVVVVVK....",
    ".KVVVVVVVUNNNNNNNNNNNNUUUUUUNNNNNNNNNNNNNNNNNNNNNVVVVVVVVVVVK.....",
    ".KVVVVVVVVNNNNNNNNNNNNNVVVVVNNNNNNNNNNNNNNNVVVVVVVVVVVVVVVVK......",
    "..KVVVVVVVVVVNNNNNNNVNNNNNNNNNNNNVVVVVVVVVVVVVVVVVVVVVVVVKK.......",
    "...KVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVKVVVVVKK.........",
    "....KVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVKK.KKKKK...........",
    ".....KVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVKKK...................",
    "......KVVVVVVVVVVVVVKKKKKVVVVVVVVVVVVVVVKKKK......................",
    ".......KKKVVVVVVVKKK.....KKKKKKKKKKKKKKK..........................",
    "..........KKKKKKK................................................."
  ] };
  const large = { x: 16, y: 20, rows: [
    "...............KK.................",
    "..............KCCKK...............",
    ".............KCCCCWK..............",
    "............KCCCCWCWK.............",
    "...........KCCCCWWWCWK............",
    "..........KCCCCWWWWWCWK...........",
    ".........KCCCCWWWWWWWCWK..........",
    "........KCCCCWWWWWWWWWCWK.........",
    ".......KCCCCWWWWWWWWWWWCWK........",
    "......KCCCCWWWWWWWWWWWWWCWK.......",
    ".....KCCCCWWWWWWWWWWWWWWWCWK......",
    "....KCCCCWWWWWWWWWWWWWWWWWCWK.....",
    "...KCCCCWWWWWWWWWWWWWWWWWWWCWK....",
    "..KCCCCWWWWWWWWWWWWWWWWWWWWWCWK...",
    ".KCCCCWWWWWWWWWWWWWWWWWWWWWWWCWK..",
    "KCCCCWWWWWWWWWWWWWWWWWWWWWWWWWCWK.",
    ".KKCWWWWWWWWWWWWWWWWWWWWWWWWWWWCWK",
    "...KKKKKKCCCWWWWWWWWWWWWWKKKKKKKK.",
    "........KCCCWWWWWWWWWWWWWK........",
    "........KCCCWWWWWWWWWWWWWK........",
    "........KCCCWWWWWWWWWWWWWK........",
    "........KCCCWWWWWWWWWWWWWK........",
    "........KCCCWWWWWWWWWWWWWK........",
    "........KCCCWWWWWWWWWWWWWK........",
    "........KCCCWWWWWWWWWWWWWK........",
    "........KCCCWWWWWWWWWWWWWK........",
    "........KCCCWWWWWWWWWWWWWK........",
    "........KCCCWWWWWWWWWWWWWK........",
    "........KCCCWWWWWWWWWWWWWK........",
    "........KCCCWWWWWWWWWWWWWK........",
    "........KCCCWWWWWWWWWWWWWK........",
    "........KAACWWWWWWWWWWWWWK........",
    "........KAAAWWWWWWWWWWWWWK........",
    ".........KKAAAAAAAAAAAAAAK........",
    "...........KKKKKKKKKKKKKK........."
  ] };
  const medium = { x: 18, y: 22, rows: [
    ".............KK...............",
    "............KCCKK.............",
    "...........KCCCCWK............",
    "..........KCCCCWCWK...........",
    ".........KCCCCWWWCWK..........",
    "........KCCCCWWWWWCWK.........",
    ".......KCCCCWWWWWWWCWK........",
    "......KCCCCWWWWWWWWWCWK.......",
    ".....KCCCCWWWWWWWWWWWCWK......",
    "....KCCCCWWWWWWWWWWWWWCWK.....",
    "...KCCCCWWWWWWWWWWWWWWWCWK....",
    "..KCCCCWWWWWWWWWWWWWWWWWCWK...",
    ".KCCCCWWWWWWWWWWWWWWWWWWWCWK..",
    "KCCCCWWWWWWWWWWWWWWWWWWWWWCWK.",
    ".KKCWWWWWWWWWWWWWWWWWWWWWWWCWK",
    "...KKKKKCCCWWWWWWWWWWWKKKKKKK.",
    ".......KCCCWWWWWWWWWWWK.......",
    ".......KCCCWWWWWWWWWWWK.......",
    ".......KCCCWWWWWWWWWWWK.......",
    ".......KCCCWWWWWWWWWWWK.......",
    ".......KCCCWWWWWWWWWWWK.......",
    ".......KCCCWWWWWWWWWWWK.......",
    ".......KCCCWWWWWWWWWWWK.......",
    ".......KCCCWWWWWWWWWWWK.......",
    ".......KCCCWWWWWWWWWWWK.......",
    ".......KCCCWWWWWWWWWWWK.......",
    ".......KCCCWWWWWWWWWWWK.......",
    ".......KAACWWWWWWWWWWWK.......",
    ".......KAAAWWWWWWWWWWWK.......",
    "........KKAAAAAAAAAAAAK.......",
    "..........KKKKKKKKKKKK........"
  ] };
  const small = { x: 21, y: 24, rows: [
    "...........K.............",
    "..........KCKK...........",
    ".........KCCCWK..........",
    "........KCCCWCWK.........",
    ".......KCCCWWWCWK........",
    "......KCCCWWWWWCWK.......",
    ".....KCCCWWWWWWWCWK......",
    "....KCCCWWWWWWWWWCWK.....",
    "...KCCCWWWWWWWWWWWCWK....",
    "..KCCCWWWWWWWWWWWWWCWK...",
    ".KCCCWWWWWWWWWWWWWWWCWK..",
    "KCCCWWWWWWWWWWWWWWWWWCWK.",
    ".KCWWWWWWWWWWWWWWWWWWWCWK",
    "..KKKKKCCWWWWWWWWWKKKKKK.",
    "......KCCWWWWWWWWWK......",
    "......KCCWWWWWWWWWK......",
    "......KCCWWWWWWWWWK......",
    "......KCCWWWWWWWWWK......",
    "......KCCWWWWWWWWWK......",
    "......KCCWWWWWWWWWK......",
    "......KCCWWWWWWWWWK......",
    "......KCCWWWWWWWWWK......",
    "......KCCWWWWWWWWWK......",
    "......KACWWWWWWWWWK......",
    "......KAAWWWWWWWWWK......",
    ".......KAAAAAAAAAAK......",
    "........KKKKKKKKKK......."
  ] };
  const mini = { x: 23, y: 27, rows: [
    ".........K...........",
    "........KCKK.........",
    ".......KCCCWK........",
    "......KCCCWCWK.......",
    ".....KCCCWWWCWK......",
    "....KCCCWWWWWCWK.....",
    "...KCCCWWWWWWWCWK....",
    "..KCCCWWWWWWWWWCWK...",
    ".KCCCWWWWWWWWWWWCWK..",
    "KCCCWWWWWWWWWWWWWCWK.",
    ".KCWWWWWWWWWWWWWWWCWK",
    "..KKKKCCWWWWWWWKKKKK.",
    ".....KCCWWWWWWWK.....",
    ".....KCCWWWWWWWK.....",
    ".....KCCWWWWWWWK.....",
    ".....KCCWWWWWWWK.....",
    ".....KCCWWWWWWWK.....",
    ".....KACWWWWWWWK.....",
    ".....KAAWWWWWWWK.....",
    "......KAAAAAAAAK.....",
    ".......KKKKKKKK......"
  ] };
  const tiny = { x: 26, y: 30, rows: [
    ".......KK.......",
    "......KCWK......",
    ".....KCWCWK.....",
    "....KCWWWCWK....",
    "...KCWWWWWCWK...",
    "..KCWWWWWWWCWK..",
    ".KCWWWWWWWWWCWK.",
    "KCWWWWWWWWWWWCWK",
    ".KKKKCWWWWWKKKK.",
    "....KCWWWWWK....",
    "....KCWWWWWK....",
    "....KCWWWWWK....",
    "....KCWWWWWK....",
    "....KAWWWWWK....",
    "....KAAAAAAK....",
    ".....KKKKKK....."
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
    paint(cloud);
    if (t<11) {
      paint(large,0,[0,0,0,0,-1,-2,-3,-5,-7,-9,-11][t]);
    } else if (t<17) {
      paint([medium,medium,small,mini,mini,tiny][t-11],0,-t-1);
    } else if (t<=20) {
      star(33,21+17-t,3,"W");
    } else if (t>=24) {
      const entry = [tiny,mini,mini,small,small,medium,medium];
      paint(entry[t-24] || large,0,Math.max(0,31-t)*2);
    }
    return canvas;
  };
})();
return cloudsync_iso;
}
]);
