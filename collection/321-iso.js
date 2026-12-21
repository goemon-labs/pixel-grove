window.pixelBatch("321-iso",[
function(){
const beeknight_iso = (() => {
  // 蜜蜂の槍兵　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    C: "#daeaff", W: "#fffefd", R: "#f43c49", M: "#7e1933",
    G: "#ffbf2f", Y: "#fff28a", O: "#ca7026", H: "#733828",
    X: "#3bd7bf", T: "#ea9647", J: "#aa5128", n: "#bcf4ff",
    Q: "#0b5263"
  };
  const wing = { x: -4, y: 5, rows: [
    "...KKKK..................",
    "..KnnnnKKK...............",
    ".KnnnnnnnXK..............",
    "KQnnnnnnnnXK.............",
    "KQnnWnnnnnnnKK...........",
    "KQnnnWnnnnnnnXK..........",
    ".KXnnnWWnnnnnnXK.........",
    ".KQnnnnnWnnnnnnXK........",
    ".KQnnnnnnWnnnnnXXK.......",
    "..KQnnnnnnWnnnnXXK.......",
    "..KQXnnnnnnWnnXnnXK......",
    "...KQnnnnnnWnnXnnnXK.....",
    "...KQXnnnnnnWXnnnnXXK....",
    "....KQXnXXXXXXnnnnnXK....",
    "....KQQnnnnnnnWnnnnnXK...",
    "...KKKQQnnnnnnnWnnnnXK...",
    "..KQCCCQXnnnnnnWnnnnXXK..",
    ".KQCCCCCQXnnnnnnWnnnnXK..",
    "KQQCCCCCCQXnnnnnnWnnnXXK.",
    "KQQCCCCCCCQXXnnnnnnnnXXK.",
    "KQQCCCCCCCCQQXnnnnnQnXXK.",
    "KQQQCCCCCCQQQQXXnQQnXXXQK",
    ".KQQQCCCCCCCCQQQQXXXXXXQK",
    "..KQQQCCCCCCCCQQQQXXXXQQK",
    "...KQQQQCCCCCCCCQQQQQQQK.",
    "....KKQQQQQQCCCCQQQQQQK..",
    "......KKQQQQQQQQQQQQKK...",
    "........KKKKQQQQQKKK.....",
    "............KKKKK........"
  ] };
  const knight = { x: 2, y: -8, rows: [
    "........K......................KKKKK.....",
    "......KKGKK...................KYYYGGK....",
    ".....KYYYYGK.................KYYYYYGOK...",
    "....KYYYYYGOK................KYYYYGGOK...",
    "....KYYYYGGOK................KGYYGGOOK...",
    "....KYYYGGGOK................KGGGGGOHK...",
    "....KGGGGGOHK................KOGGOOHHK...",
    "....KOGGOOHHDK...............KDHOHHHK....",
    ".....KOOOHHDDDK....KKKKKKK...KDDDKKK.....",
    "......KKHKKDDDK.KKKYYDDDYYKKKDDDK........",
    "........K..KDDDKYDDDDDDYYYYYGDDDK........",
    "............KDDDDDDDDDYYYYYYDDDKK........",
    "...........KYDDDDDDDDYYYYYYYDDDGGK.......",
    "..........KYDDDDDDDDYYYYYYYYYDYGGOK......",
    ".........KYDDDDDDDDYYYYYYYYYYYYGGGOKK....",
    "........KYDDDDDDDDYYYYYYYYYYYYYGGGGJJK...",
    "........KYDDDDDDDYYYYYYYYYGGGGGGGGYYYJK..",
    ".......KYDDDDDDDYYYYYGGGGGGGGGYYYYGGGGJK.",
    ".......KDDDDDDDGGGGGGYYYYYYYYYGGGGGGGGGK.",
    "......KDDDDDGGYYYYYYYGGGGGGGGGGGGGGGJJJJK",
    "......KDDDDJJJGGGGGGGGGGGGGGGGGJJJJJJJJK.",
    "......KYDDDYYGJJGGGGGGGGGGGJJJJJJJJJJDK..",
    "......KYDGYYYYGOJJGGGGJJJJJJJJJJJKKKKDK..",
    "......KYYYYYYYGGJJJJJJJJJJJJKKXWWXKKKDDK.",
    "......KYYYYBBBGGODJJJJXWWXKKKKXWWXKKKKDK.",
    "......KGYYBBBBGOODDDKKXXXXKKKKXXXXKKKKDK.",
    "......KGGYBBBGGOHDDDKKXXXXKKKKXXXKKKKKDK.",
    "......KGGGGGGGDOHDDDKKKXXXKKKKXXKKKKKKDK.",
    "..KK...KOGGGDDOHHDDKKKKKXXKKKKXKKKKKKKK..",
    ".KMMKK.KGOOOOOHHDDDKKKKKKKKKKKKKKKKKKDK..",
    "..KMMMKKKHOOOHHHDDDKKKKKKKKKKKKKKKKKDK...",
    "..KMMRRMKOKKKKKDDDDDDKKKKKKKKKKKKKKDK....",
    "...KMMMRKKYYYGGKKDDDDDDKKKKKKKKKKKDK.....",
    "...KMMMKYYYYYYGGOKDDDDDDDKKKKKDDDDDK.....",
    "....KMKYYYYYYYYGGOKDDDDDDDDDDDDDDDKK.....",
    "...KMMKYYYYYYYGGGOKODDDDDDDDDDDKKKMDK....",
    "...KMKGYYYYYYYGGGOOKHHDDDHHHHKKMMMDDK....",
    "..KMMKGYYYYYYGGGGOHKHHHHHHKKKGOMBDOOKK...",
    ".KMMMKGYYYYYGGGGOOHKKKKKKKYYGGOOOGGGGOK..",
    "..KKKKGGGGGGGGGOOOHKMMMMYYYGGGOGGGGGGOK..",
    ".....KGGGGGGGGOOOHHKOMMMGGGGGOHGGGGGGOOK.",
    "....KDKOGGGGOOOOHHKGGGOGOGGOOOHGGGGOOOK..",
    "....KDKOOOOOOOOHHHKGGGGGGOOOHHGGOOOOOOK..",
    "...KDDDKHOOOOHHHHKGGGGGGGGGGOOOOOOOOKK...",
    "...KDDDDKKHHHHHKKOOOGGGGGOOOOOOOOODDK....",
    "...KDDDDOOKKKKKBOOOOOOOOOOOOOOODDDDDKK...",
    "...KDDDDOODDDDDDDBBOOOOOOOODDDDDDDDKBBK..",
    "..KDDDDDOOODDDDDDGGDDOOODDDDDDDGGDKBBBK..",
    ".KDDDDDDDOOODDDDGGGGGDDDDDDDDGGGGGKBBDK..",
    "KDDDDDDDDDDODDDDDGGGGGGDDDGGGGGGGKBBDDK..",
    ".KKKDDDDDDDDDDDDDDDGGGGGGGGGGGGKKBBDDDK..",
    "....KKKDDDDDDDDDDKKKDGGGGGGGGKKBBDDDDK...",
    ".......KKKKKKDDDKBBGKKKGGGKKKDDDDDDKK....",
    "............KKKKGGGBBBBKKK..KKKKKKK......",
    "............KGBBBBBBBBBBDK...............",
    "............KDBBBBBBBBBDDK...............",
    "............KDBBBBBBBBDDDK...............",
    ".............KDDBBBBDDDDK................",
    "..............KDDDDDDDKK.................",
    "...............KKKKKKK..................."
  ] };
  const spear = { x: 4, y: 22, rows: [
    "..............................................KK.",
    "...........................................KKKCCK",
    "........................................KKKCWWCK.",
    "...............................KKK...KKKBWWWCBK..",
    "..............................KGGGKKKBWWWCCCBK...",
    "..............................KGGGBCWWCCCCCBK....",
    "..............................KGGGGCCCCCCBBBK....",
    "..............................KGGGGCCCCCBBBK.....",
    ".............................KKJGGGGCCBBBBK......",
    ".................KKKKK....KKKJJJGGGGBBBBBK.......",
    "...............KKSSSBBKKKKJJJJTTJGGGGBBBK........",
    "..............KSSSSSSBBBJJJJTTJHHGGGGKKK.........",
    ".............KGSSSSSSBBBBTTTJHHHKKGGGK...........",
    ".............KGSSSSSSBBBBJHHHHKK.KGGGK...........",
    ".............KSGSSSSDDDBBHHKKK....KKK............",
    "............KBBGSDDDBBBBBDK......................",
    "..........KKKJBGBBBBBBBBDK.......................",
    "........KKJJJTBGBDDDBBBDDK.......................",
    "......KKJJJTTJDDGBBBBBDDDK.......................",
    "....KKJJTTTJJHHDGBBBDDDDK........................",
    "..KKJJTTJJHHHHKKKDDDDDKK.........................",
    ".KJJTTJJHHHKKK...KKKKK...........................",
    "KJTTJJHHHKK......................................",
    "KHJJHHHKK........................................",
    "KHHHHKK..........................................",
    ".KKKK............................................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 19, 1, 1);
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
    const t = frame % 36;
    const k=(t+19)%36,phase=k*Math.PI/18;
    const y=Math.round(2*Math.sin(phase));
    const jab=Math.max(0,1-Math.abs(k-19)/5),x=Math.round(jab*2);
    turn(wing,16,27,Math.sin(phase*9)*.35*180/Math.PI,x+3,y,true);
    paint(knight,x,y);
    paint(spear,Math.round(jab*5),y-x);
    if(k===19||k===20)star(56,21,2,"W");
    return canvas;
  };
})();
return beeknight_iso;
},
function(){
const sandcastle_iso = (() => {
  // 砂の城の精　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#7e1933", O: "#ca7026",
    H: "#733828", b: "#2a56ae", c: "#258ee8", p: "#ff90b5",
    T: "#ea9647", u: "#ffcedc", d: "#a7edff", F: "#fff2ce",
    I: "#ffdf9e", J: "#aa5128", r: "#de4180"
  };
  const left = { x: -1, y: 10, rows: [
    "..........K..........",
    ".....K..KKIKK..K.....",
    "...KKIKKFIIIFKKIKK...",
    "..KFIIIFTFFFIFIIIFK..",
    ".KKTFFFITTIIITFFFIKK.",
    "KFITTIIIOTIIOTTIIIIFK",
    "KTFOTIIOOOOOOOTIIOFIK",
    "KTTOOOOOOOOOOOOOOOIIK",
    "KOTIOOOIFIIIFTOOOIIOK",
    "KOOOOOIITFFFITTIIIOOK",
    "KTOOOIIOTTIIIOTIIOOJK",
    "KTIOOOOOOTIIOOOOOOOJK",
    "KTIIOOOIOOOOOTOOOOOJK",
    "KOIIIIIIIOOOITTTOOOJK",
    "KOJJIIIIIIIIITTTOJJJK",
    ".KOTJJJTIIIIIOOJJJJK.",
    "..KTTTTJJTTTJJJOJHK..",
    "..KTTITTTJJJTTOOOHK..",
    "..KTTITTTTTHTTOOOHK..",
    "..KTTITTTTHHHTOOOHK..",
    "..KTTITTTHHHHHOOOHK..",
    "..KTTITTTHHHHJOOOHK..",
    "..KTTITTTHHHHJOOOHK..",
    "..KTTITTTHHHHJOOOHK..",
    "..KTTITTTHHHHJOOOHK..",
    "..KTTITTTHHHHJOOOHK..",
    "..KTTITTTOHHHJOOOHK..",
    "..KTTITTITTTTTOOOHK..",
    "..KTTITTTTTTTTOOOHK..",
    "..KTTITTTTTTTTOOOHK..",
    "..KTTITTTTTTTTOOOHK..",
    "..KTTTTTTTTTTTOOOHK..",
    "..KTTTTTTTTTTTOOOHK..",
    "..KTTTTTTTTTTTOOOHK..",
    "..KOTTTTTTTTTTOOOHK..",
    "..KOOTTTTTTTTTOOHHK..",
    "...KOOTTTTTOOOOHHK...",
    "....KOTTTTTOOOOHK....",
    ".....KKKKKKKKKKK....."
  ] };
  const right = { x: 38, y: 6, rows: [
    "..........K..........",
    ".....K..KKIKK..K.....",
    "...KKIKKFIIIFKKIKK...",
    "..KFIIIFTFFFIFIIIFK..",
    ".KKTFFFITTIIITFFFIKK.",
    "KFITTIIIOTIIOTTIIIIFK",
    "KTFOTIIOOOOOOOTIIOFIK",
    "KTTOOOOOOOOOOOOOOOIIK",
    "KOTIOOOIFIIIFTOOOIIOK",
    "KOOOOOIITFFFITTIIIOOK",
    "KTOOOIIOTTIIIOTIIOOJK",
    "KTIOOOOOOTIIOOOOOOOJK",
    "KTIIOOOIOOOOOIOOOOOJK",
    "KOIIIIIIIOOOITTTOOOJK",
    "KOJJIIIIIIIIITTTOJJJK",
    ".KOTJJJIIIIIITOJJJJK.",
    "..KTTTTJJJTTJJJOJHK..",
    "..KTTITTTTJJTOOOOHK..",
    "..KTTITTTTTHTTOOOHK..",
    "..KTTITTTTHHHTOOOHK..",
    "..KTTITTTHHHHHOOOHK..",
    "..KTTITTTHHHHJOOOHK..",
    "..KTTITTTHHHHJOOOHK..",
    "..KTTITTTHHHHJOOOHK..",
    "..KTTITTTHHHHJOOOHK..",
    "..KTTITTTHHHHJOOOHK..",
    "..KTTITTTOHHHJOOOHK..",
    "..KTTITTITTTTTOOOHK..",
    "..KTTITTTTTTTTOOOHK..",
    "..KTTITTTTTTTTOOOHK..",
    "..KTTITTTTTTTTOOOHK..",
    "..KTTITTTTTTTTOOOHK..",
    "..KTTITTTTTTTTOOOHK..",
    "..KTTTTTTTTTTTOOOHK..",
    "..KTTTTTTTTTTTOOOHK..",
    "..KTTTTTTTTTTTOOOHK..",
    "..KOTTTTTTTTTTOOOHK..",
    "..KOOTTTTTTTTTOOHHK..",
    "...KOOTTTTTOOOOHHK...",
    "....KOTTTTTOOOOHK....",
    ".....KKKKKKKKKKK....."
  ] };
  const castle = { x: -1, y: -2, rows: [
    "............................K................................",
    "...........................KHKKKK............................",
    "..........................KHHccbbKKKK........................",
    "..........................KHHdddcccbbKK......................",
    "..........................KHHcccdddccbbKK....................",
    "..........................KHHccccccccccbbKK..................",
    "..........................KHHccccccccccccbbKK................",
    "..........................KHHccccccccccccccbbKK..............",
    "..........................KHKccccccccccbbbbbbbbK.............",
    "..........................KKIKKccbbbbbbbbbbbKKK..............",
    "....................K....KFIIIFKbbbbKbbbKKKK.................",
    "..................KKIKK..KTFFFIKbbKKIKKK.....................",
    ".................KFIIIFKKFTTIIIFKKFIIIFK.....................",
    "................KKTFFFIFIIOTIIOIIFTFFFIKK....................",
    "..............KKIKTTIIIOOOOOOOOOOOTTIIIKIKK..................",
    ".............KFIIIOTIIOOOOOOOOOOOOOTIIOIIIFK.................",
    ".............KTFFFOOOOOOOOOOOOOOOOOOOOOFFFIK.................",
    ".............KTTIIIOOOOOOOOOOOOOOOOOOOTTIIIK.................",
    ".............KOTIIOIIIFOOOOOOOOOOOFIIIFTIIOK.................",
    ".............KOOOOOFFFIOOOOOIOOOOOTFFFIOOOOK.................",
    "..............KOOOTTIIIOOOFIIIFOOOTTIIIOOOK..................",
    "..............KTIIOTIIOOOOTFFFIOOOOTIIOIIJK..................",
    "..............KTTIOOOOOOOOTTIIIOOOOOOOOOJJK..................",
    "..............KTTIIOOOIIIIOTIIOIIIIOOOOOJJK..................",
    "..............KJJIIIIIIIIIOOOOOIITTTTOOOJJK..................",
    "..............KOOJJIIIIIIIIOOOIIITTKKOJJJJK..................",
    "...............KOTTJJJIIIIIIIKKKKKKHHKKJJK...................",
    "...............KTTTTTTJJJKKKKTTTTTTTTTHKKK...................",
    "...............KTTTTTTTKKIIIIIIIIIIITTTTTTKK.................",
    "...............KTTTTIKKIIIIIIIIIIIIIIITTTTTTKK...............",
    "...............KTTTKKIIIIIIIIIIIIIIIIIITTTTTTTKK.............",
    "...............KTTKIIIIIIIIIIIIIIIIIIIITTTTTTTTTK............",
    "...............KTKIIIIIIIIIIIIIIIIIIIIIITTTTTTTTTK...........",
    "...............KKIIIIIIIIIIIIIIIIIIIIIIITTTTTTTTTTK..........",
    ".............KKTTIIIIIIIIIIIIIITTTTTTTTTTTTKKTTTTTTK.........",
    "............KTITIIIIIIIIIIIITTTTTTTTTTTTTTKKWKTTTTTOK........",
    "...........KTIITIIIIIIIIIITTKKKTTTTTTTTTTTKKKKTTTTTOK........",
    "..........KTIIITMMIMMIIITTTKKWWKTTTTTTTTTTKHHKTTTTTOK........",
    ".........KTIIIMMppMrrMITTTTKKWWKTTTTTTTTTTTKKTTTTTTOOK.......",
    "........KTTIIMpuuupuurMTTTTKKKKKTTTTTTTTTTTTTTTTTTTOOK.......",
    "........KTTIMpuFuuuuuprMTTTKHHHKTTTTTTTTTTTTTTTTTTTOOK.......",
    ".......KTTTTMpuuFuuFuppMMTTTKKKTTTTTTTTTTTTTTTTTTTTTOOK......",
    ".......KTTTTMpppuFpFurrrMTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOK.....",
    ".......KTTTTTMpppFFprrMMTTTTTTTTTTTTTTTTHTTTTTTTTTTTJOOK.....",
    ".......KTTTTTTMMrppprMMTTTTTTTTTTHTTTTTHTTTTTTTTTTTTJOOOK....",
    "......KHTTTTTTTTMrrrMMTTTTTTTTTTTTHTTTTHTTTTTTTTTTIIIOOOHK...",
    ".....KIIIIIIITTTTMMMMTTTTTTTTTTTTTTHHHHTTTTTTTTIIIIIIITTOHK..",
    "....KIIIIIIIIITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTIIIIIIIIIITTHHK.",
    "...KIIIIIIIIIITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOIIIIIIIIITTTOHHK",
    "..KTIIIIIIIIITTTTOTOTTTTTTTTTTTTTTTTTTTTTTTTTIIIIIIIITTTTOHK.",
    "..KTIIIIIIIITTTTOOTTTOTTTTTTTTTTTTTTTTTTTTTTTTTIIITTTTTTOOK..",
    "..KTTIIIIITTTTTOOOTTTTJOOOTOTITTTTTTTTTTTTTTTJTTTTTTTTOOOK...",
    ".KHOTTTTTTTTTTOOOTTTTTTOTOOIOOOTTTTTTTTTTTJJJJJOTTOOOOOOK....",
    ".KHOOTTTTTTTOOOOOOOOTTTTTOOOOOOOOOOOOOOJJJJJJJJJOOOOOHKK.....",
    "KHHHHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJJJJJJJHHHHHHHK.......",
    ".KKKHHHHHHHOOOOOOJOOOOOOOOOOOOOOJJJJJJJJJJJJHHHHHHKKK........",
    "....KKKKKHHHHHHHHHOOJJJJJJJJJJJJJJJJJJJJJHHHHKKKKK...........",
    ".........KKKKKKKHHHHHHHJJJJJJJJJJJJJJJHKKKKKK................",
    "................KKKKKKKKKKHHHHHHHHKKKKK......................",
    "..........................KKKKKKKK..........................."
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
    for(const side of [-1,1]){
      const h=Math.round(4+5*side*Math.sin(a));
      paint(side<0?left:right,0,h);
      for(let i=0;i<3;i++){
        const y=20+(t*2+i*9)%24;
        if(y>21+h)disc(i%2?"O":"T",side<0?1-i:56+i,y,1);
      }
    }
    paint(castle);
    return canvas;
  };
})();
return sandcastle_iso;
},
function(){
const lemur_iso = (() => {
  // しま尾のワオキツネザル　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    H: "#733828", q: "#261e2a", N: "#237942", U: "#4db349"
  };
  const tail = { x: 0, y: -5, rows: [
    ".........KKKKKKKK.............",
    "........KDDDDDDDDK............",
    ".......KBBBBBBBBDDK...........",
    "......KBBBBBBBBBBDDK..........",
    ".....KBBBBBBBBBBBBDDK.........",
    "....KWBBBBBBBBBBBBDDK.........",
    "...KWWBBBBBBBBBBBBDDK.........",
    "..KWWWDBBBBBBBBBBDDDK.........",
    ".KWWWWDDBBBBBBBBDDDDK.........",
    ".KWWWWWDDDDDDDDDDDDK..........",
    ".KWWWWWWDDDDDDDDDDK...........",
    ".KSWWWWWCCSSKKKKKK............",
    ".KSSWWWCCSSDK.................",
    ".KDSSCCCSSDDK.................",
    ".KDBSSSSSBDDK.................",
    "..KBBBBBBBDDCK................",
    "..KDBBBBBDDDCK................",
    "..KDDBBBDDDDCCK...............",
    "..KSDDDDDDDWCCK...............",
    "...KSDDDDDWWCCK...............",
    "...KSWWWWWWWCCK...............",
    "....KSWWWWWCCSK...............",
    "....KSSWWWCCSSK...............",
    "....KBSSCCCSSDK...............",
    "....KBBSSSSSDDK...............",
    "....KBBBBBBBDDK...............",
    "...KWBBBBBBBDDK...............",
    "...KWDBBBBBDDDK...............",
    "..KWWDDBBBDDDDK...............",
    "..KWWWDDDDDDDSK...............",
    ".KWWWWWDDDDDSK................",
    ".KWWWWWWWWCCSK................",
    ".KWWWWWWWCCSK.................",
    ".KSWWWWWCCSSK.................",
    "KBSSWWWCCSSK..................",
    "KBBSSCCCSSDK..................",
    "KBBBSSSSSDDK..................",
    "KBBBBBBBDDDK..................",
    "KBBBBBBBDDCK..................",
    "KDBBBBBDDDCK..................",
    "KDDBBBDDDDCK..................",
    "KSDDDDDDDWCCK.................",
    ".KWDDDDDWWCCKKK.....KKKKKK....",
    ".KSWWWWWWWCCDCCKKKKKDDDDDDK...",
    ".KSWWWWWWWCCDDCCCCCBBBBBBDDK..",
    "..KSWWWWWCCSBDDWWWCCBBBBBBDDK.",
    "..KSSWWWCCSSBBDDWWWCCBBBBBBDDK",
    "...KSSCCCSSBBBDDWWWWCCBBBBBDDK",
    "....KSSSSSBBBBDDWWWWCCBBBBBDDK",
    ".....KDDBBBBBDDDWWWWCCBBBBDDDK",
    "......KDDBBBDDDDWWWCCSBBBDDDDK",
    ".......KDDDDDDDWWWCCSSDDDDDDK.",
    "........KDDDDDCCCCCSSDDDDDDK..",
    ".........KKKSSSSSSSSDDDKKKK...",
    "............KKKKKKKKKKK......."
  ] };
  const body = { x: 11, y: 22, rows: [
    "...........KKKKKKK....KKKKK.................",
    ".........KKAAAAAAAKK.KAAASSK................",
    "........KAAAAAAAAACSKAAAAASSK...............",
    ".......KAAAAAAAACCCCAAAAAAASSK..............",
    "......KAAAAAAAACCCCAAAAAAAASSBK......KKK....",
    "......KAAAKKKACCCCCAAAAAAAASSBK.....KNNNKKK.",
    ".....KAAAKBBBKCCCCAAAAAAAAASSBBK..KKNNNUUNNK",
    ".....KAAKAAABBKCCCAAAAAAAASSSBBKKKHKUUUNNNK.",
    "....KAAKSAAASBBKCCAAAAAAAASSSKKPPPHNNNNNNNK.",
    "....KAAKSAAAABBKCCAAAAAAASSSKPPPPPNNNNNNNK..",
    "...KAAKDSAAAASBBKCAAAAAAASSKPPPPPHPPRREKK...",
    "...KAAKDSSAAASBBKSSAAAAASSKPPPPPPHPPRRREK...",
    "...KAAAKDSAAASBBDKSSAASSSKRPPPWPPPPPRRKKKK..",
    "...KAAAKDSAAAABBDKSSSSSSKKKKKKPPPPPRRKSSSK..",
    "...KAAAKDSAAAAABBBKKKSKKBAAASSKPPPRRKSSSSBK.",
    "...KAASKDSSAAAAAABBBBKBAAAAAASSKPRRKSSSSSBDK",
    "...KASSSKDSAAAAAAAAABAAAAAAASSSSKRRKSSSSSBDK",
    "..KSSSSSKDSSSAAAAAAAAASAAAAASBBSBKRKSSSSBBDK",
    "..KSSSSSSKDSSSSAAAAAAASSSSBBBSSBDKEKBSSBBBDK",
    ".KSSSSSSSKDDBSSSSSAAAASSSSSSSBBBDKEKBBBBBDDK",
    ".KSSSSSSSSKDDDBSSSSSSSSSSSBBBBBDKEEMKBBBDDK.",
    "KSSSSSSSSSSKKDDDBBSSSSSBBBBBBDDKMMMMMKDDDK..",
    "KSSSSSSSSSSSSKKDDDDBBBBBDDDDDDKMMMMMKKKKK...",
    "KSSSSSSSSSSSSSBKKDDDDDDDDKKKKKBKKKKKK.......",
    "KSSSSSSSSSSSSBBBDKKKDDDKKBBBBBBBBBBBBK......",
    "KBSSSSSSSSSSSSSSSSSCKKKBBBBBBBBBBBBBDK......",
    ".KSSSSSDSSSSSSSSSSSSSSDDDDBBBBBBBBBDDDK.....",
    ".KBSSSDDSSSSSSSSSSSSSSSSDDDDDDDDDDDDDK......",
    "..KBBDDDSSSSSSSSSSSSSDSDSDDDDDDDDDDDDK......",
    "..KDBDDDDSSSSSSSSSSSSDSDSKKKDDDDDDKKK.......",
    "...KKDDDDDDSSSSSSSSSSDSDSDK.KKKKKK..........",
    ".....KDDDDDDDDSSSSSSSSSSDDK.................",
    "......KKDDDDDDDDDDDDDDDDDDK.................",
    "........KKDDDDDDDDDDDDDDDK..................",
    "..........KKDDDDDDDDDDDDK...................",
    "............KKKKKKKKKKKK...................."
  ] };
  const head = { x: 9, y: 0, rows: [
    "................KK........................",
    "...............KAAKKKK....................",
    "..............KAAAAAAAKKKKK...............",
    ".............KAAAAAAAAAAAASKK.............",
    "............KKAAAAAAAAAAAAAASKK...KKK.....",
    "..........KKCAAAAAAAAAAAAAAAASSKKKAAAKK...",
    ".........KACAAAAAAAAAAAAAAAAAASSSCCCAASK..",
    "......KKKACAAAAAAAAAAAAAAAAAAAASSBCCCASK..",
    "....KKACAAACCAAAAAAAAAAAWWWWWWWSSSBCDAASK.",
    "...KCCCCCCAASCCCCAAAAAAAWWWWWWWqqqBBDDDSDK",
    "..KCCCCCCCAAASCCWWqqqqAWWWWWWqqqqqqqDDDSBK",
    ".KACCCCCCCAAASBWqqqqqqqqWWWWWqqqqqqqqDDDBK",
    ".KCCCCCDDDAAASWqqqqqqqqqqWWWqqqGGGGGqDDDBK",
    "KACCCCDDDDDASWqqqqqGGGqqqqWWqqqGGGGGqqDDDK",
    "KAACCDDDDDDDSqqqqGGGGGGGqqWWqqGGGqqGGqqDDK",
    "KAAAADDDDDDDWqqqqGGGGGGGqqqWqqGGqqWqGqqDDK",
    "KSAADDDDDDDDqqqqGGGGqqqGGqqWqqGGqqqqGqqDK.",
    "KSAADDDDDDDDqqqqGGGqqWWqGqqWqqGGqHHqGqqK..",
    ".KSSDDDDDDDDqqqqGGGqqWWqGqqWqqGGGqqGGqqK..",
    ".KBSSDDDDDDDqqqqGGGqqqqqGCCWWWWWWGGGqqqK..",
    "..KBBDDDDDDDqqqqGGGqHHHCCWWWWWWWWWWGqqqK..",
    "...KBBDDDDDDqqqqqGGGqqCCWWWWqBBBqWWWqqWK..",
    "....KKDDDDDSSqqqqGGGGCCWWWWqqqqqqqWWCqK...",
    "......KBSSSSSqqqqqqGCCCWWWWqqqqqqqWWCWK...",
    ".......KBBSSSSqqqqqqCCCWWWWqqqqqqqWWCK....",
    "........KBBBBBSqqqqqCCCWWWWWqqDqqWWCCK....",
    ".........KBBBBBBWqqqCCCCWWWWWWDWWWCCK.....",
    "..........KKDBBBBBWWWCCCCCWDDDWWCCCK......",
    "............KKDDDDDDWWCCCCCCCCCCCCK.......",
    "..............KKDDDDDDDDCCCCCCCCKK........",
    "................KKKKKKKKKKKKKKKK.........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 13, 1, 1);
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
    const a=t*Math.PI/24;
    each(tail,(x,y,c)=>dot(x+Math.round((5*Math.sin(a+y/15)-5)*(44-y)/44),y,c));
    paint(body);
    const look=Math.max(0,Math.sin(a));
    turn(head,29,26,.29*look*180/Math.PI,0,Math.round(3*look),true);
    return canvas;
  };
})();
return lemur_iso;
},
function(){
const magiclamp_iso = (() => {
  // 願いのランプ　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", R: "#f43c49", M: "#7e1933",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", i: "#cbb7ff", h: "#9c6cfa", g: "#7241b1",
    Z: "#1b285e", X: "#3bd7bf", u: "#ffcedc", F: "#fff2ce",
    J: "#aa5128", z: "#9cffe7", f: "#49266a", Q: "#0b5263"
  };
  const lamp = { x: -4, y: 12, rows: [
    "...........................K....................................",
    "........................KKKRKKK.................................",
    ".......................KRPPPRRRK................................",
    "......................KRPPPPPRRMK...............................",
    "......................KPPPPWPRRRK...............................",
    ".....................KRPPPPPRRRRMK.......................KKK....",
    ".....................KRPPPPRRRRRMK....................KKKFFFKKK.",
    ".....................KRRRRRRRRRMMK...................KFYHHHHHYFK",
    ".....................KRRRRRRRRRMMK...................KYHHHHHHHYK",
    "....................KKRRRRRRRRMMMKK..................KYYHHHHHYYK",
    ".........KKKKKKKK.KKYYYRRRRRRMMMYGOKK................KGYYYYYGOJK",
    "........KGGGGGGJJKYYYYYMMRMMMMMMYYGGOK...............KOGGYYYOJJK",
    "......KKGGGGGGGGKYYYFOYYMMMMMMMYYHGGOOK..............KOGGGGGOJJK",
    ".....KGGGGGGGGGKGYYFYOGYYYYMYYYYHHGGOOJK............KOGGGGGGKKK.",
    "....KGGGGYYYYYKYGFFYYYGGGGYYYOOHHGGOOOJYK..........KOGYGOHHHK...",
    "...KGGGGYOJJJKYGFGYYYYYGGGGGGOOHGGOOOOJJYKK......KKOGYGGOHHK....",
    "..KGGGYYOJJHKYYGGGGGGGGGGGGGGGGGGOOOOJJGYYOK....KHOGYGGOHHHK....",
    ".KHGGYOJJJHHKGGGOGGGGGGGGGGGGGOOOOOOJJJGGGOJK.KKHOGYGGGOHHK.....",
    ".KHGGGJJHHHKGGGGGOOGGGGGGGGOOOOOOOJJJJGGGGOOJKHOOGYGGGOHHHK.....",
    ".KHGGGJJHHKKGJGGGGOOOOOOOOOOOOOOJJJJJGGGGHHHOOGGGYGGGOOHHK......",
    ".KGGGOJJHKKGGJJGGGGGJOOOOOOJJJJJJJJGGGGGHHGGGGGYYGGGOOHHK.......",
    "KHGGGOJJHKKGGGJOOGGGGGGJJJJJJJJJGGGGGGHHHGGGYYYGGGOOOHHK........",
    "KHGGGJJHHKGGGGYOOOOOOGGGGGGGGGGGGGJJHHHHYYYYGGGGGOOOHHHK........",
    "KHOGGGJJKKGGGGGGYOOOOOOOOOOOOOOOJJJJHHYYGGGGGGGGOOOHHHK.........",
    "KHOGGGJJHKGGGGGGGGGGGOOOOOOOOOOOJJGGGGGGGGGGGGOOOOHHHK..........",
    "KHHOGGGJJKGGJGGGGGGGGGGGGGGGYYYYYGOGGGGGGGGGGOOOOHHHK...........",
    ".KHOGGGGJKGJJJJGGGGGGGGGGGGGYzzzXZGOGGGGGGOOOOOOHHHHK...........",
    ".KHHOGGGGKGGJJJJGGGGGGGGGGGYYzzzzXGOGGOOOOOOOOOHHHHK............",
    "..KHOOGGGKGGGJJJJJGGGGGGGGGYzzWzXXZOOOOOOJJOOOHHHHK.............",
    "..KHHOOOGGKGGGGJJJJJGGGGGGGYzzzzXXZOHOOJJJJJOHHHHK..............",
    "...KHHJOOOKOGGOOJJJJJJJGGGGYXzzXXZZOHJJJJJJHHHHKK...............",
    "....KHHHJJJKOOGGOOJJJJJJJJGGXXXXXZQOHJJJJHHHHKK.................",
    ".....KHHHHHKOOOOOGOOJJJJJJJGZXXXZZQHJJJHHHHHHK..................",
    "......KKHHHHKJOOOOOOOOOOJJJOGZZZZQHHJOOHHHHHK...................",
    "........KKKKHKJJOOOOOOOOOOOHOQQQQQHHOHHHHHHK....................",
    "............KKKKJJJJOOOOOJJJHOOHHHHHHHHHHKK.....................",
    "................KHJJJJJJJJJJJJHHHHHHHHHHKGK.....................",
    "...............KGKKHHHJJJJJHHHHHHHHHHHKKYGGK....................",
    "...............KYYYKKKHHHHHHHHHHHHHKKKYHYYYK....................",
    "...............KYYYOYYKKKKKKKKKKKKKYYOOHYYYK....................",
    "...............KOYYOGGYYYYYYYYYYYYGGOHHHYYHK....................",
    "...............KJOYYGGGGGYYYYYYYYGOOHHHYYHHK....................",
    "...............KJJYYYYGGGGGGGGGGGOOOHYYJJHHK....................",
    "................KJOOYYYYYGGGGGGGGOYOOOJHHHK.....................",
    ".................KOOOOOOYYYYYYYYYYOJJJHHHK......................",
    "..................KKOOOOOOOOOOOOOJJJJJHKK.......................",
    "....................KKKKOOOOOOOOOJJKKKK.........................",
    "........................KKKKKKKKKKK............................."
  ] };
  const curl = { x: 34, y: -2, rows: [
    "..........ffffff.......",
    "......ffffggggggff.....",
    ".....fggggggggggggff...",
    "....fgggggggggggggggf..",
    "...fgggggiiiiiiiggggff.",
    "..fggggiifffffffiggggf.",
    ".fgggiiffffffffffigggff",
    "fgggigfffgggf.fffggggff",
    "fgggggffgggggff.fggggff",
    "ffggggfffggghggfgggggff",
    "ffggggfffggghhhhhgggfff",
    ".fggggggffgggggggggfff.",
    ".ffgggggggfffgggggfff..",
    ".fffggiiiggggfffffff...",
    "..ffffgggiiiiigggfff...",
    "...fffffggggggiiggggf..",
    "....fffffffgggggiiggff.",
    "......fffffffffggggggf.",
    "........ffffffffffgggf.",
    ".................fgggf.",
    ".................fgggf.",
    ".................fgggf.",
    "..................fff.."
  ] };
  const puff = { x: 24, y: -1, rows: [
    "...ffffffff..",
    "..fiiiiiiihf.",
    ".fiiuuiiiihgf",
    "fiiuuiiiihhgf",
    "fiiiihhhhhggf",
    "fhiiiihhhgggf",
    "fhhhhhhhhggff",
    "fghhhhhgggfff",
    ".fgggggggfff.",
    "..fffffffff..",
    "...fffffff..."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 12, 1, 1);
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
    paint(lamp);
    const a=t*Math.PI/30;
    each(curl,(x,y,c,i,j)=>dot(x+Math.round((20-y)*.17*Math.sin(a+j*.15)),y,c));
    for(let i=0;i<2;i++){
      const k=(t+i*15)%30;
      if(k<22)paint(puff,-Math.round(k/2),2-Math.round(k*.22));
      else star(30-Math.round(k/2),-1,k<26?2:1,"i","i");
    }
    if(t>23&&t<36)star(14,32,1+Math.round(2*Math.sin((t-24)*Math.PI/12)),"W");
    return canvas;
  };
})();
return magiclamp_iso;
},
function(){
const mochi_iso = (() => {
  // のびる焼き餅　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    C: "#daeaff", W: "#fffefd", O: "#ca7026", H: "#733828",
    T: "#ea9647", F: "#fff2ce", I: "#ffdf9e", J: "#aa5128",
    Q: "#0b5263"
  };
  const cake = { x: -1, y: 16, rows: [
    ".................................KKKKK........................",
    "...............................KKBBBBBKKKK....................",
    "............................KKKBBWWWWWWWWWKK..................",
    "..........................KKBBBWWWWWWWWWWWWWKK................",
    ".......................KKKBBWWWWWWWWWWWWWWWWWWKK..............",
    ".....................KKBBWWWWWWWWWWWWWWWWWWWWWWWKK............",
    "..................KKKBBWWWWWWWWWWWWWWWWWWWWWWWWWWWKK..........",
    "................KKBBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWKK........",
    ".............KKKBBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWKK......",
    "...........KKBBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWTTTTWWWWWKK....",
    "........KKKBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWTTTTTTTTWWWKK..",
    "......KKBBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWTTTTTTTTTTWWSBK.",
    "....KKBBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWTTTHHHHHTTTTWBK.",
    "...KBBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWTTHHHHHHHHTTTBBK",
    "..KBBWWWWWIIWWWWWWWWWWWWWWWWWWWWWWWWKKWWWWWWWTTTTHHHHHHHTTWBBK",
    "..KWWWIIITTIIWWWWWWWWWWWWWWWWWWWWKKKDDKKWWWWWTTTTHHHHHHHHTSBBK",
    ".KWIIITTJJJJIIIWWWWWWWWWWWWWWWKKKDBBQDDDKWWWWWTTTTTHHHHHTFSBBK",
    ".KWITTJJJJJJJTIIWWWWWWWWWWWWKKDDBBBBBBQDDKKWWWWTTTTTTTTTTFFBBK",
    "KBWITTJJJJJJJTTIWWWWWWWWWKKKDBBBBBBBBBBBQDDKWWWWTTTTTTTTFFFBBK",
    "KBWITTJJJJJJJTIWWWWWWWKKKDBBBBBBBBBBBBBBBQQDKKWWWWWFFFFFFOFBBK",
    "KBWITTTJJJJTTTIWWWWKKKDQBBBBBBBBBBBBBBBQQQQQQDKWFFFFFFFFOFFBBK",
    "KBFITTTTTTTTTIIWWKKDQBBBBBBBBBBBBBBBBQQQQQQQQQDKFFFFFFFFOFFBBK",
    "KBFIIITTTTIIIIWWKDQBBBBBBBBBBBBBBBQQQQQQQQQQDDDKFFFFFFOOFFFBK.",
    "KBCFIIIIIIIIIIWWKDDQBBBBBBBBBBBBQQQQQQQQQQDDDDDKFFFFOOFFFFFBK.",
    "KBCFFFIIIIIWWWWWKDDDQBBBBBBBBBQQQQQQQQQQDDBBDDDKFFOOFFFFFFCBK.",
    "KBBFIFFFFFFFFWWWKDDDDQBBBBBQQQQQQQQQQQDDBBDDDDDKFFFFFFFFFCCBK.",
    "KBBFFIFFFFFFFFFWKDDDDDQBBQQQQQQQQQQQDBBBDDDDDDDKFFFFFFFCCCCBK.",
    "KBBFFFIIFFFFFFFFKDDDDQQQQQQQQQQQQDDBBDDBDQDDDDDKFFFFFFCCCCSBK.",
    "KBBFFFFFIIIFFFFFKDDDDQQQQQQQQQQDBBBDDQDDQDDDDDDKFFFFCCCCCSBK..",
    "KBBCCFFFFFFFFFFFFKDDDQQQQQQQQDBBDDDDDDQDBDDDDDKFFCCCCCCSSBBK..",
    "KBBCCCCFFFFFFFFFFKDDDQQQQQQQBBDDDDDDDDDDDDDDDDKCCCCCCSSSBBK...",
    ".KBCCCCCCFFFFFFFFKDDDQQQQQQQDDDBDDDDDDDDDDDDDDKCCCSSSSBBBK....",
    ".KBBSCCCCCCFFFFFFKDDDQQQQQQQDDDBDDDDDDDDDDDDDDKSSSSBBBBKK.....",
    "..KBSSSCCCCCCFFFFKDDDQQQQQQQDDDBDDDDDDDDDDDDDDKSSBBBBKK.......",
    "..KBBBSSSCCCCCCFFKDDDQQQQQQQDDDDBDDDDDDDDDDDDDKBBBKKK.........",
    "...KBBBBSSSCCCCCCKDDDQQQQQQDDDDDBDDDDDDDDDDDDDKKKK............",
    "....KKBBBBSSSSCCCKDDDQQQQQQDDDDDBDDDDDDDDDDDKKK...............",
    "......KKBBBBSSSSCKDDDQQQQQQDDDDDBDDDDDDDDDKKK.................",
    "........KKBBBBSSSSKDDQQQQQQDDDDDDDDDDDDKKK....................",
    "..........KKBBBBSSKDDDDQQQQDDDDDDDDDDKKK......................",
    "............KKBBBBSKDDDDDQQDDDDDDDKKK.........................",
    "..............KKBBBKDDDDDDDDDDDDKKK...........................",
    "................KKBBKKDDDDDDDKKK..............................",
    "..................KKKKKKDDDKK.................................",
    "......................KKKKK..................................."
  ] };
  const bubble = { x: 9, y: 7, rows: [
    ".............BBBBBBBBBBBBB...............",
    ".........BBBBIITTTTTTTTFFCBBB............",
    "........BIIIITTTJTTOOTTTTTWFCBB..........",
    ".......BIIIIITTOOOJJOOTTTTTIWWCBB........",
    "......BIIIIIITTTOJJJOTTTTTTTIWWCCB.......",
    "......BIIIIIIITTTOOOTTTTTTTTIIWWWCB......",
    ".....BWWIIIIIIITTTTTTTTTTTTTIIFFWWCB.....",
    "....BWWWWIIIIIIIIITTTTTTTTIIIWFFFWCCB....",
    "...BWWWWWIWWIIIIIIIIIIIIIIIIWWFFFFWCCB...",
    "..BWWWWWIWWIWWWWWIIIIIIIWWWWWWFFFFFCCSB..",
    "..BWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFFCCB..",
    ".BWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFFCCSB.",
    ".BWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFFCCSB.",
    "BWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFFFCSBB",
    "BWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFFFCSBB",
    "BWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFFFSSBB",
    "BWWWWWFWWWWWWWWWWWWWWWWWWWWWWWWFFFFFFSSBB",
    "BWWWWWWFWWWWWWWWWWWWWWWWWWWWWWFFFFFFFSSBB",
    "BWWWWWWFWWWWWWWWWWWWWWWWWWWWWWFFFFFFFSBBB",
    "BCWWWWWWFWWWWWWWWWWWWWWWWWWWWWFFFFFFFSBBB",
    ".BWWWWWWFWWWWWWWWWWWWWWWWWWWWFFFFFFFSBBB.",
    ".BCWWWWWWFFWWWWWWWWWWWWWWWWWFFFFFFFFBBBB.",
    "..BWWWWWWWWFFFWWWWWWWWWWWWWFFFFFFFFBBBB..",
    "..BCWWWWWWWWWWFFWWWWWWWWWWFFFFFFFFFBBBB..",
    "...CWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCBBBB...",
    "....CWWWWWWWWWWWWWWWWWWWWWWWWWWWCCBBB....",
    ".....CWWWWWWWWWWWWWWWWWWWCCCCCCCCCBB.....",
    "......CCWWWWWWWWWWWWWWCCCCCCCCCCCCB......",
    ".......CCCCCWWWWWCCCCCCCCCCCCCCCCC.......",
    "........CCCCCCCCCCCCCCCCCCCCCCCCC........",
    "..........CCCCCCCCCCCCCCCCCCCCC.........."
  ] };
  const steam = { x: 0, y: 0, rows: [
    ".SS..",
    "CCS..",
    "CWS..",
    "WWS..",
    ".WC..",
    "..WC.",
    "..CWS",
    "..CCS",
    ".WCS.",
    "WCS..",
    "CCS..",
    "CS...",
    "SS..."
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
    const t = frame % 60;
    const k=(t+32)%60;
    const inflate=(1-Math.cos(Math.min(1,k/35)*Math.PI))/2;
    const settle=Math.max(0,Math.min(1,(k-35)/9));
    const h=Math.round(10+20*inflate-9*settle-Math.max(0,k-49));
    paint(cake);
    for(let j=0;j<h;j++){
      const row=bubble.rows[Math.round(j*(bubble.rows.length-1)/(h-1))];
      for(let i=0;i<row.length;i++)if(row[i]!==".")dot(bubble.x+i,38-h+j,row[i]);
    }
    if(k>37&&k<56){
      const lift=k-38;
      each(steam,(x,y,c,i,j)=>dot(x+36+Math.round(Math.sin((j+t)/3)),y+10-Math.round(lift*.65),c));
      if(lift>4)paint(steam,15,14-Math.round(lift*.6));
    }
    return canvas;
  };
})();
return mochi_iso;
},
function(){
const greenhouse_iso = (() => {
  // ガラスの温室　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", A: "#acbfe0", C: "#daeaff", W: "#fffefd",
    M: "#7e1933", O: "#ca7026", H: "#733828", c: "#258ee8",
    p: "#ff90b5", V: "#154336", N: "#237942", U: "#4db349",
    L: "#adec55", Z: "#10959a", u: "#ffcedc", d: "#64ceff",
    F: "#fff2ce", J: "#aa5128", n: "#bcf4ff", r: "#de4180",
    Q: "#0b5263"
  };
  const glass = { x: -1, y: -4, rows: [
    "............................................K................",
    "..........................................KKZK...............",
    "........................................KKZddZK..............",
    "......................................KKZdddddQK.............",
    "....................................KKZdddZZddZK.............",
    "..................................KKZdddZZZZZddZK............",
    "................................KKZdddZZZZZQZZddZK...........",
    "..............................KKZddZZZZZZQQQQZdddQK..........",
    "............................KKZddZZZZZZQQQQQQQZddZK..........",
    "..........................KKZddZZZZZZQQQQQQQQQZZddZK.........",
    "........................KKZdddddZZZQQQQQQQQQQQQZZddQK........",
    "......................KKZdddndddZZQQQQQQQQQQQQQQZdddQK.......",
    "....................KKZdddWddndddZZQQQQQQQQQQQQQQZddZK.......",
    "..................KKZddddddWddndddZZQQQQQQQQQQQQQQZddQK......",
    "................KKZdddnnddddWdnddddZQQQQQQQQQQQQQQZZddQK.....",
    "..............KKZdddnnnnnddddWdndddZZQQQQQQQQQQQQQQZdddQK....",
    ".............KddddnnnnnnnndddWddndddZZQQQQQQQQQQQQQQZddZK....",
    "............KdddnnnnnnnnnnddddWddndddZZQQQQQQQQQQQQQQZddQK...",
    "...........KdddddnnnnnnnnnnddddWdndddZZQQQQQQQQQQQQQQZZddQK..",
    "..........KdddndddnnnnnnnnnnddddWdndddZZQQQQQQQQQQQQQQZdddQK.",
    ".........KZddnnnddnnnnnnnnnnnddddWdndddZZQQQQQQQQQQQQQQZddQK.",
    "........KZddnnnnnddnnnnnnnnnnnddddWdnddZZZQQQQQQQQQQQZZZZddQK",
    ".......KZddnnnnnndddnnnnnnnnnnnddddWndddZZQQQQQQQQQZZZZddcQQK",
    ".......KddnnnnnnnndddnnnnnnnnnnddddWdndddZZQQQQQZZZZZddcccQQK",
    "......KddnnnnnnnnnndddnnnnnnnnnnddddWdndddZZQQZZZZdddcccccQQK",
    ".....KddnnnnnnnnnnnndddnnnnnnnnnnddddWdnddZZZZZddddcccccccQQK",
    "....KddnnnnnnnnnnnnnnddnnnnnnnnnnnddddWndddZZddddcccccccdcQQK",
    "...KZdnnnnnnnnnnnnnnnnddnnnnnnnnnnndddddnddddddcccccccdddcQQK",
    "..KZdnnnnnnnnnnnnnnnnndddnnnnnnnnnnndddddndddcccccccdddddcQQK",
    ".KZdnnnnnnnnnnnnnnnnnnndddnnnnnnnnnndddddddcccccccdddddddcQQK",
    "KQddnnnnnnnnnnnnnnnnnnnndddnnnnnnnnnnddddcccccccdddddddddcQQK",
    "KQddnnnnnnnnCnnnnnnnnnnnndddnnnnnnnnnndcccccccdddddddddddcQQK",
    "KQddnnnnnnCCnnnnnnnnnnnnnnddnnnnnnnndcccccccdddddddddddddcQQK",
    "KQddnnnnCCnnnnnnnnnnnnnnnndddnnnnndcccccccdddddddddddddddcQQK",
    "KQddnnCCnnnnnnnnnnnnnnnnnnndddnndcccccccdddddddddddddddddcQQK",
    "KQddnnnnnnnnnnnnnnnnnnnnnnnndddcccccccdddddddddddddddddddcQQK",
    "KQddnnnnnWnnnnnnnnnnnnnnnnnnddccccccdddddddddddddddddddddcQQK",
    "KQddnnnWWnnnnnnnnnnnnnnnnnnnddccccdddddddddddddddddddddddcQQK",
    "KQddnWWnnnnnnnnnnnnnnnnnnnnnddccdddddddddddddddddddddddddcQQK",
    "KQddnnnnnnnnnnnnnnnnnnnnnnnnddcddddddddddddddddddddddddZZcQQK",
    "KQddnnnnnnnnnnnnnnnnnnnnnnnnddcddddddddddddddddddddddZZddcQQK",
    "KQddnnnnnnnnnnnnnnnnnnnnnnnnddcddddddddddddddddddddZZddcccQQK",
    "KQddnnnnnnnnnnnnnnnnnnnnnnnnddcddddddddddddddddddZZddcccccQQK",
    "KQddnZZnnnnnnnnnnnnnnnnnnnnnddcddddddddddddddddZZddccccccQQQK",
    "KQQQddnZZnnnnnnnnnnnnnnnnnnnddcddddddddddddddZZddccccccQQQQK.",
    ".KQQQQddnZZnnnnnnnnnnnnnnnnnddcddddddddddddZZddccccccQQQQKK..",
    "..KKQQQQddnZZnnnnnnnnnnnnnnnddcddddddddddZZddccccccQQQQKK....",
    "....KKQQQQdddZZnnnnnnnnnnnnnddcddddddddZZddccccccQQQQKK......",
    "......KKQQQQQddZZZnnnnnnnnnnddcddddddZZddccccccQQQQKK........",
    "........KKQQQQQddnZZnnnnnnnnddcddddZZddccccccQQQQKK..........",
    "..........KKQQQQQddnZZnnnnnnddcddZZddccccccQQQQKK............",
    "............KKQQQQQdddZZnnnnddcZZddccccccQQQQKK..............",
    "..............KKQQQQQQddZZnndZZddccccccQQQQKK................",
    "................KKQQQQQQddZZZdcccccccQQQQKK..................",
    "..................KKQQQQQQddddcccccQQQQKK....................",
    "....................KKQQQQQQddcccQQQQKK......................",
    "......................KKQQQQQQcQQQQKK........................",
    "........................KKQQQQQQQKK..........................",
    "..........................KKQQQKK............................",
    "............................KKK.............................."
  ] };
  const plants = { x: 0, y: 18, rows: [
    ".................................................VVV.....",
    "...............................................VVuupVV...",
    "...VVV........................................VuuFFOprV..",
    "..VUUUV.......................................VuuFFOprV..",
    "..VUUUUV......................................VuuOOOprV..",
    "..VULUUUV.....................................VppppprMUV.",
    "..VUULUUV.V..................................VNrrrrrMMLUV",
    "..VUUULUVVUV....................VVV.........VNNNNMMMULUUV",
    ".VNNUUUUUULUV.....VVV..........VUUUV........VNNNNNULLUUV.",
    "VNNNNUUUULUUV....VNNNV.........VUUUUV.......VNNNNULUUUUV.",
    "VNNNNNULLUUV.....VNNNNV........VULUUUV.......VNNNUUUUVV..",
    "VNNNNULUUUUV.....VNLNNNV.......VUULUUV.V......VNNNUNVV...",
    ".VNNNUUUUVV......VNNLNNV.V.....VUUULUVVUV.....VOONNOOOV..",
    "..VNNNUNVV.......VNNNLNVVUV...VNNUUUUUULUV...VOOOONOOOOV.",
    "..VOONNOOOV.....VNNNNNNUULUV.VNNNNUUUULUUV...VJOOOOOOOHV.",
    ".VOOOONOOOOV...VNNNNNNNULUUV.VNNNNNULLUUV....VOOOOOOJHHV.",
    ".VJOOOOOOOHV...VNNNNNULLUUV..VNNNNULUUUUV....VOJJJJJOJHV.",
    ".VOOOOOOJHHV...VNNNNULUUUUV...VNNNUUUUVV.....VOJJJJJOJHV.",
    ".VOJJJJJOJHV....VNNNUUUUVV.....VNNNUNVV......VJJJJJJOJHV.",
    ".VOJJJJJOJHV.....VNNNUNVV......VOONNOOOV.....VJOOOOOJHHV.",
    ".VJJJJJJOJHV.....VOONNOOOV....VOOOONOOOOV.....VOOOOOJHV..",
    ".VJOOOOOJHHV....VOOOONOOOOV...VJOOOOOOOHV......VVVVVVV...",
    "..VOOOOOJHV.....VJOOOOOOOHV...VOOOOOOJHHV................",
    "...VVVVVVV......VOOOOOOJHHV...VOJJJJJOJHV................",
    "................VOJJJJJOJHV...VOJJJJJOJHV................",
    "................VOJJJJJOJHV...VJJJJJJOJHV................",
    "................VJJJJJJOJHV...VJOOOOOJHHV................",
    "................VJOOOOOJHHV....VOOOOOJHV.................",
    ".................VOOOOOJHV......VVVVVVV..................",
    "..................VVVVVVV................................"
  ] };
  const bars = { x: -2, y: -5, rows: [
    ".............................................Q.................",
    "...........................................QQCQ................",
    ".........................................QQCCWCQ...............",
    ".......................................QQCCWWCWCQ..............",
    ".....................................QQCCWWCCQCWCQ.............",
    "...................................QQCCWWCCQQQCWCQ.............",
    ".................................QQCCWWCCQQ...QCWCQ............",
    "...............................QQCCWWCCQQ......QCWCQ...........",
    ".............................QQCCWWCCQQ.........QCWCQ..........",
    "...........................QQQCWWCCQQ...........QCWCQ..........",
    ".........................QQCQCQCCQQ..............QCWCQ.........",
    ".......................QQCCQCWCQQ.................QCWCQ........",
    ".....................QQCCWWCQCWCQ..................QCWCQ.......",
    "...................QQCCWWCCQQQCWCQ.................QCWCQ.......",
    ".................QQCCWWCCQQ..QCWCQ..................QCWCQ......",
    "...............QQCCWWCCQQ.....QCWCQ..................QCWCQ.....",
    "..............QCCWWCCQQ........QCWCQ..................QCWCQ....",
    ".............QCWWCCQQ...........QCWCQ.................QCWCQ....",
    "............QCWCWCQ..............QCWCQ.................QCWCQ...",
    "...........QCWCQCWCQ.............QCWCQ..................QCWCQ..",
    "..........QCWCQQCWCQ..............QCWCQ..................QCWQQ.",
    ".........QCWCQ..QCWCQ..............QCWCQ.................QCQCQ.",
    "........QCWCQ....QCWCQ..............QCWCQ...............QQQCWCQ",
    ".......QCWCQ......QCWCQ.............QCWCQ.............QQCCQCWCQ",
    ".......QCWCQ......QCWCQ..............QCWCQ..........QQCCWWQCWCQ",
    "......QCWCQ........QCWCQ..............QCWCQ.......QQCCWWCCQCWCQ",
    ".....QCWCQ..........QCWCQ..............QCWCQ....QQCCWWCCQQQCWCQ",
    "....QCWCQ............QCWCQ..............QCWCQ.QQCCWWCCQQ..QCWCQ",
    "...QCWCQ.............QCWCQ..............QCWCQQCCWWCCQQ....QCWCQ",
    "..QQQCQ...............QCWCQ..............QCWCQWWCCQQ......QCWCQ",
    ".QQCQQQQQ..............QCWCQ............QQQCWCQCQQ........QCWCQ",
    "QQCWCQCCCQQQQQ..........QCWCQ.........QQCCQQCQQQ..........QCWCQ",
    ".QCWCQWWWCCQQCQQQQQ.....QCWCQ.......QQCCWWQCQCQ...........QCWCQ",
    ".QCWCQCCCWQQQQQCCCCQQQQ..QCWCQ....QQCCWWCCQCWCQ...........QCWCQ",
    ".QCWCQQQQCQQCQQQQWWCCCCQQQQQWCQ.QQCCWWCCQQQCWCQ...........QCWCQ",
    ".QCWCQ...QQQCCCQQQQWWWWCCCCCQQQQCCWWCCQQ..QCWCQ...........QCWCQ",
    ".QCWCQ....QQCddCCQQQQCCWWWWWCQCQWWCCQQ....QCWCQ...........QCWCQ",
    ".QCWCQ....QQCddddCCQQQQCCCCCQCWCQCQQ......QCWCQ...........QCWCQ",
    ".QCWCQ....QQCddddddCQQ.QQQQQQCWCQQ........QCWCQ...........QCWCQ",
    ".QCWCQ....QQCddddddCQQ......QCWCQ.........QCWCQ...........QCWCQ",
    ".QCWCQ....QQCddddddCQQ......QCWCQ.........QCWCQ...........QCWCQ",
    ".QCWCQ....QQCddddddCQQ......QCWCQ.........QCWCQ...........QCWCQ",
    ".QCWCQ....QQCddddddCQQ......QCWCQ.........QCWCQ...........QCWCQ",
    ".QCWCQ....QQCdddFFdCQQ......QCWCQ.........QCWCQ.........QQCCWCQ",
    ".QCWCQQ...QQCdddFOdCQQ......QCWCQ.........QCWCQ.......QQCCWWCQ.",
    ".QCWWCCQQ.QQCddddddCQQ......QCWCQ.........QCWCQ.....QQCCWWCCQ..",
    "..QCCWWCCQQQCddddddCQQ......QCWCQ.........QCWCQ...QQCCWWCCQQ...",
    "...QQCCWWCQQCddddddCQQ......QCWCQ.........QCWCQ.QQCCWWCCQQ.....",
    ".....QQCCWQQCCdddddCQQ......QCWCQ.........QCWCQQCCWWCCQQ.......",
    ".......QQCQQQCCCdddCQQ......QCWCQ.........QCWCQCWWCCQQ.........",
    ".........QQQQQQCCCdCQQ......QCWCQ.........QCWCQWCCQQ...........",
    "...........QQQQQQCCCQQ......QCWCQ.......QQQCWCQCQQ.............",
    ".............QQQQQQCQQQ.....QCWCQ.....QQCCWQCQQQ...............",
    "...............QQQQQQQCQQ...QCWCQ...QQCCWWCCQQ.................",
    ".................QQQQWWCCQQ.QCWCQ.QQCCWWCCQQ...................",
    "...................QQCCWWCCQQCWCQQCCWWCCQQ.....................",
    ".....................QQCCWWCQCWCQCWWCCQQ.......................",
    ".......................QQCCWQCWCQWCCQQ.........................",
    ".........................QQCQCWCQCQQ...........................",
    "...........................QQQCQQQ.............................",
    ".............................QQQ..............................."
  ] };
  const vent = { x: 28, y: -3, rows: [
    "...............K...............",
    ".............KKWK..............",
    "...........KKWWCWK.............",
    ".........KKWWCCCCWK............",
    ".......KKWWCCCdCCWK............",
    ".....KKWWCCCddddCCWK...........",
    "...KKWWCCCdWdddddCCWK..........",
    ".KKWWCCCdnddWdddddCCWK.........",
    "KWWCCCddddnddWddddCCWK.........",
    ".KCCdddddddnddWddddCCWK........",
    ".KCCCdddddddndWdddddCCWK.......",
    "..KCCCddddddnddWdddddCCWK......",
    "...KCCdddddddnddWdddddCCWK.....",
    "....KCCdddddddnddWdddddCWK.....",
    "....KCCCdddddddnddWdddddCWK....",
    ".....KCCCdddddddnddWddddCCWK...",
    "......KCCCdddddddndWdddddCCWK..",
    ".......KCCdddddddnddWdddddCWK..",
    ".......KCCCdddddddnddWdddddCWK.",
    "........KCCCdddddddnddWddCCCAAK",
    ".........KCCCdddddddnddCCCAAKK.",
    ".........KCCCddddddddCCCAAKK...",
    "..........KCCCdddddCCCAAKK.....",
    "...........KCCCddCCCAAKK.......",
    "............KCCCCCAAKK.........",
    "............KCCCAAKK...........",
    ".............KAAKK.............",
    "..............KK..............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 15, 1, 1);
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
    const open=(1-Math.cos(t*Math.PI/24))/2;
    paint(glass);
    each(plants,(x,y,c)=>{
      const shift=Math.max(0,40-y)*.14*open*Math.sin(t*Math.PI/6);
      dot(x+Math.round(shift),y,c);
    });
    paint(bars);
    turn(vent,34,4,-.68*open*180/Math.PI,0,0,true);
    return canvas;
  };
})();
return greenhouse_iso;
},
function(){
const peacock_iso = (() => {
  // 扇羽のクジャク　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", C: "#daeaff", W: "#fffefd",
    G: "#ffbf2f", Y: "#fff28a", O: "#ca7026", b: "#2a56ae",
    a: "#202e63", c: "#258ee8", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55", Z: "#10959a", X: "#3bd7bf",
    d: "#64ceff", Q: "#0b5263"
  };
  const plume = { x: 17, y: -1, rows: [
    "........V........",
    ".......VVV.......",
    ".....VVVNVVV.....",
    "....VVVNNNVVV....",
    "...VVVQGGGQVVV...",
    "..VVVYYYYYGQVVV..",
    "..VVYYYYYYYGQVV..",
    ".VVQYYYdddYGGQVV.",
    ".VVYYYdWdddYGQVV.",
    ".VVYYbdddddbGQVV.",
    "VVQYYbdddddbGGQVV",
    "VVQYYbadddabGGQVV",
    "VVQYYaaaaaaaGGQVV",
    "VVQQYaaaaaaaGQQVV",
    "VVQQYaaaaaaaGQQV.",
    ".VVQGbaaaaabGQVV.",
    ".VVQQGaaaaaGQQVV.",
    ".VVQQQGaaaGQQQVV.",
    ".VVNQQQGGGQQQVVV.",
    ".VVNNQQQQQQQUVVV.",
    ".VVVNUQQQQQUUVV..",
    "..VVXUUXLXUUXVV..",
    "..VVNXUUXUUXVVV..",
    "..VVNNXULUXUVVV..",
    "..VVNNXULUXUVVV..",
    "..VVVNUXLXUNVV...",
    "..VVVNUUXUUNVV...",
    "...VVNNULUUVVV...",
    "...VVNNULUNVVV...",
    "...VVVNULUNVVV...",
    "...VVVNULUNVV....",
    "...VVVNNLUNVV....",
    "...VVVNNLNNVV....",
    "....VVNNLNVVV....",
    "....VVVNLNVV.....",
    "....VVVNLNVV.....",
    "....VVVNLNVV.....",
    "....VVVNNNVV.....",
    ".....VVVNVVV.....",
    ".....VVVNVV......",
    "......VVNVV......",
    "......VVVVV......",
    "......VVVVV......",
    ".......VVV.......",
    ".......VVV.......",
    "........V........"
  ] };
  const bird = { x: 10, y: 10, rows: [
    "........................K...................",
    ".......................KXK..................",
    "......................KXXZK..K..............",
    "...................K..KXXZK.KXK.............",
    "..................KXK.KZZQKKXXZK............",
    ".................KXXZK.KQK.KXXZK............",
    ".................KXXZK.KQK.KZZQK............",
    ".................KZZQKKKQKKQKQK.............",
    "..................KQKQQKQKQKbKKK............",
    "...................KKKKKKQKccbbaK...........",
    "...................KcccKQKcccbbCaK..........",
    "..................KcccccKccccCCCCCK.........",
    ".................KbcccccccccCCCCCCCK........",
    ".................KccccccccCCKKKCCCCK........",
    ".................KcccccCCCCKKWWKCCCK........",
    ".................KbCCCCCCCCKKWWKCCCK........",
    "................KbbcCCCCCCCKKKKKCYYaKK......",
    ".................KbbbCCCCCCKBBBKCYYYYYK.....",
    ".................KbbbbCCCCCCKKKCCYYYYYYKK...",
    ".................KabbbbCCCCCCCCCOYYYYYYYYK..",
    ".................KaabbWWWCCCCCWWOOOOOYYYYYK.",
    "................KKKaaaaaaWWWWWaaaOOOOOOOOOOK",
    ".............KKKccccaaaaaaaaaaaaaKKOOOOOKKK.",
    "..........KKKKQQKKKKcaaaaaaaaaaaK..KKKKK....",
    ".......KKKUUUUUUUUNQKKbaaaaaaabbaK..........",
    "......KUUUUUUUUUUUUNNQKccXccccbbaK..........",
    "....KKUUUUUULLLUUUUUNQKccXcccccbbK..........",
    "...KUUUULLLLUUUUUUUUNXQKccXccccbbaK.........",
    "..KUUULLUUUUUUUUUUVNXNQKccXccccbbbaK........",
    ".KUULLUUUUUUUUUUUVUXNQQKccXcccccbbaK........",
    ".KULUUUUUUUUUUUVVUNXNQQKccXcccccbbbK........",
    "KUUUUUUUUUUUUUVUUNXNQQQKccXccccccbbaK.......",
    "KUUUUUUUUUUUVVUNNXNNQQQKccXccccccbaK........",
    "KNUUUUUUVVVVUUNXXNQQQQKbccccccccbaaK........",
    ".KNUUVVVUUUNNXXNNQQQQKabcccccccbaaaK........",
    ".KNNNNNNNNNXXNNQQQQQKaabcccccbbaaaK.........",
    "..KQNNNNNNNNNQQQQQQKaaaaaaaaaaaaaQK.........",
    "..KQQQQQQQQQQQQQQKKaaaaaaaaaaaaaaQK.........",
    "...KKQQQQQQQQQQKKaaaaaaaaaaaaaaQQQK.........",
    ".....KKKKQQKKKKaaaaaaaaaaaaaaaQQQK..........",
    ".........KKKKQQQaaaaaaaaaaaQQQQQK...........",
    ".............KKQQQQQQQQQQQQQQQQKK...........",
    "..............KKKKQQQQQQQQQQQKKOOK..........",
    "..............KOGOKKKKKKKKKKKOOOK...........",
    "..............KOGOGGGGK......KKK............",
    "...............KOOOOOOOK....................",
    "................KKKOOOK.....................",
    "...................KKK......................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 12, 1, 1);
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
    const k=(t+29)%60;
    const spread=Math.min(1,k/19,(60-k)/17);
    for(const i of [-3,3,-2,2,-1,1,0]){
      const angle=i*(.045+.245*spread);
      const dx=-Math.round(i*spread),dy=Math.round(i*i*.55);
      turn(plume,25,43,angle*180/Math.PI,dx,dy,true);
      const lit=k-(i+3)*3-19;
      if(lit>=0&&lit<7){
        const x=25+Math.round(33*Math.sin(angle))+dx;
        const y=43-Math.round(33*Math.cos(angle))+dy;
        star(x,y,lit<2||lit>4?1:3,"Y");
      }
    }
    paint(bird);
    return canvas;
  };
})();
return peacock_iso;
},
function(){
const mortar_iso = (() => {
  // 薬草のすり鉢　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", O: "#ca7026", H: "#733828",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55",
    T: "#ea9647", I: "#ffdf9e", J: "#aa5128"
  };
  const back = { x: -1, y: 2, rows: [
    "....................K................................",
    "...................KVK...............................",
    "..................KVVVK..............................",
    ".................KVVVVVK.............................",
    ".................KVVNVVK.............................",
    "................KVVVNNVVK............................",
    "...............KVVVNLNVVVK...........................",
    "...............KVVVNLNNVVVK..........................",
    "..KKK..........KVVNNLNNNVVK..........................",
    ".KVVVKKKK.....KVVVNNLNNNNVVK.........................",
    ".KVVVVVVVKKKK.KVVNNNNLNNNVVK.........................",
    ".KVVUUUUVVVVVKKVVNNNNLNNNNVK.........................",
    "..KVULUUUUUUVVVVNNNNNLNNNNVK.........................",
    "..KVUULUUUUUUVVVVNNNNLNNNNVKKKKKKKKK.................",
    "..KVVUULUUUUUUUVVVNNNLNNNVVKWWWWWWWWKKKKK............",
    "..KVVUUULLUUUUUUVVNNNLNNNVVKWWWWWWWWWWWWWKKK.........",
    "..KVVUUUUULUUUUUNVVNNLNNNVVKSSSSSSWWWWWWWWWWKK.......",
    "..KVVUUUNNULUUNNUUVVNLNNVVVKKKKKKSSSSSSWWWWWWWKK.....",
    "...KVVUUUUNNLNUUUUVVNLNNVVVVVVVVVKSSSSSSSSWWWWWWK....",
    "...KVVVUUUUUULUUUUUVVNNVVVVVVVVVVKSSSSSSSSSSSWWWWK...",
    "..KKVVVVUUUUUULLUUUVVVNVVVVLLLLLVKBBBBBBSSSSSSWWWWK..",
    ".KWWKVVVUUUUUUUULUUUVVVVVVLLLLLVKBBBBBBBBBBSSSSWWWWK.",
    "KWWWWKVVVUUUUUUUULUUVVVVVLLLLLVVKBBBBBBBBBBBBSSSWWWWK",
    "KWWWSSKVVVUUUUUUUULUUVVVLLULLVVKBBBBBBBBBBBBBBBSSWWWK",
    "KWWWSSSKKVVVUUUUUULUVVLLUULLVVKNNNNNBBBBBBBBBBBBSWWWK",
    "KWWWSSSBBKVVVVVVUUUVVLUULLVVVKNNNNNNNNNNNBBBBBBBSWWWK",
    "KWWWWSSBBBKKKVVVVVVVUULLLVVVKUUUUUUNNNNNNNNBBBBBWWWWK",
    "KCWWWWSBVNNNNKKKKVUULLLLVVVKNNNNNNNNNNNNNNNNVBBBWWWCK",
    "KACWWWWVNNNNNNNKVVLLLVVVVVKNNNNNNNNNNNNNNNNNNVBBWWCBK",
    "KACCWWWVVNNNNNNNKKKKVVVVVKNNNNNNNNNNNNNNNNNNVVBWWCCBK",
    "KAACCWWVVVNNNNNNNNNNKKKKKNNNNNNNNNNNNNNNNNNVVVWWCCBBK",
    "KSAACCCWVVVVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVVVVWCCSBBBK",
    "KSAACCCCCWVVVVVVVNNNNNNNNNNNNNNNNNNNVVVVVVVWCCCSSBBBK",
    ".KSACCCCCCCCVVVVVVVVVVVVVVVVVVVVVVVVVVVVVCCCCSSSSBBK.",
    ".KSSSCCCCCCCCCCCCVVVVVVVVVVVVVVVVVVVCCCCCCASSSSSBBBK.",
    "..KSSACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAASSSSBBBK..",
    "...KKAAACCCCCCCCCCCCCCCCCCCCCCCCCCAAAAAAAAASSBBBKK...",
    ".....KAAAAACCCCCCCCCCCCCCCCCCCCCCCAAAAAAAABBBBBK.....",
    "......KKAAAAAACCCCCCCCCCCCCCCCCCCCAAAAASSSBBBKK......",
    "........KKKAAAAAAAAACCCCCCCCCCCCCASSSSSSSSKKK........",
    "...........KKKAAAAAAAAAAAAAAAAAAAASSSSSKKK...........",
    "..............KKKKKKAAAAAAAAAAAAAKKKKKK..............",
    "....................KKKKKKKKKKKKK...................."
  ] };
  const pestle = { x: 18, y: -1, rows: [
    ".......................KK.........",
    ".....................KKTHKKK......",
    "....................KTTTTTTHK.....",
    "...................KHIIIOOTTTK....",
    "...................KHTOOIIOOTTK...",
    "...................KHTTOOOIIOTTK..",
    "..................KOHTTOOOOOIOTTK.",
    ".................KOTHHTTOOOOOOTTHK",
    ".................KOTTHHTTOOOOOOTHK",
    "................KOTTTTHHTTTOOOTTHK",
    "...............KOTTITTTHHHTTTTTTHK",
    "..............KOTTITTTTTHHHHHTHHHK",
    ".............KOTTITTTTTTOHHHHHHHK.",
    "............KOTTITTTTTTOOOJJHHKK..",
    "............KOTTITTTTTOOOJJHHK....",
    "...........KOTTITTTTTOOOJJHHK.....",
    "..........KOTTITTTTTTOOJJHHK......",
    ".........KOTTITTTTTTOOJJHHK.......",
    "........KOTTITTTTTTOOOJJHK........",
    "........KOTITTTTTTOOOJJHK.........",
    ".......KOTITTTTTTOOOJJHHK.........",
    "......KOTTITTTTTTOOJJHHK..........",
    ".....KOTTITTTTTTOOJJHHK...........",
    "....KOTTITTTTTTOOOJJHK............",
    "...KOTTITTTTTTOOOJJHK.............",
    "...KOTTTTTTTTOOOJJHHK.............",
    "..KOTTTTTTTTOOOJJHHK..............",
    ".KOTTTTTTTTTOOJJHHK...............",
    ".KOTTTTTTTTOOJJHHK................",
    "KHOTTTTTTTOOOJJHK.................",
    "KHOOTTTTTOOOJJHK..................",
    "KHOOOTTTOOOJJHHK..................",
    ".KHOOOOOOOJJHHK...................",
    ".KHHOOOOOJJHHK....................",
    "..KHHJJJJJHHK.....................",
    "...KHHHHHHHK......................",
    "....KKHHHKK.......................",
    "......KKK........................."
  ] };
  const bowl = { x: -1, y: 26, rows: [
    ".KKK.............................................KKK.",
    "KWWWK...........................................KWWWK",
    "KWWWWK.........................................KWWWWK",
    "KWWWWWK.......................................KWWWWWK",
    "KCWWWWWK.....................................KWWWWWCK",
    "KSCWWWWWKK.................................KKWWWWWCSK",
    "KCSCWWWWWWKKK...........................KKKWWWWWWCSBK",
    "KCCSCWWWWWWWWKKKKK.................KKKKKWWWWWWWWCSBBK",
    ".KCCSCCWWWWWWWWWWWKKKKKKKKKKKKKKKKKWWWWWWWWWWWCCSBBK.",
    ".KCCCSSCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCSSBBBK.",
    ".KCCCWWSSCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCSSSBBBBK.",
    "..KCCCWWWSSSSCCCCCWWWWWWWWWWWWWWWWWCCCCCSSSSSSSBBBK..",
    "..KCCCWWWWWWSSSSSCCCCCCCCCCCCCCCCCCCSSSSSAASSSSBBBK..",
    "...KCCWCWWWWWWWWWSSSSSSSSSSSSSSSSSSSCCCAAAASSSBBBK...",
    "...KCCWWCWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCAAAASSSBABK...",
    "....KCCWCWWWWWWWWWWWWWWWWWWWWWWWWCCCCCAAAAASSSABK....",
    ".....KCWWCWWWWWWWWWWWWWWWWWWWWWWWCCCCCAAAASSSBAK.....",
    ".....KCCWWCWWWWWWWWWWWWWWWWWWWWWWCCCCCAAAASSSABK.....",
    "......KCCWCWWWWWWWWWWWWWWWWWWWWWCCCCCCAAASSSBAK......",
    ".......KCWWCCWWWWWWWWWWWWWWWWWWWCCCCCAAAASSSAK.......",
    "........KCWWWCCWWWWWWWWWWWWWWWWWCCCCCAAAASAAK........",
    ".........KWWWWWCCWWWWWWWWWWWWWWWCCCCCAAAAABK.........",
    "..........KWWWWWWWWWWWWWWWWWWWWWCCCCAAAASBK..........",
    "..........KCWWWWWWWWWWWWWWWWWWWWCCCCAAASSCK..........",
    "..........KACWWWWWWWWWWWWWWWWWWCCCCAAASSCBK..........",
    "..........KAACCCWWWWWWWWWWWWWWWCCCCAABBSBBK..........",
    "..........KAACCCCCWWWWWWWWWWWWWCAAASSBSSBBK..........",
    "..........KSACCCCSSWWWWWWWCCCCCAASSSSSSSBBK..........",
    "..........KSSACCCCCSSSSWWWCCSSSSSAAASSSBBBK..........",
    "...........KSAAACCCCCCCSSSSSCCCAAAAASBBBBK...........",
    "............KKAAAAAAACCCCCCCCCCASSSSBBBKK............",
    "..............KKAAAAAAAAAAAAAAASSSSSBKK..............",
    "................KKKKKAAAAAAAAAASKKKKK................",
    ".....................KKKKKKKKKKK....................."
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
    const a=t*Math.PI/18;
    paint(back);
    turn(pestle,25,29,.22*Math.cos(a)*180/Math.PI,Math.round(4*Math.cos(a)),Math.round(2*Math.sin(a)),true);
    paint(bowl);
    for(let i=0;i<4;i++){
      const u=((t+i*5)%18)/18;
      if(u<.85)disc(i%2?"L":"U",Math.round(21+(i-1)*(2+9*u)),Math.round(29-(9+i*2)*Math.sin(u*Math.PI)),1);
    }
    return canvas;
  };
})();
return mortar_iso;
},
function(){
const mysterydoor_iso = (() => {
  // 隠し扉　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", a: "#202e63", c: "#258ee8",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55",
    d: "#64ceff", n: "#bcf4ff"
  };
  const cave = { x: 1, y: 2, rows: [
    "...........................................DD",
    ".........................................DDDD",
    "......................................DDDDDDD",
    "....................................DDDDDDDDD",
    "..................................DDDDDDDDDDD",
    "...............................DDDDDDDDDDDDDD",
    ".............................DDDDDDDDDDDDDDDD",
    "...........................DDDDDDDDDKBDDDDDDD",
    "........................DDDDDDDDDDKKBBDDDDDDD",
    "......................DDDDDDDDDKKKKBBBDDDDDDD",
    "....................DDDDDDDDDKKKKKBBBBDDDDDDD",
    ".................DDDDDDDDDDKKKKKKKBBBBDDDDDDD",
    "...............DDDDDDDDDKKKKKKKKBBBBBBDDDDDDD",
    ".............DDDDDDDDDKKKKKKKKKBBBBBBBDDDDDDD",
    "..........DDDDDDDDDDKKKKKKKKKKKBBBBBBBDDDDDDD",
    "........DDDDDDDDDKKKKKKKKKKKKKKBBBBBBBDDDDDDD",
    "......DDDDDDDDDKKKKKKKKKKKKKKKKBBBBBBBDDDDDDD",
    "...DDDDDDDDDDKKKKKKKKKKKKKKKKKKBBBBBBBDDDDDDD",
    ".DDDDDDDDDKKKKKKKKKKKKKKKKKKKKKBBBBBBBDDDDDDD",
    "DDDDDDDDKKKKKKKKKKKKKKKKKKKKKKKBBBBBBBDDDDDDD",
    "DDDDDDDKKKKKKKKKKKKKKKKKKKKKKKKBBBBBBBDDDDDDD",
    "DDDDDDDKKKKKKKKKKKKKKKKKKKKKKKKBBBBBBBDDDDDDD",
    "DDDDDDDKKKKKKKKKKKKKKKKKKKKKKKKBBBBBBBDDDDDDD",
    "DDDDDDDKKKKKKKKKKKKKKKKKKKKYKKKBBBBBBBDDDDDDD",
    "DDDDDDDKKKKKKKKKKKKKKKKKYYYGOKKBBBBBBBDDDDDDD",
    "DDDDDDDKKKKKKKKKKKKKKKYYGGGOOHKBBBBBBBDDDDDDD",
    "DDDDDDDKKKKKKKKKKKKKYYGGOOOOOYKBBBBBBBDDDDDDD",
    "DDDDDDDKKKKKKKKKKKYYGGOOOOOYYGOBBBBBBBDDDDDDD",
    "DDDDDDDKKKKKKKKKKKGGOOOOYYYGGOOHBBBBBBDDDDDDD",
    "DDDDDDDKKKKKKKKKKKOOOOYYGGGOOOOYBBBBBBDDDDDDD",
    "DDDDDDDKKKKKKKKKKHOOYYGGOOOOOYYGOBBBBBDDDDDDD",
    "DDDDDDDKKKKKKKKKKYYYGGOOOOOYYGGOOBBBBBDDDDDDD",
    "DDDDDDDKKKKKKKKKYGGGOOOOYYYGGOOOOHBBBBDDDDDDD",
    "DDDDDDDKKKKKKKKKGOOOOOYYGGGOOOOYYYOBBBDDDDDDD",
    "DDDDDDDKKKKKKKKKOOOOYYGGOOOOOYYGGGOBBBDDDDDDD",
    "DDDDDDDKKKKKKKKHOYYYGGOOOOOYYGGOOOOHBBDDDDDDD",
    "DDDDDDDKKKKKKKKYYGGGOOOOYYYGGOOOOOYYOBDDDDD..",
    "DDDDDDDKKKKKKKYGGOOOOOYYGGGOOOOYYYGGOBDDD....",
    "DDDDDDDKKKKKKKGOOOOOYYGGOOOOOYYGGGOOOH.......",
    "DDDDDDDKKKKKKKOOOYYYGGOOOOOYYGGOOOOOHH.......",
    "DDDDDDDKKKKKKHOYYGGGOOOOYYYGGOOOOOHH.........",
    "DDDDDDDKKKKKKYYGGOOOOOYYGGGOOOOHHH...........",
    "DDDDDDDKKKKKYGGOOOOOYYGGOOOOOHH..............",
    "DDDDDDDKKKKKGOOOOYYYGGOOOOOHH................",
    "DDDDDDDKKKKKOOOYYGGGOOOOHHH..................",
    "DDDDDDDKKKKHOYYGGOOOOOHH.....................",
    "DDDDDDDKKKYYYGGOOOOOHH.......................",
    "DDDDDDDKKKGGGOOOOHHH.........................",
    "DDDDDDDKKKOOOOOHH............................",
    "DDDDDDDKKKOOOHH..............................",
    "DDDDDDDKKHHHH................................",
    "DDDDDDDK.H...................................",
    "DDDDDD.......................................",
    "DDD..........................................",
    "D............................................"
  ] };
  const wall = { x: 10, y: 7, rows: [
    "DDDDDDDDDDDDDDDDDDDDDDDDDDDD",
    "AAAAAABDAAAAADDABDAAAAAAAABD",
    "SSSSSBBDSSSSSDDBBDSSSSSSSBBD",
    "SSSSSBBDSSSSSDDBBDSSSSSSSBBD",
    "SSSSBSBDSSSSSDDSBDSSSSSSBSBD",
    "BBBBBBBDBBBBBDDBBDBBBBBBBBBD",
    "DDDDDDDDDDDDDDDDDDDDDDDDDDDD",
    "AAABDAAAAAAAADDAAAAAAAABDAAA",
    "SSBBDSSSSSSSBDDSSSSSSSBBDSSS",
    "SSBBDSSSSSSSBDDSSSSSSSBBDSSS",
    "SBSBDSSSSSSBSDDSSSSSSBSBDSSS",
    "BBBBDBBBBBBBBDDBBBBBBBBBDBBB",
    "DDDDDDDDDDDDDDDDDDDDDDDDDDDD",
    "AAAAAABDAAAAADDABDAAAAAAAABD",
    "SSSSSBBDSSSSSDDBBDSSSSSSSBBD",
    "SSSSSBBDSSSSSDDBBDSSSSSSSBBD",
    "SSSSBSBDSSSSSDDSBDSSSSSSBSBD",
    "BBBBBBBDBBBBBDDBBDBBBBBBBBBD",
    "DDDDDDDDDDDDDDDDDDDDDDDDDDDD",
    "AAABDAAAAAAAADDAAAAAAAABDAAA",
    "SSBBDSSSSSSSBDDSSSSSSSBBDSSS",
    "SSBBDSSSSSSSBDDSSSSSSSBBDSSS",
    "SBSBDSSSSSSBSDDSSSSSSBSBDSSS",
    "BBBBDBBBBBBBBDDBBBBBBBBBDBBB",
    "DDDDDDDDDDDDDDDDDDDDDDDDDDDD",
    "AAAAAABDAAAAADDABDAAAAAAAABD",
    "SSSSSBBDSSSSSDDBBDSSSSSSSBBD",
    "SSSSSBBDSSSSSDDBBDSSSSSSSBBD",
    "SSSSBSBDSSSSSDDSBDSSSSSSBSBD",
    "BBBBBBBDBBBBBDDBBDBBBBBBBBBD",
    "DDDDDDDDDDDDDDDDDDDDDDDDDDDD"
  ] };
  const arch = { x: -7, y: -4, rows: [
    "................................................KK........",
    "..............................................KKVVVK......",
    "............................................KKWVVUVVVK....",
    ".........................................KKKWWAVVVUUVVV...",
    ".......................................KKWWWAAAVVVVVUUVV..",
    ".....................................KKWWAAAAAAAVVVNNNNVV.",
    "..................................KKKWWAAAAAAAAAAVNLNNNNV.",
    "................................KKWWWAAAAAAAAAAAAVNNLNNNV.",
    "..............................KKWWAAAAAAAAAAAAAAAVNNNLNNNV",
    "...........................KKKWWAAAAAAAAAAAAAASSSSVNNNLNNV",
    ".........................KKWWWAAAAAAAAAAAAAASSSSSSVNNNNLNV",
    "......................KKKWWAAAAAAAAAAAADAASSSSSSSVVVNNNNV.",
    "....................KKWWWAAAAAAAAAAAAABDSSSSSSSSVNNNNUVV..",
    "..................KKVVVVAAAAAAAAAAADASBDSSSSSSSVNNNNLNVV..",
    "...............KKKWVNNNNVAAAAAAADDDBSSBDSSSSSSBVNNNLNNVV..",
    ".......VVVVVVVKWWWVNNNNLNVAAAADDAAABSBBDSSSSBBVNNNLNNNVV..",
    "..VVVVVNNNNNNNVVAAVNNNLNNVVDDDAASSSBSBBDSSBBBDVNNLNNNVVK..",
    ".VNNNNNNNNNUNNNNVVNNNLNNNVVDAASSSSSBSSBDBBBBBDVNLNNNNVBK..",
    "VVUUUUNNNNLNLNNNNNNNLNNNVVVASSSSSSSBBBBKDBBBBDSVNNNNVDDK..",
    "VVNNNNNNNLNNNLNNNUNLNNNNVVSSSSSSSSBBBKKKDBBBBDSSVVVVDABK..",
    "VVVVVNNNLNNNNNLNNNNNNNNVVDSSSSSSSSBBK..KDBBBBDBBBDDAASBK..",
    ".VVVVNNLNNNVNNNLNNNVVVVVSDSSSSSSSBSBK..KDBBBBDDDDAASSSBK..",
    ".KVVVNLNNNNVNNNNLNVVVVBDSDSSSSSSBBBK...KDBBBBDAAASSSSBBK..",
    ".KDBBVNNNNVVVNNNNVVVVBBDSDSSSSBBKKK....KDBBBBDSSSSSSSBBK..",
    ".KDBBBVVVVNVSVVVVVVSSSBDBDSSBBKK.......KDBBBBDSSSSSSSSBK..",
    ".KDBBBBDVVNVVSSSSSSSBBBKKDBBKK.........KDBBBBDSSSSSSBBBK..",
    ".KDBBBBVNNNNVSSSSSBBBKK..KKK...........KDBBBBDSSSSSBBDDK..",
    ".KDBBBVNNNNLNVSSBBKKK..................KDBBBBDSSSBBDDABK..",
    ".KDBBBVNNNLNNVBBBK.....................KDBBBBDBBBDDAASBK..",
    ".KDBBVNNNLNNNVSSBK.....................KDBBBBDDDDAASSSBK..",
    ".KDBBVNNLNNNVSSSBK.....................KDBBBBDAAASSSSBBK..",
    ".KDSBVNLNNNNVSSBBK.....................KDBBBBDSSSSSSSBBK..",
    ".KDBSVVNNNNVSSSBBK.....................KDBBBBDSSSSSSSSBK..",
    ".KDBVNNNNVVSSSBSBK.....................KDBBBBDSSSSSSBBBK..",
    ".KDVNLNNNNVBSSBBDK.....................KDBBBBDSSSSSBBDDK..",
    ".KDVNNLNNNVBBBDDBK.....................KDBBBBDSSSBBBDABK..",
    ".KDVNNNLNNNVDDAABK.....................KDBBBBDBBBDDBASBK..",
    ".KDBVNNNLNNVAASSBK.....................KDBBBBDDDDAASSSBK..",
    ".KDBVNNNNLNVSSSSBK.....................KDBBBBDAAASBSSBBK..",
    ".KDBBVNNNNVSSSSBBK.....................KDBBBBDSSSSBSSBBK..",
    ".KDBBVVNVVSSSSSBBK.....................KDBBBBDSSSBSSSSBK..",
    ".KDBBVVNVVSSSSBSBK.....................KDBBBBDSSBSSSBBBK..",
    ".KDBBVVVVVSSSSBBDK.....................KDBBBBDBBSSSBBKK...",
    ".KDBBBVVVSSBBBDDBK......................KBBBBDSSSBBKK.....",
    ".KDBBBBVSBBDDDAABK.......................KKBBDBBBKK.......",
    ".KDBBBBDBDDAAASSBK.........................KKDKKK.........",
    ".KDSBBBDDAASSSSSBK...........................K............",
    ".KDBSBBDASSSSSSBBK........................................",
    ".KDBBSBDSSSSSSSBBK........................................",
    ".KDBBBSDSSSSSSBSBK........................................",
    ".KDBBBBDSSSSSSBBDK........................................",
    ".KDBBBBDSSSBBBDDBK........................................",
    ".KDBBBBDSBBDDDAABK........................................",
    ".KDBBBBDBDDAAASSBK........................................",
    ".KDBBBBDDAASSSSSBK........................................",
    ".KDBBBBDASSSSSSBBK........................................",
    ".KDBBBBDSSSSSSSBBK........................................",
    ".KDBBBBDSSSSSSBSBK........................................",
    ".KDBBBBDSSSSSSBBK.........................................",
    "..KBBBBDSSSBBBKK..........................................",
    "...KKBBDSBBKKK............................................",
    ".....KKDBKK...............................................",
    ".......KK................................................."
  ] };
  const switchGem = { x: 36, y: 11, rows: [
    ".......K.......",
    "......KaK......",
    ".....KanaK.....",
    ".....KdnnaK....",
    "....KadnnnaK...",
    "...KaWWnnnnaK..",
    "...KdWdnnnnnaK.",
    "..KddddnnnnccaK",
    ".KaddddnncccaK.",
    ".KddddddcccaaK.",
    "KaaccccccccaK..",
    ".KaaccccccaK...",
    "..KaaacccaK....",
    "...KaaacaaK....",
    "....KKaaaK.....",
    "......KaK......",
    ".......K......."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 18, y + 12, 1, 1);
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
    const k=(t+34)%72;
    const slide=Math.round(14*Math.max(0,Math.min(1,(k-13)/16,(67-k)/16)));
    paint(cave);
    each(wall,(x,y,c)=>{
      const u=x+(x<24?-slide:slide);
      if(u>=10&&u<38)dot(u,y+Math.floor((48-u)*.43),c);
    });
    paint(arch);
    paint(switchGem,0,k>8&&k<64?2:0);
    if(k>8&&k<16)star(43,21,3,"n");
    if(k>=25&&k<49)star(24,26,1+Math.round(2*Math.sin((k-25)*Math.PI/24)),"Y");
    return canvas;
  };
})();
return mysterydoor_iso;
},
function(){
const profile_iso = (() => {
  // プロフィール編集　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", R: "#f43c49", P: "#ff8980",
    G: "#ffbf2f", Y: "#fff28a", O: "#ca7026", H: "#733828",
    b: "#2a56ae", a: "#202e63", c: "#258ee8", V: "#154336",
    N: "#206248", U: "#4db349", L: "#adec55", d: "#64ceff",
    I: "#ffdf9e", n: "#bcf4ff"
  };
  const user = { x: -4, y: -2, rows: [
    "....................KKKKKKKKKKKKK..................",
    "..................KKabbbbbbbbbbbbKKK...............",
    "................KKabbbbbbbddddddddbbKK.............",
    "..............KKabbbbbbddddccccccddddbKK...........",
    ".............KabbbbbbdddcdnnccccccccdddbK..........",
    "............KabbbbbddddnnndddddcccccccddbK.........",
    "...........KabbbbbdddnnddddddddddcccccccdbK........",
    "..........KabbbbbdddndddddbbbbbbbddccccccdbK.......",
    ".........KabbbbddddnddddbbWWWWWWCbddccccccdbK......",
    "........KabbbbbddnnddddbWWWWWWWWWCbddcccccddbK.....",
    ".......KabbbbbddndddddbWWWWWWWWWWWCbdccccccddbK....",
    "......KabbbbbddndddddbWWWWWWWWWWWWWCbdccccccdbK....",
    "......KabbbbddndddddbBWWWWWWWWWWWWWWCbdcccccddbK...",
    ".....KabbbbbdnddddddbWWWWWWWWWWWWWWWCbdccccccdbK...",
    "....KabbbbbddndddddbBWWWWWWWWWWWWWWWCCbccccccdbaK..",
    "....KabbbaddnddddddbBWWWWWWWWWWWWWWWCCbdcccccddbK..",
    "...KabbbbbddnddddddbSWWWWWWWWWWWWWWWCCbdccccccdbK..",
    "...KabbbabdnddddddbBSWWWWWWWWWWWWWWWCCbdccccccdbaK.",
    "..KabbbbbddnddddddbBSWWWWWWWWWWWWWWWCCbdccccccdbbK.",
    "..KabbbabdndddddddbBSWWWWWWWWWWWWWWWCCbdccccccddbK.",
    "..KabbbaddcdddddddbBSWWWWWWWWWWWWWWCCbddccccccddbK.",
    ".KabbbbbddcdddddddbBSSWWWWWWWWWWWWWCCbddccccccddbK.",
    ".KabbbabdccdddddddbBSSCWWWWWWWWWWWCCbdddccccccddbaK",
    ".KabbbabdccdddddddbBBSSCWWWWWWWWWCCCbddcccccccddbaK",
    ".KabbbabdcccdddddddbBSSSCWWWWWWCCCCbdddcccccccddbaK",
    ".KabbbbddcccdddddddbBBSSSCCCCCbbbCbddddcccccccddbaK",
    "KabbbbbddcccddddddddbBBSSbbbbbWWWbbbbdccccccccdbbaK",
    "KabbbabddccccddddddddbbbbWWWWWWWWWWWWbbcccccccdbbaK",
    "KabbbabddcccccddddddbbWWWWWWWWWWWWWWWWWbccccccdbaK.",
    "KabbbabddcccccdddddbWWWWWWWWWWWWWWWWWWWWbccccddbaK.",
    "KabbbabddccccccddbbWWWWWWWWWWWWWWWWWWWWWbccccddbaK.",
    "KabbbabddcccccccbWWWWWWWWWWWWWWWWWWWWWWWWbcccdbbaK.",
    ".KabbabbdccccccbWWWWWWWWWWWWWWWWWWWWWWWWWbccddbaaK.",
    ".KabbbbbdcccccbAWWWWWWWWWWWWWWWWWWWWWWWWCbccdbbaK..",
    ".KabbbbbdccccbAWWWWWWWWWWWWWWWWWWWWWWWWWCbccdbbaK..",
    ".KabbbabddccbBCWWWWWWWWWWWWWWWWWWWWWWWWCCbcddbaaK..",
    ".KabbbabbdccbAWWWWWWWWWWWWWWWWWWWWWWWWWCCbddbbaK...",
    "..KabbabbdcbBAWWWWWWWWWWWWWWWWWWWWWWWWCCCbdbbaaK...",
    "..KabbbabddbAACWWWWWWWWWWWWWWWWWWWWWCCCCbddbbaK....",
    "..KabbbabbbBAACWWWWWWWWWWWWWWWWWWWWCCCCbddbbaaK....",
    "...KabbabbbBBACCWWWWWWWWWWWWWWWWWCCCCCAbdbbbaK.....",
    "...KabbbabbbBACCCCWWWWWWWWWWWWCCCCCCCAbdbbbaK......",
    "....KabbabbbBBACCCCCCCWWWCCCCCCCCCCCAbddbbaaK......",
    "....KabbbabbbBBACCCCCCCCCCCCCCCCCCABbdbbbaaK.......",
    ".....KabbaabbbBBBACCCCCCCCCCCCCCAAbbdbbbaaK........",
    "......KabbaabbbbBBAAACCCCCCCAAAABbddbbbaaK.........",
    ".......KabbaabbbbBBBBAAAAAAAABBbbdbbbbaaK..........",
    "........KabbaabbbbbbBBBBBBBBbbbdbbbbbaaK...........",
    ".........KabbaabbbbbbbbbbbbbdbbbbbbaaaK............",
    "..........KKbbaaabbbbbbbbbbbbbbbbaaaKK.............",
    "............KKbbaaabbbbbbbbbbbbaaaaK...............",
    "..............KKbbaaaaaaaaaaaaaaKKK................",
    "................KKKbbaaaaaaaaKKK...................",
    "...................KKKKKKKKKK......................"
  ] };
  const pencil = { x: 23, y: 14, rows: [
    "........................KKKK.......",
    ".......................KRRRRK......",
    "......................KRRRPRRK.....",
    ".....................KRRRPPPRRK....",
    "....................KRRRPPPPPRRK...",
    ".................KKKRRPPPPPPPPRRK..",
    "................KBWBRPPPPPPPPRRRRK.",
    "................KBBWBPPPPPPPRRRRRRK",
    "................KCBBWBPPPPRRRRRRRRK",
    "...............KGYCBBWBPPRRRRRRRRRK",
    "..............KGYGYCBBWBRRRRRRRRRRK",
    ".............KGYGYGGCBBWBRRRRRRRRK.",
    "............KGYGYGGGGCBBWBRRRRRRK..",
    "...........KGYGYGGGGGGCBBWBRRRRK...",
    "..........KGYGYGGGGGGGOCBBWBRRK....",
    ".........KGYGYGGGGGGGOOOCBBWBK.....",
    "........KGYGYGGGGGGGOOOOOCBBBK.....",
    ".......KGYGYGGGGGGGOOOOOOHCBBK.....",
    "......KGYGYGGGGGGGOOOOOOHKKKK......",
    ".....KGYGYGGGGGGGOOOOOOHK..........",
    "....KGYGYGGGGGGGOOOOOOHK...........",
    "...KIYGYGGGGGGGOOOOOHHK............",
    "...KIIYGGGGGGGOOOOOHHK.............",
    "..KHIIIGGGGGGOOOOOHHK..............",
    "..KIIIIIGGGGOOOOOHHK...............",
    "..KIIIIIIIGOOOOOHHK................",
    "..KHIIIIIIIOOOOHKK.................",
    ".KHHHIIIIIIIOOHK...................",
    ".KHHHHHIIIIIIHK....................",
    ".KHHHHHHIIIHHK.....................",
    ".KHHHHIIHHHKK......................",
    "KHHHHHHKKKK........................",
    "KHHKKKK............................",
    ".KK................................"
  ] };
  const ok = { x: 23, y: 20, rows: [
    ".............................KKKKK...",
    "............................KNUNNNK..",
    "...........................KULLLUNNK.",
    "..........................KULLLLUNNK.",
    ".........................KULLLLLUNNVK",
    ".........................KULLLLUUNNVK",
    "........................KULLLLUUUNNVK",
    ".......................KULLLLLUUNNVVK",
    "......................KULLLLLUUNNVVK.",
    ".....................KULLLLLUUUNNVVK.",
    ".....................KULLLLUUUNNVVK..",
    "....................KULLLLUUUNNVVK...",
    "...................KULLLLLUUNNVVVK...",
    "..................KULLLLLUUNNVVVK....",
    "....KKKKK........KULLLLLUUUNNVVK.....",
    "...KNUNNNK......KULLLLLUUUNNVVK......",
    "..KULLLUNNK.....KULLLLUUUNNVVK.......",
    "..KULLLLUNNK...KULLLLUUUNNVVVK.......",
    ".KVULLLLLUNNKKKULLLLLUUNNVVVK........",
    ".KVUULLLLLUNNNULLLLLUUNNVVVK.........",
    "KVVUUULLLLLLUULLLLLUUUNNVVK..........",
    "KVVVUUULLLLLLULLLLUUUNNVVK...........",
    "KVVVVUUULLLLLLLLLUUUNNVVK............",
    ".KVVVVUUUULLLLLLLUUNNVVVK............",
    ".KVVVVVUUUULLLLLUUNNVVVK.............",
    "..KVVVVVNUUULLLUUUNNVVK..............",
    "...KVVVVVVUUUUUUUNNVVK...............",
    "....KVVVVVVUUUUUNNVVK................",
    ".....KVVVVVVNNNNNVVVK................",
    "......KKVVVVVVVVVVVK.................",
    "........KVVVVVVVVVK..................",
    ".........KVVVVVVVK...................",
    "..........KKVVVKK....................",
    "............KKK......................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 15, 1, 1);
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
    const k=(t+12)%60;
    paint(user,1,0);
    const length=Math.round(12*Math.min(1,Math.max(0,(k-9)/16)));
    if(k>9&&k<33){
      for(let j=0;j<length;j++)disc("a",17+j,45-Math.round(j*.6),1);
    }
    if(k>=4&&k<33)paint(pencil,length-8,(k<9?k-9:0)-Math.round(length*.6));
    if(k>=33&&k<56){
      paint(ok,-2,k<39?-Math.round(3*Math.sin((k-33)*Math.PI/6)):0);
      if(k>36&&k<45)star(46,23,2,"Y");
    }
    return canvas;
  };
})();
return profile_iso;
}
]);
