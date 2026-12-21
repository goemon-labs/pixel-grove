window.pixelBatch("481-iso",[
function(){
const mountaineer_iso = (() => {
  // 雪山の登山家　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", q: "#363047",
    s: "#f39964", m: "#571e33", t: "#ffdab3", T: "#ea9647",
    I: "#ffdf9e", J: "#aa5128", n: "#bcf4ff"
  };
  const ridge = { x: 21, y: 23, rows: [
    "..................................K.....",
    "................................KKWKK...",
    "..............................KKWWWWBKK.",
    ".............................KCWWWWWWBBK",
    "...........................KKWWWWWWWWCBK",
    ".........................KKWWWWWWWWWWWBK",
    ".......................KKCWWWWWWWWWWCSBK",
    "......................KCWWWWWWWWWWCCCSBK",
    ".....................KCWWWWWWWWCCCCCASBK",
    "....................KAWWWWWWWCCCCCCCASBK",
    "....................KCWWWWWCCCCCCCCWSSBK",
    "...................KAWWWWWWCCCCCCCWASSBK",
    "...................KCWWWWWCCCCCCCWAASSBK",
    "..................KBWWWWWWCCCCCWWAASSSBK",
    "..................KAWWWWWCCCCWWAAAASSSBK",
    ".................KBWWWWWWCWWWAAAAAASSSBK",
    ".................KWWWWWWWWCAAAAAAASSSSBK",
    "................KSWWWWWWCCAAAAAAAASSSSBK",
    "...............KSWWWWWWWCCAAAAAAAASSSSBK",
    ".............KKAAWWWWWWCCAAAAAAAAASSSBBK",
    "...........KKBAAWWWWWWWCAAAAAAAAASSSSBBK",
    ".........KKBBAWWWWWWWWWCAAAAAAAAASSSBBBK",
    "........KBBCCWWWWWWWWCCAAAAAAAASSSSBBBBK",
    ".......KBBCCWWWWWWCCCAAAAAAASSSSSSBBBBBK",
    ".......KBCWWWWCCCCCAAAAAASSSSSSSSSBBBBBK",
    "......KBBWWCCCCCCAAAAASSSSSSSSSSSBBBBBBK",
    ".....KBBCCCCCCCAAAAAASSSSSSSSSSSBBBBBBBK",
    ".....KBCCCCCCAAAAAAASSSSSSSSSSBBBBBBBBBK",
    "....KBCCCCCAAAAAAAAASSSSSSSSBBBBBBBBBBBK",
    "...KBBCCCAAAAAAAAAASSSSSSSBBBBBBBBBBBBK.",
    "...KBCCAAAAAAAAAAAASSSSSBBBBBBBBBBBBKK..",
    "..KBCAAAAAAAAAAAAASSSSBBBBBBBBBBBBKK....",
    ".KBSAAAAAAASSSSSSSSSBBBBBBBBBBBBBK......",
    ".KSSSSSSSSSBBBBBBBBBBBBBBBBBBBBKK.......",
    "KBBBBBBBBBBBBBBBBBBBBBBBBBBBBKK.........",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKK..........."
  ] };
  const climber = { x: -3, y: 1, rows: [
    "....................KKKKKKK..................",
    "................KKKKKKKKKKKKKKK..............",
    "..............KKKKKKRRRRRRRKKKKKK............",
    ".............KKKRRRRRRRRRRRRRRRKKK...........",
    "...........KKKRRPPPPPPPRRRRRRRRRRKKK.........",
    "..........KKKRPPPPPPPPPPPPPRRRRRRRKKK........",
    ".........KKRPPPPPPPPPPPPPRRPPRRRRRREKK.......",
    "........KKRPPPPPPPPPPPPPPRRRRRRRRRREEKK......",
    ".......KKRRPPPPPPPPPPPPPPRRRRRRRRRRREEKK.....",
    "......KKRRPPPPPPPPPPPPPPPRRRRRRRRRRREEMKK....",
    "......KKRRPPPPPPPPPPPPPPPCCCCCCCCCRREEKKK....",
    ".....KKRRPPPPPPPPPPPPPCKKKCCCCCCCCCCKKSKKK...",
    ".....KKRRPPPPPPPPPPPKKKSSSKKKCCCCCCKCCCCSK...",
    "....KKRRRPPPPPPPPPPKCCCCCCSSSKttCCKCCGGOSSK..",
    "....KKRRRRPPPPPPPCKCCGGGGGOOSSKBtKCCGGYGOSBK.",
    "....KKBBBBBBBBBBBKCCGGGGYGOOOSBKBKCWWYGGOJBK.",
    "...KKBBBBBBBBBBBKCCGGWWYGGGOOJBBKSCWWGGOOJBDK",
    "...KKBBBBBBBBBBBKCOGGWWGGGOOOJJBKSCYGGGOOJBDK",
    "...KKBBBBBBBBBBKSCOGGYGGGOOOOJJBKSCOGGOOOJBDK",
    "....KKBBBBBBBBBKSSOGGGGGOOOOJJHBKSSOOOOOJHBDK",
    "..KKKKRRRRRRRRCKSSOOOOOOOOOJJJHDKBSOOOOJJHDDK",
    ".KKKYKRRRRRRRRCCKSJOOOOOOOJJJHHDKKSJJJJJHHDKK",
    "KKIYYKRRRRRRRRCCKBSJJOOJJJJJHHDDKKBBJJJHHDDKK",
    "KKOIIKERRRRRRRCCCKBBJJJJJJHHHDDKtsKBBHHHDDKKK",
    "KKOOOIKERRRRRRCCCsKBBHHHHHHHDDKssssKDDDDDKKK.",
    "KKOOOOKEERRRRRCCCCsKDDDDDDDDDKssssssKKDKKCKK.",
    "KKOIOOOKEEERRRRCCCssKKKDDDKKKsssssssssKHHKK..",
    "KKOOIOOKMEEEEEECCCCssssKKKssssHHHHssHHHHCKK..",
    "KKOOOOOIKMEEEEEECCCCssssssssssssssHHHHHCKK...",
    "KKOOOOOOIKMMEEEEECCCCHssssssssssHHHHHHKKK....",
    "KKOOOOOOOOKMMMMMMECCCCCHHHHHHHHHHHHHCKKK.....",
    "KKOOOOOOOOOKKMMMMMMMCCCCCCCHHHHHCCCKKEK......",
    "KKOOOOOOOOOORKmmMMMMMMMCCCCCCCCCmKKEEEMK.....",
    "KKOOOOOOOOOORPKKmmmmmmmmmmmmmmmKKRREEEMK.....",
    "KKOOOOOOOOOORPPPKKKKmmmmmmmKKKKRRREEEEMK.....",
    "KKOOOOOOOOOORPPPPPPPKKKKKKKRRRRRRREEEEMK.....",
    "KKOOOOOOOOOORRPPPPPPPPHHHHRRRRRRREEEEEMK.....",
    "KKOOOOOOOOOORDDDDPPPPPHHHRRRRRRREEEEEMMK.....",
    "KKOOOOOOOOOODDDDDDDRRRHHHRRRRRREEEDDDDMK.....",
    "KKOOOOOOOOOODDDDDDDDDDHHHRRRRRDDDDDDDDDK.....",
    "KKOOOOOOOOOODDDDDDDDDHHHHRDDDDDDDDDDDDDK.....",
    "KKOOOOOOOOOOYDDDDDDDDHHHHGGGGGDDDDDDDDDK.....",
    "KKOOOOOOOOOOYGEDDDDDDHHHDGGHHGDDDDDDDDK......",
    "KKOOOOOOOOOOYGMEEDDDDHHHDGGHHGDDDDDDMK.......",
    "KKHOOOOOOOOOYGGGEEEEDHHHDGGGGGDDMMMKK........",
    "KKHHHOOOOOOOYGGGGMMEEEDDDDDDMMMMMMK..........",
    ".KKHHHHOOOOOYGGGGGHMMMMMMMMMMMMMKK...........",
    "..KKKHHHHOOOYGGGHHHHKKMMMMMMMKKK.............",
    "...KKKKHHHHOYGHHHHKKBBDqKKKKK................",
    ".....KKKKHHHHHHHKKBBBDDqK....................",
    ".......KKKKHHHKKDDDDBDDqK....................",
    "........KDDKKKDDDDDDDDqK.....................",
    "........KDDDDDDDDDDDDDDK.....................",
    "........KDDDDDDDDDDDDDDDK....................",
    ".........KDDSSSSSDDDDDDDK....................",
    "..........KDDDDDDSSSSSDDK....................",
    "...........KKDDDDDDDDDDK.....................",
    ".............KKKDDDDDKK......................",
    "................KKKKK........................"
  ] };
  const knee = { x: 18, y: 39, rows: [
    ".........KKKKKKKKK.........",
    "....KKKKKSSSSSSSBBKK.......",
    "..KKSSSSSSSSSSSSSBBDK......",
    ".KDSSSSSSSSSSSSSSSBBK......",
    ".KSSSSSSSSSSSSSSSSSBDK.....",
    "KSSSSSSSSSSSSSSSSSSBBK.....",
    "KSSSSSSSSSSSSSSSSSSSBDK....",
    "KSSSSSSSSSSSSSSSSSSSBDK....",
    "KDSSSSSSSSSSSSSSSSSSBBK....",
    "KDDSSSSSSSSSSHHHHHHHHBDK...",
    ".KDDSSSSSSSSHHHHHHHHHHHHK..",
    ".KDDDDDDDDDHHHHHTTTTTTHHHK.",
    "..KKDDDDDDqHHHHHHHHHHHHHHHK",
    "....KKKKKKqqHHHHHHHHHHHHHHK",
    ".........KqqqHHHHHHHHHHHHK.",
    ".........KqqBBBBBHHHHHHHqK.",
    "..........KqqqqqqBBBBBBqqK.",
    "...........KqqqqqqqqqqqqK..",
    "............KKqqqqqqqqqK...",
    "..............KKKKKKKKK...."
  ] };
  const pick = { x: 8, y: 13, rows: [
    "............................KK..................",
    "...........................KBBKKK...............",
    "...........................KBCBBBKK.............",
    "..........................KBBWCCBBBK............",
    "..........................KBCCWWCCBBKK..........",
    ".........................KBBCCCCWWCBBBK.........",
    ".........................KBCCCCCCCWWCBBK........",
    "..........................KBCCCCCCCCWCBBKK......",
    "...........................KKBCCCCCCCWCBBBK.....",
    "............................KGGGCCCCCCWWCBBK....",
    "............................KGGGGGCCCCCCWCBK....",
    "............................KGGGGGGBCCCCCWCBK...",
    ".............................KGGGGGGGBCCCCCBK...",
    "............................KSSSGGGGGGBCCCCCBK..",
    "............................KSSSBGGGGGBBBCCCBK..",
    "...........................KSSSBBDKGGGKKBBCCCK..",
    "....KKKKK.................KSSSBBDDKKKK..KKBCCBK.",
    "...KEREEEKK...............KSSSBDDK........KBBCK.",
    "..KRPPPREEEKK............KSSSBBDK..........KBBBK",
    ".KRPPPPPPREEEKK....KKKKKKSSSBBDDK...........KKBK",
    ".KRPPPPPPPPREEEKKKKEOOOEESSSBDDK..............K.",
    "KMRPPPPPPPPPPREEERTTTTOOOSSBBDK.................",
    "KMRRPPPPPPPPPPPROTTTTTTOOOJBDDK.................",
    "KMRRRPPPPPPPPPPPTTTTTTTOOOOBDK..................",
    ".KMRRRRPPPPPPPPOTTTTTTOOOOOJDK..................",
    ".KMMRRRRRPPPPPPOTTTTTJJJOOOJK...................",
    "..KMMERRRRRPPPPOOOOOOOOOJJJJK...................",
    "...KMMMERRRRRPPOOOOOOOOOOOJHK...................",
    "....KKMMMERRRRROOOOOOOOOOJHHK...................",
    "......KKMMMERRRROOOOOOOJJJHK....................",
    "........KKMMMEEEJJOOJJJJHHHK....................",
    "..........KKMMMMMMJJJJHHHKK.....................",
    "............KKMMMSSSHHHKK.......................",
    "..............KKSSSBBDDK........................",
    "...............KSSSBDDK.........................",
    "..............KSSSBBDK..........................",
    "..............KDSBBDDK..........................",
    "..............KDDDDDK...........................",
    "...............KDDDK............................",
    "................KKK............................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 12, 1, 1);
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
    const k=(t+26)%60;
    const climb=Math.max(0,Math.min(1,(k-17)/13,(52-k)/12));
    const stroke=Math.max(0,Math.min(1,(k-8)/5,(56-k)/10));
    const x=Math.round(3*climb),y=-Math.round(5*climb);
    paint(ridge);
    paint(climber,x,y);
    paint(knee,Math.round(climb),-Math.round(10*climb));
    turn(pick,25,39,(-.46+.47*stroke)*180/Math.PI,x,0,true);
    if(k>=13&&k<18)star(54,31,2,"n");
    return canvas;
  };
})();
return mountaineer_iso;
},
function(){
const cannonfrog_iso = (() => {
  // 砲台ガエル　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", S: "#8893b6", W: "#fffefd",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", q: "#363047", c: "#258ee8", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", d: "#64ceff",
    F: "#fff2ce", I: "#ffdf9e", J: "#aa5128", n: "#bcf4ff",
    Q: "#0b5263"
  };
  const frog = { x: 0, y: -2, rows: [
    "...................................KKK.............",
    "................................KKKKKKKKK..........",
    "............KKKKK..............KKKKUUUKKKK.........",
    ".........KKKKKKKKKKK..........KKLLLLLLUUUKK........",
    "........KKKKUUUUUKKKK........KKLLLLLLLLUUUKK.......",
    ".......KKULLLLLLUUUUKK......KKLLLLLYYYGGUUNKK......",
    "......KKLLLLLLLLLUUUUKK....KKLLLLLYYYYYGGUUNKK.....",
    ".....KKLLLLLGYYYGGGUUUKK...KKLLLLYYYYYKKKGUNKK.....",
    "....KKLLLLYYYYYYYYGGOUNKK.KKLLLLYYYYYKKKKKONNKK....",
    "...KKLLLLYYYYYYYKKKGGONNKKKKLLLGYYYYKKKWWWKONKK....",
    "..KKULLLYYYYYYYKKKKKGGONVKKKLLLYYYYKKKKWWWKqNKK....",
    "..KKLLLLYYYYYYKKKWWWKGONNKKULLLYYYYKKKKWWWKqNVKK...",
    "..KKLLLGYYYYYKKKKWWWKqOONKKULLLYYYYKKKKKKKqqNVKK...",
    ".KKULLLYYYYYYKKKKWWWKqOONVKUULLGYYYKKKKKKKqqNVKK...",
    ".KKUULLGYYYYYKKKKKKKqqODNVKUUULGGGGKKKKKKqqqVVKK...",
    ".KKUULLGYYYYYKKKKKKKqqODVVKUUUUGGGGKKKKKKqqqVVKK...",
    ".KKUUUUGGGGGGKKKKKKqqqODVVKKUUUGGGGqKKKqqqqqVKK....",
    ".KKNUUUGGGGGGKKKKKKqqqDDVVKKUUUOOGGGqqqqqqqDVKK....",
    "..KKUUUOGGGGGqKKKqqqqqDDVKUKNUUUOOOOOqqqqqDVVKK....",
    "..KKNUUUOGGGGGqqqqqqqDDVVKUUKNNNUOOOGGGGqDVVKK.....",
    "..KKNNUUOOOOOOOqqqqqDDDVVVUUVVNNNNDDDDDDDVVVKK.....",
    ".KUUKNNNNOOOOOGGGGqDDDVVVNUUVNNNNNNDDDDDVVVKVK.....",
    ".KUUUKNNNNDDDDDDDDDDDVVKUUUUUUKVVNNVVVVVVVKVVK.....",
    ".KUUUUKNNNNNDDDDDDDVVVKUUUUUUUUKVVVVVVVVVKVVVK.....",
    ".KNUUUUKVVNNNVVVVVVVVKUUUUUUUUNNKKKVVVKKKVVVVK.....",
    ".KNNUUUUPPPPPVVVVVVVKUUUUUUNNNNNNNNKKKVVVVVVVK.....",
    "..KNNUUPPPPPPPVVVKKKUUUUUNNNNNNNNNNVVVVVVVVVK......",
    "..KNNNNNPPPPPKKKKUUUUNNNNNNNNNNNNVVVVVVVVVVVK......",
    "..KLNNNNNNNNNNNNNNNNNNNNNNNNNNNVVVVVVVVVVVVNK......",
    ".KULLVNNNNNNNNNNNNNNNNNNNNNNVVVVVVVVVVVVVVUUNK.....",
    ".KULLUVVVNNNNNNNNNNNNNNNVVVVVVVVVVVVVVVVVKUUNNK....",
    "KUULLUUUVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVNVKUUNNVK...",
    "KUULLUUKNNVVVVVVVVVVVVVVVVVVVVVVVVVVVUNNVKUUNNVK...",
    "KUUULUKUUUNNVVVVVVVVVVVVVVVVVVVVVVVUUUUNNKUNNNVK...",
    "KUUUUKUUUUUNNKIVVVVVVVVVVVVVVVVVVUUUUUUNNVKNNNVK...",
    "KNUUKVUUUUUNNVKIIIIIIIIIIIIIIIIKVVULUUUNNVKNNVVK...",
    "KNUUKVUUUUUNNVKIIIIIIIIIIIIIIIIIKVUULUUNNVKNNVVK...",
    "KNNUKVUUUUUNNVKIIIIIIIIIIIIIIIIIKVUULUUUNNKNVVVK...",
    ".KNNKVUUUUUUNNKIIIIIIIIIIIIIIIIIKVUUULUUUNNKVVKKK..",
    ".KVNKVUUUUUUNNVKIIIIIIIIIIIIIIIIKVVUULLUUUNNKKKKKK.",
    "..KVKVVULUUUNNVKIIIIIIIIIIIIIIIIIKVVUUULLUUUUUUUUKK",
    "...KVKVUULUUNNVKIIIIIIIIIIIIIIIIIIKVVUUUULLUUUUUUKK",
    "....KKVUULUUUNNKNIIIIIIIIIIIIIIIIIIKVVUUUUNNNUUUUKK",
    "....KKVUUULUUUNNKNIIIIIIIIIIIIIIIIIIKVVUUUNNNNKKKK.",
    "....KKVVUULLUUUNNKKKKKIIIIIIIIIIIIIIIKVUUUNNNNNKK..",
    ".....KKVVUUULLUUUUUUUUKIIIIIIIIIIIIIKKKUUUKNNNNKK..",
    "......KKVVUUUULLUUUUUUKVIIIIIIIIIIKK.KKUUUKKNNNKK..",
    ".......KKVVUUUUNNNUUUUKVVVVVVKKKKK....KKKKKKKKKK...",
    "........KKVVUUUNNNNKKKKKKKKKK..........KKK..KKK....",
    ".........KKVUUUNNNNNKK.............................",
    "..........KKUUUKNNNNKK.............................",
    "..........KKUUUKKNNNKK.............................",
    "...........KKKKKKKKKK..............................",
    "............KKK..KKK..............................."
  ] };
  const throat = { x: -14, y: -13, rows: [
    "..........KKKKKKKKK..........",
    ".......KKKYYYYYYYYYKKK.......",
    "......KYYFFFFFYYYYYYYGK......",
    ".....KYFFFFFFFFYYYYYYYGK.....",
    "....KYFFFFFFFFFFYYYYYYYGK....",
    "...KYFFFFFFFFFFFYYYYYYYYGK...",
    "..KYFFFFFFFFFFFFYYYYYYYYGGK..",
    ".KYYFFFFFFFFFFFFYYYYYYYYGGOK.",
    ".KYFFFFFFFFFFFFYYYYYYYYYGGOK.",
    "KYYYFFFFFFFFFFYYYYYYYYYYGGOOK",
    "KYYYFFFFFFFFFYYYYYYYYYYYGGOOK",
    "KYYFYFFFFFFYYYYYYYYYYYYGGGOOK",
    "KYYYYYYYYYYYYYYYYYYYYYYGGGOOK",
    "KYYYYYYYYYYYYYYYYYYYYYGGGOOHK",
    "KYYYYYYYYYYYYYYYYYYYYGGGGOOHK",
    "KYYYYYYYYYYYYYYYYYYYGGGGOOOHK",
    "KYYYYYYYYYYYYYYYYYYGGGGOOOHHK",
    "KGYYYYYYYYYYYYYYYYGGGGOOOHHHK",
    ".KGYYYYYYYYYYYYYGGGGGOOOOHHK.",
    ".KGGGYYYYYYYYYGGGGGGOOOOHHHK.",
    "..KGGGGGGGGGGGGGGGOOOOHHHHK..",
    "...KOGGGGGGGGGGGOOOOOHHHHK...",
    "....KOOGGGGGGOOOOOOHHHHHK....",
    ".....KOOOOOOOOOOOHHHHHHK.....",
    "......KHHOOOOOHHHHHHHHK......",
    ".......KKKHHHHHHHHHKKK.......",
    "..........KKKKKKKKK.........."
  ] };
  const barrel = { x: 17, y: 15, rows: [
    "......KKKK..........................",
    ".....KHHHHKKKKK.....................",
    "....KHHGGGGHJJJKKKK.................",
    "...KHHGGGGGGGOOOJJJKKKK....KK.......",
    "..KHHGGGOYYYYYOOOOOOJJJKKKKGGKKK....",
    ".KHHGGGYFFFFFFFYYYOOOOOOHGGFFGGGK...",
    ".KHHGGGFFFFFFYYFFFFYYYHGGFFGGGGGGK..",
    ".KHGGGYFFFFFFFFYYYYFFHGGFGGGDDGGGGK.",
    "KHHGGGYFFFFFFFFFFFFYHHGFGGDDDKKDGGK.",
    "KHHGGGYFFFFFFFFFFFFFHGFGGDDKKKKKKGGK",
    "KHHGGGGFFFFFFFFFFFFHHFGGDDKKKKKKKKGK",
    "KHHGGJGYFFFFFFFFFFFHGGGDDKKKKKKKKKGK",
    "KHHGGJGGGYYFFFFFFFFHGGGDDKKKKKKKKKGK",
    ".KHHGGJGGGGGYYYFFFHHGGGDDKKKKKKKKKKK",
    ".KHHGGJJOGGGGGGGYYHHGGGDDKKKKKKKKKGK",
    "..KHGGGJJJJOGGGGGGHHGGGDKKKKKKKKKKGK",
    "...KHGGGGJJJJJHHGGHHGGGDDKKKKKKKKKHK",
    "...KHHGGGGGGJJJJHHHHGGGDDKKKKKKKKKK.",
    "....KHHHGGGGHJJJJJJHHGGDDKSKKKKKKHK.",
    ".....KKHHHHHHHHHHJJHHGGGDDKSSSSKGK..",
    ".......KKKKKKKHHHHHHHHGGGDDDKKDGHK..",
    "..............KKKKHHHHHGGGGDDGHHK...",
    "..................KKKHHHHHGGHHHK....",
    ".....................KKHHHHHHKK.....",
    ".......................KKKKKK......."
  ] };
  const ball = { x: 41, y: 21, rows: [
    ".....QQQQQQQ.....",
    "....QnnnnnndQ....",
    "...QnnnnnnnndQ...",
    "..QnWWWnnnnnddQ..",
    ".QWWWWnnnnnnddcQ.",
    "QnWWnnnnnnnnddccQ",
    "QnnnnnnnnnnnddccQ",
    "QnnnnnnnnnnddcccQ",
    "QnnnnnnnnndddcccQ",
    "QdnnnnnnndddcccQQ",
    "QdddnndddddccccQQ",
    "QcddddddddccccQQQ",
    ".QccdddccccccQQQ.",
    "..QcccccccccQQQ..",
    "...QccccccQQQQ...",
    "....QQQQQQQQQ....",
    ".....QQQQQQQ....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 18, 1, 1);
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
    const k=(t+26)%48;
    const charge=Math.max(0,Math.min(1,(k-3)/17,(25-k)/5));
    const recoil=Math.max(0,1-Math.abs(k-26)/7);
    const x=-Math.round(3*recoil),y=-Math.round(4*Math.sin(recoil*Math.PI));
    paint(frog,x,y);
    const w=Math.round(13+14*charge);
    for(let j=0;j<w;j++){
      const row=throat.rows[Math.floor(j*throat.rows.length/w)];
      for(let i=0;i<w;i++){
        const c=row[Math.floor(i*row.length/w)];
        if(c!==".")dot(x+27+i-Math.floor(w/2),y+25+j,c);
      }
    }
    paint(barrel,x-Math.round(2*recoil),y);
    if(k>=22&&k<31)paint(ball,Math.round(.8*(k-25)),-Math.round(3*Math.sin((k-22)*Math.PI/10)));
    return canvas;
  };
})();
return cannonfrog_iso;
},
function(){
const hammerhead_iso = (() => {
  // シュモクザメ　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", P: "#ff8980",
    H: "#733828", b: "#2a56ae", a: "#202e63", c: "#258ee8",
    j: "#251728"
  };
  const tail = { x: -1, y: 1, rows: [
    "...K.......................",
    "..KaK......................",
    "..KaaK.....................",
    "..KaAaK....................",
    "..KaaAaK...................",
    "..KaabAaKK.................",
    "..KaabSAaaK................",
    "..KaabbSAaaK...............",
    "..KaaabSSAaaK..............",
    "..KaaabbSSAaaK.............",
    "..KaaabbSSSAaaK............",
    "...KaabbbSSSSaaK...........",
    "...KaabbbbSSSSaK...........",
    "....KaabbbSSSSSaK..........",
    "....KaabbbbSSSSaK..........",
    ".....KabbbbSSSSSaK.........",
    ".....KaabbbbSSSSaK.........",
    ".....KaabbbbSSSSSaK........",
    "......KaabbbbSSSSaK........",
    "......KaabbbbbSSSSaK.......",
    ".......KaabbbbbbSSaK.......",
    ".......KaabbbbbbbbSaK......",
    "......KaaaabbbbbbbaaK......",
    ".....KaaaabccccccbbaaK.....",
    "....KaaaabccccccbbaaaaKK...",
    "....KaaabccccccbaaaaaaaaK..",
    "...KaaabcccccbbaaaaaaaaaaK.",
    "..KaaabcccccbaaaaaKKKKaaaaK",
    ".KaaabccccbaaaaaKK....KKKK.",
    "KaaabcccbaaaaaaK...........",
    ".KabccaaaaaaaKK............",
    ".KaaaaaaaaaKK..............",
    "..KaaaaaKKK................",
    "..KaaKKK...................",
    "...KK......................"
  ] };
  const shark = { x: 5, y: 2, rows: [
    ".................K................................",
    "................KBKK..............................",
    "................KBBBKK............................",
    "................KBABBBKK..........................",
    "................KBSASBBBK.........................",
    "................KBSSAASBBK........................",
    "................KBBSSSABBK........................",
    "...............KBBBSSSSABBK.......................",
    "...............KBBBSSSSSABBK......................",
    "...............KBBBSSSSSABBK......................",
    "...............KBBSSSSSSSABBK.....................",
    "...........KKKKKBBSSSSSSSABBK.....................",
    "........KKKSSSSSBBSSSSSSSSABK.....................",
    ".......KSSSSSSSBBSSSSSSSSSABSKKK.............KK...",
    ".....KKSSSSSSSBBBSSSSSSSSSSASSSSKK........KKKaaK..",
    "....KSSSSSSSSSBBSSSSSSSSSSSABSSSSSKK...KKKaaaaaaK.",
    "....KSSSSSSSSBBBSSSSSSSSSSSBBSSSSSSSKKKaaaaaaaaaaK",
    "...KSSSSSSSSBBBBBBBSSSSSSSSBBSSSSSSSSaaaaaaaaaaaK.",
    "...KSSSSSSSSSBBBBBBBBBBBSSSBBSSSSSSSSSSaaaaaaaaK..",
    "...KSSSSSSSSSSSBBBBBBBBBBBBBBSSSSSSSSSSSaaaaaaK...",
    "...KSbSSSSSSSSSSSBBBBBBBBBBSSSSSSSSSSSSSSaaaaK....",
    "...KSSbSSSSSSSSSSSSBBBBBBSSSSSSSSSSSSSSSSSaaK.....",
    "...KSSSbSSSSSSSSSSSSSBBSSSSSSSSSSSSSSSSSSSSK......",
    "...KSSSbbbSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSK.....",
    "...KaSSSbbbSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSK.....",
    "....KSSSSbbbSSSaBSSSSSSSSSSSSSSSSSSSSSSSSSSSSK....",
    "....KaSSSSSSbbaSSBBSSSSSSSSDSSSSSSSSSSSSSSSSSK....",
    ".....KaSSSSCCCSSSSSSSSSSSSDSSSDSSSSSSSSSSCCCSK....",
    ".....KaaSSSSCaSSSSSSSSSbbSDSSDSSSDSSCCCCCCCSSK....",
    "......KaaSSSSSSSSSSSSSBaaDbbbDSCDCCCCCCCCCCSSK....",
    ".......KaaSSSSSSSSSSBBBBaaaCDCCCDCCCCCCCCCSSSK....",
    "........KaaaSSSSSSSBBBBaaaCCCCWDWWWWCCCCCCSSSK....",
    ".........KaSSSSSSBBBBaaaCCCCWWWWWWWWWWCCCSSSaK....",
    ".........KSSSSSSBBBBaaaCCCCWWWWWWWWWWWWCSSSSaK....",
    ".......KKSSSSSBBBBaaaCCCCCWWWWWWWWWWWWWCSSaaK.....",
    "......KaaSSSBBBBaaaaCCCCCCWWWWWWWWWWWWCSSaaK......",
    ".....KaBSSBBBBBaaaaaaaCCCCCWWWWWWWWWWCCaaaaK......",
    "...KKaBBBBBBBaaaaKaaaaaaCCCCCWWWWWWCCCaaaKK.......",
    "..KaaBBBBaaaaaaaK.KKKaaaaaCCCCCCCaaaaaaaK.........",
    ".KaaaaaaaaaaaaKK.....KKKaaaaaaaaaaaaaKKK..........",
    "KaaaaaaaKKKKKK..........KKKKKKKKKKKKK.............",
    ".KKKKKKK.........................................."
  ] };
  const hammer = { x: 18, y: 10, rows: [
    "..............................KKKKKKK.....",
    "............................KKSSSSSSSKK...",
    "...........................KSSSSSSSSSSBK..",
    "..........................KSSSSSSSSSSSSBK.",
    "..........................KSSSSSSSSSSSSBK.",
    ".........................KSSSSSSSSSSSSSBBK",
    "........................KASSSSSSSSSjjjSBBK",
    ".......................KACSSSSSSSSjjWWjBBK",
    "......................KACCSSSSSSSSjjWWjBDK",
    ".....................KACCCSSSSSSSSjjjjjBDK",
    "....................KACCCCSSSSSSSSjHHHjDDK",
    "...................KDACCCCBSSSSSSSSjjjDDDK",
    "...................KACCCCCSSSSAAABBBBDDDK.",
    "..................KACCSSSSSSAAAAAAABDDDDK.",
    ".................KACSSSSSSAAAAAAAAAAADDK..",
    "................KACSSSSSAAAAAAAAAAAADKK...",
    "...............KACSSSSSAAAAAAAAAAACDK.....",
    "..............KACSSSSSAAAAAAAAAAACDK......",
    ".............KACSSSSSAAAAAAAAAAACADK......",
    "............KACSSSSSAAAAAAAAAAACADK.......",
    "...........KACSSSSSAAAAAAAAADACADK........",
    "..........KACSSSSSAAAAAAAAADACADK.........",
    ".........KACSSSSSSAAAAAAAADACCDK..........",
    "........KDASSSSSSAAAAAAAAADCCDK...........",
    "........KASSSSSSAAAAAAAAADCCDK............",
    ".......KASSSSSSAAAAAAAAADCCSK.............",
    "......KASSSSSSAAAAAAAAADCCAK..............",
    "....KKSSSSSSSAAAAAAAADCCCAK...............",
    "...KSSSSSSAAAAAAAAADDCACAK................",
    "..KSSSSAAASAAAAAAADACCCAK.................",
    ".KSSSSASSSSSAAAAAAAACAADK.................",
    ".KSSAASSSSSSSAAAAACCAADK..................",
    "KSSASSSSSjjjSSAACCAAADK...................",
    "KSSSSSSSjjWWjSACAAADDK....................",
    "KSSSSSSSjjWWjSSAAADDK.....................",
    "KSSSSSSSjjjjjBPPPDDK......................",
    "KBSSSSSSjHHHjPPPPPK.......................",
    ".KBSSSSSSjjjBBPPPK........................",
    ".KBBBSSBBBBBBDDDDK........................",
    "..KBBBBBBBBBDDDDK.........................",
    "...KDDBBBDDDDDDK..........................",
    "....KKDDDDDDDKK...........................",
    "......KKKKKKK............................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 13, 1, 1);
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
    const a=t*Math.PI/24;
    turn(tail,16,24,.25*Math.sin(a*2)*180/Math.PI,2,0,true);
    paint(shark);
    turn(hammer,39,31,.15*Math.sin(a)*180/Math.PI,0,Math.round(1.5*Math.cos(a)),true);
    return canvas;
  };
})();
return hammerhead_iso;
},
function(){
const starcloak_iso = (() => {
  // 星夜のマント　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", A: "#acbfe0", W: "#fffefd",
    G: "#ffbf2f", Y: "#fff28a", O: "#ca7026", H: "#733828",
    b: "#2a56ae", a: "#202e63", c: "#258ee8", i: "#cbb7ff",
    g: "#7241b1", f: "#49266a"
  };
  const cloth = { x: 1, y: -2, rows: [
    ".........................................KKKKK............",
    "...................................KKKKKKKKKKKKKKK........",
    "................................KKKKKKKKKDDDDDKKKKKKK.....",
    "..............................KKKKKDDDDDDDbbbbbbDDKKKK....",
    ".............................KKKDDDDbccccbbbbbbbbDDDDKK...",
    "............................KKDDDDbcccccccccbbbbbbDDDKK...",
    "..........................KKKDDDbccAAcccccbbbaaaabbDDDKK..",
    ".........................KKKDDcAAAAccccbaaaaaaaaaabDDDKK..",
    "........................KKDDcAAcccccbbaaaaaaaaaaaaabDDDKK.",
    "......................KKKDccAccccbbbbaaaaaaaaaaaaaaabDDKK.",
    ".....................KKKbcAAcccbbbbaaaaaaaaaaaaaaaaaabDDKK",
    "....................KKDbcAcccbbbbaaaaaaaaaaaaaaaaaabbDDDKK",
    "...................KKDDbAccbbbbbaaaaabbbbbbaaaaabbbbDDDKK.",
    "...................KKDbcccbbbbbbbbbbbbbbbbbbbbbbbbDDDKKK..",
    "..................KKDbccbbbbbbbbbbbbbbbbbbbbbbbbbDDDKDDK..",
    "..................KKDcbbbbbbbbbbbbbbbbbbbbbbbbbbDDDKDDDK..",
    ".................KKDbbbbbbbbbbbbbbbDDDDDbbbbbbDDDKKfDDDK..",
    ".................KKbbbbDbbbbbbbbbDDDDDDDDDDDDDDDKgffDDDK..",
    "................KKDbbDDDDDbbbbbDDDDKKKDDDDDDDDDKggffDDK...",
    "................KKbDDDDKDDDDbDDDDKKbbaKKKKDDDKKggfffDDK...",
    "...............KKDDDDKKcKDDDDDDDKabbbaaYagKKKggggfffDDK...",
    "...............KKDDKKccccKKDDDDKabbbaaYGaggggggggfffDDK...",
    "..............KKDKKbcccccbbKDKKabbbbaaYOOgggggggifffDK....",
    "...............KKabbccccbbbbKaabbbbcaaYOOgggggggiffDDK....",
    "...............KabbcccccbbbaaabbbbbcaYGOgggggggifffDK.....",
    "..............KaabbccccbbbaaaabbabccaYOOgggggggiffDDK.....",
    "..............KaabcccccbbaaaabbabbcaYGOOggggggifffDK......",
    "..............KabbccccbbaaaabbaabccaYGOgggggggiffDDK......",
    ".............KaabcccccbaaaabbaabbccaGOOggggggifffDDK......",
    ".............KabbccccbbaaabbbaabccAaGOOggggggiffDDK.......",
    ".............KabcccccbaaabbbaabbccAOGOggggggifffDDK.......",
    "............KabbccccbbaabbbaaabccAaGOOggggggiffDDK........",
    "............KabcccccbaabbbaaabbccAaGOOgggggifffDDK........",
    "...........KabbccccbbaabbaaabbcccAaGOOgggggiffDDK.........",
    "...........KabcccccbaabbaaaabbcccAGOOgggggifffDDK.........",
    "..........KabbccccbbabbaaaabbcccAaGOOgggggiffDDK..........",
    "..........KabcccccbabbbaaaabbcccAaGOOgggggiffDDK..........",
    ".........KabbccccbbabbaaaabbccccAGOOagggggiffDDK..........",
    "........KabbccccbbabbaaaabbbcccAbGOOaggggfiffDDK..........",
    "........KabbcccbbbbbaaaabbbccccAbGOOgggggfiffDDK..........",
    ".......KabbcccbbbabbaaaabbbcccAcGOOagggggfifffDDK.........",
    "......KabbbccbbbbbbaaaabbbcccAccGOOagggggffiffDDK.........",
    "......KabbccbbbbbbbaaabbbbccAccbGOOagggggffiffDDK.........",
    ".....KabbbcbbbbbbbaaabbbbcccAccbGOOggggggffiffDDK.........",
    "....KabbbbbbbbbbbbaabbbbbccAcccGOOagggggggfiffDDK.........",
    "...KaabbbbbbbbbbbaabbbbbbbAccccGOOagggggggfiffDDK.........",
    "...KabbbbbAAbbbbbaabbbbbAAbcccbGOOagggggggfiffDDK.........",
    "..KabbbbbbbbAAbbaabbbbAAbbbbccbGOOagggggggffifDDK.........",
    ".KaabbbbbbbbbbAAAbbbAAbbbbbbbcaGOOggggggggffiffDDK........",
    ".KaGbbbbbbbbbbbbbAAAbbbbbbbbbbGOOOgggggggggffifDDK........",
    "KaOOGGbbbbbbbbbbbbbbbbbbbbbbbbGOOagggggggggfffiDDK........",
    ".KaOOOGbbbbbbbbbbbbGObbbbbbbbbGOOaggggggggggffiDDK........",
    "..KDOOOGGbbbbbbbbGGOGGObbbbbbaGOOaggggggggfffffiDDK.......",
    "...KKaOOOGbbbbbGGOOOOOGGObbbbaGOOgggggggfDDffffffDDK......",
    ".....KaOOOGGbGGOOOOaaOOOGGObbGOOOgggggfDDDDDDfffffDDK.....",
    "......KKaOOOGOOOOaaDDaaOOOGGOGOOafggffDDDDKKDDDDfffDK.....",
    "........KaOOOOOaaDDDDDKaaOOOGGOOaffffDDDKK..KKKDDDffDK....",
    ".........KaaOaaDDDDDKK.KKaaOOOOODDfDDDDK.......KKKDDDDK...",
    "..........KKaDDDDDKK.....KKKaOOaDDDDDDK...........KKKDDK..",
    "............KKDDKK..........KKaaKKDDKK...............KK...",
    "..............KK..............KK..KK......................"
  ] };
  const moon = { x: 36, y: -1, rows: [
    ".......K.............",
    ".....KKGK............",
    "....KGYKKK...........",
    "...KYYYKYYK..........",
    "..KYYYYYKK...........",
    ".KGYYYKK.............",
    ".KYYYYK..............",
    "KGYYYYK..............",
    "KGYYYYK..............",
    "KGYYYYK..............",
    "KGYYYYK..............",
    "KGYYYYYK.............",
    "KGYGYYYK.............",
    "KGYGGGGGK............",
    "KGGGGGGGGKK.......KK.",
    "KOGGGGGGGGGKKKKKKKHHK",
    ".KOOGGGGGGOOOOOOHHHK.",
    ".KHOOOOOOOOOOOOHHHHK.",
    "..KOOOOOOOOOOHHHHHK..",
    "...KHOOOOOOHHHHHHK...",
    "....KHHHHHHHHHHHK....",
    ".....KKHHHHHHHKK.....",
    ".......KKKKKKK......."
  ] };
  const jewel = { x: 43, y: 5, rows: [
    "....KKK....",
    "..KKYYGKK..",
    ".KYYYYYGOK.",
    ".KYWWYYGOK.",
    "KGYWWYGGOHK",
    "KGYYYGGGOHK",
    "KGGGGGGOOHK",
    ".KGGGOOOHK.",
    ".KHOOOHHHK.",
    "..KKHHHKK..",
    "....KKK...."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 12, 1, 1);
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
    const t = frame % 72;
    const a=t*Math.PI/36;
    const wave=y=>5*Math.sin(a-.11*y)*(y/54)**2;
    each(cloth,(x,y,c)=>dot(x+Math.round(wave(y)),y,c));
    paint(moon);
    paint(jewel);
    const stars=[[11,44],[19,47],[26,44],[32,37],[35,27]];
    stars.forEach(([x,y],i)=>{
      const age=(t+72-9*i)%72;
      const r=age<13?1+Math.round(2*Math.sin(age*Math.PI/13)):1;
      star(x+Math.round(wave(y)),y,r,age<13?"W":"A",age<13?"W":"A");
    });
    return canvas;
  };
})();
return starcloak_iso;
},
function(){
const custardtart_iso = (() => {
  // いちごのタルト　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", Y: "#fff28a", O: "#ca7026",
    H: "#733828", c: "#c5d8ee", i: "#ffb198", T: "#ea9647",
    F: "#fff2ce", I: "#ffdf9e", J: "#aa5128", z: "#e2aa74",
    r: "#f5ad41"
  };
  const tart = { x: -31, y: -20, rows: [
    "............................KKKKKKK............................",
    "...........................KMMMMMMMK...........................",
    "..................KKKKKKKKKMRRRRRRRMKKKKKKKKK..................",
    "................KKMMMMMMzIMRiiiiiPPRMIzMMMMMMKK................",
    "...............KMMRRRRRRMMRiiFFYPPYPRMMRRRRRRMMK...............",
    "..............KMRRiFFiYiRRMiiPPRPPRPMRRFFiiPPRRMK..............",
    ".............KMRRiiYiPRPPRMiYPPPPPPPMRiiiPPYPPRRMK.............",
    ".........KKKKIMRRiiRPPPPPPRMRPPPPYEMRiYPPPPRPYRRMIKKKK.........",
    "........KIIMMMMMMPPPPPPPYPPMRPPPPREMiPRPPPPPPRMMMMMMrrK........",
    ".......KIMMRRRRRRMMMPPPPRPEEMRPEEEMRPPPPPYEMMMRRRRRRMMrK.......",
    ".....KKIMRRRiFFiiiRRMMPEEEEEMEEEEEMRRPPPEMMRRFFiiPPRRRMrKK.....",
    "....KIIzMRiiYiRPPPYPRRMEEEEEMEEEEEMERREEMRRiiYPPPPYPPRMTrrK....",
    "...KIzIzMRiPRPPPPPRPPPRMEEEEMMEEEMMEEEEMRiiiPRPPPPRPPRMIITrK...",
    "..KIzIzIMRRPPPPPPPPPPPEEMEEMFFMMMFFMEEMRRPPPPPPPPPYEEEMITTTrK..",
    "..KzIzIYMERRPPMMMMEEEEEEMMMFFFFFFFFFMMMERRPPPMMMMEREEEMYITTTK..",
    "..KzzzIYMEMMMMRRRRMMMMMEMFFFFFFFFFFFFFMEMMMMMRRRRMMMMEMYITrrK..",
    ".KITzOIYYMRRiFFiiYiPPRRMFFFFFFFFFFFFFFFMRRiiiFFYPPPRRMYYIOITrK.",
    "KIzTzIYYMRRiYiiPPRPPPPRRMFFFFFFFFFFFFFMRRiiiPPPRPPPPRRMYYITTTrK",
    "KzITzIIYMRiPRPPPPPPPPEMMMMMFFFFFFFFFMMMMMPPPPPPPPPPPPRMYIITTTTK",
    "KzzTzIIYMRPPYPPPPYEMMMRRRRRMFFMMMFFMRRRRRMMMYPPPPPYEEEMYIIrrTTK",
    "KTzTzOIYMRRRRPPPEMMRRiiiPPRRMMRRRMMRRiiiiiRRMMPEYEREEEMYIOITrHK",
    "KTzTzOIIMEERREEEMRRFFYPPPPPRMRiiiRMRiiiFFPPYRRMEREEEEEMIIOTTTrK",
    "KTzOzOIIMEEEEEEMRiiiPRPPPPPMRiiiPPRMiPYPPPPRPPRMEEEEEEMIIOTTTTK",
    "KTzOTzOIIMMEEEMRRYPPPPPPYEMRiFFPPPPRMPRPPPPPPPREMEEEMMIIOrTTTTK",
    "KTzzTTOOIIYMMMMRRRPYPPPERMRiPRPPPPYPRMPPPPPYEEEEMMMMYIIOOTrTTHK",
    "KTzzzTTOOIIYYYMERRPRPPEEEMRPPPPPPPREEMRPYEEREEEEMYYYIIOOTTTrJHK",
    "KOzzzzzTOOIIYYMEEEREEEEEEMRPYPPYPEEEEMEEREEEEEEEMYYIIOOTTTTTJHK",
    "KOTzzzzTJOOIIIYMEEEEEEEEEMERRPPREEEEEMEEEEEEEEEMYIIIOOrTTTTTJHK",
    "KTTTTTTOJJOOIIIIMMEEEEEEMMEEREEEEEEEEMMEEEEEEMMIIIIOOTTrTTTHJHK",
    "KTJTTTTOOJOOOOIIIIMMMMMMYFMEEEEEEEEEMFYMMMMMMIIIIOOOTTTTJTJHJHK",
    "KOzJzzzTOJOJzOOOIIIIIIYYYYYMEEEEEEEMYYYYYIIIIIIOOOTTTTTTTOJHJHK",
    "KOTzJzzTJJOJzzzOOOOIIIIIIIIIMMMMMMMIIIIIIIIIOOOOzITTTTTHTOJHHHK",
    ".KTTTTTOJTOJJzOJzOOOOOOOIIIIIIIIIIIIIIIOOOOOOOzzzzTTJTJHTOJHHK.",
    "..KTTTTOzTOJzTOJzzzzzOOOOOOOOOOOOOOOOOOOOOIzzzzzzzTTTOJHTOJHK..",
    "..KOzJzzzTOJzTOJzzzzzJzzzzzOOOOOOOOOzzzzzzzzzzzzzJTTTOJHTOJHK..",
    "..KOTzJzzTJJzTOJzzJzOJzzzzzzzzzzzzzzzzzzzzzzzzJzOJTTTOJHTOHHK..",
    "...KTTTTTOJzzTOJzzzTOJzzzzzzJzzzzzzJzzzzzzJTzzzTOJTTTOJHOJHK...",
    "....KTTTTOzzzTOJzzzTOJzzzJzOJzzzJzOJzzzJzOJTzzzTOJTTTOJHOJK....",
    ".....KKOTzJzzTJJzzzTOJTzzzTOJTzzzTOJTzzzTOJTzzzTOJJTTOHHKK.....",
    ".......KTTTTTOJTzzzTOJTzzzTOJTzzzTOJTzzzTOJTzzzTOJOOOJHK.......",
    "........KTTTTOzJzzzTOJTzzzTOJTzzzTOJTzzzTOJJzzzTOJOOOJK........",
    ".........KKKOOTzJzzTJJTzzzTOJTzzzTOJTzzzTOJzJzzTJJHKKK.........",
    "............KKTTTTTOJzJzzzTOJJzzzTOJJzzzTOJTTTTOJKK............",
    "..............KTTTTOOTzJzzTJJzJzzTJJzJzzTJJTTTTOK..............",
    "...............KKKKKOTTTTTOJTTTTTOJTTTTTOJJKKKKK...............",
    "....................KKTTTTOOOTTTTOOOTTTTOKK....................",
    "......................KKKKKKKKKKKKKKKKKKK......................"
  ] };
  const cream = { x: -13, y: -32, rows: [
    ".................B.........",
    "................BCB........",
    "...............BCWB........",
    "...............BWWB........",
    ".............BBWWCCB.......",
    "...........BBCWWWCCB.......",
    ".........BBCWWWWWCCB.......",
    "........BCWWWWWWCCCB.......",
    "........BWWWWWWWCCCB.......",
    ".......BCWWWWWWCCCB........",
    "......BWWWWWWWCCCCB........",
    "......BCWWWWCCCCCCCB.......",
    ".....BWWWWCCCCCCCCCWB......",
    ".....BWWCCCCCCCCWWCWCB.....",
    ".....BWWWCCCCCCCCCCWCCB....",
    ".....BWccCCCcCCCCCWWWCCB...",
    "......BCCccCCCCAAAWWWCCB...",
    ".....BWWCCAAAAAAWccWWCCB...",
    "....BWWWWWAAAAWccCCCCCCB...",
    "...BWWWccWCCcccCCCCCCCCB...",
    "..BWWWWCCcccCCCCCAAAACCBB..",
    ".BWWWWWWCCCCAAAAAAACCCCCCB.",
    ".BWWWWWWWAAAAAAAACCCCCCCCCB",
    ".BWccWWWCccccCCCCCCCAWCCCCB",
    ".BWCCccccCCCCCCAAAAAWWWCCCB",
    ".BWCCCCCCCAAAAAAAAWWccCCCB.",
    "BWWWWAAAAAAAAAAcccccCCCCAB.",
    "BWWccWWWWcccccCCCCCCCCAAASB",
    "BWWWCccccCCCCCCCCAAAAAAASSB",
    "BCCCCCCCCCCAAAAAAAAAAAASSSB",
    ".BCCCCAAAAAAAAAAAAAAAASSSB.",
    "..BAACCCCCCCCAAAAAAASSSSB..",
    "...BAAAAAAAAAAAAASSSSSSB...",
    "....BBSSAAAASSSSSSSSSBB....",
    "......BBBBSSSSSSSBBBB......",
    "..........BBBBBBB.........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 42, 1, 1);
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
    const k=(t+31)%60;
    paint(tart);
    const count=Math.round(cream.rows.length*Math.min(1,k/28,(60-k)/13));
    each(cream,(x,y,c,i,j)=>{
      const d=count-cream.rows.length+j;
      if(d<0)return;
      const dx=d<4?Math.round((4-d)*Math.cos(k*Math.PI/6)):0;
      dot(x+dx,y,d===0&&count<cream.rows.length?"B":c);
    });
    if(k>=29&&k<39)star(-6,-15,2,"W");
    return canvas;
  };
})();
return custardtart_iso;
},
function(){
const forklift_iso = (() => {
  // 倉庫のフォークリフト　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", O: "#ca7026",
    H: "#733828", q: "#363047", o: "#ff6b22", T: "#ea9647",
    I: "#ffdf9e", J: "#aa5128"
  };
  const truck = { x: -1, y: -1, rows: [
    ".................KKK..............................",
    "...............KKSSSKK............................",
    ".............KKSSSSSSSKK..........................",
    "...........KKSSSSSSSSSSSKK........................",
    ".........KKSSSSSSSSSSSqSSSKK......................",
    ".......KKSSSSSSSSSSSqqqqSSSSKK....................",
    ".....KKSSSSSSSSSSSqqqqBSSSqSSSKK..................",
    "...KKSSSSSSSSSSSqqqqBBSSqqqqSSSSKK.........K......",
    "..KAASSSSSSSSSqqqqBBSSqqqqBSSSqSSSKK.....KKSKK....",
    "..KDDAASSSSSqqqqBBSSqqqqBBSSqqqqSSSSKK..KASSSAK...",
    "..KqqDDAASSqqqBBSSqqqqBBSSqqqqBSSSSSAAK.KDAAABK...",
    "..KqqqqDDAASBBSSqqqqBBSSqqqqBBSSSSAABBK.KDSBBBK...",
    "..KKKqqqqDDAASSqqqBBSSqqqqBBSSSSAABBqqK.KDSBBBK...",
    "..KBDKKqqqqDDAASBBSSqqqqBBSSSSAKBBqqqqK.KDKKBBK...",
    "..KBDK.KKqqqqDDAASSqqqBBSSSSAKKSKKqqKK..KKTIKBK...",
    "..KBDK...KKqqqqDDAASBBSSSSAAKASSSAKKK.KKTIIoKBK...",
    "..KBDK..KKSKKqqqqDDAASSSAABBKDAAABKDKKTIIooHKBK...",
    "..KBDKKKSSBBBKKqqqqDDAAABBqqKDSBBBKKTIIooHHHKBK...",
    "..KBDKDSDBBBBBBKKqqqqDSBqqqqKDSBBBKIIooHHHHKBBK...",
    ".KKBDKDDBBBBBBBDSKKqqqqqqqKKKDSBBBKooHHHHKKBBBK...",
    "KIKBDKDDBBBBBBBDSKBKKqqqKKKDKDSBBBKHHHHKKDSBBBK...",
    "KIKBDKKDDBBBBDDDSKDDKKKKBDKqKDSBBBKHHKK.KDSBBBK...",
    "KoTTDKKDDBBDDDDSSSKKKSSKBDKDKDSBBBKKK...KDSBBBK...",
    "KooITTKDDDDDDDDSSSSKSDDKBDKDKDSBBBKDK...KDSBBBK...",
    "KoooIITTDDDDDDSSSSAKDDDKBDKKKDSBBBKDK...KDKKBBK...",
    "KoooHHIITTDADDSSAABBKKDKBDKBKDSBBBKDK...KKTIKBK...",
    "KoooooHHooTTDAAABBBBBBKKBDKBKDSBBBKDK.KKTIIoKBK...",
    "KoooHHooHHooTTSBBBBBqqqKBDKBKDSBBBKDKKTIIooHKBK...",
    "KJooooHHoooooooBBBqqqqKKBDKBKDSBBBKKTIIooHHHKBK...",
    "KJooooooHHoooooBqqqqKKTKBDKBKDSBBBKIIooHHHHKBBK...",
    "KKoooooKKKKKooooqqKKTTTKBDKBKDSBBBKooHHHHKKBBBK...",
    "KJoooKKSSSBBKKooKKTTTTTKBDKKKDSBBBKHHHHKKDSBBBK...",
    "KJJJKSSSSSSBBBKooTTTTTTKBDKTKDSBBBKHHKKTKDSBBBK...",
    "KJJKSSDDDSSSBBDKoIITTTTKBDKTKDSBBBKKKTTTKDSBBBK...",
    "KJKSDDDDDDDSBBBDKTTIITTKBDKTKDSBBBKTTTJJKDSBBBKK..",
    "KJKDDqqqqqDDBBBDKJJTTIIKBDKTKDSBBBKTJJJJKDSBBBKDK.",
    "KKDDqCCCAAqDDBDDqKJJJTTKDDKTKDSBBBKJJJJJKDKKBBKDK.",
    "KKDqACCCCASqDBDDqKJJJJJKKKKKKDSBBBKJJJJJKKTIKBKDqK",
    ".KDqCCAASASqDBDDqKJJJKKSSSBBKDSBBBKJJJKKTIIoKBKDqK",
    ".KDqACASBSSqDDDqqKJJKSSSSSSBKDSBBBKJKKTIIooHKBKDqK",
    ".KDqAABBDSBqDDDqqKBKSDDDDDSSKDSBBBKKTIIooHHHKBKqqK",
    ".KDqSAASSBBqDDqqKDKSDDDDDDDSKDSBBBKIIooHHHHKBBKqqK",
    ".KDDqBSSBBqDDqqqKKSDqqqqqqqDKDSBBBKooHHHHKKSBBKqK.",
    "..KDDqqqqqDDqqqKDKDqqCCCCAqqKDSBBBKHHHHKKDDSBBKqK.",
    "...KDDDDDDDqqqKDKDqqCCCCCAAqKDSBBBKHHKKDKqDSBqKK..",
    "....KKDDDqqqKK.KKDqCCCCCCAASKDSBBBKKKDDDKqqqqqK...",
    "......KKKKKK....KDqCCCAASASSKDSBBBKDDDKKDKqqqK....",
    "................KDqACCASBASBKDSBBBKDKKDDDqKKK.....",
    "................KDqAAABBDSSBKDDSBBKKKKKKKKK.......",
    "................KDqSAAAASSBBKDDSBBK...............",
    "................KDqqSSSSSBBqKqDSBqK...............",
    ".................KDqqBBBBBqqKqqqqqK...............",
    "..................KDqqqqqqqDqKqqqK................",
    "...................KDDDDDDDqqqKKK.................",
    "....................KDDDDDqqKK....................",
    ".....................KKKKKKK......................"
  ] };
  const fork = { x: 27, y: 23, rows: [
    "...................KK...............",
    ".................KKqqKK.............",
    "...............KKqqITqqKK...........",
    ".............KKqqIITIITqqKK.........",
    "...........KKqqIITTTTTIITqqKK.......",
    ".........KKqqIITTTTTTOOTIITqqKK.....",
    ".......KKqqIITTTTTTOOTTTTTIITqqKK...",
    "......KqqIITTTTTTOOTTTTTTOOTIITqqK..",
    ".....KqIITTTTTTOOTTTTTTOOTTTTTIIHqK.",
    "....KKqTDIITTOOTTTTTTOOTTTTTTIIOOqK.",
    "..KKqqqTTITIITTTTTTOOTTTTTTIIOODOqK.",
    ".KqqCCqTTITTTIITTOOTTTTTTIIOOOTOOqK.",
    "KqWWCCqTTTITTTTIITTTTTTIIOOOOJTOOqK.",
    "KqBBWWqTTTTITOTTTIITTIIOOOOJHTOOOqK.",
    "KqBBBCqTTTTTIOOHTTTIHOOOOJJJTJOOOqK.",
    "KqBBBCqTTTOTITTTTTTDHOOOOOJTHJOOOqK.",
    "KqBBBCqTTTOHTITTTTTTHOOOOOOTHJOOOqK.",
    "KqBBBCqTTTTTTTITOOTTHOOJOOTOOJOOOqK.",
    "KqBBBCqTTTTTTTTIOOTTHOOJHTOOOOOOOqK.",
    "KqBBBCqTDTTTOOTITOTTHOOJHTJOOOODOqK.",
    "KqBBBCqHTTTTTOOTITTTHOOJTJJJHOOOOqK.",
    "KqBBBCqHHTTTTTTTTITTHOOTHJJOOOOOHqK.",
    "KqDDBCqHHHHTTTTTTTITHOTJHOOOOOOHHqK.",
    "KqDDDDDqqHHHHTTTTTITHOTOOOOOOHHHqK..",
    "KqDDDDDWCqqHHHHTTTTDHTOOOOOHHHqqqqK.",
    ".KqqDDDDWWCqqHHHHTTTHOOOOHHHqqCCWWqK",
    "..KKqqDDDDWWCqqHHHHTHOOHHHqqDWWWDDqK",
    "....KKqqDDDDWWCqqHHHHHHHqqqDDDDDDDqK",
    "......KKqqDDDDWWCqqHHHqqKKKqqDDDqqK.",
    "........KKqqDDDDWWCqqqCqqK.KKqqqKK..",
    "..........KKqqDDDDWWCCCWWqK..KKK....",
    "............KKqqDDDDWWWDDqK.........",
    "..............KKqqDDDDDDDqK.........",
    "................KKqqDDDqqK..........",
    "..................KKqqqKK...........",
    "....................KKK............."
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
    const lift=(1+Math.cos(t*Math.PI/24))/2;
    paint(truck);
    turn(fork,34,42,-.12*Math.max(0,3*lift-2)*180/Math.PI,0,-Math.round(19*lift),true);
    return canvas;
  };
})();
return forklift_iso;
},
function(){
const iris_iso = (() => {
  // 水辺の花菖蒲　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    b: "#2a56ae", a: "#202e63", i: "#cbb7ff", h: "#9c6cfa",
    g: "#7241b1", V: "#154336", N: "#237942", U: "#4db349",
    L: "#adec55", n: "#bcf4ff", f: "#49266a", Q: "#0b5263"
  };
  const leaves = { x: -1, y: 6, rows: [
    "..............K.........................................",
    ".............KVK........................................",
    ".............KVK........................................",
    ".............KVVK.....................................K.",
    ".............KVVK....................................KVK",
    ".............KNVK...................................KVVK",
    "............KVNVK..................................KVVK.",
    "............KVNNVK.................................KVNK.",
    "............KVNNVK................................KVVNK.",
    "............KVNNVK.........K.....................KVVNVK.",
    "............KVNNVVK.......KNK...................KVVVNK..",
    "............KVNNNVK......KUNNK.................KVVVNNK..",
    "............KVNNNVK.....KUUUNNK...............KVVVVNNK..",
    "............KVNNNVK.....KUUUNNK...............KVVVNNK...",
    "...........KVVNNNVVK....KUUUNNK..............KVVVVLNK...",
    "...........KVVNNNNVK....KUUUNNK.............KVVVVLNNK...",
    "...........KVVNNNNVK....KUUUNNK............KVVVVVLNVK...",
    "...........KVVVNNNVVK...KUUUNNK...........KVVVVVLNNK....",
    "...........KVVVNUNVVK...KVUUUNNK..........KVVVVVLNNK....",
    "...........KVVVNUNNVK...KVUUUNNK.........KVVVVVLNNNK....",
    "..K.........KVVNUNNVK....KUUUNNK........KVVVVVLNNNK.....",
    ".KVKK.......KVVNNUNVVK...KUUUNNK.......KVVVVVVLNNNK.....",
    "KVNVVK......KVVNNUNVVK...KUUUNNK.......KVVVVVLNNNNVK....",
    ".KVNNVK.....KVVNNUNNVK...KUUUNNK......KVVVVVLVNNVVVVK...",
    ".KVNUNVKK...KVVNNUNNVVK..KUUUNNK.....KVVVVVVLNVVVVVVK...",
    "..KVNUNVVK...KVNNUNNVVK..KUUUNNK....KVVVVVVLVVVVVVVK....",
    "..KVNULNNVK..KVNNUNNVVVK.KUUUNNK....KVVVVVVVVVVVUVVK....",
    "...KVNULNNVKKKVNNNUNNVVK.KUUUNNK...KVVVVVVVVVVVUUVVK....",
    "...KVNNULUNVVKVNNNUNNVVK.KUUUNNK..KVVVVVVVVVVVVUVVK.....",
    "....KVNUULUNNVVVNNUNNVVVKKUUUNNK.KVVVVVVVVVVVVLUVVK.....",
    "....KVNNUULUNNVVNNUNNVVVKKVUUUNNKKVVVVVVVVVVVLUVVK......",
    ".....KVNNUULUNNVVNNUNNVVVKVUUUNNKVVVVVVVVVVVULUVVK......",
    ".....KVNNUULUUNNVNNUNNVVVKKUUUNNKVVVVVVVVVVVLUVVVK......",
    "......KVNNUULUNNNVNNUNVVVKKUUUNNKVVVVVVVVVVLUUVVK.......",
    "......KVNNUUULUNNNVNUNNVVVKUUUNNVVVVVVVVVVLUUUVVK.......",
    ".......KVNNUUULUNNNVNUNVVVKUUUNNVVVVVVVVVVLUUVVVK.......",
    ".......KVNNNUUULNNNVNUNVVVKUUUNNVVVVVVVVVLUUUVVK........",
    "........KVNNUUUULNNNVNUVVVVUUUNNVVVVVVVVLUUUVVVK........",
    "........KVNNNUUULNNNNVUNVVVUUUNNVVVVVVVLUUUUVVK.........",
    ".........KVNNNUUULNNNNVUVVVUUUNNVVVVVVVLUUUVVVK.........",
    "..........KVNNNUUULNNNNVVVUUUNNVVVVVVVLUUUUVVK..........",
    "..........KVNNNNUULNNNNNVVUUUNNVVVVVVLUUUUVVVK..........",
    "...........KVNNNNUULNNNNNVUUUNNVVVVVLUUUUVVVK...........",
    "...........KVNNNNNULUNNNNVUUUNVVVVVVLUUUVVVK............",
    "............KVNNNNNULUNNNNVUUNVVVVVLUUUVVVVK............",
    ".............KVNNNNNUUNNNNNVUVVVVVLUUUVVVVK.............",
    ".............KVNNNNNNUUNNNNVUVVVVLUUUVVVVK..............",
    "..............KVNNNNNNUUNNNNVVVVVLUUVVVVVK..............",
    "...............KVNNNNNNUUNNNNVVVLUVVVVVVK...............",
    "................KVVNNNNNUNNNVVVLUVVVVVVK................",
    ".................KKVNNNNNUNNVVUUVVVVVVK.................",
    "...................KVNNNNNUVVVUVVVVVKK..................",
    "....................KVVNNNNVVUVVVVKK....................",
    ".....................KKVNNVVUVNNVK......................",
    ".......................KVVVVNVVVK.......................",
    "........................KKVVVKKK........................",
    "..........................KKK..........................."
  ] };
  const standards = { x: 6, y: -2, rows: [
    "...................KK.....................",
    "..................KffKK...................",
    ".................KfggffKK.................",
    "................KfgghggffK................",
    "...............KfgghhhgggfK...............",
    "........KK.....KfghihhhgggfK...........KK.",
    ".......KffKKKKKfghiiiihgggfK.......KKKKffK",
    "..KKKKKfhhgffffghhiiiiihgggfK....KKffffffK",
    ".KffffhhhhhhgfgghiiiiiihiggfK...KfffffhffK",
    ".KffhhhhiihhhfggiiiiiihhigggfK.KfffffhhffK",
    ".KggghiihhihhfghiiiiiihihgggfKKffffhhhiffK",
    "KffggghhhhhihfghhiiiiihihgggfKffffhhiihffK",
    "KfffggghhhhhifghhiiiiiihhgggfffffhiihhhffK",
    "KffffggghhhhhfgghhiiihihhgggfffhhihhhhhffK",
    ".KfffgggghhhhfgghhiiiihhhggfffhhihhhhhffK.",
    "..KfffgggghhhhfgghiiiihhgggffhhihhhhhfffK.",
    "...KfffggggghhfgghhihhhggggffhihhhhhhffK..",
    "....KffffggggghfgghihhgggggfhhhhhhhhffK...",
    ".....KffffffggggfghhhgggggffhhhhhhhffK....",
    "......KffffffffgfgghggggggfhhhhhhffKK.....",
    ".......KKfffffffffgggggggfhhhhhfffK.......",
    ".........KKKfffffffggggggfhhhggffK........",
    "............KKKKfffgggggfhhgggggK.........",
    "................KKKfggffggggggKK..........",
    "...................KffgggggffK............",
    "....................KKggKffKK.............",
    "......................KK.KK..............."
  ] };
  const west = { x: -2, y: 12, rows: [
    "..............KKKK.............",
    "...........KKKaaaaKKKK.........",
    ".........KKaaabbbbaaaaKKK......",
    "........KabbbbbhhhbbbaaaaK.....",
    ".......KabbbhhhhhhhhhhbbaaKK...",
    "......KabbhhhhiiiiYYYhhhhhbaK..",
    ".....KabbhhhiihhYYYYYYYYYYhhhK.",
    "....KabbhhiihhhYYYYYYYGGGYYYYaK",
    "...KabbhiihhhYYYYYGGGGYYYYYaaK.",
    "..KaabbhhhhhYYYYYhhYYYYYbbaaK..",
    "..KabbhhhhhbbbhhhhYYYYbbbbaaK..",
    ".KaabhhhhbbbbbhhhYYbbbbbbaaK...",
    ".KabhhbbbbbbbhhhbbbbbbbbaaK....",
    ".KabbbbbaabbbhbbbbbbbbbaaK.....",
    "KabbaaaaaaabbbbbbbbbbbaaK......",
    "KaaaaaaaaaaaabbbbbbbaaaaK......",
    ".KaaaaaaaaaaaabbaaaaaaaK.......",
    "..KaaaaaaaaaaaaaaaaaaaK........",
    "...KaaaaaaaaaaaaaaaaaK.........",
    "....KaaaaKKKaaaaaaaKK..........",
    ".....KKKK...KKaaaKK............",
    "..............KKK.............."
  ] };
  const east = { x: 25, y: 11, rows: [
    "...............KKKK.............",
    "...........KKKKffffKK...........",
    "........KKKfffffggggfKK.........",
    "......KKfffgghhhhhhhggfKK.......",
    ".....KfffgghhhiiiihhhhgffK......",
    "....KfffghhiiihhhhiiihhhgfK.....",
    "..KKfffhiiihGGGhhhhhhihhhgfK....",
    ".KfffhGGGGYYYYGGGhhhhhiihhgfK...",
    "KffGGYYYYYGGGGGGGGGhhhhhihgfK...",
    ".KffffGGGGGGGGGGhGGGgghhhhhgfK..",
    "..KfffffggGGGGGGhhhhhgggghhgffK.",
    "...KKfffffggggGGGgghhggggggggfK.",
    ".....KffffffgggggggggggggggggfK.",
    "......KfffffffggggggggffggggggK.",
    ".......KKfffffffgggggfffffffggfK",
    ".........KffffffffggfffffffffffK",
    "..........KffffffffffffffffffffK",
    "...........KKffffffffffffffffffK",
    ".............KfffffffffffKKKfffK",
    "..............KKfffffffKK...KKK.",
    "................KKKffKK.........",
    "...................KK..........."
  ] };
  const fall = { x: 13, y: 17, rows: [
    ".............K................",
    "............KWKK..............",
    "...........KhWGaKK............",
    "..........KaWWYWaaK...........",
    ".........KahWGYGWhaK..........",
    "........KahhWGYGWWhaK.........",
    ".......KaahWGGYGGWhhaKK.......",
    "......KaahhWGYGGGWWhhaaK......",
    ".....KaahhhWGYGGGGWihhaaK.....",
    "....KaaghhWWGYGWGGWihhggaK....",
    "...KaaghhhWWGGWWWWWWihhggaK...",
    "...KaaghhiWWGGWhhWWWhihgggK...",
    "..KaaghhhiWWGWhhhhhhhhhhggaK..",
    ".KaagghhihhWWWhhhhhghhhhgggaK.",
    ".KagghhhhhhWWhhhhhhhggghhggaK.",
    "KaagghhhhhgWhhhhhhhhgggggggaaK",
    "KaaghhggggghhhhhhhhhggaaggggaK",
    "KagggggggggghhhhhhgggaaaaaggK.",
    ".KgggggggggghhhhgggggaaaaaaaK.",
    ".KgggaaagggghhggggggaaaaaaaK..",
    ".KaaaaaaaggggggggggaaaaaaaaK..",
    "..KKKaaaaagggggggaaaaaaaaaK...",
    ".....KKKaaaggaaaaaaKKKaaaaK...",
    "........KaaaaaaaaaaK..KKKK....",
    ".........KaaaaaaaaK...........",
    "..........KKKaaaaK............",
    ".............KKKK............."
  ] };
  const dew = { x: 19, y: 36, rows: [
    "...a...",
    "..ana..",
    ".aWnna.",
    "aWWWnQa",
    "aQWnnQa",
    "aQnnnQa",
    ".aQQQa.",
    "..aaa.."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 10, 1, 1);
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
    const t = frame % 72;
    const k=(t+33)%72;
    const bloom=delay=>Math.min(1,Math.max(0,(k-delay)/9),(72-k)/12);
    paint(leaves);
    paint(standards);
    turn(west,26,19,.58*(1-bloom(3))*180/Math.PI,0,0,true);
    turn(east,27,19,-.56*(1-bloom(11))*180/Math.PI,0,0,true);
    const open=bloom(19);
    turn(fall,27,19,.35*(1-open)*180/Math.PI,0,Math.round(3*(open-1)),true);
    if(k>=28&&k<50){
      const slip=Math.max(0,k-40);
      paint(dew,0,Math.round(.18*slip*slip));
      if(k>=33&&k<39)star(21,39,k===36?2:1,"W");
    }
    return canvas;
  };
})();
return iris_iso;
},
function(){
const flashlight_iso = (() => {
  // 懐中電灯の点灯　54コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", q: "#363047", T: "#ea9647",
    F: "#fff2ce"
  };
  const torch = { x: 0, y: -2, rows: [
    "...............KKK.......................................",
    ".......KKKKKKKKKKKKK.....................................",
    "......KBBBSBBKKSSSKKKK...................................",
    ".....KSSBBBKKSSSSSSSKKKK.................................",
    "....KSSSSSKAASSSqSSSSSKKKK...............................",
    "...KBBSSSSKDDAASSqqSSSSSKKKK.............................",
    "..KBBBBFFKKqqDDAASSqqSSSSSKKK............................",
    "..KBBBBBKFKqqqqDDAASSqqSSSAAKK...........................",
    ".KDDDBGGKGYKKqqqqDDAASSqqABBKK...........................",
    ".KDDDDKqGGKGYKKqqqqDDAAABBqqKK............K..............",
    "KqqDDKBqqqGGKGYKKqqqqDSBqqqqKK......KKKKKKYKKK...........",
    "KqqqKBSBqqqqGGKGYKKqqqqqqqKKYYKK.KKKYYYYYYYKBYKK.........",
    "KqqqKBSBqqBqqqGGKGYKKqqqKKYYYYYYKYYYYYYKBBSSSBKBKK.......",
    "KqqKBSBqqBSBqqqqGGKGYKKKYYYYYYBYYYYYYYKBBBKKKKKBBKKK.....",
    "KqKqBBBqqBSBqqBqqqGGKGYYYYYYSSYYYYYYKSSBBKKBqqqqqqqBK....",
    "KqKBBBqqBSBqqBSBqqqqqKGGYYYSSYYYYYYKSSSKKKBqqBBBBBqqqK...",
    ".KKBBBqqBBBqqBSBqqBqqKGGGGBBYGYYYYKBSSKKSqqBBKKKKKKBqqK..",
    ".KqKBqqBBBqqBSBqqBSBqKGGGBBGGGGGGKBBBKKSqqBKKKSSSSSKKqSK.",
    "..KKqqqBBBqqBBBqqBSBqKGGGDKGGGGGGKBBKKBqqBKKSSSSSSSSKKqK.",
    "...KKqqqBqqBBBqqBSBqKGGGDDGGGGGGKBBBKBqqBKKSSSWWSSSSSKqK.",
    "....KKGGqqqBBBqqBBBqKGGGDKGGGGGKDBBKKBqBKKSSCWWWSSSSSSKBK",
    ".....KKKGGqqBqqBBBqqKGGGqGGGGGGKDDKKBqBKKSSSWWWWCSSSSSKqK",
    ".......KKKGGqqqBBBqqKGGqqGGGGGKDDDKDqBBKSSSWWWWWCCCCSSKqK",
    ".........KKKGGqqBqqKOGGqqGGGGGKDDKKDqBKKSSSWWWWCCCCCCCKqK",
    "...........KKKGGqKKOOOOqKGGGGGKDDKDqBBKSSSCWWWCCCCCCCCKqK",
    ".............KKKGGOOOOOqKGGGGKqDDKDqBKKSSSCWWCCCWWCCCCKqK",
    "...............KKKKKOOOqKGGGGKqqKKqqBKSSSCCCCCCCWWCCCCKqK",
    "....................KKOOKGGGGKqqKqqBKKSSSCCCCCCCCCCCCCKK.",
    "......................KKqOGGKqqqKqqBKSSSAAACCCCCCCCCCCKK.",
    "........................KOGGKqqKKqqBKSSSAAAAACCCCCCCCKKK.",
    "........................KOGGKqqKqqBBKSSSAAAAAAACCCCCCKqK.",
    ".........................KOOKqqKqqBBKSSAAAAAAAAAAACCKKK..",
    ".........................KOOKqqKqqBBKSSAAAAAAAAAAAAAKqK..",
    "..........................KOKqqKqqBBKSAAAAAAAAAAAAAKKK...",
    "..........................KOKqqKqqBBKSSSAAAAAAAAAAAKqK...",
    "..........................KOOKqKqqBBKSSSSSAAAAAAAAKKK....",
    "...........................KOKqqqqqBKSSSSSSSAAAAAKKK.....",
    "...........................KOKqqKqqBBKSSSSSSSSAAKKqK.....",
    "............................KOKqKqqBBKKSSSSSSSSKKqK......",
    ".............................KKKqqqqBBKKSSSSSKKKqK.......",
    "...............................KKqqqqBBBKKKKKKqqK........",
    "................................KKqqqqqBBBBBqqKK.........",
    "..................................KKqqqqqqqqqK...........",
    "....................................KKKqqKKKK............",
    ".......................................KK................"
  ] };
  const switchKey = { x: 11, y: -4, rows: [
    ".....K.......",
    "...KKRKK.....",
    ".KKRWWWRKK...",
    "KRPPRRPPRRKK.",
    "KERRRRRRPPRRK",
    "KMEERRRRRRRPK",
    "KMMMEERRRPPMK",
    ".KMMMMERPMMMK",
    "..KKMMMMMMMK.",
    "....KKMMMKK..",
    "......KKK...."
  ] };
  const lit = { x: 37, y: 15, rows: [
    ".........YYYYY...",
    ".......YYYFFFYY..",
    "......YYFFFFFFYY.",
    ".....YFFFFWFFFFYY",
    "....YFFFWWWWWFFFY",
    "...YFFWWWWWWWWFFY",
    "...YFFWWWWWWWWFFY",
    "..YFFWWWWWWWWWFFY",
    "..YFWWWWWWWWWWFFY",
    ".YFFWWWWWWWWWWFFY",
    ".YFWWWWWWWWWWWFFY",
    "YFFWWWWWWWWWWWFFY",
    "YFFWWWWWWWWWWWFY.",
    "YFFWWWWWWWWWWFFY.",
    "YFFWWWWWWWWWWFY..",
    "YFFWWWWWWWWWFFY..",
    "YFFWWWWWWWWFFY...",
    "YFFWWWWWWWWFFY...",
    "YFFFWWWWWFFFY....",
    "YYFFFFWFFFFY.....",
    ".YYFFFFFFYY......",
    "..YYFFFYYY.......",
    "...YYYYY........."
  ] };
  const beam = { x: 40, y: 17, rows: [
    "................TTTTTTT.",
    "........YYYYYYYYYYYYYT..",
    "........YYYYYYYYYYYYTT..",
    ".......YYYYYYYYYYYYYT...",
    "......FFYYYYYYYYYYYTT...",
    "......FFFFFYYYYYYYTT....",
    ".....FWFFFFFFFFYYYYTT...",
    ".....WWWWFFFFFFFFFYYYTT.",
    "....FWWWWWWFFFFFFFFFYYTT",
    "....WWWWWWWWWFFFFFFFYYYT",
    "...WWWWWWWWWWWWFFFFFYYYT",
    "...WWWWWWWWWWWWWWFFFFYY.",
    "..WWWWWWWWWWWWWWWWWFFYT.",
    "..FWWWWWWWWWWWWWWWWWFYT.",
    ".FFFFWWWWWWWWWWWWWWWFYT.",
    ".FFFFFFWWWWWWWWWWWWWYY..",
    ".YFFFFFFFWWWWWWWWWWWYT..",
    "YYYYFFFFFFFWWWWWWWWYYT..",
    "TYYYYYFFFFFFFWWWWWWYYT..",
    ".TYYYYYYFFFFFFFWWWWYYTT.",
    "..TTYYYYYYFFFFFFFWWYYYT.",
    "....TYYYYYYFFFFFFFFYYYT.",
    ".....TYYYYYYYFFFFFFYYYT.",
    "......TTYYYYYYYFFFFYYYYT",
    "........TYYYYYYYYFFFYYYT",
    ".........TYYYYYYYYYFYTTT",
    "..........TTYYYYYYYTTT..",
    "...........TTYYYYYYT....",
    ".............TYYYYTT....",
    "..............TTYYTT....",
    "...............TTYT.....",
    ".................TT.....",
    "..................T....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 17, 1, 1);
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
    const t = frame % 54;
    const k=(t+17)%54;
    const slide=Math.max(0,Math.min(5,k-5,43-k));
    paint(torch);
    paint(switchKey,slide,Math.floor(slide/2));
    if(k>=10&&k<41){
      paint(lit);
      const reach=49+Math.min(14,(k-9)*3,(41-k)*4);
      each(beam,(x,y,c)=>{if(x<=reach)dot(x,y,c);});
      if(k<18)star(50,20,3,"W");
      if(k>=25&&k<=30)star(56,35,2,"W");
    }
    return canvas;
  };
})();
return flashlight_iso;
},
function(){
const stonecup_iso = (() => {
  // 手番を決める　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", G: "#ffbf2f",
    O: "#ca7026", H: "#733828", q: "#363047", m: "#291625",
    T: "#ea9647", F: "#fff2ce", I: "#ffdf9e", J: "#aa5128",
    j: "#482333"
  };
  const cup = { x: -18, y: -37, rows: [
    "............KKKKKKKKKKKKK............",
    ".........KKKHHHHHHHHHHHHHKKK.........",
    ".......KKHHHTTIIIIIIIIITTHHHKK.......",
    ".....KKHHTIIIFFFFFFFFFIIIIITHHKK.....",
    "....KHHIIIFFFHHHHHHHHHHHHHIIIIHHK....",
    "...KHTIIFFHHHHHHHHHHHHHHHHHHIIITHK...",
    "..KHIIFFHHHHjjjjjjjjjjjjjHHHHHIIIHK..",
    ".KHIFFHHHjjjjjjjjjjjjjjjjjjjHHHHIIHK.",
    ".KHIIHHjjjjjjmmmmmmmmmmmmmjjjjHHIIHK.",
    "KHIIHHjjjjmmmmmmmmmmmmmmmmmmmjjHHIIHK",
    "KHIIHjjjmmmmmmmmmmmmmmmmmmmmmmmjHIIHK",
    "KHITHjjmmmmmmmmmmmmmmmmmmmmmmmmmHIIHK",
    "KHHITjjmmmmmmmmmmmmmmmmmmmmmmmmmIIjHK",
    "KHHITHjmmmmmmmmmmmmmmmmmmmmmmmmmIIjHK",
    ".KHHITTjmmmmmmmmmmmmmmmmmmmmmmmIIjHK.",
    ".KHHHIITTjmmmmmmmmmmmmmmmmmmmIIIjjHK.",
    "..KHHOOIITTTTmmmmmmmmmmmmmIIIIjjjHK..",
    "...KHOOOOIIIITTTIIIIIIIIIIIIHjjjHK...",
    "...KJHHOOOOOIIIIIIIIIIIIIHHHHjHHjK...",
    "...KJJHHHOOOOOOOOOOOOOOHHHHHHHHjjK...",
    "...KJJOHHHHHOOOOOOOOOOOHHHHHHHjjjK...",
    "...KJJOOOHHHHHHHHHHHHHHHHHHHHHjjjK...",
    "....KJJOOOTjHHHHHHHHHHHHHjJJHHjjK....",
    "....KJJOOOTTTTHHHjjjTTOOOOJJHHjjK....",
    "....KJJOOOTTTHHIHHTTTTOOOOJJHHjjK....",
    "....KJJOOOTTHHIGIHHTTTOOOJJJHHjjK....",
    "....KJJOOOTTHGIJGIHHTTOOOJJJHjjjK....",
    "....KJJOOOTHHIJJJGGHHTOOOJJJHjjjK....",
    ".....KJOOOHHIGJJJJGGHHOOOJJHHjjK.....",
    ".....KJOOHIIGJJJJJJGGHHOOJJHHjjK.....",
    ".....KJJOOHHGGJJJJGGHHOOOJJHHjjK.....",
    ".....KJJOOOHHGGJGGGHHTOOOJJHHjjK.....",
    ".....KJJOOOTHHGGGHHHTTOOOJJHHjjK.....",
    ".....KJJOOOTTHHGHHTTTTOOOJJHHjjK.....",
    ".....KjJOOOTTTHHHTTTTTOOOJJHHjjK.....",
    "......KJOOOTTTTHTTTTTTOOOJJHjjK......",
    "......KIjOOTTTTTTTTTTTOOOJJHjOK......",
    "......KHIjOTTTTTTTTTTTOOOJJjOHK......",
    "......KHHHIIjTTTTTTTTTOOjOOHHjK......",
    ".......KJJHHOIIjjjjjjjIIJHHjjK.......",
    ".......KjJJOHHHHIIOIIHHHHHHjjK.......",
    "........KKjOOOOOHHHHHOJJJHjKK........",
    "..........KKjjjOTOOOOOjjjKK..........",
    "............KKKjjjjjjjKKK............",
    "...............KKKKKKK..............."
  ] };
  const black = { x: 38, y: 37, rows: [
    "......KKKKKKK......",
    "....KKSSSSBBBKK....",
    "...KSSSSSSSSBBDK...",
    "..KSSSSSSSSSBBBDK..",
    ".KSSSWWWASSSBBBDDK.",
    ".KSSSWWWSSSBBBBDDK.",
    "KBSSSSSSSSBBBBBDDqK",
    "KBBSSSSSSBBBBBDDDqK",
    "KBBBBBBBBBBBBDDDqqK",
    ".KBBBBBBBBBBDDDqqK.",
    ".KDBBBBBBDDDDDqqqK.",
    "..KDDDDDDDDDqqqqK..",
    "...KqDDDDDqqqqqK...",
    "....KKqqqqqqqKK....",
    "......KKKKKKK......"
  ] };
  const white = { x: 22, y: 44, rows: [
    "......KKKKKKK......",
    "....KKWWWWCCCKK....",
    "...KWWWWWWWCCCAK...",
    "..KWWWWWWWWCCCAAK..",
    ".KWWWWWWWWWCCCAASK.",
    "KCWWWWWWWWCCCCAASBK",
    "KCCWWWWWWCCCCAAASBK",
    "KCCCCCCCCCCCCAASSBK",
    "KACCCCCCCCCAAAASSBK",
    "KAACCCCCCAAAAASSBBK",
    ".KAAAAAAAAAASSSBBK.",
    "..KSAAAAASSSSBBBK..",
    "...KSSSSSSSBBBBK...",
    "....KKBBBBBBBKK....",
    "......KKKKKKK......"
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
    const t = frame % 72;
    const k=(t+42)%72;
    const tip=Math.max(0,Math.min(1,(k-11)/11,(42-k)/10));
    const shake=k<12?Math.sin(k*Math.PI/3):0;
    const lift=Math.round(9*tip+2*shake);
    const angle=2.13*tip+.13*shake;
    turn(cup,0,0,angle*180/Math.PI,16-Math.round(3*tip)+Math.round(2*shake),34-lift,true);
    if(k>=20&&k<66){
      const age=Math.min(1,(k-20)/14);
      const hop=Math.round(5*Math.abs(Math.sin(age*2*Math.PI))*(1-age));
      turn(black,47,44,(age-1)*180,Math.round(-12*(1-age)),-hop,true);
    }
    if(k>=28&&k<62){
      const age=Math.min(1,(k-28)/10);
      paint(white,Math.round(-5*(1-age)),Math.round(-5*(1-age)-2*Math.sin(age*Math.PI)));
    }
    if(k>=40&&k<60){
      const r=1+Math.round(2*Math.sin((k-40)*Math.PI/20));
      star(37,36,r,"G");
      star(49,32,r,"G");
      star(55,50,r-1,"G");
    }
    return canvas;
  };
})();
return stonecup_iso;
},
function(){
const nodegraph_iso = (() => {
  // 階層表示　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 77;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", G: "#ffbf2f", O: "#ca7026",
    b: "#2a56ae", a: "#202e63", c: "#258ee8", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", T: "#ea9647",
    d: "#64ceff", F: "#fff2ce", J: "#aa5128", n: "#bcf4ff"
  };
  const parentBox = { x: 13, y: 0, rows: [
    "...........KKKKK...................",
    "........KKKnnnddKKK................",
    "......KKdnndndnnnddKK..............",
    "....KKdnndnnddddddnddKK............",
    "..KKdnndnndddddddddddddKK..........",
    ".KdnndnndddddddddddddddddKK........",
    "KdddnndddddddddddddddddddddKK......",
    "KddddddddddddddddddddddddddddKK....",
    "KddddddddddddddddddcccdddddddddKK..",
    "KcdddddddddddddddcccccccdddddddddK.",
    "KbcddddddddddddcccccccccccddddddddK",
    "KbbccddddddddcccccccccccccccddddddK",
    "KbbbbccddddcccccccccccccccccccddddK",
    "KbbbbbbccdddcccccccccccccccccccddcK",
    "KbcbbbbbbccdddcccccccccccccccdddcbK",
    "KbbccbbbbbbccdddcccccccccccdddccbbK",
    "KabbbccbbbbbbccdddcccccccdddccbbbbK",
    ".KabbbbccbbbbbbccdddddddddccbbbbbbK",
    "..KaabbbbccbbbbbbcccccccccbbbbbbbbK",
    "...KKaabbbbccbbbbbbbbcbbbbbbbbbbbbK",
    ".....KKaabbbbccbbbbbbcbbbbbbbbbbbaK",
    ".......KKaabbbbccbbbbcbbbbbbbbbbaK.",
    ".........KKaabbbbcccccbbbbbbbbaaK..",
    "...........KKaabbbbbbcbbbbbbaaKK...",
    ".............KKaabbbbcbbbbaaKK.....",
    "...............KKaaaaaaaaaKK.......",
    ".................KKKKKKKKK........."
  ] };
  const leftBox = { x: 2, y: 38, rows: [
    "........KKKKK.............",
    ".....KKKLFFLLKKK..........",
    "...KKLLFFFLFFFLLKK........",
    "..KLLFFFFLLLLLLFLLKK......",
    ".KLFFFFLLLLLLLLLLLLLKK....",
    "KLLLFLLLLLLLLLLLLLLLLLKK..",
    "KLLLLLLLLLLLLLUULLLLLLLLK.",
    "KLLLLLLLLLLLUUUUUULLLLLLLK",
    "KULLLLLLLLUUUUUUUUUULLLLLK",
    "KNUULLLLUUUUUUUUUUUUUULLLK",
    "KNNNUULLLUUUUUUUUUUUUULLUK",
    "KNNNNNUULLLUUUUUUUUULLLUNK",
    "KNNNNNNNUULLLLUUULLLLUUNNK",
    "KNUUNNNNNNUUULLLLLUUUNNNNK",
    "KNNNUUNNNNNNNUUUUUNNNNNNNK",
    "KVNNNNUUNNNNNNNUNNNNNNNNNK",
    ".KVVNNNNUUNNNNNUNNNNNNNNNK",
    "..KKVVNNNNUUUNNUNNNNNNNNVK",
    "....KKVVNNNNNUUUNNNNNNNVK.",
    "......KKVVNNNNNUNNNNNVVK..",
    "........KKVVVNNUNNVVVKK...",
    "..........KKKVVVVVKKK.....",
    ".............KKKKK........"
  ] };
  const rightBox = { x: 34, y: 38, rows: [
    "........KKKKK.............",
    ".....KKKGFFGGKKK..........",
    "...KKGGFFFGFFFGGKK........",
    "..KGGFFFFGGGGGGFGGKK......",
    ".KGFFFFGGGGGGGGGGGGGKK....",
    "KGGGFGGGGGGGGGGGGGGGGGKK..",
    "KGGGGGGGGGGGGGTTGGGGGGGGK.",
    "KGGGGGGGGGGGTTTTTTGGGGGGGK",
    "KTGGGGGGGGTTTTTTTTTTGGGGGK",
    "KOTTGGGGTTTTTTTTTTTTTTGGGK",
    "KOOOTTGGGTTTTTTTTTTTTTGGTK",
    "KOOOOOTTGGGTTTTTTTTTGGGTOK",
    "KOOOOOOOTTGGGGTTTGGGGTTOOK",
    "KOTTOOOOOOTTTGGGGGTTTOOOOK",
    "KOOOTTOOOOOOOTTTTTOOOOOOOK",
    "KJOOOOTTOOOOOOOTOOOOOOOOOK",
    ".KJJOOOOTTOOOOOTOOOOOOOOOK",
    "..KKJJOOOOTTTOOTOOOOOOOOJK",
    "....KKJJOOOOOTTTOOOOOOOJK.",
    "......KKJJOOOOOTOOOOOJJK..",
    "........KKJJJOOTOOJJJKK...",
    "..........KKKJJJJJKKK.....",
    ".............KKKKK........"
  ] };
  const joint = { x: 24, y: 24, rows: [
    "....KKKKK....",
    "..KKWWWCCKK..",
    ".KWWWWWWCCAK.",
    "KCWWWWWCCCASK",
    "KCWWWWWCCAASK",
    "KCCCCCCCCASSK",
    "KACCCCCAAASBK",
    "KSAAAAAASSBBK",
    ".KSSASSSSBBK.",
    "..KKBBBBBKK..",
    "....KKKKK...."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 7, y + 8, 1, 1);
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
    const k=(t+36)%60;
    const reach=Math.max(0,Math.min(27,k*2,(60-k)*5));
    function connect(side,r,c,dy){
      for(let j=0;j<=reach;j++){
        const d=Math.min(15,Math.max(0,j-8));
        const x=30+side*Math.round(d*16/15);
        const y=21+Math.min(j,8)+Math.floor(d/2)+2*Math.max(0,j-23);
        if(r>0){
          line(c,x-r+1,y-r+dy,x+r-1,y-r+dy);
          line(c,x-r+1,y+r+dy,x+r-1,y+r+dy);
          for(let z=-r+1;z<r;z++)line(c,x-r,y+z+dy,x+r,y+z+dy);
        }else dot(x,y+dy,c);
      }
    }
    for(const [r,c,dy] of [[3,"K",0],[2,"B",0],[1,"A",-1],[0,"W",-1]]){
      connect(-1,r,c,dy);
      connect(1,r,c,dy);
    }
    if(reach>8)paint(joint);
    paint(parentBox);
    function reveal(box,start,end){
      const h=box.rows.length;
      const n=Math.min(h,3*(k-start),4*(end-k));
      for(let j=0;j<n;j++){
        const row=box.rows[Math.round(j*(h-1)/(n-1))];
        for(let i=0;i<row.length;i++)if(row[i]!==".")dot(box.x+i,box.y+j,row[i]);
      }
    }
    reveal(leftBox,13,54);
    reveal(rightBox,21,49);
    if(k>=20&&k<25)star(8,42,2,"W");
    if(k>=28&&k<33)star(40,42,2,"W");
    return canvas;
  };
})();
return nodegraph_iso;
}
]);
