window.pixelBatch("1191-iso",[
function(){
const banknote_iso = (() => {
  // 紙幣　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#14212a", Y: "#dbffc5", V: "#0e4538", N: "#17794c",
    U: "#4fbb66", L: "#9aea8a"
  };
  const paper = { x: 0, y: 0, rows: [
    "........................U......................................",
    "......................UULUU....................................",
    "....................UULYYLLUU..................................",
    "..................UULYYVVVYLLUU................................",
    "................UULYYVUUUUUVYLLUU..............................",
    "..............UULYYLVUULYLUUVYYLLUU............................",
    "............UULYYLNNVULYYYLUVNNYYLLUU..........................",
    "..........UULYYLNNUUVUULYLUUVUUNNYYLLUU........................",
    "........UULYYLNNUULYYVUUUUUVLLNNNNNNNNNUU......................",
    "......UULYYLVVVULYYYYYYVVVLNNLLLLLVLLLLNNUU....................",
    "....UULYYLVUUUUUVYYYYYYYYNNLLVUUUUUUVVVLNNLUU..................",
    "..UULYYLNVUULYLUUVYYYYYYNLLLLLLLUUUUUNVVLNLLLUU................",
    "LULYYLNNUVULYYYLUVYYYYYNLLLLLLLLUUUUUUNVVLNLLLLUU..............",
    "VLLLLLLNNVUULYLUUVYYYYNLLLLLLLLLUUUUUUNNVLNNNLLLLUU............",
    "VVVLLLLLLNVUUUUUVLYYYNLLLLLLLLLUUUUUUNNNVLNUUNNLLLLUU..........",
    ".VVVVLLLLLLNVVVLLLLLYNLLLLLLLUUUUUUUUNNVLNLLLUUNNLLLLUU........",
    "...VVVVLLLLLLNNUULLLNLVUUUUUUUUUUUUNNNVVLNLLLLLUVVVLLLLUU......",
    ".....VVVVLLLLLLNNUULNLVNUUUUUUUUUUNNNNVLNYLLLLVUUUUUVLLLLUU....",
    ".......VVVVLLLLLLNNUNLVVNUUUUUUNNNNNVVLNYYYYLVUULYLUUVNLLLLUU..",
    ".........VVVVLLLLLLNNNLVVNNNNNNNNNVVLLNYYYYLLVULYYYLUVUNNLLLLUL",
    "...........VVVVLLLLLLNNLVVVNNNNVVVLLNNYYYLLLLVUULYLUUVNNLLLLLLV",
    ".............VVVVLLLLLNNLLLLVLLLLLNNYYYLLLLLLLVUUUUUVNLLLLLLVVV",
    "...............VVVVLLLLLNNNNNNNNNLYYYVVVLLLLLLLLVVVNLLLLLLVVVV.",
    ".................VVVVLLLLLLNNUULLLLVUUUUUVLLLLUUNNLLLLLLVVVV...",
    "...................VVVVLLLLLLNNUULVUULYLUUVLUUNNLLLLLLVVVV.....",
    ".....................VVVVLLLLLLNNUVULYYYLUVUNNLLLLLLVVVV.......",
    ".......................VVVVLLLLLLNVUULYLUUVNLLLLLLVVVV.........",
    ".........................VVVVLLLLLLVUUUUUVLLLLLLVVVV...........",
    "...........................VVVVLLLLLLVVVLLLLLLVVVV.............",
    ".............................VVVVLLLLLLLLLLLVVVV...............",
    "...............................VVVVLLLLLLLVVVV.................",
    ".................................VVVVLLLVVVV...................",
    "...................................VVVVVVV.....................",
    ".....................................VVV......................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 24, 1, 1);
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
    const t = frame % 48;
    for(const edge of [true,false])each(paper,(x,y,c)=>{
      const phase=(t*2.5-Math.floor((x+1)/2)*1.72)/49;
      const dy=phase>0&&phase<1?Math.round(2.4*Math.sin(phase*Math.PI*2)):0;
      if(edge)disc("K",x,y+dy,1);
      else dot(x,y+dy,c);
    });
    return canvas;
  };
})();
return banknote_iso;
},
function(){
const coinpurse_iso = (() => {
  // がま口財布　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9", R: "#f33246",
    E: "#b71332", M: "#7b1133", P: "#ff7881"
  };
  const purse = { x: -29, y: 7, rows: [
    "......................KKKKKKKKKKKKKKK......................",
    "...................KKKMMMMMMMMMMMMMMMKKK...................",
    ".................KKMMMMMMMMMMMMMMMMMMMMMKK.................",
    "...............KKMMMMMMMMMMMMMMMMMMMMMMMMMKK...............",
    "..............KMMMMMEEEEEEEEEEEEEEEEEMMMMMMMK..............",
    ".............KMMMEEEEEEEEEEEEEEEEEEEEEEEMMMMMK.............",
    "............KMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMMK............",
    "...........KEEEEEEEEEEEERRRRRRRRREEEEEEEEEEEEMMK...........",
    ".........KKEEEEEEEERRRREEEEERRRRRRRRRREEEEEEEEMMK..........",
    "........KEEEEEEERRRRRRREEEEERRRRRPPRRRRRREEEEEEEMK.........",
    ".......KEEEEEERRRRRRPPPEEEEPPPPPPPPPPPRRRRREEMEEEMK........",
    "......KEEEEERRRRRRPPPPPPEEEPPPPPPPPPPPPPRRRRRMMEEEMK.......",
    ".....KEEEEERRRRRRPPWWPPPEEEPPPPPPPPPPPPPPRRERMMEEEEMK......",
    "....KEEEEERRRRRPPWWWWPPPEEEPPPPPPPPPPPPPPPREEMMMEEEEMK.....",
    "...KEEEEERRRERPPWWWWWPPPEEPPPPPPPPPPPPPPPPREEEMMMEEEEMK....",
    "...KEEEERRRPEEEWWWWWPPPPEEPPPPPPPPPPPPPPPPPEEEMMMEEEEMMK...",
    "..KEEEERRRPEEEWWWWWPPPPPEEPPPPPPPPPPPPPPPPPEEEEMMMEEEEMMK..",
    "..KEEEERRPPEEEWWWWPPPPPEEPPPPRRPPPPPPPPPPPREEEEEMMEEEEMMK..",
    ".KEEEERRPPPEEEWWEPPPPPPEEPPPPRRRRPPPPPPPPRREEEEMMMMEEEEMMK.",
    ".KEEEERPPPEEEEEEEPPPPPPEPPPPRRRRRRRRPPRRRREEEERMMMMEEEEMMK.",
    "KMEEEEPPPPEEEEEEPPPPPPPPPPRRRRRRRRRRRRRRRREEERRRMMMEEEEMMMK",
    "KMEEERPPPPPEEEEEPPPPPPPPPRRRRRRRRRRRRRRRREERRRRRMMMREEEMMMK",
    "KMEEEPPPPPPREEEEPPPPPPPRRRRRRRRRRRRRRRRRRERRRRRRRMMREEEMMMK",
    "KMEERPPPPPRREEEEEPPPRRRRRRRRRRRRRRRRRRRRERRRRRRRRMMREEEMMMK",
    "KMEEPPPPPRRRREEEEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMEEEEMMMK",
    "KMERPPWWRRRRRRREEEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMREEEMMMK",
    "KMERPWWWRRRRRRRRRREERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEMMMK",
    "KMERPWWRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREMMMMK",
    "KMERRRRRRRRRRRRRPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRERRREEMMMK",
    "KMERRRRRRRRRRRPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREERRRREMMMK",
    "KMEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEERREREMMMK",
    "KMEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEERRREEMMMK",
    "KMEEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEREREEMMMK",
    "KMEEEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEERREEEMMMK",
    "KMMEEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEEEEMMMK",
    "KMMEEEEERRRRRRRRRRRRRMRRRRRRRRRRRRRRRRRRRRRRRREEEEEEEEMMMMK",
    ".KMMEEEEERRRRRRRRRRRMMRRRRRRRRRRRRRRRRRRRRREEEEEEEEEEEMMMK.",
    ".KMMMEEERREERRRRRRRMMEEERRRRRRRRREEEEEEEEMEEEEEEMEEEEMMMMK.",
    "..KMMMEEEERRREEERRMMMEEEEEEEEEEEEEEEEEEEMMMEEEEMMEEEMMMMK..",
    "...KMMMMEEEEERRREMMMEEEEEEEEEEEEEEEEEEEMMMMMMEMMMEMMMMMK...",
    "....KMMMMMEEEEEMMMMMEEEEEEEEEEEEEEEEEMMMMMMMMMMMMMMMMMMK...",
    ".....KMMMMMMMMMMMMEEEEMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKK....",
    "......KKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK......",
    "........KMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKK.......",
    ".........KKKKKKMMMMMKKKKKKKKKKKKKKKKKKMMMMMMMMMKKK.........",
    "...............KKKKK..................KKKKKKKKK............"
  ] };
  const inside = { x: -18, y: 6, rows: [
    "............DDDDDDDDDDDDD............",
    ".......DDDDDDDDDDDDDDDDDDDDDDD.......",
    ".....DDDDDDDDDDKKKKKKKDDDDDDDDDD.....",
    "...DDDDDDKKKKKKKKKKKKKKKKKKKDDDDDD...",
    ".DDDDDKKKKKKKKKKKKKKKKKKKKKKKKKDDDDD.",
    "DDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDD",
    "DDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDD",
    "DDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDD",
    "DDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDD",
    "DDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDD",
    ".DDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDD.",
    "...DKKKKKKKKKKKKKKKKKKKKKKKKKKKKKD...",
    ".....DKKKKKKKKKKKKKKKKKKKKKKKKKD.....",
    ".......DDKKKKKKKKKKKKKKKKKKKDD.......",
    "............DDDKKKKKKKDDD............"
  ] };
  const back = { x: -25, y: 6, rows: [
    "...............KKKKKKKKKKKKKKKKKKKKK...............",
    "...........KKKKAAAAAAAAAAAAAAAAAAABBKKKK...........",
    "..........KAAAAAAAAAAAAAAAAAAAAAAAAAAABBK..........",
    ".........KAAAAWWWWWWWWWWWWWWWWWWWWAAAAABBK.........",
    ".......KKAAWWWASSSSSSSSSSSSSSSSSSSAAAAAABBKK.......",
    "......KAAAWSSSSSBBBBBBBBBBBBBBBBBSSSSSAAAABBK......",
    ".....KAAWWSSBBBBBDDDDDDDDDDDDDDDDDBBBSSAAAABBK.....",
    "....KAAWASSBBDDDDDDDDDDDDDDDDDDDDDDDDDSSAAAABBK....",
    "...KAAASSSBBDDDDDKKKKKKKKKKKKKKKKKDDDDDSSSAAABBK...",
    "..KDAAASBBBDDKKKK.................KKKKDDBSAAABBDK..",
    "..KDAAABBDDDK.........................KDDDSAAABBK..",
    "..KAAASBBDDK...........................KDDSAAABBDK.",
    ".KDAAASBBDK.............................KDDAAABBDK.",
    ".KDAAABBDDK..............................KDAAABBDK.",
    ".KDAAABBDK...............................KDSAAABBK.",
    ".KAAASBBDK...............................KDSAAABBDK",
    "KDAAASBBDK...............................KDDAAABBDK",
    "KDSASBBDDK................................KDSASBBDK",
    "KDSSSBBDK.................................KDSSSBBDK",
    "KDDBBBDDK.................................KDDBBBDDK",
    ".KDDDDDK...................................KDDDDDK.",
    "..KDDDK.....................................KDDDK..",
    "...KKK.......................................KKK..."
  ] };
  const rim = { x: -26, y: 9, rows: [
    "..................KKKKKKKKKKKKKKKKKK.................",
    "..............KKKKAAAAAAAAAAAAAAAASSKKKK.............",
    "............KKAAAACCCCCCWWWWWWWWWCAAAASSKK...........",
    "..........KKAAWWWWWWWWWWAAAAAAAAAACCCCAASSK..........",
    "........KKAAWWAAAAAAAAAAAAAAAAAAAAAAAACCASSKK........",
    ".......KAAWWAAAAAAAAAAAAAAAAAAAAAAAAAAAACCASSK.......",
    "......KAWWAAAAAAAASSBBBBBBBBBBBBBBAAAAAAACCASSK......",
    ".....KAWAAAAAASSBBBBBBBBBBBBBBBBBBBBBBAAAAACASSK.....",
    "....KAAWAAAASSBBBBBBKKKKKKKKKKKKKKBBBBBBAAAACASSK....",
    "....KAWAAASSBBBBKKKK..............KKKKBBBAAACCASBK...",
    "...KAWCAASSBBBKK......................KKBBAAACCSSK...",
    "...KAAAAASBBKK..........................KBBAACAAABK..",
    "..KCCCAASSBK.............................KBAACCCAAK..",
    ".KCWWCAAABBK..............................KBCWWCAAAK.",
    "KACWWCAAABK...............................KACWWCAAABK",
    "KAAAAAAASBK...............................KAAAAAAASBK",
    "KAAAAAAASBK...............................KAAAAAAASBK",
    ".KAAAAASBK.................................KAAAAASBK.",
    "..KSSSSBK...................................KSSSSBK..",
    "...KBBBK.....................................KBBBK...",
    "....KKK.......................................KKK...."
  ] };
  const lock = { x: -7, y: -7, rows: [
    ".....KKKKK.....",
    "....KCCCCAK....",
    "...KCCCCCCCK...",
    "..KCWWWCCCCAK..",
    ".KCWWWWCCCCASK.",
    "KCCWWWWCCCCASDK",
    "KCCCWWCCCCCASBK",
    "KCCCCCCCCCAASDK",
    "KCCCCCCCCAASBDK",
    "KSCCCCCCAASSBDK",
    ".KAAAAAAASSBDK.",
    "..KSSSSSSBBDK..",
    "...KBBBBBDDK...",
    "....KDDDDDK....",
    ".....KKKKK....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 37, y + 14, 1, 1);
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
    const t = frame % 48;
    const opening=pulse(t,6,19,24,29);
    const gap=Math.round(5*opening);
    const move=Math.round(4*opening);
    paint(purse);
    stretch(back,0,24,1,1+opening*.31);
    if(opening>.1)stretch(inside,0,13,1,opening);
    paint(lock,6+move,6-gap);
    stretch(rim,0,24,1,1-.35*opening);
    paint(lock,-6-move,6+gap);
    return canvas;
  };
})();
return coinpurse_iso;
},
function(){
const creditcard_iso = (() => {
  // クレジットカード　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2b1626", C: "#dbf1ff", W: "#fffeff", G: "#ffbd19",
    Y: "#ffeb67", O: "#db7510", H: "#78311a", b: "#1957b7",
    a: "#183783", c: "#128fea", d: "#48d4fc", F: "#fff8cd",
    J: "#b44b15", n: "#9afaff"
  };
  const card = { x: -4, y: -29, rows: [
    "......................................................KKKK.....",
    "....................................................KKccccKK...",
    "..................................................KKcccccnnbKK.",
    "................................................KKcccccnnbbcbbK",
    "..............................................KKcccccnnbbcccbbK",
    "............................................KKcccccnnbbbbccccbK",
    "..........................................KKcccccnnbbbbbcccccbK",
    "........................................KKcccccnnbbbbbbccccccbK",
    "......................................KKcccccnnccbbbbbbccccccbK",
    "....................................KKcccccnndccbbbbbbcccccccbK",
    "..................................KKcccccnnddccbbbbbbcccccccbbK",
    "................................KKcccccnnddddccbbbbbbccccccbbbK",
    "..............................KKcccccnnnddddccbbbbbbbccccccbbbK",
    "............................KKcccccnnnnddddccbbbbbbbccccccbbbbK",
    "..........................KKcccccnnnnccddddccbbbbbbccccccbbbbbK",
    "........................KKcccccnnnncccddddccbbbbbbbccccccbbbbbK",
    "......................KKcccccnnnnccccddddcccbbbbbbcccccccbbbbbK",
    "....................KKcccccnnnnddccccddddccbbbbbbcccccccbbbbbbK",
    "..................KKcccccnnnndddccccdddddccbbbbbbccccccbbbbbbbK",
    "................KKcccccnnnnddddccccdddddccbbbbbbcccccccbbbbbabK",
    "..............KKcccccnnnnddddddccccddddccbbbbbbbccccccbbbbbbabK",
    "............KKcccccnnCCdddddddcccccddddccbbbbbbccccccbbbbbbaabK",
    "..........KKcccccnnCCddddddddcccccddddccbbbbbbbccccccbbbbbbaabK",
    "........KKcccccnnCCddddddddddccccddddccbbbbbbbccccccbbbbbbaaabK",
    "......KKcccccnnCCddddddddddddccccddddccbbbbbbcccccccbbbbbaaaabK",
    "....KKcccccnnCCdddddddddddddccccddddcccbbbbbbccccccbbbbbbaaaabK",
    "...KcccccnnCCddddddddddddddccccdddddccbbbbbbcccccccbbbbbaaaaabK",
    "...KcccnnCCWdddddddddddddddccccddddccbbbbbbcccccccbbbbbaaaaaabK",
    "..KccccndWWdddddddddddddddccccdddddccbbbbbbccccccbbbbbbaaaaaabK",
    ".KccacndWWdddddddddddddddcccccddddccbbbbbbbccccccbbbbbaaaaaaabK",
    ".KaacndWWddddddddddddddddccccddddccbbbbbbbccccccbbbbbbaaaaaaabK",
    "KaaabndWWdddddddddddddddcccccddddccbbbbbbccccccbbbbbbaaaaaaaabK",
    "KaabnnWWddddddddddddddddccccddddccbbbbbbbccccccbbbbbbaaaaaaabK.",
    "KaabnnWddddddddddddddddccccddddcccbbbbbbccccccbbbbbbaaaaaaaabK.",
    "KaabnndddddddddddddddddccccddddccbbbbbbcccccccbbbbbaaaaaaaabK..",
    "KaabnnddddddddddddddddccccdddddccbbbbbbccccccbbbbbbaaaaaacbK...",
    "KaabnndddddddddddddddccccdddddccbbbbbbcccccccbbbbbaaaaaccbbK...",
    "KaabnndddddddddddddddccccddddccbbbbbbcccccccbbbbbaaaaccbbKK....",
    "KaabnnddddddddddddddcccccddddccbbbbbbccccccbbbbbbaaccbbKK......",
    "KaabnndddddddddddddcccccddddccbbbbbbbccccccbbbbbbccbbKK........",
    "KaabnndddddddddddddccccddddccbbbbbbbccccccbbbbbccbbKK..........",
    "KaabnndddddddddddddccccddddccbbbbbbccccccbbbbccbbKK............",
    "KaabnnddddddddddddccccddddccbbbbbbbccccccbbccbbKK..............",
    "KaabnndddddddddddccccddddcccbbbbbbcccccccccbbKK................",
    "KaabnndddddddddddccccddddccbbbbbbccccccccbbKK..................",
    "KaabnnddddddddddccccdddddccbbbbbbccccccbbKK....................",
    "KaabnndddddddddccccdddddccbbbbbbcccccbbKK......................",
    "KaabnndddddddddccccddddccbbbbbbbcccbbKK........................",
    "KaabnnddddddddcccccddddccbbbbbbccbbKK..........................",
    "KaabnndddddddcccccddddccbbbbbccbbKK............................",
    "KaabnndddddddccccddddccbbbbccbbKK..............................",
    "KaabnndddddddccccddddccbbccbbKK................................",
    "KaabnnddddddccccddddcccccbbKK..................................",
    "KaabnndddddccccdddddcccbbKK....................................",
    "KaabnddddddccccddddccbbKK......................................",
    "KaabndddddccccdddccbbKK........................................",
    "KaabnddddcccccdccbbKK..........................................",
    "KaabnddddccccccbbKK............................................",
    "KaabndddcccccbbKK..............................................",
    "KaabnnddcccbbKK................................................",
    ".KKbnndncbbKK..................................................",
    "...KKbnnbKK....................................................",
    ".....KKKK......................................................"
  ] };
  const chip = { x: 6, y: -2, rows: [
    "...............KKK..",
    ".............KKGGGK.",
    "...........KKJGYYGOK",
    ".........KKGGJYYYGOK",
    ".......KKGGYYJYYYJJK",
    ".....KKJGYYYYJYJJGOK",
    "...KKGGJYYYJJGJYYGOK",
    "..KGGFYJYJJGGGJGGGOK",
    "..KYFFFJJGGYYGJGGJJK",
    ".KGYFYYGGYYYYGJJJGOK",
    "KOGYYJJGYYYGGGJGGGOK",
    "KOGJJYJGYGGGGJGGGGOK",
    "KJJYYGJGGGGJJJGGGOK.",
    "KOGYGGJGGJJGGJGOOK..",
    "KOGGGJJJJGGGGJOHHK..",
    "KOGJJGGJGGGOOHHKK...",
    "KJJGGGGJGOOHHKK.....",
    "KOGGGGGJOHHKK.......",
    "KOGGGOOHHKK.........",
    "KOGOOHHKK...........",
    ".KOHHKK.............",
    "..KKK..............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 37, 1, 1);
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
    const t = frame % 60;
    paint(card);
    if(t>=16&&t<54){
      const sweep=(t-16)*2.25;
      each(card,(x,y,c)=>{
        const d=x+Math.round((y+Math.ceil(x/2))*.7)-sweep;
        if(!"bcdn".includes(c)||d<0||d>6)return;
        dot(x,y,d>=2&&d<4?"C":"d");
      });
    }
    paint(chip);
    const flash=pulse(t,4,9,10,16);
    if(flash){
      const r=Math.round(4*flash);
      line("W",11-r,9,11+r,9);
      line("W",11,9-r,11,9+r);
    }
    return canvas;
  };
})();
return creditcard_iso;
},
function(){
const lightbulb_iso = (() => {
  // 電球　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9", G: "#ffbf19",
    Y: "#ffdf35", O: "#ca7026", T: "#ff9d16", F: "#fff38b"
  };
  const lamp = { x: -23, y: -1, rows: [
    "..................KKKKKKKKKKK..................",
    "...............KKKSAAAAAAASSSKKK...............",
    "............KKKAACCCCCCCCCCCAASSKKK............",
    "...........KSACCCCCWWWWWWWWWWWCASSSK...........",
    ".........KKACCCCCCWWWWWWWWWWWWWWCASSKK.........",
    "........KACCCCCCCCCCWWWWWWWWWWWWWWCASSK........",
    ".......KACCCCCCCCCCCWWWWWWWWWWWWWWWWASSK.......",
    "......KACCCCCCCCCCCCCWWWWWWWWWWWWWWWWASSK......",
    ".....KACCCCCCCCCCCCCCWWWWWWWWWWWWWWWWWASSK.....",
    "....KACCCCCCCCCCCCCCCWWWWWWWWWWWWWWWWWWASSK....",
    "...KSCCCCCCCCCCCCCCCWWWWWWWWWWWWWWWWWWWWSSSK...",
    "...KCCCCCCCCCCCCCCCCWWWWWWWWWWWWWWWWWWWWCSSK...",
    "..KACCCCCCCCCCCCCCCCWWWWWWWWWWWWWWWWWWWWWASSK..",
    "..KCCCCCCCCCCCCCCCCWWWWWWWWWWWWWWWWWWWWWWCSSK..",
    ".KACCCCCCCCCCCCCCCCWWWWWWWWWWWWWWWWWWWWWWWASSK.",
    ".KCCCCCCCCCCCCCCCCWWWWWWWWWWWWWWWWWWWWWWWWCSSK.",
    ".KCCCCCCCCCCCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWCSSK.",
    "KSCCCCCCCCCCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWCSSSK",
    "KACCCCCCCCCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWCASSK",
    "KACCCCCCCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCASSK",
    "KACCCCCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCASSK",
    "KACCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCASSK",
    "KACCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCASSK",
    "KACCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCASSK",
    "KACCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCASSK",
    "KSCCCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCSSSK",
    ".KACCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCASSK.",
    ".KACCCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCASSK.",
    ".KAACCCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCAASSK.",
    "..KACCCCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWCCCCASSK..",
    "..KAACCCCCCCCWWWWWWWWWWWWWWWWWWWWWWWCCCCAASSK..",
    "...KAACCCCCCCCCWWWWWWWWWWWWWWWWWWWCCCCCAASSK...",
    "...KSAACCCCCCCCCCWWWWWWWWWWWWWWWCCCCCCAASSSK...",
    "....KAAACCCCCCCCCCCWWWWWWWWWWWCCCCCCCAAASSK....",
    ".....KAAACCCCCCCCCCCCCCCCCCCCCCCCCCCAAASSK.....",
    ".....KSAAACCCCCCCCCCCCCCCCCCCCCCCCCAAASSSK.....",
    "......KSAAAACCCCCCCCCCCCCCCCCCCCCAAAASSSK......",
    ".......KSAAAAACCCCCCCCCCCCCCCCCAAAAASSSK.......",
    ".......KSSAAAAAAACCCCCCCCCCCAAAAAASSASSK.......",
    "........KSACSAAAAAAAAAAAAAAAAAAASSSASSK........",
    "........KSSACCCAAAAAAAAAAAAAAASSCCAASK.........",
    ".........KSSACCCCCSAAAAAAASSSCCCCAASSK.........",
    "..........KSSAACCCCCCCCCCCCCCCCCAASSK..........",
    "...........KSSSAACCCCCCCCCCCCCAAASSK...........",
    "...........KASSSAAAAAAAAAAAAAAASSSBK...........",
    "...........KSCSSSSSSSSSSSSSSSSSSSSBK...........",
    "...........KSSACCCCCCCCCCCCAAAASBBBK...........",
    "...........KCSAAAAACCCCCCCCASSSBBBBK...........",
    "...........KSSCAAAAAAAAAAAASSSSBBCCK...........",
    "...........KDSSSSSSAAAAAAAASDDBCCCCK...........",
    "...........KBDDDDDDDDDDDDDBBCCCCCCSK...........",
    "...........KCCBBBBBBBBBBCCCCCCCCSSDK...........",
    "...........KCCCWCCCCCCCWWWCCCSSSDDK............",
    "...........KSSCCWWWWWWWCSSSSSSDDBCK............",
    "...........KDSSSSSSSSSSSSSDDDDBCCCK............",
    "............KDDDDDDDDDDDDDBBCCCCCSK............",
    "............KCCBBBBBBBBBCCCCCCCSSDK............",
    "............KCCWCCCCCCCWWWCCSSSSDDK............",
    "............KSSCWWWWWWWCSSSSSDDDDDK............",
    "............KDSSSSSSSSSSSSDDDBDDDK.............",
    ".............KDDDDDDDDDDDDSBBBKKK..............",
    "..............KKKDDDBBBBBBBDDDK................",
    ".................KDDDDDDDDDDDK.................",
    "..................KKDDDDDDDKK..................",
    "....................KKKKKKK...................."
  ] };
  const glow = { x: -20, y: 1, rows: [
    ".................GGGGGTT.................",
    ".............GYYYYYYYYYYYGTT.............",
    "..........GYYFFFFFFFFFYYYYYYGT...........",
    "........GYFFFFFFFFFFFFFFFYYYYYGT.........",
    ".......GYFFFFFFFFFFFFFFFFFYYYYYGTT.......",
    "......YFFFFFFFFFFFFFFFFFFFFFYYYYYTT......",
    ".....YFFFFFFFFFFFFFFFFFFFFFFFYYYYYTT.....",
    "....YFFFFFFFFFFFFFFFFFFFFFFFFFYYYYYTT....",
    "...GYFFFFFFFFFFFFFFFFFFFFFFFFFYYYYYGT....",
    "..GYFFFFFFFFFFFFFFFFFFFFFFFFFFFYYYYYGT...",
    "..YYFFFFFFFFFFFFFFFFFFFFFFFFFFFYYYYYYTT..",
    ".GYFFFFFFFFFFFFFFFFFFFFFFFFFFFFFYYYYYGT..",
    ".GYFFFFFFFFFFFFFFFFFYYYYYFFFFFFFYYYYYGTT.",
    ".YYFFFFFFFFFFFFFFYYYYYYYYYYYFFFFYYYYYYTT.",
    "GYYFFFFFFFFFFFFYYYYYYYYYYYYYYYFFYYYYYYGT.",
    "GYYFFFFFFFFFFYYYYYYYYYYYYYYYYYYYYYYYYYGTT",
    "GYYFFFFFFFFFFYYYYYYYYYYYYYYYYYYYYYYYYYGTT",
    "GYYFFFFFFFFFYYYYYYYYYYYYYYYYYYYYYYYYYYGTT",
    "GYYFFFFFFFFYYYYYYYYYYYYYYYYYYYYYYYYYYYGTT",
    "GYYFFFFFFFFYYYYYYYYYYYYYYYYYYYYYYYYYYYGTT",
    "GYYYFFFFFFFYYYYYYYYYYYYYYYYYYYYYYYYYYYGTT",
    "GYYYFFFFFFFYYYYYYYYYYYYYYYYYYYYYYYYYYYGTT",
    "GGYYYFFFFFFYYYYYYYYYYYYYYYYYYYYYYYYYYGGTT",
    "TGYYYFFFFFFYYYYYYYYYYYYYYYYYYYYYYYYYYGTTT",
    ".GYYYYFFFFFYYYYYYYYYYYYYYYYYYYYYYYYYYGTT.",
    ".GGYYYYFFFFFYYYYYYYYYYYYYYYYYYYYYYYYGGTT.",
    ".TGGYYYYYFFFFYYYYYYYYYYYYYYYYYYYYYYGGTTT.",
    "..GGYYYYYYFFFYYYYYYYYYYYYYYYYYYYYYYGGTT..",
    "..TGGYYYYYYYYFFYYYYYYYYYYYYYYYYYYYGGTTT..",
    "...TGGYYYYYYYYYYYYYYYYYYYYYYYYYYYGGTTT...",
    "....TGGGYYYYYYYYYYYYYYYYYYYYYYYGGGTTT....",
    "....TTGGGYYYYYYYYYYYYYYYYYYYYYGGGTTTT....",
    ".....TTGGGGYYYYYYYYYYYYYYYYYGGGGTTTT.....",
    "......TTGGGGGGYYYYYYYYYYYGGGGGGTTTT......",
    ".......TTTGGGGGGGGGGGGGGGGGGGTTTTT.......",
    "........TTTTTGGGGGGGGGGGGGTTTTTTT........",
    ".........TTTTTTTTGGGGGTTTTTTTTTTT........",
    ".........TTTGTTTTTTTTTTTTTTTGTTT.........",
    "..........TTTGGGGTTTTTTTGGGTTTTT.........",
    "..........TTTTTTTTGGGGGGTTTTTTT..........",
    "............TTTTTTTTTTTTTTTTT............",
    "..............TTTTTTTTTTTTT.............."
  ] };
  const wire = { x: -9, y: 18, rows: [
    ".........O.........",
    ".O......OOO......O.",
    "OOO....OOOOO....OOO",
    "DOOO..OOO.OOO..OOOD",
    ".DOOO.OOO.OOO.OOOD.",
    ".DDOOOOO...OOOOODD.",
    ".DDDOOO.....OOODDD.",
    ".DDD.O.......O.DDD.",
    "..DDD.........DDD..",
    "..DDD.........DDD..",
    "..DDD.........DDD..",
    "...DDD........DDD..",
    "...DDD.......DDD...",
    "...DDD.AAAAA.DDD...",
    "...DDDCCCCCAADDD...",
    "....DDDCCCCAADDD...",
    "....DDDCCCCCDDD....",
    "....DDDCCCCADDD....",
    "...SDDDCCCCADDDS...",
    "...SDDDAAAAADDDS...",
    "...SDDDAAAAADDDS...",
    "...SDDDAAAAADDDS...",
    "..SSSDSSSSSSSDSSS..",
    "..SSSSSSSSSSSSSSS..",
    "BBSSSSSSSSSSSSSSSBB",
    "..BBBBBBBBBBBBBBB.."
  ] };
  const gloss = { x: -18, y: 4, rows: [
    ".........WWW.........................",
    ".......WWWWW.........................",
    "......WWWWWW.........................",
    ".....WWWWWWW.........................",
    "....WWWWWWW..........................",
    "...WWWWWWW...........................",
    "..WWWWWWW............................",
    ".WWWWWWW.............................",
    ".WWWWWW..............................",
    ".WWWWW...............................",
    ".WWW.................................",
    ".WW..................................",
    "WWW..................................",
    "WWW..................................",
    "WWW..................................",
    "WW...................................",
    ".....................................",
    ".....................................",
    ".....................................",
    ".....................................",
    ".....................................",
    "...................................WW",
    "..................................WW.",
    ".................................WWW.",
    "................................WWW..",
    "...............................WWW...",
    "...............................WW....",
    "..............................WW....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 9, 1, 1);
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
    const on=pulse(t,4,14,36,52);
    paint(lamp);
    if(on>.15)each(glow,(x,y,c)=>{
      if(Math.hypot(x,y-22)<24*on)dot(x,y,c);
    });
    paint(wire);
    if(on>.2){
      const filament=on>.78?"W":"G";
      for(const [x,y,u,v] of [[-8,20,-4,24],[-4,24,0,19],[0,19,4,24],[4,24,8,20]]){
        stroke(x,y,u,v,2,filament);
      }
    }
    paint(gloss);
    return canvas;
  };
})();
return lightbulb_iso;
},
function(){
const skull_iso = (() => {
  // ドクロ　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#22182a", D: "#403040", B: "#7a6270", S: "#a7908b",
    A: "#c7b29f", C: "#eedbb6", W: "#fff8df"
  };
  const mouth = { x: -17, y: 32, rows: [
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK",
    "KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK",
    "KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK",
    "KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK",
    "KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK",
    "KBBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBBK",
    "KBBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBBK",
    "KBBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBBK",
    "KBBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBBK",
    "KBBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBBK",
    "KBBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBBK",
    "KBBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBBK",
    "KBBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBBK",
    "KBBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBBK",
    ".KBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBK.",
    ".KBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KBBBBBBBBBBBBBBBBBBBBBBBBBBBK...",
    "....KBBBBBBBBBBBBBBBBBBBBBBBBBK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKK....."
  ] };
  const jaw = { x: -17, y: 38, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBK.",
    ".KBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBK.",
    ".KBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBBK",
    "KBBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBBK",
    "KBBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBBK",
    "KBSKKKCCCKKKKKKKKKKKKKKKKKCCCKKKSBK",
    "KBSKKAWWWDKCCCKKKKKKKCCCKAWWWDKKSBK",
    "KBSKKCWWWCAWWWDKCCCKAWWWDCWWWCKKSBK",
    "KBSAACCCCCCWWWCAWWWDCWWWCCCCCCAASBK",
    "KBSSAACCCWCCCCCCWWWCCCCCCCCAAAASSBK",
    "KBBSSAACCCCCWWWCCCCCCCCCCCAAAASSBBK",
    ".KBBSSSAACCCCCCCCCCCCCCCAAAASSSBBK.",
    "..KBBBSSSAAAAACCCCCAAAAAAASSSBBBK..",
    "...KBBBBBSSSSAAAAAAAAASSSSBBBBKK...",
    "....KBBBBBBBBBSSSSSSSBBBBBBBBK.....",
    ".....KKKBBBBBBBBBBBBBBBBBBKKK......",
    "........KKKKKKKKKKKKKKKKKK........."
  ] };
  const skull = { x: -28, y: -1, rows: [
    ".....................KKKKKKKKKKKKKK......................",
    ".................KKKKCCCCCCCCCCCSSBKKKK..................",
    "...............KKCCCCCCCCCCCCCCCCCCCSSBKKK...............",
    "............KKKCCCWWWWWWWWWWWWWCCCCCCCSSBBKK.............",
    "...........KSCCWWWWWWWWWWWWCCCCCWWCCCCCCSSSBKK...........",
    ".........KKCWWWWWWWWWWWWWWWWCCCCCCCCWCCCCCSSBBK..........",
    "........KSCWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCCCSSSBK.........",
    ".......KAWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCASSBK........",
    "......KAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCASSBK.......",
    ".....KAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCASSBK......",
    "....KAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCASSBK.....",
    "...KSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCSSSBK....",
    "...KAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCASSBBK...",
    "..KAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCASSBK...",
    "..KAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCASSBBK..",
    ".KAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCAASSBK..",
    ".KACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCASSBBK.",
    ".KACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCASSBBK.",
    "KSACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCASSSBK.",
    "KAACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCAASSBBK",
    "KAACWWWWWWWWWBDDDDDDBWWWWWWWWWWWWWWWBDDDDDDBWCCCCCAASSBBK",
    "KAACWWWWWWWBDDDDDDDDDDBWWWWWWWWWWWBDDDDDDDDDDBCCCCAASSBBK",
    "KAACCWWWWWBDDKKKKKKKKDDDWWWWWWWWWDDDKKKKKKKKDDBCCCAASSBBK",
    "KAACCWWWWBDDKKKKKKKKKKKDDWWWWWWWDDKKKKKKKKKKKDDBCCAASSBBK",
    "KSACCCWWWDDKKKKKKKKKKKKKDBWWWWWBDKKKKKKKKKKKKKDDCCASSSBBK",
    "KBAACCCWBDKKKKKKKKKKKKKKKDAWWWADKKKKKKKKKKKKKKKDBAASSBBBK",
    ".KAACCCCBDKKKKKKKKKKKKKKKDBWWWBDKKKKKKKKKKKKKKKDBAASSBBK.",
    ".KAACCCCDKKKKKKKKKKKKKKKKDBWWWBDKKKKKKKKKKKKKKKKDAASSBBK.",
    ".KBAACCADKKKKKKKKKKKKKKKKKDAWADKKKKKKKKKKKKKKKKKDASSBBBK.",
    "..KAACCABKKKKKKKKKKKKKKKKKDAWADKKKKKKKKKKKKKKKKKBASSBBK..",
    "..KBAASABKKKKKKDDKKKKKKKKKBAWABKKKKKKKKKDDKKKKKKBASBBBK..",
    "...KSASAADKKDDDDDDDDDKKKKKBWWWBKKKKKDDDDDDDDDKKDASSBBK...",
    "...KBASAABKKDDDDDDDDDDDKKDAWWWADKKDDDDDDDDDDDKKBASSBBK...",
    "....KBSBAAKKKDDDDDDDDDDDKBAKKKABKDDDDDDDDDDDKKKAABSBK....",
    ".....KBCWAAKKKDDDDDDDDDDDAWKKKWADDDDDDDDDDDKKKAACCBK.....",
    ".....KCWWWAAKKKKDDDDDDDDDAKKKKKADDDDDDDDDKKKKAACCCCK.....",
    ".....KCWWWWAAAKKKKKKDDAAAWKKKKKWAAADDKKKKKKAAACCCCCK.....",
    "....KBCWWWWWAAAAAAAAAAAAWKKKKKKKWAAAAAAAAAAAACCCCCCBK....",
    "....KBCCWWWWWWAAAAAAAAWWWKKKWKKKWWWAAAAAAAACCCCCCCCBK....",
    "....KBCCCWWWWWCSSBCCCCWWWDKWWWKDWWWWWCCBSSCCCCCCCCCBK....",
    ".....KSCCCCCCCSSBCCCCCWWWWWWWWWWWWWWWCCCBSSCCCCCCCSK.....",
    ".....KBSSCCCSSSBBCCCSSSSSSSSSSSSSSSSSCCCBBSSSCCCSSBK.....",
    "......KBSSSSSBBBCWWWCSCCCSSSSSSSCCCSCWWWCBBBSSSSSBK......",
    ".......KBBBBBBBBCWWWCCWWWCSCCCSCWWWCCWWWCBBBBBBBBK.......",
    "........KBBBBBSSCWWWDCWWWCCWWWCCWWWCCWWWDSSBBBBBK........",
    ".........KKKKKKKACCCDCWWWDCWWWCCWWWDACCCDKKKKKKK.........",
    "................KAAAKACCCDCWWWDACCCDKAAAK................",
    ".................KKK.KAAAKACCCDKAAAK.KKK.................",
    "......................KKK.KAAAK.KKK......................",
    "...........................KKK..........................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 9, 1, 1);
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
    const t = frame % 48;
    const clack=pulse(t,5,10,11,14)+pulse(t,14,18,20,23);
    paint(mouth);
    paint(jaw,0,Math.round(5*clack));
    paint(skull);
    return canvas;
  };
})();
return skull_iso;
},
function(){
const puzzlepiece_iso = (() => {
  // パズルピース　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 77;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", W: "#fffef9", b: "#164aaa", a: "#173484",
    c: "#177ae4", d: "#23b7fe", n: "#8decff"
  };
  const piece = { x: -24, y: -25, rows: [
    "..............................nnnnc.....................",
    "............................nnnddddnc...................",
    "...........................nnndddWdddnc.................",
    "..............nnnc........nnndWWWWWddddc................",
    ".............nWWWWnc......nndWWWWWddddddc...............",
    "............nWnnnnWWnc....ndWWWWWdddddddc...............",
    "............nnnnnnnnWWnc..nddWdddddddddddc..............",
    "...........nnnnnnnnnnnWWnnddddddddddddddcc..............",
    "...........nnnnnnnnnnnnnnddddddddddddddccc..............",
    "..........nnnnnnnnnnnnnnddddddddddddddcccc..............",
    "..........cnnnnnnnnnnnnddddddddddddddccccc..............",
    "..........ccccnnnnnnnnnddddddddddddddccccc..............",
    "..........bcccccnnnnnnddddddddddddddcccccb..............",
    "..........bbbbcccnnnnddddddddddddddcccccbb..............",
    "..........abbbbbcnnnddddddddddddddccccccba..............",
    "..........aaaabbbcnddddddddddddddcccccddnc..............",
    "...........aaaaabcnddddddddddddddcccccddddnc............",
    "..............aaabcdddddddddddddcccccdddddddnc..........",
    "................abcndddddddddddcccccddddddddccc.........",
    ".................abnddddddddddcccccddddddddccccc........",
    ".................abndddddddddcccccddddddddccccccc.......",
    "..................nddddddddddcccccddddddddccccccc.......",
    "...c..............ndddddddddcccccddddddddcccccccc.......",
    "...nc............ndddddddddcccccddddddddccccccccc.......",
    "..nnWnc.........nWddddddddcccccddddddddcccccccccb.......",
    "..nnnWWnnc....nnWddddddddcccccddddddddccccccccccb.......",
    ".nnnnnnWWWnnnnWWdddddddddcccccddddddddcccccccccba.......",
    ".nnnnnnnnnWWWWddddddddddcccccddddddddccccccccccba.......",
    "nnnnnnnnnddddddddddddddcccccddddddddccccccccccba........",
    "nnnnnnnnddddddcccccccdcccccddddddddcccccccccccba........",
    "cnnnnnndddddccccccccccccccddddddddcccccccccccnnnnc......",
    "ccnnnnnddddcccbbbbbbbcccccddddddddccccccccccccccccnc....",
    "bccnnnddddccbbbbbbbbbbbccddddddddcccccccccccccccccccc...",
    "bbcccdddddcbbbaaaaaaabbbccddddddccccccccccccWWnnnncccc..",
    "abbccccdddcbaaaaaaaaaaabacnddddcccccccccccWWnnnnnnncccc.",
    "aabbbccccccaaa.......aaaaacdddcccccccccccccnnnnnnncccccc",
    ".aabbbbcccba...........aaacnddccccccccccccnnnnnnnccccccc",
    "..aaabbbbcb.............aaandccccccccccccccnnnnccccccccc",
    "...aaaabbba..............aancccccccccccccccccccccccccccc",
    ".....aaaaba...............ancccccccccccccncccccccccccccc",
    ".......aaa................ncccccccccccccbccccccccccccccc",
    ".........a................nccccccccccccbbccccccccccccccc",
    ".........................ncccccccccccccbabcccccccccccccc",
    ".......................cccccccccccccccbaabbccccccccccccb",
    ".......................cccccccccccccccba.abbbccccccccbbb",
    ".......................baccccccccccccba..aabbbbbcccbbbba",
    ".......................baaaccccccccccba...aaabbbbbbbbaaa",
    ".......................aaaaaacccccccaa.....aaaaabbbaaaa.",
    ".......................aaaaaaaaccccaaa.......aaaaaaaa...",
    ".........................aaaaaaaaaaaa...........aaa.....",
    "...........................aaaaaaaaaa...................",
    ".............................aaaaaaa....................",
    "...............................aaaa....................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 34, y + 39, 1, 1);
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
    const lift=Math.max(0,1-((t-16)/13)**2);
    const twist=Math.sin((t-4)*Math.PI/14)*lift;
    const y=-Math.round(lift*4);
    turn(piece,0,0,twist*.15*180/Math.PI,0,y,true);
    return canvas;
  };
})();
return puzzlepiece_iso;
},
function(){
const foldedmap_iso = (() => {
  // 地図　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", W: "#fffef9", O: "#aa683e", H: "#633727",
    b: "#1957b7", c: "#128fea", N: "#218457", U: "#45bc61",
    L: "#9fe677", T: "#eea85d", d: "#48d4fc", F: "#fff2ba",
    I: "#ffda86", n: "#9afaff"
  };
  const left = { x: -1, y: -1, rows: [
    "...................KK",
    ".................KKHH",
    "...............KKHHFF",
    ".............KKHHFFIF",
    "...........KKHHFFIINN",
    ".........KKHHFFIINNLU",
    ".......KKHHFFIINNLLLU",
    ".....KKHHFFIINNLLLLLU",
    "...KKHHFFIINNLLLLLLLU",
    ".KKHHFFIINNLLLLLLLLLU",
    "KHHFFIINNLLLLLLLLLLLU",
    "KHFIINNLLLLLLLLLLLLLU",
    "KHFINLLLLLLLLLLLLLLLU",
    "KHFINLLLLLLWLWLLLLLLU",
    "KHFINWLWWWWWWWLLLLLcb",
    "KHFINWWWWWWWWWLLLccdd",
    "KHFINWWWWWWWWWLccddnd",
    "KHFINWWWWUWWWWcddnnnd",
    "KHFINLLLLUUWWWWnnnnnd",
    "KHFINLLUUUUWWWWnnnndd",
    "KHFINUUUUUUWWWWnndddd",
    "KHFINUUUUUcdWWWnddddd",
    "KHFINUUUUccnWWWddddcb",
    "KHFINUUUcddnWWWddccUN",
    "KHFINUUccnnnWWWccUUUN",
    "KHFINUcddnnnWWWcUUUUN",
    "KHFINccnnnndWWWUUUUUN",
    "KHFINddnnnndWWWUUUUUN",
    "KHFINnnnnddWWWWWUWUUN",
    "KHFINnnnnddWWWWWWWWWF",
    "KHFINnnddccWWWWWWWWWF",
    "KHFINnnddcUWWWWWWWWWF",
    "KHFINddccUUWWWWUWWWWF",
    "KHFINddcUUUWWWUUUUWUN",
    "KHFINccUUUUWWWUUUUUUN",
    "KHFINcUUUUWWWUUUUUUUN",
    "KHFINUUUUUWWWUUUUUUUN",
    "KHFINUUUUUWWWUUUUUULU",
    "KHFINUUUUWWWWUUUUULLU",
    "KHFINUUUUWWWUUUUULLNN",
    "KHFINUUUUWWWUUUULNNIF",
    "KHFINUUUWWWUUUUNNIIFF",
    "KHFINUUUWWWUUNNIIFFHH",
    "KHFINUUUWWWNNIIFFHHHH",
    "KHFINUUWWNNIIFFHHHHKK",
    "KHFINLUNNIIFFHHHHKK..",
    "KHFINNNIIFFHHHHKK....",
    "KHFINIIFFHHHHKK......",
    "KHFIIFFHHHHKK........",
    "KHFFFHHHHKK..........",
    "KHFHHHHKK............",
    "KHHHHKK..............",
    "KHHKK................",
    ".KK.................."
  ] };
  const middle = { x: 18, y: -1, rows: [
    "KKK...................",
    "HHHKK.................",
    "FFTHHKK...............",
    "IFOTTHHKK.............",
    "NNNOOTTHHKK...........",
    "LUUNNOOTTHHKK.........",
    "LUUUUNNOOTTHHKK.......",
    "LUUUUUUNNOOTTHHKK.....",
    "LUUUUUUUUNNOOTTHHKK...",
    "LUUUUUUUUUNNNOOTTHHKKK",
    "LUUUUUUUUUNNNNNOOTTHHH",
    "LUUUUUUUUUUNNNNNNOOTFF",
    "LUUUUUUUUUUNNNNNNNNOFI",
    "LUUUUUUUUUUNNNNNNNNNNN",
    "cbbUUUUUUUUUNNNNNNNNNL",
    "ddcbbUUUUUUUNNNNNNNNNU",
    "nddccbbUUUUUUNNNNNNNNU",
    "nddddccbbUUUUNNNNNNNNU",
    "nddddddccbbUUNNNNNNNNU",
    "ddcddddddccbbUNNNNNNFW",
    "ddcccddddddccbNNNNFFFW",
    "ddcccccddddddbbNNNFFFW",
    "cbbccccccdddddcbFFFFFW",
    "UNNbbccccccddddbFFFFFU",
    "UNNNNbbcccccddFFFFFFFU",
    "UNNNNNNbbccccFFFFFFFNU",
    "UNNNNNNNNbbcFFFFFFFbNU",
    "UNNNNNNNNNFFFFFFFFdbbc",
    "UNNNNNNNNNFFFFFFdddddc",
    "WFFFFFFFFFFFFFFFcddddn",
    "WFFFFFFFFFFFFFbcccdddn",
    "WFFFFFFFFFFFFUUbbccddn",
    "WFFFFFFFFFFFNNUUbcccdn",
    "UNNNNNNNNNNNNNNUUbbcdd",
    "UNNNNNNNNNNNNNNUUUbcdd",
    "UNNNNNNNNNNNNNNNUUUbbd",
    "UNNNNNNNNNNNNNNNUUUUbc",
    "LUNNNNNNNNNNNNNNUUUUUL",
    "LUUNNNNNNNNNNNNNUUUUUL",
    "NNNUUNNNNNNNNNNNUUUUUL",
    "IFONNUUNNNNNNNNNUUUUUL",
    "FFTOONNNNNNNNNNUUUUUUL",
    "HHHTTOONNNNNNNNUUUUUUL",
    "HHHHHTTOONNNNNNUUUUUUL",
    "KKKHHHHTTOONNNNUUUUUUL",
    "...KKHHHHTTOONNUUUUUUU",
    ".....KKHHHHTTOONNUUNNU",
    ".......KKHHHHTTOONNNNU",
    ".........KKHHHHTTOONNN",
    "...........KKHHHHTTOFI",
    ".............KKHHHHTFF",
    "...............KKHHHHH",
    ".................KKHHH",
    "...................KKK"
  ] };
  const right = { x: 38, y: -1, rows: [
    "..................KK.",
    "................KKHHK",
    "..............KKHHFHK",
    "............KKHHFFFHK",
    "..........KKHHFFIIFHK",
    "........KKHHFFIINIFHK",
    "......KKHHFFIINNNIFHK",
    "....KKHHFFIINNLLNIFHK",
    "..KKHHFFIINNLLLLNIFHK",
    "KKHHFFIINNLLLLLLNIFHK",
    "HHFFIINNWLLLLLLLNIFHK",
    "FFIINNWWWLLLLLLLNIFHK",
    "FINNLLWWWLLLLLLLNIFHK",
    "NNLLLLWWWWLLLLLLNIFHK",
    "NLLLWWWWWWLLLLLUNIFHK",
    "NULLWWWWWWWLLLUUNIFHK",
    "NUUWWWLWWWWLUUUUNIFHK",
    "NUWWWWLWWWWUUUUUNIFHK",
    "NUWWWLLWWWWUUUUUNIFHK",
    "FWWWUULLWWWWUUUUNIFHK",
    "FWWWUUUUWWWWUUccNIFHK",
    "FWUUUUUUWWWWUUcdNIFHK",
    "FWUUUUUUUWWWccnnNIFHK",
    "FUUUUUUUUWWWddnnNIFHK",
    "FUUUUUUUUWWWnnnnNIFHK",
    "NUUUUUcUcWWWnnnnNIFHK",
    "NUUUccccdWWWWnddNIFHK",
    "bcccddndnWWWWdddNIFHK",
    "dcddnnnnnWWWWddcNIFHK",
    "dnnnnnnnnWWWWdccNIFHK",
    "dnnnnnnnddWWWcLLNIFHK",
    "dnnndnddddWWWLLLNIFHK",
    "dnddddddddWWWLWNNIFHK",
    "ddddddddccWWWWWWNIFHK",
    "ddddccccLLWWWWWWNIFHK",
    "bdccLcLLLLWWWWWWNIFHK",
    "bcLLLLLLLLWWUWUUNIFHK",
    "ULLLLLLLLLUUUUUUNIFHK",
    "ULLLLLLLLUUUUUUUNIFHK",
    "ULLLLLLLUUUUUUUUNIFHK",
    "ULLLLLUUUUUUUUUUNIFHK",
    "ULLLLLUUUUUUUUNNIIFHK",
    "ULLLUUUUUUUUNNIIFFHHK",
    "ULLLUUUUUUNNIIFFHHHHK",
    "ULUUUUUUNNIIFFHHHHKK.",
    "UUUUUUNNIIFFHHHHKK...",
    "NUUUNNIIFFHHHHKK.....",
    "NUNNIIFFHHHHKK.......",
    "NNIIFFHHHHKK.........",
    "FIFFHHHHKK...........",
    "FFHHHHKK.............",
    "HHHHKK...............",
    "HHKK.................",
    "KK..................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 14, 1, 1);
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
    const t = frame % 56;
    const unfold=(1-Math.cos(t*Math.PI/28))/2;
    const scale=.95+.13*unfold;
    paint(middle);
    stretch(left,19,23,scale,1);
    stretch(right,38,23,scale,1);
    return canvas;
  };
})();
return foldedmap_iso;
},
function(){
const flag_iso = (() => {
  // 旗　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9", R: "#f6293e",
    E: "#c60e33", M: "#810d34", P: "#ff4c51", p: "#ff8d77"
  };
  const staff = { x: -7, y: -7, rows: [
    "......KKK......",
    "....KKAAAKK....",
    "...KCCCAAAAK...",
    "..KCCCCCAAASK..",
    ".KACCWWCAAASSK.",
    "KAACWWWCAAASSBK",
    "KAACWWCAAAASSBK",
    "KAAACCAAAASSSBK",
    "KAAAAAAAASSSBDK",
    "KSAAAAAASSSSBDK",
    ".KSSSSSSSSSBDK.",
    "..KSSSSSSBBDK..",
    "...KBBBBBDDK...",
    "..KBAADDDABBK..",
    "..KBAAAAAABBK..",
    "..KBBBBBBBBBK..",
    "...KBWCAASBK...",
    "...KBWCAASBK...",
    "...KBWCAASBK...",
    "...KBWCAASBK...",
    "...KBWCAASBK...",
    "...KBWCAASBK...",
    "...KBWCAASBK...",
    "...KBWCAASBK...",
    "...KBWCAASBK...",
    "...KBWCAASBK...",
    "...KBWCAASBK...",
    "...KBWCAASBK...",
    "...KBWCAASBK...",
    "...KBWCAASBK...",
    "...KBWCAASBK...",
    "...KBWCAASBK...",
    "...KBWCAASBK...",
    "...KBWCAASBK...",
    "...KBWCAASBK...",
    "...KBWCAASBK...",
    "...KBWCAASBK...",
    "...KBWCAASBK...",
    "...KBWCAASBK...",
    "...KBCCAASBK...",
    "...KBCCAASBK...",
    "...KBCCAASBK...",
    "...KBCCAASBK...",
    "...KBCCAASBK...",
    "...KBCCAASBK...",
    "...KBCCAASBK...",
    "...KBCCAASBK...",
    "...KBCCAASBK...",
    "...KBCCAASBK...",
    "...KBCCAASBK...",
    "...KBCCAASBK...",
    "...KBCCAASBK...",
    "...KBCCAASBK...",
    "...KBCCAASBK...",
    "...KBCCAASBK...",
    "...KBCCAASBK...",
    "...KBCCAASBK...",
    "..KCSCCAASSCK..",
    "..KABSSSSSBAK..",
    "..KAWAAAAAAAK..",
    "..KAWAAAAABBK..",
    "..KBWWAAASDDK..",
    "..KBSSSSSBDDK..",
    "...KKSSSSBKK...",
    ".....KKKKK....."
  ] };
  const silk = { x: 2, y: 8, rows: [
    "MRMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM",
    "MREEPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPM",
    "MREEPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPM",
    "MREEPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRM",
    "MREEPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRM",
    "MREEPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRM",
    "MREEPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRM",
    "MREEPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRM",
    "MREEPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRM",
    "MREEPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRM",
    "MREEPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRM",
    "MREEPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRM",
    "MREEPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRM",
    "MREEPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRM",
    "MREEPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRM",
    "MREEPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRM",
    "MREEPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRM",
    "MREEPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRM",
    "MREEPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRM",
    "MREEPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRM",
    "MREEPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRM",
    "MREEPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRM",
    "MREEPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRM",
    "MREEPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRM",
    "MEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEM",
    "MEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEM",
    "MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 18, y + 15, 1, 1);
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
    const t = frame % 36;
    paint(staff);
    const phase=t*Math.PI/18;
    for(let i=0;i<silk.rows[0].length;i++){
      const x=silk.x+i,u=i*.875;
      const angle=u*.146-phase;
      const wave=(1-Math.exp(-u/12))*3.4*Math.sin(angle);
      const y0=silk.y+Math.round((i-.35)*.36+wave);
      dot(x,y0-1,"K");
      dot(x,y0+silk.rows.length,"K");
      if(i===0||i===48){
        const side=i===0?x-1:x+1;
        line("K",side,y0,side,y0+silk.rows.length-1);
      }
      for(let j=0;j<silk.rows.length;j++){
        const light=Math.cos(angle+(silk.y+j)*.025);
        let color=silk.rows[j][i];
        if(color==="R"){
          if(light>.73)color="P";
          if(light<-.52)color="E";
        }else if(color==="P"&&light>.6)color="p";
        dot(x,y0+j,color);
      }
    }
    return canvas;
  };
})();
return flag_iso;
},
function(){
const pawprint_iso = (() => {
  // 肉球　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#301429", W: "#fffefd", m: "#a3164d", p: "#ff6593",
    u: "#ffacc4", r: "#de2768"
  };
  const palm = { x: -23, y: 22, rows: [
    "...................KKKKKKKKK...................",
    ".................KKmrrrrrrrmKK.................",
    "...............KKrrppppppppprrKK...............",
    "..............KrrpppuuuppppppprrK..............",
    ".............KrpppuuuuuupppppppprK.............",
    "............KrppuuWWWuuuppppppppprK............",
    "...........KrppuuWWWWuuupppppppppprK...........",
    "...........KrpuuWWWWWuuupppppppppprK...........",
    "..........KrpuuWWWWWuuuuppppppppppprK..........",
    "..........KruuWWWWWuuuupppppppppppprK..........",
    ".........KruuuWWWWuuuupppppppppppppprK.........",
    ".........KruuuWWWuuuuppppppppppppppprK.........",
    ".......KKKruuuuuuuuupppppppppppppppprKKK.......",
    ".....KKrrppuuuuuuuupppppppppppppppppprrrKK.....",
    "....KrppppuuuuuuupppppppppppppppppppppprrrK....",
    "...KrpppuuuuuuuuupppppppppppppppppppppppprrK...",
    "..KrpppuuuuuuuuuuppppppppppppppppppppppppprrK..",
    ".KrpppuWWWWuuuuuppppppppppppppppppppppppppprrK.",
    ".KrppuWWWWWuuuuuppppppppppppppppppppppppppprrK.",
    "KrpppuWWWWuuuuuppppppppppppppppppppppppppppprrK",
    "KrppuuuuuuuuuupppppppppppppppppppppppppppppprrK",
    "KrppuuuuuuuuuppppppppppppppppppppppppppppppprrK",
    "KrpppuuuuuuppppppppppppppppppppppppppppppppprrK",
    "KrpppppppppppppppppppppppppppppppppppppppppprrK",
    "KrrpppppppppppppppppppppppppppppppppppppppprrrK",
    "KrrpppppppppppppppppppppppppppppppppppppppprrrK",
    "KmrrpppppppppppppppppppppppppppppppppppppprrrmK",
    "KmrrrppppppppppppppprrrrrrppppppppppppppprrrrmK",
    ".KmrrrppppppppppppprrrrrrrrrppppppppppprrrrrmK.",
    ".KmmrrrrrppppppprrrrrrrrrrrrrrppppppprrrrrrmmK.",
    "..KmmrrrrrrrrrrrrrrrmmmmmmmrrrrrrrrrrrrrrrmmK..",
    "...KmmmrrrrrrrrrrrmmmmmmmmmmmrrrrrrrrrrrmmmK...",
    "....KmmmmmrrrrrmmmmmKKKKKKKmmmmmrrrrrmmmmmK....",
    ".....KmmmmmmmmmmmmmK.......KmmmmmmmmmmmmmK.....",
    "......KKmmmmmmmmmKK.........KKmmmmmmmmmKK......",
    "........KKKKKKKKK.............KKKKKKKKK........"
  ] };
  const outer = { x: -30, y: 13, rows: [
    "....KKKKKK.......",
    "...KppppppK......",
    "..KpuuuupppK.....",
    ".KruuuWWupppK....",
    ".KpuuWWWuppppK...",
    "KrpuuWWuuuppppK..",
    "KrppuuuuuuppppK..",
    "KrppuuuuuupppprK.",
    "KrpppuuuuppppppK.",
    "KmrppppppppppppK.",
    "KmrpppppppppppprK",
    ".KrpppppppppppprK",
    ".KmrppppppppppprK",
    ".KmrrppppppppprrK",
    "..KmrrpppppppprmK",
    "..KmmrrpppppprrmK",
    "...KmmrrrrrrrrmK.",
    "....KmmmrrrrrmmK.",
    ".....KmmmmmmmmK..",
    "......KKmmmmmK...",
    "........KKKKK...."
  ] };
  const second = { x: -16, y: -1, rows: [
    "....KKKKKK.....",
    "...KppppppK....",
    "..KuuuuppppK...",
    ".KpuuWWuppppK..",
    ".KuuWWWuuppppK.",
    "KruuWWuuuppppK.",
    "KpuuuuuuupppprK",
    "KppuuuuuppppppK",
    "KpppuuuuppppppK",
    "KpppppppppppppK",
    "KrppppppppppppK",
    "KrppppppppppprK",
    "KrppppppppppprK",
    "KmrpppppppppprK",
    "KmrrpppppppprmK",
    ".KmrrpppppprrmK",
    ".KmmrrrrrrrrmK.",
    "..KmmrrrrrrmmK.",
    "...KmmmmmmmmK..",
    "....KmmmmmmK...",
    ".....KKKKKK...."
  ] };
  const third = { x: 2, y: -1, rows: [
    ".....KKKKKK....",
    "....KppppppK...",
    "...KuuuuppppK..",
    "..KuuWWupppppK.",
    ".KuuWWWuuppppK.",
    ".KuuWWuuupppprK",
    "KruuuuuuupppppK",
    "KppuuuuuppppppK",
    "KppuuuupppppppK",
    "KpppppppppppppK",
    "KpppppppppppprK",
    "KrppppppppppprK",
    "KrppppppppppprK",
    "KrpppppppppprmK",
    "KmrpppppppprrmK",
    "KmrrpppppprrmK.",
    ".KmrrrrrrrrmmK.",
    ".KmmrrrrrrmmK..",
    "..KmmmmmmmmK...",
    "...KmmmmmmK....",
    "....KKKKKK....."
  ] };
  const fourth = { x: 14, y: 13, rows: [
    ".......KKKKKK....",
    ".....KKppppppK...",
    "....KuuuupppppK..",
    "...KuuWWuupppprK.",
    "...KuWWWuupppppK.",
    "..KuuWWuuuppppprK",
    "..KuuuuuupppppprK",
    ".KruuuuuupppppprK",
    ".KppuuuuppppppprK",
    ".KpppppppppppprmK",
    "KrpppppppppppprmK",
    "KrpppppppppppprK.",
    "KrppppppppppprmK.",
    "KrrppppppppprrmK.",
    "KmrpppppppprrmK..",
    "KmrrpppppprrmmK..",
    ".KmrrrrrrrrmmK...",
    ".KmmrrrrrmmmK....",
    "..KmmmmmmmmK.....",
    "...KmmmmmKK......",
    "....KKKKK........"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 14, 1, 1);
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
    const t = frame % 48;
    const press=pulse(t,2,9,11,18);
    stretch(palm,0,41,1-press*.14,1-press*.16);
    [outer,second,third,fourth].forEach((toe,i)=>{
      const hop=pulse(t,7+i*5,11+i*5,12+i*5,18+i*5);
      paint(toe,i===0?-2:i===3?2:0,-Math.round(3.5*hop));
    });
    return canvas;
  };
})();
return pawprint_iso;
},
function(){
const wallclock_iso = (() => {
  // 掛け時計　720コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", D: "#35314b", B: "#4a537e", S: "#6888b9",
    C: "#dbf1ff", W: "#fffef9", R: "#f43c49", E: "#ee2034",
    P: "#ff8980", b: "#1e3775", a: "#18254c", c: "#2659a0",
    d: "#6095d5"
  };
  const clock = { x: -32, y: -33, rows: [
    "...........................KKKKKKKKK............................",
    "......................KKKKKcccccccbbKKKK........................",
    "...................KKKcccccdddddddddcccbKKK.....................",
    ".................KKcccdddddddddddddddddddcbKK...................",
    "...............KKcccdddddddddddddddddddddddcbKK.................",
    ".............KKcccdddddddddddddddddddddddddddcbKK...............",
    "............KcccdddddddddddaaaaaaaaaaadddddddddcbK..............",
    "...........KccdddddddddaaaaaadddddddaaaaaaddddddcbK.............",
    "..........KccddddddddaaadddddddddddddccccaaaddccccbKK...........",
    ".........KccdddCCddaadddddddddddddddccccccccaddccccbbK..........",
    "........KccdddWWCaadddddddddddddddccccccccccccaddcccbbK.........",
    ".......KccddCWWWaddddddddddaaaaaaaaaaaccccccccccadcccbK.........",
    "......KccddCWWWaddddddddaaaaaaaaaaaaaaaaaccccccccaddccbK........",
    ".....KccddCWWWCddddddaaaaaSSSSSSSSSSSSSaaaaacccccccadccbK.......",
    "....KccdddCWWCdddddaaaaSSSSSSSSSSSSSSSSSSSaaaaccccccacccbK......",
    "....KcdddCCCCdddddaaaSSSSSCCCCCCCCCCCCCSSSSSaaaccccccacccK......",
    "...KccddCCCdddddaaaSSSSCCCCCCCCCCCCCCCCCCCSSSSaaacccccaccbK.....",
    "...KcdddCCdddddaaaSSSCCCCCCWWWWWWWWWWWCCCCCCSSSaaacccccaccK.....",
    "..KccddCddddddaaaSSCCCCCWWWWWWWWWWWWWWWWWCCCCCSSaaacccccccbK....",
    "..KcddCdaddddaaaSSCCCCWWWWWWWWWWWWWWWWWWWWWCCCCSSaaaccccaccK....",
    ".KccdddaddddaaaSSCCCWWWWWWWWWWWWWWWWWWWWWWWWWCCCSSaaaccccacbK...",
    ".KcdddddddddaaSCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCSaacccccccK...",
    ".KcdddaddddaaSCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCSaaccccacaK..",
    "KccdddddddaaSSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCSSaaccbbcbK..",
    "KcdddaddddaaSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCSaacbbbacK..",
    "KcdddddddaaSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCSaabbbbcaK.",
    "KcdddddddaaSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCSaabbbbbaK.",
    "KcddadddcaSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCSabbbbaaK.",
    "KcddaddcaaSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSaabbbabK.",
    "KcdcdcccaSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCSabbaabaK",
    "KcccccccaSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCSaaaaabaK",
    "KcccccccaCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCaaaaabaK",
    "KccccccaaCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCaaaaabaK",
    "KccccccaaCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCaaaaaaaK",
    "KccccccaSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSaaaaaaK",
    "KccccccaSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSaaaaaaK",
    "KccccccaSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSaaaaaaK",
    "KccccccaSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSaaaaaaK",
    ".KcccccaSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSaaaaaK.",
    ".KccccccaCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCaaaaaaK.",
    ".KccccccaCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCaaaaaaK.",
    "..KcccccaCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCaaaaaaK.",
    "..KcccccaCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCaaaaaK..",
    "...KcccccCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCaaaaaK..",
    "...KcccccaCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCaaaaaaK..",
    "....KccccaCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCaaaaaK...",
    "....KcccccaCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCaaaaaaK...",
    ".....KccccaCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCaaaaaK....",
    ".....KaccccaWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWaaaaaaK....",
    "......KcccccCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCaaaaaK.....",
    ".......KccccaCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCaaaaaK......",
    ".......KaccccaWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWaaaaaaK......",
    "........KccccbCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCaaaaaK.......",
    ".........KcbbbbCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCaaaaaK........",
    "..........KbcbbbaWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWaaaaaaK.........",
    "...........KbccbbbWWWWWWWWWWWWWWWWWWWWWWWWWWWWWaaaaaaK..........",
    "............KbbcbaaCWWWWWWWWWWWWWWWWWWWWWWWWWCaaaaaaK...........",
    ".............KbbccaaaCWWWWWWWWWWWWWWWWWWWWWCaaaaaaaK............",
    "..............KKaaccaaaCWWWWWWWWWWWWWWWWWCaaaaaaaKK.............",
    "................KaaacccaaaCWWWWWWWWWWWCaaaaaaaaaK...............",
    ".................KKaaaaaaaaaaaaaaaaaaaaaaaaaaaKK................",
    "...................KKaaaaaaaaaaaaaaaaaaaaaaaKK..................",
    ".....................KKKaaaaaaaaaaaaaaaaaKKK....................",
    "........................KKKKKaaaaaaaKKKKK.......................",
    ".............................KKKKKKK............................"
  ] };
  const hours = { x: -22, y: -19, rows: [
    "......................D......................",
    ".....................DDD.....................",
    ".....................DDD.....................",
    "...........B.........DDD........B............",
    "..........BBB........DDD.......BBB...........",
    "...........BBB.......DDD.......BBB...........",
    "............BBB......DDD......BBB............",
    ".............B........D........B.............",
    ".............................................",
    ".............................................",
    "....B...................................B....",
    "...BBB.................................BBB...",
    "....BBB...............................BBB....",
    ".....BBB.............................BBB.....",
    "......B...............................B......",
    ".............................................",
    ".............................................",
    ".............................................",
    ".............................................",
    ".............................................",
    ".............................................",
    ".DDDDDD...............................DDDDDD.",
    "DDDDDDDD.............................DDDDDDDD",
    ".DDDDDD...............................DDDDDD.",
    ".............................................",
    ".............................................",
    ".............................................",
    ".............................................",
    ".............................................",
    ".............................................",
    "......B...............................B......",
    ".....BBB.............................BBBB....",
    "....BBB...............................BBBB...",
    "...BBB.................................BB....",
    "....B........................................",
    ".............................................",
    ".............................................",
    ".............B........D........B.............",
    "............BBB......DDD......BBB............",
    "............BBB......DDD.......BBB...........",
    "...........BBB.......DDD.......BBB...........",
    "............B........DDD........B............",
    ".....................DDD.....................",
    ".....................DDD.....................",
    "......................D......................"
  ] };
  const hands = { x: -13, y: -13, rows: [
    ".........................B...",
    "........................KKK..",
    ".......................KKKKB.",
    "......................KKKKKCC",
    ".....................KKKKKCC.",
    "....................BKKKKCC..",
    "....................KKKKBCC..",
    "...................KKKKKCC...",
    ".KKKK.............KKKKKCC....",
    ".KKKKKK..........KKKKKCC.....",
    ".KKKKKKKK.......KKKKKCC......",
    ".KKKKKKKKK.....KKKKKCCC......",
    "CCKKKKKKKKKK..BKKKKCCC.......",
    ".CCKKKKKKKKKKKKKKKBCC........",
    "..CCCKKKKKKKKKKKKKCC.........",
    "...CCCCKKKKKKKKKKCC..........",
    ".....CCCKKKKKKKKCCC..........",
    ".......CCCKKKKKKCC...........",
    ".........CCCKKKCC............",
    "...........CCCCC.............",
    ".............CC.............."
  ] };
  const pin = { x: -4, y: -1, rows: [
    "...KKK...",
    "..KPPRK..",
    ".KWWRPRK.",
    "KPWWRPRKK",
    "KPPPPPRKK",
    "KRPPRREKK",
    ".KEREEKK.",
    "..KKKKK..",
    "...KKK..."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 41, y + 41, 1, 1);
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
    const t = frame % 720;
    paint(clock);
    paint(hours);
    paint(hands);
    const angle=(Math.floor(t/12)+19)*Math.PI/30;
    const x=Math.sin(angle),y=-Math.cos(angle);
    stroke(-Math.round(6*x),3-Math.round(6*y),Math.round(21*x),3+Math.round(21*y),1,"E");
    paint(pin);
    return canvas;
  };
})();
return wallclock_iso;
}
]);
