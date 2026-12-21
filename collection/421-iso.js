window.pixelBatch("421-iso",[
function(){
const shepherd_iso = (() => {
  // 丘の羊飼い　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", S: "#8893b6", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", s: "#f39964", t: "#ffdab3",
    V: "#154336", N: "#237942", U: "#4db349", T: "#ea9647",
    I: "#ffdf9e", J: "#aa5128", j: "#482333"
  };
  const keeper = { x: -5, y: -2, rows: [
    ".................KKKKKKKKK........................",
    "..............KKKKKKKKKKKKKKK.....................",
    "............KKKKKNNNNUUUUNKKKKK...................",
    "...........KKKNUUUUUUUUUUUUNNKKK..................",
    ".........KKKNUUUUUUUUUUUUUUUUNNKKK................",
    "........KKKUUUUUUUUUUUUUUUUUUUUNKKK...............",
    ".......KKNUUUUUUUUUUUUUUUUUUNNNNNNKK..............",
    "......KKNUUUUUUUUUUUUUUUUJJJNNNNONNKK.............",
    ".....KKNUUUUUUUUUUUUOOOOOOOOJTTTTOOJKK............",
    "....KKNUUUUUUUUUUUOOOOOOOOOOOTTTTOOJHOKKK.........",
    "....KKNUUUUUUUUUOTTTTOOTTTTOTTTTTOTTTTOOJK........",
    "...KKNVUUUUUUUUOOTTTTOOTTTTOOOHOOOTTTTOOJHK.......",
    "...KKNVUUUUUUUOOTTTTTOTTTTTOOOOHHTTTTTOHOHKK......",
    "..KKNVUUUUUUUOOOOOHOOOOOHOOOHJJJJOOHOTTTTOOJK.....",
    "..KKNVUUUUUUOTTTOOOOHHOOOHHHJHHHHOOOOTTTTOOJHK....",
    "..KKNUVUUUUJOTTTTTTTOOJJJJJJHjjtjHJJTTTTTOHJHK....",
    ".KKNVVVUUUUJTTTOTTTTOOJHHHHHjjttttHHOOHOOOHJHK....",
    ".KKNVVVUUUUOOOHTTTTTOHJHttjtttttttttOOOHHHJHjK....",
    ".KKNVVVNNUJOOOOOOHOOOHJHttttttttttttHJJJJJHjjK....",
    ".KKVVVVNNNJJHJJOOOHHHJHjttttttttttttsHHHHHjjK.....",
    ".KKVVVVVNNTTTHHHJJJJJHjjttttttttttttssssjjjKK.....",
    ".KKVVVVVNOTTTTOOHHHHHjjttttttttttttssKKssjjKK.....",
    ".KKVVVVVNTTTTTOHJHsjttttttKKKttttttsKKWKsHjKK.....",
    ".KKVVVVVNOOHOOOHJHsstttttKKWWKttttssKKKKsHjKK.....",
    ".KKVVVVVNOOOHHHJHjsstttttKKWWKtttsssKHHKsHjKK.....",
    ".KKVVVVVNHJJJJOHjjsHtttttKKKKKttsssssKKsHHKK......",
    ".KKVVVVVNNHTTTTOOJsHtttttKHHHKtsssssssssHHKK......",
    "KKVVVVVVNNOTTTTOOJHHttttttKKKssssssssssHHjKK......",
    "KKVVVVVVNNTTTTTOHJHtttttttssssssssssssHHHKCK......",
    "KKVVVVVNNNOOHOOOHJHssPPPPssssssHHHsssHHHKWCAKK....",
    "KKVVVVKNNNOOOHHHJHjssPPPPssssssHHHssHHHHKWCCKKK...",
    "KKVVKKKKNNHJJJJJHjjssssssssssssssssHHHHKWWCCANKK..",
    "KKVKKKKWKVNHHHHHjjHssssssssssssssHHHHHKWWWCCANNKK.",
    ".KKK..KWWKKVNNjNNNjjHssHssssssHHHHHHHHWWWCCAANNVKK",
    "..K...KCWWWKVVVVVVVVjjHHHHHHHHHHHHHKHWWWCCCASNNVKK",
    "......KKCCCWKKVVVVVVVVVVHHHHHHHHHKKWHWCCCCAASNNVKK",
    ".....KKVAACWWWKKKVVVVVVVVHKKKKKKKCCHCCCCAAASNNVVKK",
    ".....KKVVSAWWWWWWKKKKKKKKHWCWWWWWAHCCCAAASSSNNVVKK",
    ".....KKVVNNWWWWWCWWWWWWWWWHWCCCCCHSAAAASSSSNNVVVKK",
    ".....KKVVNNCWWWWWCCCCCCWWWHWAACCCHAASSSSNNNNVVVVKK",
    "....KKVVNNNNCCCCCAACCCACCCCHCSAAHASSSSNNNNVVVVVKK.",
    "....KKVVNNNUAACCCASAAAAAACCHAAAHSSSNNNNVVVVVVVKK..",
    "....KKVVNNNUUSAAAASSSSSSSAAAHSHSSHHVVVVVVVVVKKK...",
    "....KKVNNNNUUUUUSSSNNNNHHHHSHSHHHHHHHHVVVVKKKK....",
    "...KKVVNNNUUUUUUUUNNNNNHHHHHHHTHHHHHHHHVVVVKK.....",
    "...KKVNNNNUUUUUUUUNNNNHHHHHHHHTHHHHHHHHHVVVKK.....",
    "...KKVNNNNUUUUUUUNNNNNHHHHHHHHTHHHHHHHHHVVVVKK....",
    "...KKVNNNUUUUUUUUNNNNNHHHHHHHHTHHHHHHHHHVVVVKK....",
    "..KKVNNNNUUUUUUUUNNNNNHHHHHHHHHTHHHHHHHHHVVVKK....",
    "..KKVNNNUUUUUUUUUNNNNHHHHHHHHHHTHHHHHHHHHVVVVKK...",
    "..KKNNNNUUUUUUUUNNNNNHHHHHHHHGGGGHHHHHHHHVVVVKK...",
    "..KKNNNNNNNNUUUUNNNNNNHHHHHHHGGGGHHHHHHHHVVVKK....",
    ".KKVVVNNNNNNNNNNNNNNNNNHHHHHHGGGGHHHHHHHHHVVKK....",
    ".KKVVVVVNNNNNNNNNNNNNNNNNHHHHHTHHHHHHHHHHHVKK.....",
    "..KKKVVVVVNNNNNNNNNNNNNNNNHHHTHHHHHHHHHHVVKK......",
    "...KKKKVVVVVNNNNNNNNVVVVVVVHHTHHHHHHHVVVVVKK......",
    ".....KKKKVVVVVVVVVVVVVVVVVVVVHHHHHHVVVVVVKK.......",
    ".......KKKKVVVVVVVVVVVVVVVVVVVHHVVVVVKKKKK........",
    "........KKJKKKKKKKKVVVVVVVVVVKKKKKKKKjKKK.........",
    "........KKJJJJJJJJJKKKKKKKKKKKKjjjjjKKK...........",
    ".........KKHJJJJHHHHjjKKKKKKKKKKKKKKKK............",
    "..........KKHHHHHHjjjKK........KKKKK..............",
    "...........KKKjjjjjKKK............................",
    "............KKKKKKKKK.............................",
    "..............KKKKK..............................."
  ] };
  const crook = { x: 31, y: 5, rows: [
    "......KKKKK.........",
    ".....KJJJHHKKK......",
    "...KKJJJJJJJHHK.....",
    "..KJJJJJIIJJJHHK....",
    ".KJJJJIIjJIIJJHjK...",
    "KJJJIIHjjjjJIJHHK...",
    "KJJJHjjjKjjjJJJHjK..",
    "KJJJHjjK.KKjJJJHjK..",
    "KJJJHjKK...KJJJHjK..",
    "KJJJJIIOK..KJJJHjK..",
    "KjJJIIIIOK.KJTJHjK..",
    "KjjIIIIOOJKKJTJHjK..",
    ".KjOIIOOJJKKJTJHjK..",
    "..KOOOOJJHKKJTJHjK..",
    "...KJJJJHK.KJTJHjK..",
    "....KHHHK..KJTJHjK..",
    ".....KKK...KJTJHjK..",
    "...........KJTJHjK..",
    "...........KJTJHjK..",
    "...........KJTJHjK..",
    "...........KJTJHjK..",
    "...........KJTJHjK..",
    "...........KJTJHjK..",
    "...........KJTJHjK..",
    "...........KJTJHjK..",
    "..........KtttssjK..",
    ".........KtttttssK..",
    "........KttttttsssK.",
    "........KttttttsssK.",
    ".......KstttttssssHK",
    ".......KsttttsssssHK",
    ".......KssssssssssHK",
    "........KsssssssssK.",
    "........KsssssssHHK.",
    ".........KsssssHHK..",
    "..........KHHHHHjK..",
    "...........KJTJHjK..",
    "...........KJTJHjK..",
    "...........KJTJHjK..",
    "...........KJTJHjK..",
    "...........KJTJHjK..",
    "...........KJTJHjK..",
    "...........KJTJHjK..",
    "...........KJTJHjK..",
    "...........KJTJHjK..",
    "...........KJTJHjK..",
    "...........KJTJHjK..",
    "...........KJTJHjK..",
    "...........KJTJHjK..",
    "...........KJJJHjK..",
    "...........KJJJHjK..",
    "...........KjJHHjK..",
    "...........KjjjjjK..",
    "............KjjjK...",
    ".............KKK...."
  ] };
  const whistle = { x: 4, y: 25, rows: [
    ".......................KKK.........",
    "......................KOOOK........",
    "......................KGOOOK.......",
    ".....................KHOGOOOKK.....",
    "......KK............KKKHOGOOOOKKK..",
    "...KKKNNKKK....KKKKKNtttssGGYYYGGK.",
    "..KNUUUUNNNKKKKCWWCCtttttssYYYYYGOK",
    ".KUUUUUUUUUNNWWWWWWttttttsssYYYGGOK",
    ".KUUUUUUUUUUWWWWWWsttttsssssHYGGGOK",
    "KUUUUUUUUUUUWWWWWWsttttsssssHGGGOHK",
    "KUUUUUUUUUUCWWWWWWssssssssssHOOOHHK",
    "KUUUUUUUUUUCWWWWWCCssssssssHHOHHHK.",
    "KVUUUUUUUUUCCCCCCCCCsssssHHKKKKKK..",
    "KVUUUUUUUUUUCCCCCCAAAHHHHHK........",
    ".KVNUUUUUUUUAAAAAAAASSSNVK.........",
    ".KVVVNUUUUUUUSAAAASSSSNVVK.........",
    "..KKVVVVNUUUUUUSSSSSNVVVK..........",
    "....KKVVVVVNUUUUNNNVVVKK...........",
    "......KKKVVVVVNNVVVVKK.............",
    ".........KKKVVVVVVKK...............",
    "............KKKKKK................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 17, y + 10, 1, 1);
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
    const t = frame % 60;
    const lift=Math.min(1,Math.max(0,(t-4)/12),Math.max(0,(50-t)/10));
    paint(keeper);
    turn(crook,45,35,(.16-.24*lift)*180/Math.PI,0,-Math.round(5*lift),true);
    paint(whistle,-Math.round(3*(1-lift)),Math.round(8*(1-lift)));
    for(const start of [18,29]){
      const age=t-start;
      if(age>=0&&age<8)star(36+age,26-age,age<5?2:1,"Y");
    }
    return canvas;
  };
})();
return shepherd_iso;
},
function(){
const shellknight_iso = (() => {
  // よろいのオウムガイ　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", P: "#ff8980", G: "#ffbf2f",
    O: "#ca7026", H: "#733828", q: "#363047", Z: "#10959a",
    X: "#3bd7bf", T: "#ea9647", F: "#fff2ce", I: "#ffdf9e",
    J: "#aa5128", Q: "#0b5263"
  };
  const shell = { x: -1, y: -1, rows: [
    "......................KKKKK............................",
    ".................KKKKKFFFGGKKKKK.......................",
    "..............KKKIIFWWFFFIIIGGFIKKK....................",
    "............KKIIIIIIWWWWWIIIIIFFFIIKKK.................",
    "...........KFFIIIIIIWWWWWIIIIIFFFDDDDDK................",
    ".........KKFWWWIIIIIWWWWWIIIIIFFDWWWCADK...............",
    "........KFFWWWWWIIIIIWWWWWIIIIFFDWWWCADTK..............",
    ".......KGIWWWWWWIIIIIWWDDDDDIIFFDCCCCADTTK.............",
    "......KGIIIWWWWWTTTTTTDWWWCADIFFDCCAASDGTTK............",
    ".....KDDDDDIWTIIJJJJJJDWWWCADIFFDSSSSDDGITTKK..........",
    "....KDWWWCADIIJOOOOOOODCCCCADOFFFDDDDDGGDDDDDK.........",
    "....KDWWWCADFOOJJJJJJJDCCAASDOOFFFGGGGGDWWWCADK........",
    "...KFDCCCCADOJJJHHHHHHDSSSSDDJOOFGGGGGGDWWWCADK........",
    "...KFDCCAASDJJHHHHHHHHHDDDDDOJJOOGGGGGIDCCCCADK........",
    "..KFFDSSSSDDJHHHFFFFFFFIHHHHHOJJOOGGGKKKKKKKKKK........",
    "..KFFFDDDDDJHHFFFFFFFFFIIIIIHHOJJOJKKCCCCCCCCDKKK......",
    ".KGGGTIOOJJHHFFFFFFJJJJIIIIIIHHOJKKCCCCCCCKKKCCKKK.....",
    ".KGGGIHOJJHHFFFFFJOOOOJJJIIIITHHKCCACCCKKKKKKKKKDKK....",
    ".KGGTIHOJJHFFFFJOOJJJJOOJJIITTTKCCCAAKKKKKKKKKKKKDKK...",
    "KGGGIIHOJJHFFFOOJJJHHHHJOJJITTKCCCCAAKKKKKKKKKKKKKKK...",
    "KGGTIIOJJHHFFHOJJHHHHHHHHOJJTKCACCAASDKKKKKKKKKKKKKKK..",
    "KIDDDDDJJHFFFOJJHHHIIIIHHOJJKSCCAAASSKKKqqqqqqqqKKKDKK.",
    "KDWWWCADJHFFHOJJHFIIIIIIHHOKSCCCSSSSDKKqqqqqqqqqqKKDKK.",
    "KDWWWCADJHFFHOJJHIIIJIIIIHOKCCCCKDDDKqqqqqqqqqqqqqKKKK.",
    "KDCCCCADJHIIHOJJHIIOJJIIIHKSCCCCKKKKqqqqqqqqqqqqqqKKDKK",
    "KDCCAASDJHIIHOOJJIHOJJHITKDCCCCKKKKKqqqqqqqqqqqqqqqKDKK",
    "KDSSSSDDJHIIHHOOJJJOJJHTTKSCCCCKKKKqqqqqqqqqqqqqqqqKDKK",
    "KTDDDDDJJHIIIHHOOOOOJJHTTKSCCCKKKKqqqqqqqqqqqqqqqqqKDKK",
    ".KTOTHHOJJIIIIHHJJJJJHHTKDCCCCKKKKqqqqqqqqqqqqqqqqqKDKK",
    ".KTOTTHOJJHIIIIHHHHHHHTTKSCCCCKKKqqqqqqqqqqqqqqqqqqKDKK",
    ".KTOOTHHOJJIIITTHHHHHTTTKSCCCKKKKqqqqqqqqqqqqqqqqqqKDKK",
    "..KTOOTHHOJJTTTTTTTTTTTKDSCCCKKKqqqqqqqqqqqqqqqqqqqSDKK",
    "..KTOOOTHOJJJJTTTTTTTTJKDSCCCKKKqqqqqqqqqqqqqqqqqqqDKK.",
    "...KTOOOHHOOOJJJJJJJJOOKDSCCCKKKqqqqqqqqqqqqqqqqqqqDKK.",
    "...KTJODDDDDJOOOOOOOOJJKDSCCAKKKqqqqqqqqqqqqqqqqqqSDKK.",
    "....KODWWWCADHJJJJJJJJHKDSCCCAAKqqqqqqqqqqqqqqqqqqDKK..",
    "....KODWWWCADHHHHHHHHHHKDSCCCAAKqqqqqqqqqqqqqqqqqSDKK..",
    ".....KDCCCCADOHHHHHHHHJKDACCAASDqqqqqqqqqqqqqqqqqDDKK..",
    ".....KDCCAASDJJJJDDDDDJKDDAAASSKqqqqqqqqqqqqqqqqSDKK...",
    ".....KDSSSSDDJJJDWWWCADHKDSSSDDKqqqqqqqqqqqqqqqSDKK....",
    "......KDDDDDHHHHDWWWCADHKDSSDCKKKqqqqqqqqqqqqqqDDKK....",
    ".......KKKKHOHHHDCCCCADHKDDSSCCKKqqqqqqqqqqqqqDDKK.....",
    "...........KHHHHDCCAASDHHKDDSSCCKKqqqqqqqqqqSDDKK......",
    "............KKHHDSSSSDDHHHKDDSSSCKKqqqqqqqqSDDKK.......",
    "..............KKKDDDDDHHHHKDDDSSSSSSKKKSSSDDDKK........",
    ".................KKKKKHHHHHKDDDDSSSSSSSSDDDDKK.........",
    "......................KKKKKKKKDDDDDDDDDDDDKKK..........",
    "............................KKKDDDDDDDDDKKKK...........",
    "..............................KKKKKKKKKKKK.............",
    "...............................KKKKKKKKK..............."
  ] };
  const tentacles = { x: 30, y: 30, rows: [
    "............KKK.................",
    "...........KZZZKK...............",
    "..........KZZZZZZKK.............",
    "..........KQZZZZZZZKK...........",
    ".........KKQQZZZZZZZZKK.........",
    ".........KKKQQQZZZZZZZZKKK......",
    ".........KKKKQQQQZZZZZZZZZKKKK..",
    "........KZKQKKKQQQQZZZZZZZZZZZK.",
    "........KZZKZKQKKQQQQZXXXZZZZZQK",
    "........KZZKZKQZZKKQQQQQZXXXXZQK",
    ".......KZZZKZZKQZZZKKQQQQQQQQQQK",
    "......KZZZZKZZKQQZZZZKKKQQQQQQK.",
    ".....KZZZZXKZZZKQZZZZZKKKKKKKK..",
    "...KKZZZXXZKZZZZKQZZZZZZK.......",
    "..KZZZZXZQQKQZZZKQQZXZZZZK......",
    ".KZZZZXZQQQKQZZZZKQQZXXZZZKK....",
    "KZZZXXZQQKK.KZZZZQKQQQZXZZZZK...",
    "KQZXZQQQK...KZZZZQKKQQQZXZZZZK..",
    "KQQQQQQK....KZZZZQK.KKQQZXXZZQK.",
    ".KQQQKK.....KZZXZZK...KQQQZXZQK.",
    "..KKK.......KQZXZZQK...KQQQQQQK.",
    "............KQZZXZZK....KKQQQK..",
    ".............KQZXZZQK.....KKK...",
    ".............KQZZXZQK...........",
    "..............KQZXZQK...........",
    "..............KQQQQQK...........",
    "...............KQQQK............",
    "................KKK............."
  ] };
  const face = { x: 28, y: 16, rows: [
    "...........KKKKKKKKK............",
    "........KKKZZZZZZFFFKKK.........",
    ".......KZXXXXXFFFGGGGGFKK.......",
    ".....KKXXXXXFFFIIIIIIGGGFK......",
    "....KZXXXXXFFFIIIIIIIKKqGFK.....",
    "...KZXXXXXFFFIIIIIIIKKKKqGFK....",
    "...KXXXXXXFFIIIIIIIKKKWWWqGK....",
    "..KZXXXXXFFGIIIIIIKKKKWWWqKOK...",
    ".KZXXXXXXFFIIIIIIIKKKKWWWqqGK...",
    ".KZXXXXXXFFIIIIIIIKKKKKKqqKGFK..",
    ".KZXXXXXFFFGIIIIIIKKKKKqqqKGFK..",
    "KZZZXXXXFFFGIIIIIIqKKKqqqqKOFK..",
    "KZZZZXXXFFFGGGIIGGqqqqqqqKKOFK..",
    "KZZZZZZZFFFGGGGGGGqqZZZZKKKOK...",
    "KZZZZZZZZFFGGGGGGGGqZZZZKKOOK...",
    "KZZZZZZZZFFGGGGGGGGGKKKKKOOOK...",
    ".KZZZZZZZZFFGGGGGGGGGKKKOOHK....",
    ".KZZZZZZZZFFFGGGGGGGGGOOOHOHK...",
    ".KQZZZZZZPPPPFGGGGGGOOOOHOOOHK..",
    "..KZZZZZZPPPPFFOOOOOOOOHOOOOOHK.",
    "...KQZZZZZZZZZFFFOOOOOFHOOOOOOHK",
    "...KQQQZZZZZZQQQQFFFQQQHHOOOOHK.",
    "....KQQQQQQQQQQQQQQQQQQHHOOHHK..",
    ".....KKQQQQQQQQQQQQQQQKHHHHHK...",
    ".......KQQQQQQQQQQQQQK.KKHHK....",
    "........KKKQQQQQQQKKK....KK.....",
    "...........KKKKKKK.............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 12, 1, 1);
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
    const t = frame % 60;
    const k=(t+50)%60;
    const hide=Math.min(1,Math.max(0,(k-8)/10),Math.max(0,(44-k)/16));
    paint(shell);
    const reach=Math.max(0,1-1.33*hide);
    const length=Math.round(tentacles.rows.length*reach);
    for(let j=0;j<length;j++){
      const row=tentacles.rows[Math.floor(j*tentacles.rows.length/length)];
      const shift=Math.round(3*Math.sin(t*Math.PI/10+j/4)*j/length);
      for(let i=0;i<row.length;i++)if(row[i]!==".")dot(tentacles.x+i+shift-Math.round(hide*5),tentacles.y+j,row[i]);
    }
    each(face,(u,v,c,i,j)=>{
      const x=u-Math.round(28*hide);
      if(hide>.48&&(j<3||j>15))return;
      if(x>31&&(x>35||j>=5&&j<=18))dot(x,v,c);
    });
    return canvas;
  };
})();
return shellknight_iso;
},
function(){
const kiwi_iso = (() => {
  // 夜のキーウィ　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", R: "#f43c49", M: "#7e1933",
    P: "#ff8980", O: "#ca7026", H: "#733828", p: "#ff90b5",
    h: "#512531", T: "#ea9647", F: "#fff2ce", I: "#ffdf9e",
    J: "#aa5128"
  };
  const feet = { x: 8, y: 28, rows: [
    "..................KKK..........",
    ".................KHHHK.........",
    "................KJOJHHK........",
    "...............KhJOJHHhK.......",
    "...............KhJJOJHHK.......",
    "...KKK.........KhJJOJHHhK......",
    "..KHHHK........KhhJOJHHhK......",
    ".KJOJHHK........KhJJOJHHK......",
    "KhJOJHHhK.......KhJJOJHHhK.....",
    "KhJJOJHHK.......KhhJOJHHhK.....",
    "KhJJOJHHhK.......KhJOJHHhK.....",
    "KhhJOJHHhK.......KhJOJHHhK.....",
    ".KhJJOJHHK.......KJOJJHHhKKKK..",
    ".KhJJOJHHhK.....KhJOJJHJJJJJJK.",
    ".KhhJOJHHhK.....KhJJJJJTTTIJJK.",
    "..KhJOJHHhK.....KhHTJJJJJJJIIHK",
    "..KhJOJHHhK.....KhHJTJJJJHHHHK.",
    "..KJOJJHHhKKKK..KhHHJTTJJJHHK..",
    ".KhJOJJHJJJJJJK.KJTHHJJTJJJK...",
    ".KhJJJJJTTTIJJK.KTJJHHHJTJIHK..",
    ".KhHTJJJJJJJIIHKHJJJHHHHJJJIK..",
    ".KhHJTJJJJHHHHK.KHHHKKKHHHHHK..",
    ".KhHHJTTJJJHHK...KHK...KHHHK...",
    ".KJTHHJJTJJJK.....K.....KKK....",
    ".KTJJHHHJTJIHK.................",
    "KHJJJHHHHJJJIK.................",
    ".KHHHKKKHHHHHK.................",
    "..KHK...KHHHK..................",
    "...K.....KKK..................."
  ] };
  const kiwi = { x: 0, y: 1, rows: [
    "..............................KKKKKKK......................",
    "............................KKOOOOOOJKK....................",
    "..........................KKOOTOOOOOOOJKK..................",
    ".........................KOTTTTTTTOOOOOJJK.................",
    "........................KOTTTTTTTTOOOOOJJJK................",
    ".......................KOTTTTTTTTTTTOOOOJJJK...............",
    "................KKKKKKKOTTTTTTTTTTTOOOOOJJJJK..............",
    "............KKKKOOOOJJOTTTTTTTTTTTTOOOOOJJJJHK.............",
    "..........KKOOOOOOOOOOOTTTTTTTTTTTTOOOOOJJJJJK.............",
    "........KKOOOOOOOOOOOOOTTTTTTTTTTTOOOIIIJJJJJHK............",
    ".......KOOOOOOOOOOOOOOOTTTTTTTTTTTOIIIIIIIJJJHK............",
    "......KOOOOOOOOOOTTOJOOTTTTTTTTTTOIIIIIIIIIJJHhK...........",
    ".....KOOOOOOOOOTTOOOOOOTTTTTTTTTOOIIIhhhIIIJJHhK...........",
    "....KOOOOOOOOOTOOOOOOOOOTTTTTTOOOIIIhhWWhIIIJHhK...........",
    "...KOOOOOOOOOTTOOOOOJOOOOOOOOOOOOIIIhhWWhIIIHHhK...........",
    "..KOOOOOOOOTTOOOOOOTJOOOOOOOOOOOOIIIhhhhhIIIHHhK...........",
    "..KOOOOOOOTOOOOOOOTOJOOOOOOOOOOOOIIIhHHHhIIIHHHKK..........",
    ".KOOOOOOOTTOOOOOOTOOJJOOOOOOOOOOOIIIIhhhIIIIHHHIHKK........",
    ".KOOOOOTTOOOOOOOTOOOJJJOOOOOOOOOJJIIIIIIIIHHHIFIIHHK.......",
    "KJOOOOTOOOOOOOOOOOOOJJJJJJOOJJPPPPPIIIIIIIHOIIIFFIHHK......",
    "KJOOOTOOOOOOOOOHOOOOOJJJJJJJJPPPPPPPIIIIIIHOOIIIIFIHK......",
    "KJOOTOOOOOOOOOHOOOOOTJJJJJJJJJPPPPPJJIIIHHHHOOIIIIFIHK.....",
    "KJOOOOOOOOOOOOHOOOOOOOJJJJJJJJJJJJJJJJJHHHhHOOOIIIFIHK.....",
    "KJOOOOOOOOOHOHOOOOOHOOJJJJJJJJJJJJJJJHHHHhhHOOOOIHIFIHK....",
    "KJJOOOOOOOHOHOOOOOHOOJJHJJJJJJJJJJJJHHHHhhhHHOOOIIIFIHK....",
    "KJJJOOOOOOHHOOOOOOHJJJJJHHJJJJJJJHHHHHHhhhhKHHHOOIIIFIHK...",
    "KJJJJOOHOHOOOOOOOHJJJJJHJHHHHHHHHHHHHhhhhhK.KHHHOOIIFIHK...",
    "KJJJJJHJHOOOOOJJHJJJJJHJJJhHHHHHHHhhhhhhhK...KHHHOOIIFIHK..",
    "KJJJJJHHJJJJJJJHJJJJJJHJJJJJhhhhhhhhhhhKK.....KKHHHOIIIHK..",
    "KJJJJHJJJJJJJJJJJJJJJHJJJJJJJJhhhhhhhhK.........KHHHIIIHK..",
    ".KJJHJJJJJJJJJJJJJJJHJJJJJJJJJJHHHhhhK...........KHHOIIIK..",
    ".KJHJJJJJJJJJJJJJJJHJJJJJJJJJJHHHHhhhK............KHHIIIHK.",
    "..KJJJJJJJJJJJJJJJJJJJJJJJJJJHHHHhhhK.............KHHOIIHK.",
    "..KJJJJJJJJJJJJJJJJJJJJJJJJJHHHHhhhhK..............KHHIIHK.",
    "...KJJJJJJJJJJJJJJJJJJJJJJHHHHhhhhhK...............KHHOIIK.",
    "....KJJJJJJJJJJJJJJJJJJJHHHHHhhhhhK.................KHHIIK.",
    ".....KHJJJJJJJJJJJJJJJHHHHHHhhhhhK..................KHHOIHK",
    "......KHHJJJJJJJJJJHHHHHHHhhhhhhK....................KHHOHK",
    ".......KhHHHHHHHHHHHHHHhhhhhhhhK.....................KHHOHK",
    "........KKhHHHHHHHHHhhhhhhhhhKK.......................KHHK.",
    "..........KKhhhhhhhhhhhhhhhKK..........................KK..",
    "............KKKKhhhhhhhKKKK................................",
    "................KKKKKKK...................................."
  ] };
  const worm = { x: 40, y: 43, rows: [
    "..KKK.........KKK...",
    ".KRRRK.......KRRRK..",
    "KRRRRWK.....KRpRRRK.",
    "KRRRRRRK...KRpRpRRMK",
    "KRRRRRRRKKKRpRRRRRMK",
    ".KRRRpRRRRRpRRRMMMMK",
    "..KMMRpppppRRRMMMMK.",
    "...KMMRRRRRRRMMKKK..",
    "....KMMMMMMMMMK.....",
    ".....KMMMMMMMK......",
    "......KKKKKKK......."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 11, 1, 1);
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
    const t = frame % 60;
    const k=(t+12)%60;
    const dip=Math.max(0,Math.min(1,(k-4)/13,(31-k)/10));
    paint(feet);
    turn(kiwi,19,32,.23*dip*180/Math.PI,0,0,true);
    if(k<45){
      const pickup=Math.max(0,Math.min(1,(k-21)/11));
      each(worm,(x,y,c,i,j)=>{
        const dx=Math.round(Math.sin(t*Math.PI/6+j*.5)+3*pickup);
        dot(x+dx,y-Math.round(8*pickup),c);
      });
    }
    return canvas;
  };
})();
return kiwi_iso;
},
function(){
const firearrow_iso = (() => {
  // 火鳥の矢　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", R: "#f43c49", M: "#7e1933",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", o: "#ff6b22", J: "#aa5128"
  };
  const arrow = { x: -1, y: -1, rows: [
    "...........................................................K.",
    ".........................................................KKCK",
    ".......................................................KKCCDK",
    ".....................................................KKCCCBK.",
    "...................................................KKCCCAWBK.",
    ".................................................KKCCCCWWBDK.",
    "...............................................KKCCCCCWWBBK..",
    ".............................................KKCCCCCWWWBBCK..",
    "...........................................KKDCCCCCWWWBBBCK..",
    ".........................................KKDCCCCCWWWWBBBCDK..",
    ".......................................KKDCCCCCCWWWWBBBBCK...",
    ".....................................KKDCCCCCCCWWWWWBBBCDK...",
    "...................................KKDCCCCCCCWWWWWWBBBBCDK...",
    ".................................KKDCCCCCCCCWWWWWWBBBBCDK....",
    "................................KDCCCCCCCCWWWWWWWBBBBBCDK....",
    "...............................KDCCCCCCCCWWWWWWWBBBBBCBDK....",
    "................................KDAAAAAWWWWWWWWBBBBBBCDK.....",
    ".................................KDDAAWWWWWWWWBBBBBBBCDK.....",
    "...................K..............KODDAAAWWWWBBBBBBBCDDK.....",
    "..................KMK............KKHODDDDAABBCBBBBBBCDK......",
    ".................KMMK...........KOKHHOODDDDDBBCBBBBCBDK......",
    ".................KMMMK.........KOOOYHHOOOHHDDBCBBBBCDDK......",
    "................KMMMMK.........KHOOOOHHOOOKKKBBCBBCBDK.......",
    "...............KMMRMMK.........KHHOOOJHHOOOKKDBBCBCBDK.......",
    ".........K.....KMRRMMMK.......KOYHHOOOHHHOHK.KDBCCBDDK.......",
    "........KMK...KMMRRRMMK......KOYYOHHOOOKHHHK..KDBCBDDK.......",
    ".......KMMK..KMMRRRRMMMK....KOYYOOJHHOOOKKK...KDBBDDK........",
    ".......KMMK.KMMRRGRRRMMK...KOYYOOJHHHHOHK......KDBDDK........",
    "......KMMMK.KMMRRGRRRMMK..KOYYOOJHHHKHHHK.......KDDDK........",
    "......KMMRMKMMRRGGRRRMMMKKOYYOOJHHHK.KKK........KDDK.........",
    ".....KMMRRMMMMRRGGRRRRMMKOYYOOJHHHK..............KDK.........",
    ".....KMMPRMMMRRGGGRRRRMMOYYOOJHHHK................K..........",
    "....KMMPRRMMRRRGYGRRRRMOYYOOJHHHK............................",
    "...KMMRPRRMMRRGGYGRRRMOYYOOJHHHK.............................",
    "...KMRPRRRMRRRGGYGRMROYYOOJHHHK..............................",
    "..KMMPRRRRRRRRGYGGMROYYOOJHHHMKKK............................",
    "..KMRPRRRRRRRGGYGGMOYYOOJHHHMMMMMKK..........................",
    ".KMMPGRRRRRRRGYGOMOYYOOJHHHRRMMMMMMKKK.......................",
    ".KMMRGGGRRRRGGYOOOYYOOJHHHRRRRRRMMMMMMKK.....................",
    ".KMRRGGGGRRRGYGHOOOOOJHHHRRRRRRRRRMMMMMMK....................",
    ".KMRRRGGGGGGYGGHHOOOJHHHRRRRRRRRRRRRMMMK.....................",
    ".KMRRRGGGGGYGGOYHHOOOHHGGGGGGGGGRRRMMKK......................",
    ".KMRRRGGGGGYGOYYOHHOOOGGYYYGGGRRRMMMK........................",
    ".KMMRRGGGGYGOYYOOJHHOOOYGGGGRRRRMMKK.........................",
    ".KMMRRGGGYGOYYOOJHHHHOHGGGRRRRMMMK...........................",
    ".KMMMRGGGMOYYOOJHHHYHHHRRRRRMMMMK............................",
    "..KMMRRMMOYYOOJHHHYGGRRRRRRMMMKK.............................",
    "..KMMRMGOYYOOJHHHYGRRRRRRMMMMK...............................",
    "...KMMMOYYOOJHHHGGGRRRRRMMMMMMKKKK...........................",
    "...KMMOYYOOJHHHGGGGRRRRRRRRRRRMMMMK..........................",
    "....KOYYOOJHHHGGGGGGRRRRRRRoRMMMMK...........................",
    "...KOYYOOJHHHGGGGGGGGRRRRooMMMMKK............................",
    "..KOYYOOJHHHRGGGGGGGGRRRoRMMMKK..............................",
    ".KOYYOOJHHHRRRRRRRRGGGooRMMKK................................",
    "KOYYOOJHHHMMMMRRRRRRRoRMMMK..................................",
    "KOOOOJHHHKKMMMMMRRRRMMMMKK...................................",
    "KOOOJHHHK..KKMMMMMMMMMKK.....................................",
    "KHHJHHHK.....KKKKKKKKK.......................................",
    "KHHHHHK......................................................",
    ".KKKKK......................................................."
  ] };
  const fire = { x: 32, y: -4, rows: [
    "................M..........",
    ".....M..........M..........",
    ".....MM........MMM.........",
    ".....MMM.......MMM.........",
    ".....MMMM.....MMoMM.......M",
    ".....MMoMM....MMoMM......MM",
    ".....MMooMM..MMoooM.....MMM",
    "......MoooMM.MMoooMM...MMMM",
    "M.....MooooMMMMoooMM..MMMoM",
    "MMM...MooooMMMoooooMMMMMooM",
    "MMMM..MooGooMMoooGoMMMMoooM",
    ".MoMMMMooGGooooooGoMMMooooM",
    ".MooMMMooGGGooooGGGMMoooooM",
    ".MooooMooGGGGoooGGGooooooMM",
    ".MMooooooGGGGooGGGGGoooGoMM",
    ".MMoooooGGGGGGoGGGGGooGGoMM",
    ".MMoooooGGGGGYGGGGGGGGGooMM",
    "..MMooooGGGGYYYGGGGGGYGooM.",
    "..MMMoooGGGYYYYGGGGGYYooMM.",
    "..MMMMooooYYYYYYGGYYYGooM..",
    "...MMMMooooYYYYYGYYYYooM...",
    "....MMMMMooooYYYYYYYGoo....",
    "....MMMMMMooooYYYYYYooM....",
    ".....MMMMMMoooooYYYMMM.....",
    "......MMMMMMMMMMMMY........",
    ".........MMMMMM............"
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
    const k=(t+10)%48;
    if(k>=19&&k<40)each(fire,(x,y,c,i,j)=>{
      dot(x+Math.round((15-y)*.14*Math.sin(t*Math.PI/3+j/6)),y,c);
    });
    paint(arrow);
    if(k<29){
      for(let i=0;i<7;i++){
        const j=k-i;
        if(j<0)continue;
        const x=8+Math.round(j*1.72),y=57-x;
        disc(i<3?"Y":"o",x,y,i<4?2:1);
        if(i===0)star(x,y,3,"W");
      }
    }
    if(k>27&&k<37)star(53,5,2,"Y");
    return canvas;
  };
})();
return firearrow_iso;
},
function(){
const melonpan_iso = (() => {
  // 焼きたてメロンパン　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", T: "#ea9647", F: "#fff2ce",
    I: "#ffdf9e", J: "#aa5128"
  };
  const bread = { x: -1, y: -2, rows: [
    "..........................KKKKKKKKK..........................",
    ".....................KKKKKIIIIIIIIIKKKKK.....................",
    ".................KKKKOOOOTIIIIIIIIIITTOOKKKK.................",
    "...............KKIOTFIFFTTOOTTIIITOOTTFFFITTKK...............",
    ".............KKTOTFIIIIIIFFIITOOOTTFFIIIIIIITOKK.............",
    "...........KKIOTFIIIIIFFFFFFITTTTTIIIIIIIIIIIITOKK...........",
    "..........KIOTFIIIIFFFFFFFITIIFFIITTIIIIIIIIIIIIOOK..........",
    "........KKOOOOOIIFFFFFFFITIIFFFFFFIIOTIIIIIIIITTOOOKK........",
    ".......KTOTFFTIITTTIFFITIIFFFFFFFFFFIWOTIITTOOOTTTTOOK.......",
    "......KIOTFIIIFFFIITTTTIFFFFFFFFFFFIFWWOOOOOTTFIIIIIOOK......",
    ".....KTOFIIIIIFFFFITTITTIWFFFFFFFFFIIITOFOOFFFIIIIITIOOK.....",
    "....KTTFIIIIIFFFFITIIFIITWWFFFFFFFFITTOTFTTOTIIIIIIITTOOK....",
    "....KTFIIIIIIFWITTIFFFFFIITTFFFFFITTITFFIFFTOOIIIIIITTTIK....",
    "...KTFIIIIIIIFWWIIFFFFFFFFIITTIITTIIFFIIIIIFTTOTIIIITTTTIK...",
    "..KTTTTTIIIIITTIFFFFFFFFFFFFIITTIIFFIIIIIIIIFFTOTIIITTTTTOK..",
    "..KOOOOOOOTTTIIFFFFFFFFFFFFFITTTTIIIIIIIIIIIIIFTOWTTTTOOOOK..",
    ".KTTTTTTTOOOOIFFFFFFFFFFFFITTIWFITOTIIIIIIIIIIIITWWOOOOOOOJK.",
    ".KIIIFFFFTOTOTTIIFFFFFFFITTIIFWWFTTOOTIIIIIIIITOOOOOFTIIIITK.",
    ".KIIIIIIOOTFFTTTTIIIFFFITTIFFIIIIFFTOOTIIIIITOOOTTITOTTTTTTK.",
    "KTIIIIIOOWFIFFFTTTTIIITTIIFIIIIIIIIFTTOOTITOOTTTIIIITOOTTTTOK",
    "KTIIIIOTTWWIIIIFFTTOOOOTFFIIIIIIIIIIFFTOOOOTTIIIIITTIOOOTTTOK",
    "KTIIIOTFFIIIFIIIIFFTOOWTIIIIIIIIIIIIIITOOWTFIIIIIITTTIOOOTTOK",
    "KTTIOOFFIIIIIIIIITOOTTWWOTIIIIIIIIIITOOOTWWOIIIIITTTTTIOOOOOK",
    "KTTTOTIIIIIIIIIITOOTFFFTOFOTIIIIIITTOOTTFITOFTIITTTTTTTIOJOOK",
    "KTTOTIIIIIIIIIITOOTFIIFFTTOOTIIIITOOTTFFIIITOOTTTTTTTTTTTOJOK",
    "KTOTIIIIIIIIIITOTTFIIIIIFFTTOOTTTOOTFFIIIIIITTOTTTTTTTTTTTJOK",
    "KOOOTTTTIIIIITOTFFIIIIIIIIFTTOOOOTTFIIIIIIIIITTOOTTTWTTTOTOHK",
    "KOOOOOOOTTWITOTFFIIIIIIIIIIFFTOOTTIIWIIIIIITTIIOOOTTWWOOOOOHK",
    "KOOOOTOOOOWWOTIIIIIIIIIIIIITOOTTOOTIWWIIITTTTTIIOOOOOJJFJJOHK",
    "KOOOOOOTTOOOOFIIWIIIIIIIIITOOTIITOOTIIIFTTTTTTTIOOOOJJJOOJHHK",
    "KOOOIIIITTOTOOOTWWIIIIIIITOOTIIIITOOTTTTTTTTTTOOOOOJOOOOOJHHK",
    "KOOOTIIIIOOTTOOOTTIFIIIITOTTIIIIIITTOTTTTTTTTOOOOOOJOTTOOHHHK",
    "KOOOOTTTOOOIITTOOOTTTTITOTTIITTTTTITTOOTTTTOOOOOOOTOJOOOHHHHK",
    ".KOOOTTTOOIIIIOTTOOTTTTOTTITTTTTTWTIOOOOTWOOOOOOTTTTJOOJHHHK.",
    ".KOOOOOOOOITTIIIOOOOOOOOOITTTTTTTWWTIOOOOWWOOOOTTTOOOJJHHHHK.",
    ".KOOOOOOJTTTTTTIIIOOOOOOITTTTTTTTTTTFIOOOOJOFTTTOOOOOHHHHHHK.",
    "..KOOOOOJTTTTTTTIIIOOOOWOTTTTTTTTTTTTTOJJJOOTTTOOOOOJHHHHHK..",
    "..KJOOOOOOOOOTTTTIOOOOOWWOTTTTTTTTTTTOJJOJJOTOOOOOOHHHHHHHK..",
    "...KJOOOOOOOOOOOTTOJOOOOOOFTTTTTTTTTOJJOOOJOOOOOOJHHHHHHHK...",
    "....KJOOOOOOOOOOOOJJOTOOJJOTTTTOOOOOJJOOOOJJOOOJHHHHHHHHK....",
    ".....KJOOOOOOOOOOOJOTTTOOJJOOOOOOOOJJJOOOOJJOJJHHHHHHHHK.....",
    ".....KJJJOOOOOOOOOJOOOOOOJJOOOOOOOOJJOOOOJHJJHHHHHHHHHHK.....",
    "......KJJJJJOOOOOOOOOOOOOJJJOOOOOOOJJHJJJJJHHHHHHHHHHHK......",
    ".......KHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHHHHHHHHHHK.......",
    "........KKJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHHHHHHHHHHKK........",
    "..........KHJJJJJJJJJJJJJJJJJJJJJJJJHHHHHHHHHHHHHHK..........",
    "...........KKHHJJJJJJJJJJJJJJJJJJHHHHHHHHHHHHHHHKK...........",
    ".............KKHHHHHJJJJJJJHHHHHHHHHHHHHHHHHHHKK.............",
    "...............KKHHHHHHHHHHHHHHHHHHHHHHHHHHHKK...............",
    ".................KKKHHHHHHHHHHHHHHHHHHHHHKKK.................",
    "....................KKKKHHHHHHHHHHHHHKKKK....................",
    "........................KKKKKKKKKKKKK........................"
  ] };
  const bitten = { x: -1, y: -2, rows: [
    "..........................KKKKKKKKK..........................",
    ".....................KKKKKIIIIIIIIYKKK.......................",
    ".................KKKKOOOOTIIIIIIIYYYGGK......................",
    "...............KKIOTFIFFTTOOTTIIIYIYGGK......................",
    ".............KKTOTFIIIIIIFFIITOOOYYYGGK......................",
    "...........KKIOTFIIIIIFFFFFFITTTTIYYGGK......................",
    "..........KIOTFIIIIFFFFFFFITIIFFIYYIYGK......................",
    "........KKOOOOOIIFFFFFFFITIIFFFFFYYYYGGK.....................",
    ".......KTOTFFTIITTTIFFITIIFFFFFFFFIYIYGK.....................",
    "......KIOTFIIIFFFIITTTTIFFFFFFFFFFYYYYGGKK...................",
    ".....KTOFIIIIIFFFFITTITTIWFFFFFFFFFIYYYGGGK..................",
    "....KTTFIIIIIFFFFITIIFIITWWFFFFFFFFYYIYIYGGK.................",
    "....KTFIIIIIIFWITTIFFFFFIITTFFFFFITTYYYYYGGK.................",
    "...KTFIIIIIIIFWWIIFFFFFFFFIITTIITTIIFYIYYYGK.................",
    "..KTTTTTIIIIITTIFFFFFFFFFFFFIITTIIFFIIYYIYGK.................",
    "..KOOOOOOOTTTIIFFFFFFFFFFFFFITTTTIIIIIYYYYGGK................",
    ".KTTTTTTTOOOOIFFFFFFFFFFFFITTIWFITOTIIIIYIYGGK...............",
    ".KIIIFFFFTOTOTTIIFFFFFFFITTIIFWWFTTOOTIYYYYIGGK..............",
    ".KIIIIIIOOTFFTTTTIIIFFFITTIFFIIIIFFTOOTIIYYYYGGKKKKK.........",
    "KTIIIIIOOWFIFFFTTTTIIITTIIFIIIIIIIIFTTOOTYIYIYGGGGGGK........",
    "KTIIIIOTTWWIIIIFFTTOOOOTFFIIIIIIIIIIFFTOOOYYYYIYIGGGK........",
    "KTIIIOTFFIIIFIIIIFFTOOWTIIIIIIIIIIIIIITOOWTIYYYYYYIGK........",
    "KTTIOOFFIIIIIIIIITOOTTWWOTIIIIIIIIIITOOOTWWOYIYIYYYGGK.......",
    "KTTTOTIIIIIIIIIITOOTFFFTOFOTIIIIIITTOOTTFITOFTYYYIYIGK.......",
    "KTTOTIIIIIIIIIITOOTFIIFFTTOOTIIIITOOTTFFIIITOOTTYYYYGGKK.....",
    "KTOTIIIIIIIIIITOTTFIIIIIFFTTOOTTTOOTFFIIIIIITTOTTYIYYGGGKKKK.",
    "KOOOTTTTIIIIITOTFFIIIIIIIIFTTOOOOTTFIIIIIIIIITTOOYYYIYIGGGGGK",
    "KOOOOOOOTTWITOTFFIIIIIIIIIIFFTOOTTIIWIIIIIITTIIOOOYYYYYYIGGGK",
    "KOOOOTOOOOWWOTIIIIIIIIIIIIITOOTTOOTIWWIIITTTTTIIOOOIYIYYYYYYK",
    "KOOOOOOTTOOOOFIIWIIIIIIIIITOOTIITOOTIIIFTTTTTTTIOOOOJYYIYIYYK",
    "KOOOIIIITTOTOOOTWWIIIIIIITOOTIIIITOOTTTTTTTTTTOOOOOJOOOYYYYIK",
    "KOOOTIIIIOOTTOOOTTIFIIIITOTTIIIIIITTOTTTTTTTTOOOOOOJOTTOOHHHK",
    "KOOOOTTTOOOIITTOOOTTTTITOTTIITTTTTITTOOTTTTOOOOOOOTOJOOOHHHHK",
    ".KOOOTTTOOIIIIOTTOOTTTTOTTITTTTTTWTIOOOOTWOOOOOOTTTTJOOJHHHK.",
    ".KOOOOOOOOITTIIIOOOOOOOOOITTTTTTTWWTIOOOOWWOOOOTTTOOOJJHHHHK.",
    ".KOOOOOOJTTTTTTIIIOOOOOOITTTTTTTTTTTFIOOOOJOFTTTOOOOOHHHHHHK.",
    "..KOOOOOJTTTTTTTIIIOOOOWOTTTTTTTTTTTTTOJJJOOTTTOOOOOJHHHHHK..",
    "..KJOOOOOOOOOTTTTIOOOOOWWOTTTTTTTTTTTOJJOJJOTOOOOOOHHHHHHHK..",
    "...KJOOOOOOOOOOOTTOJOOOOOOFTTTTTTTTTOJJOOOJOOOOOOJHHHHHHHK...",
    "....KJOOOOOOOOOOOOJJOTOOJJOTTTTOOOOOJJOOOOJJOOOJHHHHHHHHK....",
    ".....KJOOOOOOOOOOOJOTTTOOJJOOOOOOOOJJJOOOOJJOJJHHHHHHHHK.....",
    ".....KJJJOOOOOOOOOJOOOOOOJJOOOOOOOOJJOOOOJHJJHHHHHHHHHHK.....",
    "......KJJJJJOOOOOOOOOOOOOJJJOOOOOOOJJHJJJJJHHHHHHHHHHHK......",
    ".......KHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHHHHHHHHHHK.......",
    "........KKJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHHHHHHHHHHKK........",
    "..........KHJJJJJJJJJJJJJJJJJJJJJJJJHHHHHHHHHHHHHHK..........",
    "...........KKHHJJJJJJJJJJJJJJJJJJHHHHHHHHHHHHHHHKK...........",
    ".............KKHHHHHJJJJJJJHHHHHHHHHHHHHHHHHHHKK.............",
    "...............KKHHHHHHHHHHHHHHHHHHHHHHHHHHHKK...............",
    ".................KKKHHHHHHHHHHHHHHHHHHHHHKKK.................",
    "....................KKKKHHHHHHHHHHHHHKKKK....................",
    "........................KKKKKKKKKKKKK........................"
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
    const k=(t+6)%60;
    paint(k>16&&k<54?bitten:bread);
    if(k>16&&k<35){
      const age=k-17;
      for(let i=0;i<4;i++){
        const x=40+i*4+Math.round(age*.42);
        const y=6+i*4+Math.round(age*age*.09-.7*age);
        disc("T",x,y,i%2?2:1);
        dot(x,y-1,"I");
      }
    }
    return canvas;
  };
})();
return melonpan_iso;
},
function(){
const snowplow_iso = (() => {
  // 除雪車　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", q: "#363047",
    b: "#2a56ae", a: "#202e63", c: "#258ee8", p: "#ff635d",
    T: "#ea9647", d: "#64ceff", n: "#bcf4ff", Q: "#0b5263"
  };
  const machine = { x: -1, y: 1, rows: [
    "...............KKKKKKK..........................................",
    ".............KKYYYYYYYKK........................................",
    "............KYYYYYYYYYYYKK......................................",
    "............KYYYYYYYYYYYppKK....K...............................",
    "............KYYYYYYYYYYYppppKK.KSKKKK...........................",
    "............KGYYYYYYYYTOPpppppKKSSSBBKK.........................",
    "...........KKGYYYYYYGGTOpPPpppKKKKSSSBBKK.......................",
    ".........KKpAGYYYYYYGGTOAppPPpKKKKKKSSSBBKK.....................",
    ".......KKpppATGYYYYYGGOOAppppKDKKKKKSSSSSBBK....................",
    ".....KKppppPATGGGGGGTTOOAppppKKKKKKSSSSSSSBBK...................",
    "...KKppppPPpSSAGGGGGTTADDppppKKKKKKDSSSSDASBBK..................",
    ".KKppppPPpppSSSAAAAASSDDDppppKKKKKKDDDSSDAABBK..................",
    "KPPppPPpppppppSAAAASSSDppppppKKKKKDDDDDDDAASBBK.................",
    "KEEPPppppppppppppAASppppppppppKDKKDDDDDDAAAABBK.................",
    "KMMEEPPpppppppppppppppppppppppPKKDDDDDDDAAAASBBK................",
    "KMMMMEEPPpppppppppppppppppppPPRRMKKDDDDDAAAAABBK................",
    ".KKMMMMEEPPpppppppppppppppPPRRMMMMdKKKDDAAAAABBDK...............",
    "..KPEMMMMEEPPpppppppppppPPRRMMMMdddQRKDSAAAAABBDK...............",
    "..KPEQnMMMMEEPPpppppppPPRRMMMMdddddQRRKDAAAAABBDK...............",
    "..KPEQnnnMMMMEEPPpppPPRRMMMMnRdddddQRRKDAAAAABBDK...............",
    "..KPEQnnnWnMMMMEEPPPRRMMMMnnnRdddddQRRKDAAAAABBDK...............",
    "..KPEQnnWnnnnMMMMEpRMMMMnWnnnRdddddQRKKDAAAAABBDK...............",
    "..KPEQnWnnnnnnnMMMMMMMnnWnnndRdddddKKcKDAAAAABBDK...............",
    "..KPEQnnnnnnnnddQMMMQnnWnnnndRdddKKccccDAAAAABBDK...............",
    "..KPEQnnnnnnndddQEpRQnWnnnnddRdKKccccccDAAAAABBDK...............",
    "..KPEQddnnndddddQEpRQnnnnnnddKKccccccPcDAAAAABBDK...............",
    "..KPEQddddddddddQEpRQnnnnndKKccccccPPcPDAAAAABBDK..KK...........",
    "..KPEQQQddddddddQEpRQnnnnKKccccccPPccccDAAAAABBDKKKaaKK.........",
    "..KPEQQQQQddddddQEpRQnnKKccccccPPccccccDAAAKKKKKKaaaaaaKK.......",
    "..KPEEEQQQQQddddQEpRQdKdcccccPPccccccccDKKKaaaaaaannnaaaaKK.....",
    "..KPEEDDDDQQQQddQEpRQdKbddcPPcccccccccKKaaaaacnnnnddccccaaaKK...",
    "..KPEEDDDDEQQQQQQEpRQdKbbPPdcccccccccKaaaaccnnddddddddddccaaaK..",
    "..KPEEEEEEEEEQQQQEpRQQKbbbbbddccccccKaaaacnndddddQQQQQddddcaaK..",
    "..KPEEEEEEEEEEEQQEpRQQKbbbbbbbddcccKaaacnnddddQQQQQQQQQQQddcaK..",
    "..KPEEEEEEEEEEEEEEpRQRKbbbbbbbbbddKaaannddddQQQQQQQQQQQQQQddcK..",
    "..KPEEEEEEEEEEEEEEpRRRKbbbbbbbbbbKaaancddddQQQQQQQQQQQQQQQQddcK.",
    "..KEEEEEEEEEEEEEEEpRRRKbbbbbbbbKKaaancdddQQQQQQQQQQQQQQQQQQQdcK.",
    "..KMMEEEEEEEEEEEEEpRRRKabbbbbbKaaaacndddQQQQQQQQQQQQQQQQQQQQQdcK",
    "..KMMMMEEEEEEEEEEEpRRRKaaabbbKaaaacnddddQQQQQQQQQQQQQQQQQQQQQdcK",
    "..DKKMMMMEEEEEEEEEpRRRRKaaaabKaaaancdddQQQQQQQQQQQQQQQQQQQQQQdcK",
    "...KDKKMMMMEEEEEEEpRRRRRKKaaaKaaancdddQQQQQQQQQQQQQQQQQQQQQQQQcK",
    "...KDDBKKMMMMEEEEEpRRRRRMMKKaKaaaccdddQQQQQQQQQQQQQQQQQQQQQQQQdK",
    "...KDDDAAKKMMMMEEEpRRRMMMMKKKKaaaccdddQQQQQQQQQQQQQQQQQQQQQQQQdK",
    "...KqDDAAADKKMMMMEpRMMMMKKBBBKaacccddQQQQQQQQQQQQQQQQQQQQQQQQQcK",
    "....KDDDSSSSSKKMMMMMMMKKBBCCAKaaccdddQQQQQQQQQQQQQQQQQQQQQQQQdK.",
    "....KqDDBSSSBBBKKMMMKKBBCCCCCKaaccdddQQQQQQQQQQQQQQQQQQQQQQQQdK.",
    ".....KqqqqBBBqKKKKKKKBBBCCCCCKaacccddQQQQQQQQQQQQQQQQQQQQQQQQdK.",
    ".....KqqqqqqqKKKKKKKDBBCCCSSBKaacccdddQQQQQQQQQQQQQQQQQQQQQQdK..",
    "......KKKqKKKKKKKK.KDBBCCSSSSKaacccdddQQQQQQQQQQQQQQQQQQQQQddK..",
    ".......KKKKKKKKK...KDDBACSSSBKaacccdddQQQQQQQQQQQQQQQQQQQQQdK...",
    ".........KKKKK.....KDDDAABBBBKabacccdddQQQQQQQQQQQQQQQQQQQdK....",
    "...................KqDDAAADDDKabbcccddddQQQQQQQQQQQQQQQQddK.....",
    "....................KDDDSSSSSKabbbcccddddQQQQQQQQQQQQQQddK......",
    "....................KqDDBSSSBKabbbbcccddddQQQQQQQQQQQdddK.......",
    ".....................KqqqqBBBKaaabbbcccddddddQQQQQdddddK........",
    ".....................KqqqqqqqKKKaaabbccccddddddddddddKK.........",
    "......................KKKqKKKKKKKKaaaabccccccddddcKKK...........",
    ".......................KKKKKKKKK..KKaaaaaaKKKKKKKK..............",
    ".........................KKKKK......KKaaKK......................",
    "......................................KK........................"
  ] };
  const rotor = { x: 37, y: 33, rows: [
    ".........K.............",
    ".......KKbKK...........",
    "......KbncbbK..........",
    ".....KbnbcbbbK.........",
    "......KbnbcbbK.........",
    ".......KnbcbbK.....K...",
    ".......KbnbcbbK...KbK..",
    "........KnbcbbK.KKbnbK.",
    ".......KKKYYGbKKbnnbnK.",
    "...KKKKbbYYYYGKnnbbccbK",
    "..KbbbbbYYYYGGObbccbbK.",
    ".KbbbbccGYYGGOOccbbbbK.",
    ".KbbccbbGGGGOOHbbbbbK..",
    "KbccbbnnKOOOOHbbbKKK...",
    ".KnbnnbKKbHHHKKKK......",
    ".KbnbKK.KbbcbnK........",
    "..KbK....KbcbnbK.......",
    "...K.....KbbcbnK.......",
    ".........KbbcbnbK......",
    ".........KbbbcbnbK.....",
    "..........KbbcnbK......",
    "...........KKbKK.......",
    ".............K........."
  ] };
  const snow = { x: 15, y: 47, rows: [
    ".........................................WWW..",
    "........................................WWWWn.",
    "...................................WWWWWWWWWn.",
    "..................................WWWWWnWWWWnA",
    "....WWWWWWW..............WWWWWWWWWWWWWWWWWWnd.",
    "..WWWWWWWWWnn..........WWWWWWWWWnWWWWWWWnnndA.",
    ".WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWnWWWWWnndAA..",
    "nWWWWWWWWWWWWWWWWWWWWnWWWWWWWWWWnnnnnnndddA...",
    ".nWWWWWWWWWWWWWWWWWWWWnWWWWWWWnnnddAddAAAA....",
    "..nnnWWWWWWWWnWWWWWWWWWdnnnnnnddddAA..........",
    "....AnWWWWWWWWnWWWWWWWWWnAAdAAAAAA............",
    "......dnnnnnnnndnnnnnnnndddddAAA..............",
    ".........AAddAAAAAAAddAAAAAAA................."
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
    const phase=t*Math.PI/24;
    paint(machine);
    turn(rotor,48,44,3*phase*180/Math.PI,0,0,true);
    paint(snow,Math.round(2*Math.cos(phase*4)));
    const x=17+Math.round(4*Math.sin(phase*4));
    line("Y",x-1,6,x+1,6);
    if(t%12<3)star(17,4,2,"W");
    for(let i=0;i<7;i++){
      const age=(t+3*i)%16,u=32-age*2;
      const v=8-Math.round(9*Math.sin(Math.PI*age/16))+i%3;
      disc("n",u,v,i%2?1:2);
      dot(u,v-1,"W");
    }
    return canvas;
  };
})();
return snowplow_iso;
},
function(){
const anemone_iso = (() => {
  // 波間のイソギンチャク　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", Y: "#fff28a",
    O: "#ca7026", H: "#733828", m: "#981859", p: "#ff90b5",
    o: "#ff6b22", u: "#ffcedc", r: "#de4180"
  };
  const rock = { x: -3, y: 15, rows: [
    ".....................KKKKKKKKKKKKKKKKK........................",
    "..................KKKMMMMMMMMMMMMMMMMMKKK.....................",
    "...............KKKMMMMMMMMMMMMMMMMMMMMMMMKKK..................",
    ".............KKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKK................",
    "............KMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK...............",
    "...........KMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK..............",
    "..........KMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK.............",
    ".........KMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK............",
    ".........KMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK............",
    ".........KMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK............",
    ".........KMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK............",
    ".........KMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK............",
    ".........KRMMRRMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK............",
    ".........KRRMRRRRRMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK............",
    ".........KRRRRRRRRRRRMMMMMMMMMMMMMMMMMMMMMMMMMMMMK............",
    ".........KRRRERRRRRRRRRRMMMMMMMMMMMMMMMMMMMMEEMMMK............",
    ".........KRRRERRRRRRRRRRRRRMMMMMMMRRRRRRMREEEEMMMKKK..........",
    ".........KRRRERRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEMMMKASKK........",
    ".........KRRRERRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEMMMKSASSK.......",
    ".........KRRREERRPRRRRRRRRRRRRRRRRRRERRRRREEEEMMMKSAASSK......",
    ".......KKKRRREERRPRRRRRRRRRERRRRRRRRERRRRREEEEMMMKSSASSBK.....",
    "......KACKRRREERRRPRRRRRRRRERRRRRRRERRRRRREEEEMMMKSSASSBBK....",
    ".....KACCKRRREERRRPRRRRRRRRERRRRRRRERRRRRREEEEMMMKSSSSSBBK....",
    ".....KCCCKRRREEERRRPRRRRRRRERRRRRRRERRRRRREEEEMMMKSSSSSBBK....",
    "....KACCCKRRREEERRRPRRRRRRRERRRRRRRERRRRRREEEEMMMKSSSSSBBDK...",
    "....KAACCKRRREEERRRRPRRRRRRRERRRRRERRRRRRREEEEMMMKKKKSBBBDK...",
    "...KAAACCKERREEERRRRPRRRRRRRERRRRRERRRRRRREEEEMMMKAASKKKDDK...",
    "...KSAKKKKEEREEEERRRRPPRRRRRERRRRRERRRRRRREEEEMMMKCSAAASKK....",
    "...KKKCCCCKEEEEEERRRRRRPRRRRERRRRERRRRRRRREEEEMMKSSSSAASSSK...",
    "...KCCCCCCSKERREERRRRRRRRRRRERRRRERRRRRRRREEMMMKSSSSSSASSSBK..",
    "..KCCCCCCSSSKRRRRRERRRRRRRRRRRRRRRRRRRRRREMMMMKSSSSSSSSSSSBBK.",
    ".KACCCCCCSSSSKKRRRRRRRRRRRRRRRRRRRERREEEEEMMKKSSSSSSSSSSSSBBDK",
    "KAACCCCCSSSSSSSKKKRRRRRRRRRRRRRRRRREEEEEEKKKSSSSSSSSSSSSSBBBDK",
    "KAAAAAAASSSSSSSSSSKKKKRRRRRRRRRRRRREEKKKKAAAAASSSSSSSSSSBBBDDK",
    "KSAAAAAAAASSSSSSSSSBBBKKKKKKKKKKKKKKKSSAAAAAAAAASSSSSSBBBBDDK.",
    ".KSSAAAAAAAASSSSSSBBBDDKAAASSSSSSSSSSKSSSSSSSSSSSSSSBBBBDDDK..",
    "..KSSSSSSSSSSSSBBBBDDDKSSSSSSSSSSSBBBBKBBSSSSSSBBBBBBBDDDDK...",
    "...KBBSSSSSBBBBBBDDDDKSSSSSSSSSBBBBBBBBKKBBBBBBBBBDDDDDDKK....",
    "....KKBBBBBBBBDDDDDKKSSSSSBBBBBBBBBBDDDDDKKKDDDDDDDDDKKK......",
    "......KKKDDDDDDDKKKBBBBBBBBBBBBBDDDDDDDDDKK.KKKKKKKKK.........",
    ".........KKKKKKKKKKDDDDDDDDDDDDDDDDDDDKKK.....................",
    "...................KKKKDDDDDDDDDDDKKKK........................",
    ".......................KKKKKKKKKKK............................"
  ] };
  const arm = { x: -5, y: -5, rows: [
    "....KKK....",
    "..KKpppKK..",
    ".KpuuupppK.",
    ".KuuuupppK.",
    "KpuuuuppprK",
    "KpppppppprK",
    "KppppppprmK",
    ".KppppprmK.",
    ".KmrrrrmmK.",
    "..KpmmmrK..",
    "..KppprrK..",
    "..KppprrK..",
    "..KppprrK..",
    "..KppprrK..",
    "..KppprrK..",
    "..KppprrK..",
    "..KppprrK..",
    "..KppprrK..",
    "..KppprrK..",
    "..KppprrK..",
    "..KppprrK..",
    "..KppprrK..",
    "..KppprrK..",
    "..KppprrK..",
    "..KmprrmK..",
    "..KmmrmmK..",
    "..KmmmmmK..",
    "...KKKKK..."
  ] };
  const fish = { x: 23, y: 5, rows: [
    "..............KKKKKKKKK...........",
    ".............KHHHHHHHHHK..........",
    ".............KHHHHHHHHHHK.........",
    "............KHHWWWKYYYYYKKK.......",
    ".K........KKYKWWWKYYYYYKWWWKK.....",
    "KMKK.....KYYYKWWWKYYYYYKWWWKYK....",
    "KMMMKK..KYYYYKWWWKYYYYYKWWWKYYK...",
    "KMMMMMKKYYYYKWWWKYYYYYKWWWKYYYYK..",
    "KMRRMMMoooooKWWWKoooooKWWWKKKoooK.",
    "KMRRRRMoooooKWWWKoooooKWWWKKWKooK.",
    "KMRRRRoooooKWWWKoooooKWWWKKKKKoooK",
    "KMRRRRoooooKWWWKoooooKWWWKKHHKoooK",
    "KMRRRRoooooKWWWKOOYOOKWWWKoKKooooK",
    "KMRRRRRooooKWWOOYYOOOOWWWKooooooK.",
    "KMRRRMMoooKWWWOYOOOOOWWWKooooooHK.",
    "KMRMMMMMOOKAAOOOOOOOOAAAKOOOOHHK..",
    "KMMMMMMKKOKAAAOOOOOOKAAAKOOOOOK...",
    "KMMMMKK..KAAAKOOOOOKAAAKOOOOOK....",
    "KMMKK.....KKAKHHHHHKAAAKHHHKK.....",
    ".KK.........KKKHHHHKAAAKKKK.......",
    "...............KKKKKKKKK.........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 10, 1, 1);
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
    const a=t*Math.PI/24,hide=(1-Math.cos(a))/2;
    function tendril(x,y,i){
      each(arm,(u,v,c)=>{
        const shift=Math.round((17-v)*.32*Math.sin(2*a+i*.65+v*.07));
        dot(x+u+shift,y+v,c);
      });
    }
    paint(rock);
    for(let i=0;i<5;i++)tendril(11+7*i,5+i%2*3,i);
    paint(fish,-Math.round(14*hide),Math.round(8*hide));
    for(let i=0;i<6;i++)tendril(8+7*i,15+Math.round(4*Math.sin(i)),i+2);
    return canvas;
  };
})();
return anemone_iso;
},
function(){
const peppermill_iso = (() => {
  // こしょう挽き　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", O: "#ca7026", H: "#733828",
    T: "#ea9647", I: "#ffdf9e", J: "#aa5128", j: "#482333"
  };
  const mill = { x: 7, y: 1, rows: [
    "...............KKKKK...............",
    "..............KCCACCK..............",
    "...........KKKAAAAAAAKKK...........",
    ".........KKOOAAAAAAAAAOOKK.........",
    ".......KKOTTTSAAAAAAADOOOOKK.......",
    "......KOTTTTTSAAAAAABDOOOOOJK......",
    "....KKOTTTTIISAAAAASBDOOOOOOJKK....",
    "...KOOTTTIIIIBAAAAASBDOOOOOOJJHK...",
    "...KOTTTIIIIIBSAAAASDDOOOOOOOJJK...",
    "..KOOTTIIIIIIISSSSSBDOOOOOOOOJJHK..",
    ".KOOOTTTIIIITTTSSSSBOOOOOOOOOJJHHK.",
    ".KOOOTTTTTTTTTTTOOOOOOOOOOOOJJJHHK.",
    ".KOOOOTTTTTTTTOOOOOOOOOOOOOOJJJHHK.",
    ".KOTOOOOOOOOOOOOOOOOOOOOOOOJJJJHHK.",
    "KOOOTTOOOOOOOOOOOOOOOOOOOOJJJJHHjjK",
    ".KOOOOTTOOOOOOOOOOOOOOOOOJJJJHHHjK.",
    ".KOOOOOOTTOOOOOOOOOOOOOTTTJJJHHjjK.",
    ".KOOOOOOOOTTTTOOOOOTTTTJJJJJHHHjjK.",
    ".KJOOOOOOOOOOOTTTTTOOJJJJJHHHHjjjK.",
    "..KJJOOOOOOOOOOOOOOJJJJJJHHHHjjjK..",
    "...KJJJOOOOOOOOJJJJJJJJHHHHHjjjK...",
    "...KHJJJJJJJJJJJJJJJJHHHHHjjjjjK...",
    "...KJJHJJJJJJJJJJJHHHHHHjjjjjHHK...",
    "....KJOHHHHHHHHHHHHHHHjjjjjjHHK....",
    "....KHOOOjHHHHHHHHjjjjjjjjHHHjK....",
    "....KHHOOOOjjjjjjjjjjjjjJJHHjjK....",
    ".....KHJOOOOOOOOOOOOOJJJJJHjjK.....",
    "......KJJJJOOOOOOOOOOJJJHjjjK......",
    ".......KJJJJJJJJJJJJJHHHHjjK.......",
    "........KJJJJJJJJJJJJHHHjjK........",
    "........KJJJJTJJJJJJJHHHjjK........",
    "........KJJJJTJJJJJJJHHHHjK........",
    "........KJJJJTJJJJJJJHHHHjK........",
    "........KJJJJTJJJJJJJHHHHjK........",
    "........KJJJJJJJJJJJJJHjHjK........",
    ".......KJJOOOOOOOOOOOOOJHJjK.......",
    ".....KKTOOOOOOOOOOOOOOOOHJJTKK.....",
    "....KTTOOOOOOOOOOOOOOOOOHOJJTTK....",
    "...KTTJOOOOOOOOOOOOOOOOOHOJJJTTK...",
    "..KTTOTOOOOOOOOOOOOOOOOOOOJJOOTTK..",
    ".KTOOOOTTOOOOOOOOOOOOOOOOJJOOOOOTK.",
    ".KOOOOOOOTTTTOOOOOOOOOOJJJOOOOOOOK.",
    ".KOJOOOOOOOOOTTTTJJJJJOOOOOOOOOHOK.",
    ".KJJJOOOOOOOOOOOOOOOOOOOOOOOOOHHjK.",
    ".KJJJIOOOOOOOOOOOOOOOOOOOOOOHHHjjK.",
    ".KHJOOIIOOOOOOOOOOOOOOOOOJHHHHHjjK.",
    ".KHHOOOOIIIOOOOOOOOOOOJJJJHHHHHjjK.",
    "..KHHJOOOOOIIIOOOOOOOOJJJJJHHjjjK..",
    "...KHJJJOOOOOOOOOOOOOOJJJJJjjjjK...",
    "....KKJJJJJJOOOOOOOOOOJHHHHjjKK....",
    "......KKJJJJJJJJJJJJJJHHHHHKK......",
    "........KKKKJJJJJJJJJJHKKKK........",
    "............KKKKKKKKKKK............"
  ] };
  const knob = { x: 18, y: -3, rows: [
    "......K......",
    "...KKKOKKK...",
    "..KOTTTOOOK..",
    ".KTTTTTOOOJK.",
    "KOTIIITOOOJHK",
    "KOTIIIOOOOJHK",
    "KOOOOOOOOOJHK",
    "KOOOOOOOOJHjK",
    "KJOOOOOJJHHjK",
    ".KJJJJJJHjjK.",
    "..KHHHHHjjK..",
    "...KKKjKKK...",
    "......K......"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 14, 1, 1);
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
    const t = frame % 48;
    const a=t*Math.PI/24;
    paint(mill);
    const dx=Math.round(20*Math.cos(a)),dy=Math.round(3*Math.sin(a));
    for(let i=0;i<=21;i++){
      const x=24+Math.round(i*dx/21),y=5+Math.round(i*dy/21);
      disc("D",x,y,2);
    }
    for(let i=0;i<=21;i++){
      const x=24+Math.round(i*dx/21),y=4+Math.round(i*dy/21);
      line("C",x-1,y,x+1,y);
      line("S",x-1,y+1,x+1,y+1);
    }
    paint(knob,dx,dy);
    for(let i=0;i<5;i++){
      const age=(t+i*5)%12;
      if(age<7)disc(i%2?"j":"K",17+3*i+age%3,51+age,1);
    }
    return canvas;
  };
})();
return peppermill_iso;
},
function(){
const revive_iso = (() => {
  // 復活の翼　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", F: "#fff2ce", J: "#aa5128"
  };
  const wing = { x: -2, y: 8, rows: [
    "..K.........................",
    ".KBKK.......................",
    "KBWBBK......................",
    "KBCWWBKK....................",
    ".KBWWWBBKK..................",
    ".KBCWWWWBBKKKK..............",
    ".KBSWWWWWWBBBBKKKK..........",
    ".KBSCWWWWWWWWSBBBBKKKK......",
    "..KBSCWWWWWWWWWWWSBBBBKKK...",
    "..KBSCCCWWWWWWWWWWWWWCBBBK..",
    "..KBSSCCCCWWWWWWWWWWWWWWCBK.",
    "...KBSSACCCCCCCCCCCCCCCCCBK.",
    "...KBBSSAACCCCCCCCCCCCCCCBK.",
    "..KBWBBSSSAAAAAAAACCCCCCCSBK",
    "..KBCWWBSSSSSSSSSSAAAAAAASBK",
    "...KBWWWBBBBBSSSSSSSSSSSSSBK",
    "...KBCWWWWBBKBBBBBBBBSSSSSBK",
    "...KBSWWWWWWBBBBKKKKKBBBBBK.",
    "...KBSCWWWWWWWSSBBBKKKKKKK..",
    "....KBSCWWWWWWWWWWSBBBBKK...",
    "....KBSCCCWWWWWWWWWWWWSBBK..",
    "....KBSSCCCCWWWWWWWWWWWWCBK.",
    ".....KBSSACCCCCCCCCCCCCCCBK.",
    "......KBSSAACCCCCCCCCCCCCBK.",
    ".......KBSSSAAAAAAACCCCCCSBK",
    ".......KBBSSSSSSSSSAAAAAASBK",
    ".......KBSBBBBSSSSSSSSSSSSBK",
    ".......KBSCWWWBBBBBBBBSSSSBK",
    "........KBSCWWWWWWWWSBBBBBK.",
    "........KBSCCCWWWWWWWWCBBK..",
    "........KBSSCCCCWWWWWWWWCBK.",
    ".........KBSSACCCCCCCCCCCBK.",
    "..........KBSSAACCCCCCCCCBK.",
    "...........KBSSSAAAAACCCCSBK",
    "...........KBBSSSSSSSAAAASBK",
    "...........KBSBBBSSSSSSSSSBK",
    "............KBSCWBBBBBBSSSBK",
    "............KBSCCCWWWWCBBBK.",
    "............KBSSCCCCWWWCBK..",
    ".............KBSSACCCCCCBK..",
    "..............KBSSAACCCCBK..",
    "...............KBSSSAACCSBK.",
    "................KBSSSSAASBK.",
    ".................KBBSSSSSBK.",
    "..................KKBBBSSBK.",
    "....................KKKBBK..",
    ".......................KK..."
  ] };
  const heart = { x: 12, y: 18, rows: [
    ".........KKK.............KKKKK........",
    "......KKKPPPKKK........KKRRRRRKK......",
    "....KKPPPPPPPPRKK....KKPPPPPPRRRKK....",
    "...KPPPPPPPPPPPRRKKKKPPPPPPPPPRRREK...",
    "..KPPPPPPPPPPPPPREMMPPPPPPPPRPPRRREK..",
    "..KPPPPPPPWWPPPPRRMRPPPPPPPPPRRRRREEK.",
    ".KPPPPPWWWWPPPPPRREPPPPPRRRRRPPRRREEK.",
    "KPPPPPWWWPPRRPPPRRRPPPRRRRRRRRRPRRREMK",
    "KPPPRWWPPRRRRRRPPRRPRRRRRRRRRRRRRRREEK",
    "KPPRPWPRRRRRRRRRRRRRRRRRRRRRRRRRRRREEK",
    "KPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREMK",
    "KPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEMK",
    "KEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEMK",
    "KRERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREMMK",
    "KREERRRRRRRRRRRRRRRRRRRRRRRRRRRRRREMMK",
    "KERERRRRRRRRRRRRRRRRRRRRRRRRRRRRREEMMK",
    "KMRRERRRRRRRRRRRRRRRRRRRRRRRRRRREEEMMK",
    "KMMEEERRPRRRRRRRRRRRRRRRRRRRRREEEEEMMK",
    ".KMEEEEERPRRRRRRRRRRRRRRRRRRREEEEEMMK.",
    ".KMMMEEEERPPRRRRRRRRRRRRRRRREEEEEMMMK.",
    ".KMMMMMEEERRPRRRRRRRRRRRRRREEEEMMMMK..",
    "..KMMMMMEEERRPRRRRRRRRPRREEEEEMMMMK...",
    "..KMMMMMMEEEERPPRRRRPPRREEEEEMMMMK....",
    "..KMMMMMMMEEEERRPRPPRRREEEEEMMMMK.....",
    "...KMMMMMMMEEEERRPRRRREEEEEMMMMK......",
    "....KMMMMMMMMEEEERRREEEEEMMMMMK.......",
    ".....KKMMMMMMMEEEEREEEEEMMMMMK........",
    ".......KMMMMMMMEEEEEEEEMMMMMK.........",
    "........KMMMMMMMEEEEEEMMMMMK..........",
    ".........KKMMMMMMEEEMMMMMMK...........",
    "...........KMMMMMMEMMMMMMK............",
    "............KMMMMMMMMMMMK.............",
    ".............KKMMMMMMMMK..............",
    "...............KMMMMMMK...............",
    "................KMMMMK................",
    ".................KKMK.................",
    "...................K.................."
  ] };
  const halo = { x: 16, y: 1, rows: [
    ".........KKKKKKKKKKKKK.........",
    "......KKKYYYYYYYYYYYYYKKK......",
    "....KKYYYYFFFFFFFFFYYYYYYKK....",
    "...KYYFFFFYYYYYYYYYYYYYYYYYK...",
    "..KYYFYYYYYYKKKKKKKYYYYYYYYYK..",
    ".KYFFYYKKKKK.......KKKKKYYYYYK.",
    "KGFYYKK.................KKYYYGK",
    "KGYYYK...................KYYYGK",
    "KGGYYKK.................KKYYGGK",
    "KJGGYYYKKKKK.......KKKKKYYYGGJK",
    ".KJGGGYYYYYYKKKKKKKYYYYYYGGGJK.",
    "..KJGGGGGYYYYYYYYYYYYYGGGGGJK..",
    "...KJJGGGGGGGGGGGGGGGGGGGJJK...",
    "....KKJJJGGGGGGGGGGGGGJJJKK....",
    "......KKKJJJJJJJJJJJJJKKK......",
    ".........KKKKKKKKKKKKK........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 8, 1, 1);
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
    const k=(t+33)%60;
    const rise=Math.max(0,Math.min(1,(k-6)/17,(56-k)/11));
    const dy=Math.round(10*(1-rise)),spread=Math.round(12*(1-rise));
    const flap=Math.round(3*Math.sin(t*Math.PI/8)*rise);
    if(rise>.08)each(wing,(u,v,c,i)=>{
      const x=u+2+spread, y=v+dy+Math.round(flap*(22-i)/22);
      if(x<31){
        dot(x,y,c);
        dot(62-x,y,c);
      }
    });
    const gray={M:"D",E:"B",R:"S",P:"A"};
    const rows=heart.rows.map((row,j)=>j>(1-rise)*(heart.rows.length-1)?row:row.replace(/[MERP]/g,c=>gray[c]));
    turn({...heart,rows},31,34,1.35*(1-rise)*180/Math.PI,0,dy,true);
    if(rise>=.7)turn(halo,31,8,.21*Math.cos(t*Math.PI/15)*180/Math.PI,0,dy,true);
    if(k>23&&k<34)star(22,5,1+Math.round(2*Math.sin((k-24)*Math.PI/10)),"W");
    return canvas;
  };
})();
return revive_iso;
},
function(){
const addressbook_iso = (() => {
  // 連絡先を開く　54コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", R: "#f43c49", M: "#7e1933",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", a: "#202e63", c: "#258ee8", V: "#154336",
    Z: "#10959a", X: "#3bd7bf", d: "#64ceff", F: "#fff2ce",
    Q: "#0b5263"
  };
  const book = { x: -7, y: -6, rows: [
    ".............................................K...........",
    ".........................................KKKKQKK.........",
    ".....................................KKKKQQQQXQQK........",
    ".................................KKKKQQQQXXXXXZQQK...K...",
    ".............................KKKKQQQQXXXXXXXXXZQQKKKKMK..",
    ".........................KKKKQQQQXXXXXXXXZZZZXZQQMMMMMK..",
    ".....................KKKKQQQQXXXXXXXXZZZZZZZZXZMMPPPPMAK.",
    ".................KKKKQQQQXXXXXXXXZZZZZZZZZZZZXZMPPPPPMAK.",
    "......KKK....KKKKQQQQXXXXXXXXZZZZZZZZZZZZZZZZXZMPRRRRMAAK",
    "....KKKKKKKKKQQQQXXXXXXXXZZZZZZZZZZZZZZZZZZZZXZMRRRRRMAAK",
    "...KKKBBBKKQQXXXXXXXXZZZZZZZZZZZZZZZZZZZZZZZZXZMRRRRRMAAK",
    "..KKBBABBBBKKXQQXZZZZZZZZZZZZZZZZZZZZZZZZZZZZXZMRRRRRMAAK",
    ".KKBAAWWWBBBBKQQXZZZZZZZZZZZZZZZZZZZZZZZZZZZZXZMRRRRRMAAK",
    "KKDABWBBBAABBDKQXZZZZZZZZZZZZZZZZZZZZZZZZZZZZXZMRMMMMMAAK",
    "KKDAWBBDDBABBBKQXZZZZZZZZZZZZZZZZZZZZZZZZZZZZXZMMMMMMQAAK",
    "KKDBABBDDDBABBDKXZZZZZZZZZZZZZZZZZZZZZZZZQQQZXZMMQQQQAAAK",
    "KKDDABBDKDDABBDKXZZZZZZZZZZZZZZZZZZZZQQQQQQQZXZQQAAAAHWAK",
    ".KKDABBDKKDBBBDKXZZZZZZZZZZZZZZZZQQQQQQQQQQQZXZQQHHHHHAAK",
    ".KKDBBBDKKDDDDDKXZZZZZZZZZZZZQQQQQQQQQQQQQQQZXZHHYYYYHAQK",
    ".KKDDDDDKZKDDDKQXZZZZZZZZQQQQQQQQQQQQQQQQQQQZXZHYYYYYHAK.",
    "..KKDDDKQZZKKKQQXZZZZQQQQQQQQQQQQQQQQQQQQQQQZXZHYGGGGHAAK",
    "...KKKKKQZZZZZQQXZQQQQQQQQQQQQQQQQQQQQQQQQQQZXZHGGGGGHAAK",
    "....KKKKQZZZZZQQXZQQQQQQQQQQQQQQQQQQQQQQQQQQZXZHGGGGGHAAK",
    ".......KQZZZZZQQXZQQQQQQQQQQQQQQQQQQQQQQQQQQZXZHGGGGGHAAK",
    "......KKQZZZZZQQXZQQQQQQQQQQQQQQQQQQQQQQQQQQZXZHGGGGGHAAK",
    "....KKKKKZZZZZQQXZQQQQQQQQQQQQQQQQQQQQQQQQQQZXZHGHHHHHAAK",
    "...KKKBBBKKZZZQQXZQQQQQQQQQQQQQQQQQQQQQQQQQQZXZHHHHHHQAAK",
    "..KKBBABBBBKKZQQXZQQQQQQQQQQQQQQQQQQQQQQQQQQZXZHHQQQQAAAK",
    ".KKBAAWWWBBBBKQQXZQQQQQQQQQQQQQQQQQQQQQQQQQQZXZQQAAAAaWAK",
    "KKDABWBBBAABBDKQXZQQQQQQQQQQQQQQQQQQQQQQQQQQZXZQQaaaaaAAK",
    "KKDAWBBDDBABBBKQXZQQQQQQQQQQQQQQQQQQQQQQQQQQZXZaaddddaAQK",
    "KKDBABBDDDBABBDKXZQQQQQQQQQQQQQQQQQQQQQQQQQQZXZadddddaAK.",
    "KKDDABBDKDDABBDKXZQQQQQQQQQQQQQQQQQQQQQQQQQQZXZadccccaAAK",
    ".KKDABBDKKDBBBDKXZQQQQQQQQQQQQQQQQQQQQQQQQQQZXZacccccaAAK",
    ".KKDBBBDKKDDDDDKXZQQQQQQQQQQQQQQQQQQQQQQQQQQZXZacccccaAAK",
    ".KKDDDDDKZKDDDKQXZQQQQQQQQQQQQQQQQQQQQQQQQQQZXZacccccaAAK",
    "..KKDDDKQZZKKKQQXZQQQQQQQQQQQQQQQQQQQQQQQQQQZXZacccccaAAK",
    "...KKKKKQZZZZZQQXZQQQQQQQQQQQQQQQQQQQQQQQQQQZXZacaaaaaAAK",
    "....KKKKQZZZZZQQXZQQQQQQQQQQQQQQQQQQQQQQQQQQZXZaaaaaaQAAK",
    "......KKQZZZZZQQXZQQQQQQQQQQQQQQQQQQQQQQQQQQZXZaaQQQQAAAK",
    "....KKKKKZZZZZQQXZQQQQQQQQQQQQQQQQQQQQQQQQQQZXZQQAAAAAWAK",
    "...KKKBBBKKZZZQQXZQQQQQQQQQQQQQQQQQQQQQQQQQQZXZQQAWWWWAAK",
    "..KKBBABBBBKKZQQXZQQQQQQQQQQQQQQQQQQQQQQQQQQZXZQQAAAAAAQK",
    ".KKBAAWWWBBBBKQQXZQQQQQQQQQQQQQQQQQQQQQQQQQQZZZQQAAQQQQK.",
    "KKDABWBBBAABBDKQXZQQQQQQQQQQQQQQQQQQQQQQQQQQZZZQQAAKKKK..",
    "KKDAWBBDDBABBBKQXZQQQQQQQQQQQQQQQQQQQQQQQZZZZVVQQAAK.....",
    "KKDBABBDDDBABBDKXZQQQQQQQQQQQQQQQQQQQZZZZVVVVVVQQAAK.....",
    "KKDDABBDKDDABBDKXZQQQQQQQQQQQQQQQZZZZVVVVVVVVVVQQAAK.....",
    ".KKDABBDKKDBBBDKXZQQQQQQQQQQQZZZZVVVVVVVVVVVVQQQAAAK.....",
    ".KKDBBBDKKDDDDDKXZQQQQQQQZZZZVVVVVVVVVVVVQQQQQQAAWAK.....",
    ".KKDDDDDKZKDDDKQXZQQQZZZZVVVVVVVVVVVVQQQQQQQQAAAWAAK.....",
    "..KKDDDKQZZKKKQQXZZZZVVVVVVVVVVVVQQQQQQQQAAAAAWWAAQK.....",
    "...KKKKKQZZZZZQQXVVVVVVVVVVVVQQQQQQQQAAAAAWWWWAAAQK......",
    "....KKKKQZZZZVVVVVVVVVVVVQQQQQQQQAAAAAWWWWAAAAAQQK.......",
    ".......KQVVVVVVVVVVVVQQQQQQQQAAAAAWWWWAAAAAQQQQKK........",
    ".......KQVVVVVVVVQQQQQQQQAAAAAWWWWAAAAAQQQQKKKK..........",
    ".......KQVVVVQQQQQQQQAAAAAWWWWAAAAAQQQQKKKK..............",
    ".......KQQQQQQQQQAAAAAWWWWAAAAAQQQQKKKK..................",
    ".......KQQQQQAAAAAWWWWAAAAAQQQQKKKK......................",
    ".......KQAAAAAWWWWAAAAAQQQQKKKK..........................",
    "........KAWWWWAAAAAQQQQKKKK..............................",
    "........KWAAAAAQQQQKKKK..................................",
    ".........KAQQQQKKKK......................................",
    ".........KQKKKK..........................................",
    "..........K.............................................."
  ] };
  const card = { x: 8, y: 6, rows: [
    ".........................KKK...",
    ".....................KKKKHHHKK.",
    ".................KKKKHHHHYYGHHK",
    ".............KKKKHHHHFFYYYYGOHK",
    ".........KKKKHHHHFFFFFFYYYYGOHK",
    ".....KKKKHHHHFFFFFFFFYYYYYYGOHK",
    "....KHHHHFFFFFFFFYYYYYYYYGGGOHK",
    "...KHFFFFFFFFYYYYYYYYGGGGGGGOHK",
    "..KHYFFFFYYYYYYYYWWWGGGGGGGGOHK",
    ".KHOYYYYYYYYYWWWWWWWCCGGGGGGOHK",
    "KHHOYYYYYGGGGWWWWWWWWCGGGGGGOHK",
    "KHHOYGGGGGGGWWWWWWWWWCGGGGGGOHK",
    "KHHOYGGGGGGWWWWWWWWWCCGGGGGGOHK",
    "KHHOYGGGGGGWWWWWWWWWCOGGGGGGOHK",
    "KHHOYGGGGGGWWWWWWWWCCOGGGGGGOHK",
    "KHHOYGGGGGGWWWWWWWCCOOGGGGGGOHK",
    "KHHOYGGGGGGWWWWWWCCOOGGGGGGGOHK",
    "KHHOYGGGGGGWWWWWCCOOOGGGGGGGOHK",
    "KHHOYGGGGGGCCCCCCOOOCCCGGGGGOHK",
    "KHHOYGGGGGGGCOOOOWWWWCCCGGGGOHK",
    "KHHOYGGGGGGGWWWWWWWWWCCCOOGGOHK",
    "KHHOYGGGGGWWWWWWWWWWWCCCOOGGOHK",
    "KHHOYGGGGWWWWWWWWWWWCCCCOOGGOHK",
    "KHHOYGGGGWWWWWWWWWCCCCCOOGGGOHK",
    "KHHOYGGGWWWWWWWWWCCCCGGGGGGGOHK",
    "KHHOYGGCWWWWWWWWCGGGGGGGGGGGOHK",
    "KHHOYGGCWWWWWGGGGGGGGGGGGGOOOHK",
    "KHHOYGGCCGGGGGGGGGGGGGGGGOOOOK.",
    "KHHOYGGGGGGGGGGGGGGGGOOOOHHHHK.",
    "KHHOGGGGGGGGGGGGGOOOOHHHHHHHK..",
    "KHHOGGGGGGGGGOOOOHHHHHHHHHHK...",
    "KHHOGOGGGOOOOHHHHHHHHHHHKKK....",
    "KHHOOOOOOHHHHHHHHHHHKKKK.......",
    "KHHOOHHHHHHHHHHHKKKK...........",
    "KHHHHHHHHHHHKKKK...............",
    ".KHHHHHHKKKK...................",
    ".KHHKKKK.......................",
    "..KK..........................."
  ] };
  const pocket = { x: 9, y: 16, rows: [
    ".............................K.",
    "............................KQK",
    "...........................KKQK",
    "..........................KQQQK",
    ".........................KQQXQK",
    "........................KQXXXQK",
    ".......................KQXXXZQK",
    ".K...................KKQQXZZZQK",
    "KQKK................KQQXXZZZZQK",
    "KQQQKKK.............KXXXXZZZZQK",
    "KQXQQQQK.K........KKQXXZZZZZZQK",
    "KQXXXXQQKQK......KQQXZZZZZZZZQK",
    "KQZXXXXXQXQKKKKKKQXXXZZZZZZZZQK",
    "KQZZZZXXXXXQQQQQQXXXZZZZZZZZZQK",
    "KQZZZZZZXZXXXXXXXXZZZZZZZZZZZQK",
    "KQZZZZZZZZZXXXXXXZZZZZZZZZZZZQK",
    "KQZZZZZZZZZZZZZZZZZZZZZZZZZZZQK",
    "KQZZZZZZZZZZZZZZZZZZZZZZZZZZZQK",
    "KQZZZZZZZZZZZZZZZZZZZZZZZZZZZQK",
    ".KZZZZZZZZZZZZZZZZZZZCCCZZZZZQK",
    ".KZZZZZZZZZZZZZZZCCCZZZZZZZZZQK",
    ".KZZZZZZZZZZZCCCZZZZZZZZZZZZZQK",
    ".KZZZZZZZCCCZZZZZZZZZZZZZZZZZK.",
    ".KZZZCCCZZZZZZZZZZZZZZZZZQQQQK.",
    ".KZZZZZZZZZZZZZZZZZZZQQQQQQQK..",
    ".KZZZZZZZZZZZZZZZQQQQQQQQKKK...",
    ".KZZZZZZZZZZZQQQQQQQQKKKK......",
    ".KZZZZZZZQQQQQQQQKKKK..........",
    ".KZZZQQQQQQQQKKKK..............",
    ".KQQQQQQQKKKK..................",
    ".KQQQKKKK......................",
    "..KKK.........................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 17, y + 14, 1, 1);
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
    const t = frame % 54;
    const k=(t+25)%54;
    const u=Math.max(0,Math.min(1,(k-4)/14,(48-k)/16));
    paint(book);
    turn(card,24,24,.23*u*180/Math.PI,Math.round(12*u),Math.round(3-16*u),true);
    paint(pocket);
    return canvas;
  };
})();
return addressbook_iso;
}
]);
