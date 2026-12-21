window.pixelBatch("201-iso",[
function(){
const samurai_iso = (() => {
  // 若武者　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 90;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    C: "#daeaff", W: "#fffefd", R: "#f43c49", M: "#7e1933",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", b: "#2a56ae", s: "#f39964", a: "#202e63",
    c: "#258ee8", t: "#ffdab3"
  };
  const legs = { x: 4, y: 35, rows: [
    "........................KKKKKKK........",
    ".......................KaBBBaaaK.......",
    "......................KBBBBBBBaaK......",
    ".....................KbBBBBBBBbaaK.....",
    ".....................KBBBBBBBBBaaK.....",
    "....KKKKKKK.........KbBBBBBBBBBbaDK....",
    "...KaBBBaaaK........KbBBBBBBBBBbaDK....",
    "..KBBBBBBBaaK.......KbBBBBBBBBBbaDK....",
    ".KbBBBBBBBbaaK......KbBBBBBBBBBbaDK....",
    ".KBBBBBBBBBaaK......KbBBBBBBBBBbaDK....",
    "KbBBBBBBBBBbaDK.....KbBBBBBBBBBbaDK....",
    "KbBBBBBBBBBbaDK.....KbBBBBBBBBBbaDK....",
    "KbBBBBBBBBBbaDK.....KbBBBBBBBBBbaDK....",
    "KbBBBBBBBBBbaDK.....KbBBBBBBBBBbaDK....",
    "KbBBBBBBBBBbaDK.....KbBBBCCSSSSSCCKK...",
    "KbBBBBBBBBBbaDK.....KbBCSSSSSSSSSSSCK..",
    "KbBBBBBBBBBbaDK.....KbCSSSSSSSSSSSSSCK.",
    "KbBBBBBBBBBbaDK.....KSaaSSSSSSSSSSSaaSK",
    "KbBBBBBBBBBbaDK.....KBSSaaaaSSSSaaaSSDK",
    "KbBBBCCSSSSSCCKK....KBBSSSSSaaaaSSSSBDK",
    "KbBCSSSSSSSSSSSCK...KBBSSSSSSSSSSSBBDDK",
    "KbCSSSSSSSSSSSSSCK...KBBBSSSSSSSBBBDDK.",
    "KSaaSSSSSSSSSSSaaSK...KBBBBBBBBBBBBDK..",
    "KBSSaaaaSSSSaaaSSDK....KKBBBBBBBBBKK...",
    "KBBSSSSSaaaaSSSSBDK......KKKKKKKKK.....",
    "KBBSSSSSSSSSSSBBDDK....................",
    ".KBBBSSSSSSSBBBDDK.....................",
    "..KBBBBBBBBBBBBDK......................",
    "...KKBBBBBBBBBKK.......................",
    ".....KKKKKKKKK........................."
  ] };
  const armor = { x: -2, y: -5, rows: [
    ".........................................K..",
    "........................................KOK.",
    "........................................KOK.",
    ".......................................KOOK.",
    "...........K...........................KOOK.",
    "..........KGK.........................KOGOK.",
    "..........KGGK....KKKKK...............KGGOK.",
    "..........KOYGKKKKDDDDDKKKK..........KGGOOK.",
    "...........KGYGKBBBDDDDDDDDKKK......KGGGOOK.",
    ".........KKKOGYKBBBBBBDDDDDDDDKK....KGGGOK..",
    "........KDBKOGGYKKBBBBBDDDDDDDDDK.KKGGGOOK..",
    ".......KDBBKOOGYGOKKKBBBDDDDDDDDDKOGGGGOK...",
    "......KBBSSBKOGGYGGOOKKKDDDDDKKKKGGGGGOOK...",
    ".....KBBSBBBBKOGGYGGGOOOKKKKKOGGGGGGGGOK....",
    "....KDBSBBBBBBKOGGYYGGGGOOOGGGGGGGGGGOOK....",
    "...KDBBSBBBBBBKOOGGGYYGGGGGGGGGGYYGOOOK.....",
    "...KDBSBBBBBBBBKOOOGGGYYYGGYGYYYGOOOOK......",
    "..KDDSBBBBBBBBBBKOOOGGGGGYYYYGGGOOOKKDK.....",
    "..KDSBBBBBBBBBBBBKOOOOGGYYYYGGOOOKKBBKK.....",
    ".KDDDBBBBBBBBBBBKKKKKOOOGYYGGOOKKBBBBBBKK...",
    ".KDSSBBBBBBBBKBBBBBBBKKKGGGGOOHKBBBBBGGGKK..",
    ".KDbbSSRRDDBBKBGGBBBBBBBKOOOOHKGGGGGGBBBBKK.",
    ".KabbbbRRSSSbDKBBGGGGBBBBKHHHKGBBBBBBBKKKKK.",
    ".KbbbbbRRbbbSSKBBBBBBGGGGBKKKBBBBBKKKKKKKKK.",
    "KabbbbbRRbbbbbKBBBBBBBBBBBBBBBKKKKKKKKKKKKK.",
    "KaaSSabRRbbbbbbKKKKBBBBBBBKKKKKKKKKKKKKKKK..",
    ".KKbbSSRRaaaabbKKKKKKKKKKKKKKKKKKKKKKKKttK..",
    ".KabbbbRRSSSbaaaaDKKKKKKKKKKKKKKKtKKWKtttK..",
    ".KbbbbbRRbbbSSbaaaKKKKKKKKKtttttttKKKKtttK..",
    "KabbbbbRRbbbbbbbDDDKttKKWWKtttttttKBBKtttK..",
    "KaaSSabRRbbbbbbbDDDKttKKWWKttttttttKKttttK..",
    ".KKbbSSRRaaaabbbbDDKttKKKKKttttttttttttttK..",
    ".KabbbbRRSSSbaaaaDDKttKBBBKttttttttttttttK..",
    ".KbbbbbRRbbbSSbaaaDKtttKKKttttttttttttttsK..",
    "KabbbbbRRbbbbbbbDDDDKPPPtttttttttHttttttK...",
    "KaaaaabRRbbbbbbbDDDDKPPPtttttHHHHtttttRK....",
    ".KKKaaaaaaaaabbbbDDDKtttttttttttttttRRRRK...",
    "....KKDDDaaaaaaaaDDKttttttttttttttRRRRRK....",
    "......KKDDDDDDDaaaKRsstttttttttttRRRRRK.....",
    ".......KKKDDDDDDKKRRRRsssttttttRRRRRKK......",
    "......KbbbKKDDKKDDDRRRRRRRsssRRRRRKKaK......",
    "......KaaaabKKaKKKDDRRRRRRRRRRRRRKaSSKK.....",
    ".....KSSMMbaaaaaaaKKKKRRRRRRRRRKKSSaMMbK....",
    ".....KbMRRMMMMRRbaaaaaKKKKRRRKKSRMMMRRMK....",
    ".....KMMMMRRRRMMMMSSSSSbaaKKKMMMMRRRMMMMK...",
    "....KbbMMMMMMMRRRRMMMMaaYYYGORRRRMMMMMMK....",
    "....KaaaMMMMMMMMMMRRRRMMYYYGGMMMMMMMMMSKK...",
    "...KSSSSbaMMMMMMMMMMMMRGYYGGOHMMMMMMSabbbK..",
    "...KbbbbSSSSSSMMMMMMMMMMGGGOOMMMMRbbbbbaK...",
    "...KbbbbbbbbbbRRSSMMMMMMOOOHHSSbRRbbbaaaaK..",
    "..KbbbbbbbbbbbRRbbbbbbMMMMSSbbbbRRbaaaaaaK..",
    "..KaaaabbbbbbbbbbbbbbbbbbbbbbbbbbaaaaaaDDDK.",
    ".KaaaaaaaaaaaaabbbbbbbbbbbbbbbbaaaaaDDDDDDK.",
    "..KKDDaaaaaaaaaaaaaaaaabbbbbbaaaaaDDDDDDDDDK",
    "...KDDDDDDDDDDaaaaaaaaaaaaaaaaaDDDDDDDDDDKK.",
    "....KKKDDDDDDDDDDDDDDDaaaaaaDDDDDDDDDDKKK...",
    ".......KKKKKKDDDDDDDDDDDDDDDDDDDDDDDKK......",
    ".............KKKKKKDDDDDDDDDDDDDDKKK........",
    "...................KKKKKKDDDDDKKK...........",
    ".........................KKKKK.............."
  ] };
  const blade = { x: 13, y: 20, rows: [
    ".......................................................K.",
    "......................................................KBK",
    ".....................................................KCBK",
    "...................................................KKCBK.",
    "..................................................KCWCBK.",
    ".................................................KWWCBBK.",
    "...............................................KKWCCCBK..",
    ".............................................KKCWCCCBBK..",
    "...........................................KKCWWCCCCBK...",
    ".........................................KKCCWCCCCCBK....",
    ".................KKK...................KKCCWWCCCCCBK.....",
    "................KOOOK................KKCCWWCCCCCBBK......",
    "...............KHGOOHK...........KKKKCCWWCCCCCCBKK.......",
    "...............KHGOOOK........KKKCCCWWWCCCCCCBBK.........",
    "...............KHOGOOHK...KKKKCCWWWWCCCCCCCBBBK..........",
    "...............KHHGOOOKKKKCCWWWWCCCCCCCCCBBBBK...........",
    "................KHOGOOHCWWWWCCCCCCCCCBBBBBBKK............",
    "..............KKKHHGOOOWCCCCCCCCCCBBBBBBKKK..............",
    ".........KKKKKRRRRHOGOOHCCCCCCBBBBBBBKKK.................",
    ".....KKKKRRRRRRRRRHHGOOHCCCBBBBBBBKKK....................",
    "..KKKRRRRRRRRRRRRRRHGOOOBBBBBBBKKK.......................",
    ".KRRRRRRRRRRRRRRDDDHOGOOHBBBKKK..........................",
    "KDRRRRRRRRRDDDDDDDDHHGOOOKKK.............................",
    "KDRRRRRDDDDDDDDDKKKKHOGOOHK..............................",
    "KDDDDDDDDDDDKKKK...KHHGOOHK..............................",
    ".KDDDDDKKKKK........KHOOOHK..............................",
    "..KKKKK.............KHHHHHK..............................",
    ".....................KHHHK...............................",
    "......................KKK................................"
  ] };
  const arm = { x: 3, y: 29, rows: [
    "....KKKKK.....................",
    "...KbBbbbK....................",
    "..KBBBBBbbK...................",
    ".KcBBBBBBbbK..................",
    ".KBBBBBBBcbbK.................",
    "KacBBcBBBBbbK.................",
    "KacBBBcBBBcbbKKKKKKKKKKK......",
    "KaccBBBcBBBBBBBBBBBbbSSSKKK...",
    ".KacBBBBcBBBBBBBBBSCCCCSSSSK..",
    ".KaccBBBBccccccccSCCCCCCSSSBK.",
    "..KacBBBBBBBBBBBBCCCCCCSSSSSK.",
    "..KaccBBBBBBBBBBSCCCCCSBBBBBDK",
    "...KacBBBBBBBBBBSSSSSSSSSSSBDK",
    "...KacccBBBBBBBBSSSSSSSSSSBBDK",
    "....KacccccccccccSSSSSSDDDDDK.",
    "....KaabbbbbbbbbbBSSSSSBBBDDK.",
    ".....KaaaaaaaaaaaaDBBBBDDDDK..",
    "......KKaaaaaaaaaaaaaDDDKKK...",
    "........KKKKKKKKKKKKKKKK......"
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
    const t = frame % 48;
    const stage = (t+16)%48;
    const slash = Math.min(1,Math.max(0,Math.min((stage-6)/4,(34-stage)/10)));
    const y = Math.round(3*Math.min(1,Math.max(0,Math.min(stage-1,36-stage)/5)));
    paint(legs);
    paint(armor,0,y);
    each(blade,(x,v,c)=>{
      const u = x-Math.round(19*(1-slash));
      if (u>17) dot(u,v+y,c);
    });
    paint(arm,Math.round(2*slash)-2,y);
    if (stage>=11 && stage<=17) {
      const n = stage-11;
      star(38+4*n,38-Math.round(n*1.7),3,"W");
    }
    return canvas;
  };
})();
return samurai_iso;
},
function(){
const jellymage_iso = (() => {
  // 深海のクラゲ姫　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 88;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", G: "#ffbf2f", a: "#202e63",
    p: "#ff90b5", i: "#cbb7ff", h: "#9c6cfa", g: "#7241b1",
    z: "#9cffe7", n: "#bcf4ff", f: "#49266a"
  };
  const tendrils = { x: 2, y: 21, rows: [
    ".........................................fff.....",
    "........................................fgggf....",
    ".....fff......................fff......fhghggf...",
    "....fgggf....................fgggf....fghgggggf..",
    "...fiiiggf........fff.......fiigggf..fgghggggggf.",
    "..fgigigggf......fgggf.....fgigigggf.fghgggggggf.",
    ".fgiggiggggf....fgggggf...fgiggiggggfggggggggggf.",
    ".fgigigigggf...fghgggggf..fgggigigggfgggggggggf..",
    ".fggiggiggggf.fgghggggggf.fggiggiggfghgggggggf...",
    "..fgigigggggffgghgggggggf..fgigigggfghgggggggf...",
    "...fiigggggggfgghgggggggf...fiiggggfghhgggggf....",
    "...fgigigggggfghgggggggf....fgigiggfghhhggggf....",
    "....figgggggfgggggggggf......figgggfgghhhgggf....",
    "....fgigggggfghgggggggf......fgigggfgghghgggf....",
    "....fgggggggfghhgggggf.......fggggggfghghgggf....",
    "....fiigggggfghhgggggf.......figgggggfghhhgggf...",
    "...fgigiggggfhghhggggf......fgigiggggfhhhhhggf...",
    "...fgiggggggfgghhggggf......fiiigggggffhhhhgggf..",
    "..fgiggggggf.fgghhhgggf....fgiggggggf.fghhhgggf..",
    "..fiigggggf..fgghhhhggf....fgiggggggf..ffhhggggf.",
    "..figgggggf...fghhhhhggf...figgggggf....fhhhgggf.",
    ".fiigggggf....fgghghgggf..fiigggggf......fhhhggf.",
    ".figggggf......fhghghgggf.fiiggggf.......fhhhggf.",
    ".fgggggf........fhhhhgggf.figggggf.......fhhhhhgf",
    "figggggf.........fhhhgggffigggggf.........fhhhhf.",
    "fiiigggf.........fghhhggffiiggggf........fhhhhhf.",
    "fiiiggf...........fhhhgggfiiigggf........fhhhhf..",
    "fiiigggf..........fhgggggfiiiiggf........fzzzhf..",
    ".fiiihhf..........fhgggggffiiiggf........fzzzf...",
    "..fiihhf..........fggggggffiiigggf.......fzzzf...",
    "..fiiihhf........fhhggggf..fiiihhf........fff....",
    "...fiiihhf.......fhghgggf...fiiihhf..............",
    "....fiihhf.......fhggggf.....fiihhf..............",
    ".....fizzzf.....fhhhggf......fiiihhf.............",
    ".....fizzzf....fhhhhhf........fiihhf.............",
    "......fzzzf....fhhhhf..........fzzzf.............",
    ".......fff....fhhhhhf..........fzzzf.............",
    "...............fhhhf...........fzzzf.............",
    "..............fhhhhf............fff..............",
    "..............fzzzhf.............................",
    "..............fzzzf..............................",
    "..............fzzzf..............................",
    "...............fff..............................."
  ] };
  const hood = { x: -1, y: -1, rows: [
    "........................KKKKK.........................",
    "..................KKKKKKhhhhhKKKKKK...................",
    "................KKhhhhhhhhhhhhhhhhhKK.................",
    ".............KKKhhhhhhhhhhhhhhhhhhhhhKKK..............",
    "............KhhhiiiiiiiiiiiiihhhhhhhhhhhK.............",
    "..........KKhiiiiiiiiiiiiiiiiiihhhhhhhhhhKK...........",
    ".........KhhiiiiiiiiiiiiiiiiiiiihhhhhhhhhhhK..........",
    "........KhiiiiiinnnnniiiiiiiiiiiihhhhhhhhhhhK.........",
    ".......KhiiiiinnnnnnnniiiiiiiiiinhhhhhhhhhhhhK........",
    "......KhiiiiWWWWnnnnniiiiiiiiiinznhhhhhhhhhhhhK.......",
    ".....KhhiiinWWWWnnnniiiiiiiiiinzWznhhhhhhhhhhhhK......",
    "....KhhiiinnnnnnnnniiiiiiiiiiiinznhhhhhhhhhhhhhgK.....",
    "...KhhhiinnnnnnnniiiiiiiiiiiiihhnhhhhhhhhhhnhhhhgK....",
    "...KhhiiiinnnnniiiiiiiiiiiiiihhhhhhhhhhhhhnznhhhgK....",
    "..KhhhiiiiiiiiiiiiiiiniiiiiihhhhhhhhhhhhhnzWznhhggK...",
    "..KhhhiiiiiiiiiiiiiinzniiiihhhhhhhhhhhhhhhnznhhhggK...",
    ".KhhhhiiiniiiiiiiiinzWzniihhhhhhhhhhhhhhhhhnhhhhgggK..",
    ".KhhhhhinzniiiiiiiiinzniihhhhhhhhhhhhhhhhhhhhhhhgggK..",
    ".KhhhhhnzWzniiiiiiiiiniihhhhhhhffffffffhhhhzzzzzgggK..",
    "KhhhhhhinzniiiiiiiiiizzzhhhhhhfffffffzzzzzzhhhhhgggfK.",
    "KhhhhziiiniiiiiiiizziiiizzzzfffffzzzziiiKKKhhhhhggggK.",
    "KhiiiizziiiiizzzzziiffffiiiizzzzziiiiffKKGKKiiihhhggK.",
    "KhiiiiiizzzzziiiiiffffffffffiiiiifffffKKGWWKKiihhhggfK",
    "KhiiiiiiiiiiiiiiiafffffffKKKffffffffffKGGWWGKiihhhggfK",
    "KhhiiizziiiiiiiiafffffffKGGGKfffffffffKGGGGGKfhhhhggfK",
    "KhhhizzzziiiiiiiaffffffKGGWWGKffffffffKGGGGGKfhhhhggfK",
    "KghhhzzzzziiiiiaaffffffKGGWWGKffffffffKKGGGKKfhhhgggfK",
    ".KghhzzzzziiiiiaaffffffKGGGGGKfffffffffKKGKKffhhgggffK",
    ".KfghzzzzziiiiiaaffffffKGGGGGKffffffffffKKKppppgggfffK",
    ".KagghzzzziiiiiaaafffffKGGGGGKfffffffffffffppppgggffaK",
    ".KafgghzzhhhhiiaaaffffffKGGGKfffffffaffffffffagggfffaK",
    ".KaaffgghhhhhhhhaaafppppfKKKffffaffaffffffffaggffffaaK",
    "..KaaffgggghhhhhaaaappppfffffffffaaffffffffaagffffaaK.",
    "..KaaafffggggghhhaaaafffffffffffffffffffffaafffffaaaK.",
    "...KaaaffffgggggggaaaaafffffffffffffffffaaafffffaaaK..",
    "....KaaaafffffgggggaaaaaafffffffffffffaaaaffffaaaaK...",
    ".....KaaaafffiffffggaaaaaaaafffffffaaaaaaffffaaaaK....",
    "......KaaaaaafiiffffffaaaaaaaaaaaaaaaaafffaaaaaaK.....",
    ".......KKaaaaaafiifffffffaaaaaaaaaaaffffaaaaaaKK......",
    ".........KKaaaaaaaiiiiiifffffffffiiiaaaaaaaaKK........",
    "...........KKaaaaaaaaaaaiiiiiiiiiaaaaaaaaaKK..........",
    ".............KKKaaaaaaaaaaaaaaaaaaaaaaaKKK............",
    "................KKKKaaaaaaaaaaaaaaKKKKK...............",
    "....................KKKKKKKKKKKKKK...................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 18, y + 12, 1, 1);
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
    const t = frame % 36;
    const phase = t*Math.PI/18;
    const squeeze = Math.round(3*(1-Math.cos(phase*2))/2);
    const y = Math.round(2*Math.sin(phase*2+0.6));
    for (const edge of [true,false]) {
      each(tendrils,(x,v,c,i,j)=>{
        const u = x+Math.round(Math.sin(phase*2-j/5)*j/7);
        if (edge) disc("K",u,v+y,1);
        else dot(u,v+y,c);
      });
    }
    hood.rows.forEach((row,j)=>{
      const w = row.length-2*squeeze;
      for (let i=0;i<w;i++) {
        const k = Math.round(i*(row.length-1)/(w-1));
        if (row[k]===".") continue;
        const edge = (row[k-1]||".")==="." || (row[k+1]||".")===".";
        dot(hood.x+squeeze+i,hood.y+j+y,edge ? "K" : row[k]);
      }
    });
    if (t%18<5) star(31-Math.round(squeeze/4),9+y,3-Math.abs(2-t%18),"W");
    return canvas;
  };
})();
return jellymage_iso;
},
function(){
const beaver_iso = (() => {
  // 丸太のビーバー　40コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 84;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", C: "#daeaff", W: "#fffefd",
    P: "#ff8980", G: "#ffbf2f", O: "#ca7026", H: "#733828",
    h: "#512531", T: "#ea9647", I: "#ffdf9e", J: "#aa5128"
  };
  const fur = { x: -3, y: 0, rows: [
    ".............................................KKKKK........",
    "...........................................KKTTTTOKK......",
    ".......................KKK................KTTTTTTOOJK.....",
    ".....................KKTTOKK....KKKKKKKKKKOTTTTHHHOOJK....",
    "....................KTTTTTOOKKKKOOOOOOOOOOOTTTHHHHHOJK....",
    "...................KTTTTTTOOOOTTTTTTTTOOOOOOOOHHHHHHJK....",
    "..................KTTTTTHHHOTTTTTTTTTTTTOOOOOOOOHHHHJHK...",
    "..................KTTTTHHOTTTTTTTTTTTTTTTOOOOOOOOOHHJHK...",
    ".................KOTTTHHTTTTTTTTTTTTTTTTTOOOOOOOOOOHHHK...",
    ".................KOTTTHTTTTTTTTTTTTTTTTTTOOOOOOOOOOOHK....",
    ".................KOTTTOTTTTTTTTTTTTTTTTTTTTTTTOOOOOOJK....",
    ".................KOOOOTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOJK...",
    ".................KJOOTTTTTTTTTTTTTTTTTTTTTTTTTTTTKKOOJJK..",
    "..................KOOTTTTTTTTTTTTTTTTTTTTTTTTTTTKKWKTJJK..",
    "..................KOOTTTTTTTTTTTTTKKKTTTTTTTTTTTKKKKTTJJK.",
    "..................KOOTTTTTTTTTTTTKKWWKTTTTTTTTTTKHHKTTTJK.",
    ".................KOOOTTTTTTTTTTTTKKWWKTTTTTTTTTTTKKTTTTJHK",
    ".................KOOOTTTTTTTTTTTTKKKKKTTTTTTTTTTTTTTTTTTHK",
    ".....KKK.........KOOOOTTTTTTTTTTTKHHHKTTTKKKKKKKTTTTTTTTHK",
    "...KKHHHKKK......KOOOOOOTTTTTTTTTTKKKTTTKBWWBBKKKIIIITTTTK",
    "..KHHHHHHHHKK....KOOOOOOOOTTTTTTTTTTTTTKBBBBBBBKKKIIIIITTK",
    ".KHHJJHHOHHHHK...KOOOOOOOOTTTTTTTTIIIIIKKBBBBBKKKKIIIIIITK",
    "KHHHHHHOOOHHHHKK.KOOOOOOOOTPPPPTTIIIIIIKKKKKKKKKKKIIIIIIIK",
    "KHJJHHJOOOOHHOHHKKOOOOOOOOTPPPPTIIIIIIIIKKKKKKKKKIIIOIIIIK",
    "KHJHHHHJOOHHHHOOHKOOOOOOOOTTTTTIIIIIOIIIIKKKHKKKIIIIIIIIOK",
    "KHHHJJHHJHHOOHHOHHKOOOOOOOTTTTIIIIIIIIIIIIIIHIIIIIIIHIIIOK",
    "KHHJJJJHHHOOOOHHHOKOOOOOOOOTTTIIIIIIIIOIIIIIHHIIIIHHIIIOOK",
    "KHHJJJJHHHOOOOHHHOOKOOOOOOOTTTIIIIIIIHHIIIHHIIHHHHIIIOOOK.",
    "KHHHJJHHJHHOOHHOHHKKJOOOOOOOTTTIIIIIIIIHHHIIIIIIIIIOOOOK..",
    "KHJHHHHJJJHHHHOOOHKOKJOOOOOOTTTTIIIIIIIIIIIOOTOOOOOOOTTK..",
    "KHJJHHJJJJJHHOOOOKOTTKJJOOOOOTTTTIIIIIIIOOOOTTTTTTTTTTK...",
    "KhHHHHHJJJHHHHOOOKOTTTKJJJJJJOTTTTOOOOOOOOOTTTTTTTTTTK....",
    "KhHHJJHHJHHJJHHOKOOTTTTKJJJJJJJJTTTTTTTTTTTTTTTTTTTKK.....",
    "KhhJJJJHHHJJJJHHKOOTTTTTKHJJJJJJJJTTTTTTTTTTTTTTTHK.......",
    ".KhHJJJHHHJJJJHKOOOTTTTTTKKHHHJJJJJJHTTTTTTTTTHHKKTK......",
    ".KhHJJHHJHHJJHHKOOOTTTTTTTTKKHHHHHHHHHHHHHHHHHKKTTTOK.....",
    "..KhHHHJJJHHHHJKOOOOTTTTTTTTTKKKHHHHHHHHHHHKKKIITTTOK.....",
    "..KhhHJJJJJHHJJKOOOOOTTTTTTTIIIIKKKKKKKKKKKIIIIITTTOOK....",
    "..KhhHHJJJHHHHJKOOOOOOOOOOOOIIIIIIIIIIIIIIIIIIITTTTOOK....",
    "...KhhHHJHHJJHHKJOOOOOOOOOOOIIIIIIIIIIIIIIIIIIITTTTOOK....",
    "....KhhHHHJJJJHKJOOJOOOOOOOOOOIIIIIIIIIIIIIIIITTTTOOOJK...",
    "....KhhHHHJJJJHKJJOJOOOOOOOOOOIIIIIIIIIIIIIIITTTTTOOJJK...",
    ".....KhhHHHJJHHKJJOJOOOOOOOOOOOIIIIIIIIIIIIITTTTTOOOJJK...",
    "......KhhHHHHHJJKJOJOOOOOOOOOOOIIIIIIIIIIIITTTTTOOOOJK....",
    "......KhhhHHHJJJKJOJOOOOOOOOOOOIIIIIIIIIITTTTTTOOOOJJK....",
    ".......KhhhHHHJJJKOJOOOOOOOOOOOIIIIIIIITTTTTTTOOOOJJJK....",
    "........KhhhhHHJHKOJOOOOOOOOOOOTTTTTTTTTTTTTTOOOOJJJK.....",
    ".........KhhhhHHHKOOJOOOOOOOOOOTTTTTTTTTTTTOOOOOJJJJK.....",
    "..........KhhhhhHKOOOJOOOOOOOOOTTTTTTTTTTOOOOOOJJJJKJK....",
    "...........KKhhhhhKOOOJOOOOOOOJOOOOTTOOOOOOOOJJJJJKJJHK...",
    ".............KhhhhKOOOOJOOOOOJJJOOOOOOOOOOOJJJJJJKOJJHHK..",
    "..............KKhhhKKOOOOOOOJJJJJJOOOOOOJJJJJJJJKHJJHHhK..",
    "................KKKhhKKOOHJJJJJJJHHJJJJJJJJJJJKKJHJHHHhK..",
    "...................KKKTKKKHHHHHHHHHHHHHJJJKKKKJJJHHHhhK...",
    "....................KOTTTTKKHHHHHHHHHHHKKKHHHHHHHHhhhK....",
    "....................KOOOOOOOKKKKKKKKKKK.KKKhhhhhhhKKK.....",
    "....................KJOOOOOOOOJJHJHHHhK....KKKKKKK........",
    ".....................KJJJJJJJJJJHHHhhK....................",
    "......................KHHHHHHHHHHhhhK.....................",
    ".......................KKKhhhhhhhKKK......................",
    "..........................KKKKKKK........................."
  ] };
  const wood = { x: 17, y: 22, rows: [
    "...................................KKKKKK......",
    ".................................KKHHHHHHKK....",
    "...............................KKHOOTTTOHHHK...",
    "............................KKKHOOOOOOTTOJHHK..",
    "..........................KKHOOOOOOOOOOOTOHHK..",
    "........................KKHOOTTOOOOOOOTTTTJHHK.",
    "......................KKHOOTTOOOOOOOTTTTTTJHHK.",
    "...................KKKOOOTTOOOOOOOTTJJJJJJJHHhK",
    ".................KKHOOTTTOOOOOOOTTJJKKKKKOJHHhK",
    "...............KKOOOTTOOOOOOOOTTJJTKOOOOJKJHHhK",
    "............KKKOOTTTOOOOOOOOTTJJTTKOOOOOJJKHhK.",
    "..........KKHOOTTOOOOOOOOOTTJJTTTTKOOOHOJJKHhK.",
    "........KKOOOTTOOOOOOOOTTTTTTTTTTKOOOOOHJJHKK..",
    "......KKOOOTTOOOOOOOOTTTTTTTTTTTTKOOOOOJHJHKK..",
    "....KKGGGGGOOOOOOOOTTTTTTTTTTTOJHKJOOOJJJHHK...",
    "...KHGIIIIGGHOOOOTTTTTTTTTTTOJHHJJKJJJJJHHK....",
    "..KHGIJJJJJGGKKKKKTTTTTTTTOJHHJHHHKHJJJHHHK....",
    ".KHGIJTTTTTJKTTTOOKTTTTTHHHHJHHHhhhKHHHHHK.....",
    ".KHIJJTTTTTKTTTTTOOKHHHHJJJHHHhhhhKKKKKKK......",
    "KHGGJTTHHHKTTTTJJOOJKJJJJHHHhhhKKK.............",
    "KHGGJTTHHKOTTTTTOJJJHKHHHHhhhKK................",
    "KHGGJTTHHKOTTTTOOOJJHKHhhhhKK..................",
    "KHHGJJTTTKOOOOOOOJJHHKhhhKK....................",
    "KHHGGJTTTTKJOOOOJJHHKhKKK......................",
    ".KHHGGJJJJJKJJJJJHHKKK.........................",
    ".KHHHGGGGGGGKHHHHHKK...........................",
    "..KHHHGGGGGHHKKKKK.............................",
    "...KHHHHHHHHHKK................................",
    "....KKHHHHHKK..................................",
    "......KKKKK...................................."
  ] };
  const teeth = { x: 36, y: 25, rows: [
    "......HHH..",
    "..HHHHWWWH.",
    ".HWWWWWWWWH",
    ".WWWWBWWWWH",
    "HWWWWBWWWWH",
    "HWWWWBWWWWH",
    "HWWWWBWWWWH",
    "HWWWWBCCCH.",
    "HHCCCBHHH..",
    "..HHHH....."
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
  function disc(color, x, y, rx, ry = rx) {
    for (let j = -ry; j <= ry; j++) {
      for (let i = -rx; i <= rx; i++) {
        if (i*i*ry*ry + j*j*rx*rx <= rx*rx*ry*ry) dot(x+i, y+j, color);
      }
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    paint(fur);
    const bite = t<24 ? Math.round(2-2*Math.cos(t*Math.PI/4)) : 0;
    paint(wood,0,4-bite);
    paint(teeth,0,bite>2 ? 1 : 0);
    if (t>=4 && t<28) {
      const k = (t-4)%8;
      if (k<6) {
        disc("I",45+2*k,30-k+Math.floor(k*k/3),1);
        disc("T",42+k,33+k,1);
      }
    }
    return canvas;
  };
})();
return beaver_iso;
},
function(){
const crossbow_iso = (() => {
  // 鋼の弩　40コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 94;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    M: "#7e1933", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", T: "#ea9647", F: "#fff2ce", I: "#ffdf9e",
    J: "#aa5128"
  };
  const bow = { x: -1, y: -2, rows: [
    "..................................KKKKK...............",
    ".................................KYYYGGK..............",
    "................................KYFFFYGGK.............",
    "...............................KYYFFFYGGOK............",
    "...............................KYYYYYGGGOK............",
    "...............................KGYYYGGGOOK............",
    "...............................KGGGGGGOOHKK...........",
    "...............................KOGGGGOOHHBBK..........",
    "................................KOOOOOHHAWBBK.........",
    ".................................KHHHHHAAAWBBK........",
    "..................................KKDDSSSAAWBBK.......",
    "....................................KDDBSSAAWBBK......",
    ".....................................KDDDSSAAWBBK.....",
    "......................................KDDDSAAAWBDK....",
    ".......................................KKDDSAAWBBK....",
    ".........................................KDSAAAWBDK...",
    ".........................................KDDAAAWBDK...",
    "..........................................KDSAAWBBK...",
    "..........................................KDSAAAWBDK..",
    "..........................................KDDSAAWBBK..",
    "............KKK............................KDSAAAWBDK.",
    ".........KKKHHHKK..........................KDDAAAWBDK.",
    "......KKKHHOOOHHHKKK........................KDSAAWBBK.",
    "...KKKHHHOIIIOOOHHHHKK......................KDSAAAWBDK",
    ".KKHHHOOIIOOOIIOOOOHHHKKK...................KDDAAAWBDK",
    "KHHHOIIIOOOOOOOIIIOOOHHHHKK..................KDAAAWBDK",
    "KHOIIOOOOOOOOOOOOOIIOOOOHHHKKK...............KDAAAWBDK",
    "KHOOOOOOOOOOOOOOOOOOIIIOOOHHHHKK.............KDAAAWBDK",
    "KHOOOOOOOOOJJJJOOOOOOOOIIOOOOHHHKKK..........KDAAAWBDK",
    "KHOOOJJJJJJJJJJJJOOOOOOOOIIIOOOHHHHKK........KAAASWBDK",
    ".KJJJJJJJJJJJJJJJJJOOOOOOOOOIIOOOOHHHKKK....KDKKKSWBDK",
    ".KJJJJJJJJJJJJJJJJJJJJOOOOOOOOIIIOOOHHHHKK..KKYOOKWDDK",
    ".KJJJJJJJJJJJJJJJJJJJJJJOOOOOOOOOIIOOOOHHHKKKYYYOOKDK.",
    ".KJJJJJHHHHHHJJJJJJJJJJJJJJOOOOOOOOIIIOOOHHHYYYGOOHKK.",
    ".KHHHHHHHHHHHHHHHHJJJJJJJJJJJOOOOOOOOOIIOOOYYYGYYOHKK.",
    ".KHHHHHHHHHHHHHHHHHHHHJJJJJJJJJOOOOOOOOOIIYYYGGOOHHKK.",
    "..KKKKKKKKKKKHHTHHHHHHHHJJJJJJJJJJOOOOOOOYYYGGOOHHKDK.",
    "............KHHTHHHHHHHHHHHJJJJJJJJJOOOOYYYGGOOHHJHKK.",
    "............KHHTHHHHHHHHHHHHHJJJJJJJJJJYYYGGOOHHJJJJK.",
    "............KHTHHHHHHHHKHHHHHHHHHJJJJJYYYGGOOHHJJJJHHK",
    "...........KHHTHHHHHHHK.KKHHHHHHHHJJJHGYGGOOHHJJJJJHHK",
    "...........KHHTTHHHHHHK..KHHHHHHHHHHJHGGGOOHHJJJJJHHHK",
    "...........KHHHHTTHHHK....KKHHHHHHHHHHHHOOHHJJJJJJHHK.",
    "...........KHHHHHHHHHK......KKKKHHHHHHHHHHHJJJJJJHHHK.",
    "............KKHHHHHHK........KKKKKKHHHHHHHHHJJJJJHHHK.",
    "..........KKKKKKKKHHK......KKAAAAAAKKHHHHHHHHHJJHHHHK.",
    ".........KYYYGGKKKKKKKKKKKKAAAACCCCSSKKHHHHHHHHHHHHK..",
    "........KYYYYYGGAAAAAAAAAAACCCCASSSSBBBKKHHHHHHHHHHK..",
    ".......KYYYYYYGGOCCCCCCCCCCAASSSSBBBBDDDDKKHHHHHKKK...",
    ".......KYYYYYGGGOAAAAAAAAAASSSBBBBDDDDDKK..KKKKK......",
    ".......KGYYYGGGOOSSSSSSSSSSSBBBDDDDDDKK...............",
    ".......KGGGGGGOOHBBBBBBBBBBBBDDDDDKKK.................",
    ".......KOGGGGOOHHDDDDDDDDDDDDDDKKK....................",
    "........KOOOOOHHDDDDDDDDDDDDDKK.......................",
    ".........KHHHHHKKKKKKKKKKKKKK.........................",
    "..........KKKKK......................................."
  ] };
  const bolt = { x: 2, y: 8, rows: [
    "...KK....................................................",
    "..KMMKK..................................................",
    "...KRRMKK................................................",
    "...KMRRRMKK..............................................",
    "....KRRRRRRKK............................................",
    "...KKKRRRRRRRK...........................................",
    "..KHIIMRRRRRRRK..........................................",
    "..KHHHIIRRRRRRK..........................................",
    "..KHHMMMIIRRRRRK.........................................",
    "..KKMMMRRMIIRRRK.........................................",
    ".KMMRRRRRRRMIIRRKKK......................................",
    "KMRRRRRRRRRRRMIIIIHKK....................................",
    ".KKMRRRRRRRRRRRMIIIIHKKK.................................",
    "...KKMMMRRRRMMMHHHHHIIIHKK...............................",
    ".....KKKMMMKKKKKKHHHHHHIIHKKK............................",
    "........KKK......KKHHHHHHIIIHKK..........................",
    "...................KKKHHHHHHIIHKKK..........K............",
    "......................KKHHHHHHIIIHKK.......KWK...........",
    "........................KKKHHHHHHIIHKK.....KWWK..........",
    "...........................KKHHHHHHIIHKKK..KWWWK.........",
    ".............................KKKHHHHHIIIHKKKWWWWK........",
    "................................KKHHHHHHIIHWWWWWWK.......",
    "..................................KKHHHHHHIWWWWWWWK......",
    "....................................KKKHHHCCWWWWWWBK.....",
    ".......................................KKHHSCCWWWWWK.....",
    ".........................................KSSSSCCWWWWK....",
    "........................................KBSSSSSSCCWWWK...",
    ".......................................KBSSSSSSSSSCCWWK..",
    "......................................KBSSSSSSSSSSSSCCWK.",
    ".....................................KBBBBBBBBBBBBBBBBBBK",
    "......................................KKKKKKKKKKKKKKKKKK."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 21, 1, 1);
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
    const t = frame % 40;
    const age = (t+12)%40;
    const fired = age>=20 && age<29;
    const tension = fired ? 0 : Math.max(0,Math.min(12,age-4));
    const middle = 18-tension, height = 15+Math.round((12-tension)*0.41);
    for (const [x,y] of [[35,4],[11,48]]) {
      line("D",x,y,middle,height,2);
      line("F",x,y,middle,height);
    }
    paint(bow);
    if (age<23 || age>=29) {
      const dx = fired ? 5*(age-19) : 12-tension;
      paint(bolt,dx,Math.round(0.41*dx));
    }
    return canvas;
  };
})();
return crossbow_iso;
},
function(){
const donut_iso = (() => {
  // いちごドーナツ　44コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", c: "#258ee8", m: "#981859",
    p: "#ff90b5", i: "#cbb7ff", y: "#9b7d71", X: "#3bd7bf",
    T: "#ea9647", u: "#ffcedc", d: "#64ceff", J: "#aa5128",
    j: "#482333", z: "#9cffe7", r: "#de4180"
  };
  const ring = { x: -1, y: 0, rows: [
    "...............................K...............................",
    "......................KKKKKKKKKuKKKKKKKKK......................",
    "..................KKKKuuuuuuuuuuuuuuuuuuuKKKK..................",
    "...............KKKuuuuuuuuuuuuuuuuuuuuuuuuuuuKKK...............",
    ".............KKuuuuuuuuuuuuuuuuuuuuuuuuuuuuuppppKK.............",
    "...........KKuuuuuuuuuuuuuuuuuuuuuuuuuuuuuupppppppKK...........",
    "..........KuuuuuuuuuuuuuuuuuuuuuYYuuuuuuuuppppppppppK..........",
    "........KKuuuuuuuuuuuduuuuuuuuuYWYYYuuuupWpppppppppppKK........",
    ".......KuuuuuuuuuuuudWduuuuuuuuuYYYYYuupWWWppppppppppppK.......",
    "......KuuuuuuuuuuuuuddduuuuuXuuuuuYYuppppWWWppppppppppppK......",
    ".....KuuuuuuuuuuuuuuuddduuXXXXuuuuuuppppppWWWppXpppppppppK.....",
    "....KuuuuuuuuuuuuWWuuddduXXXXuuuuupppppppppWppXWXpppppppppK....",
    "...KuuuuuuuuuuuWWWWuuuduXWXXuuuuupppppppppccpppXXXpppppppppK...",
    "..KuuuuuuuuuuWWWWWuuuuuuuXurrrrrrrrrppppcccccppXXXppppppppppK..",
    "..KuuuuuuuuuWWWWuuuuuuuurrrOOOOOOOOOrrrcWcccppppXXXpppppppppK..",
    ".KuuuuuuuuuuWWuuuuuuuurrOOOOOOOOOOOOOOOrccpppppppXppppYppppppK.",
    ".KuuuuuuuuuuuuuuuuuuurrOOOOOOOOOOOOOOOOOrrpppppppppppYWYYppppK.",
    "KuuuuuuuuuXuuuuuiuuurrOOOOKKKKKKKKKKKOOOOrrpppppppppppYYYYppppK",
    "KuuuuuuuuXXXuuuiWiurrOOOKK...........KKOOOrrpppppppppppYYYYpppK",
    "KuuuuuuuXXXuuuuiiiurHHHK...............KHHHrpppppppppppppYppppK",
    "KuuuuuuXWXuuuuuiiirrHHK.................KHHrrpppppppppppppppppK",
    "KuuuuuuuXuuuuuuuiurrHK...................KHrrpppppppppppppppppK",
    "KuuuuuuuuuuiuuuuuurrHK...................KHrWWWWWpppppppppppppK",
    "KuuuuuuuuiiiiuuuuuprHK...................KHWWWWWWWpppdppppppprK",
    "KpuuuuuuiWiiuuuuppzzrHK.................KHrrWWWWWppddddpppppprK",
    "KppuuuuuuiiuuuuppzWzzzHK...............KHrrpppppppddddpppppprrK",
    "KrpuuuuuuuuuupppppzzzzzHKK...........KKHrrpppppppdWddppppppprJK",
    "KOrppuuuuuuuppppppppzzrrHHKKKKKKKKKKKHHrrpppppppppdpppppppprrHK",
    "KJOrrruuuuppddpppppppppprrrHHHHHHHHHrrrppppppppppppppppppprrrHK",
    ".KOOTTrpuppdWdddppppppppYppWWWrrrrrrppppppppppYpppppppppprrrmK.",
    ".KJOOTTpppppdddddpppppYYYYWWWWWpppppppppppppYYYYpppppppprrrrrK.",
    ".KJOOTTpppppppddpppppYYYYppWWWpppppppppppppYWYYppppppprrrrrmHK.",
    ".KJJOOTrppppppppppppYWYYppppppppppppXpppppppYYppppppprrrrrmmHK.",
    "..KJOOOTpppppppppppppYpppppppppppppXWXppppppppppppprrrrrrmmrK..",
    "..KJJOOOpppppppppppppppppppppppppppXXXppppppppppprrrrrJJJrrHK..",
    "..KJJOOOrpppprrrppppppppppppppppppppXXXpprppppprrrrrrJJJJJHHK..",
    "...KJJOOOppppTTGppppppppppprrpppppppXXXprGrpprrrrrOJJJJJJHHK...",
    "...KJJJOOppprTTTrppppppppppGGrpppppppXppTTTrrrrrrOJJJJJJHHHK...",
    "....KJJJOrppTTTTTppppppppprGGGppppppppprTTTrrrrrOJJJJJJJHHK....",
    "....KJJJJOrrOOTTTrppppppppGGGGpppprrrrrrTTTOrrrmJJJJJJJHHHK....",
    ".....KJJJJrOOOOTTTrrppppppTTTTrrrrrrrrrTTOOOrmmrJJJJJJHHHK.....",
    "......KJJJJOOOOOOTTTrrrrrrTTTTTrrrrrrrrOOOOOrmmJJJJJJHHHK......",
    "......KJJJJJJOOOOOOOTTrrrTTTTTTrrrrrrrOOOOOOJmrJJJJJJHHHK......",
    ".......KJJJJJJOOOOOOOOOrrTTTTTTTrrrrrrOOOOJJJrJJJJJJHHHK.......",
    "........KJJJJJJJOOOOOOOOOOOOOOOOrrrOOOOOJJJJJJJJJJJHHHK........",
    ".........KJJJJJJJJOOOOOOOOOOOOOOOOOOOOJJJJJJJJJJJJHHHK.........",
    "..........KJJJJJJJJJJOOOOOOOOOOOOOOJJJJJJJJJJJJJHHHHK..........",
    "...........KKJJJJJJJJJJJJJJOOJJJJJJJJJJJJJJJJJJHHHKK...........",
    ".............KJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHK.............",
    "..............KKJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHKK..............",
    "................KKKJJJJJJJJJJJJJJJJJJJJJJJJHKKK................",
    "...................KKKJJJJJJJJJJJJJJJJJJJKKK...................",
    "......................KKKKKKKKKJKKKKKKKKK......................",
    "...............................K..............................."
  ] };
  const chip = { x: -2, y: -2, rows: [
    ".jjj.",
    "jyWHj",
    "jHHHj",
    "jHHHj",
    ".jjj."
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
    const t = frame % 44;
    paint(ring);
    for (const [x,y,delay] of [[47,19,0],[32,10,5],[28,34,10]]) {
      const age = (t+24-delay)%44;
      const lift = age<8 ? y-Math.round(y*age*age/64) : [0,3,4,3,0][age-8] || 0;
      paint(chip,x+Math.round(lift/3),y-lift);
    }
    if (t>=9 && t<16) star(12+t-9,16-(t-9),4-Math.abs(12-t),"W");
    return canvas;
  };
})();
return donut_iso;
},
function(){
const well_iso = (() => {
  // つるべ井戸　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 88;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", a: "#202e63",
    T: "#ea9647", d: "#64ceff", J: "#aa5128", n: "#bcf4ff"
  };
  const house = { x: 0, y: -2, rows: [
    "..................KK.........................................",
    ".................KPPKKK......................................",
    "................KRRRPPPKK....................................",
    "...............KMRRRRRRPPKKK.................................",
    "..............KMRRRRRRRRRPPPKKK..............................",
    ".............KMPRRRRRRRRRRRRPPPKK............................",
    "............KMERPPRRRRRMRRRRRRRPPKKK.........................",
    "...........KRRREERPPPRMRRRRRRRRRRPPPKKK......................",
    "..........KMRRRRREEERMPRRRRRRRRRRRRRPPPKK....................",
    ".........KMRRRRRRRRRMERPPPRRRRMRRRRRRRRPPKKK.................",
    "........KMPRRRRRRRRRRREEERPPPMRRRRRRRRRRRPPPKK...............",
    ".......KMERPPRRRRRMRRRRRREERMPPRRRRRRRRRRRRRPPK..............",
    "......KRRREERPPPRMRRRRRRRRRMERRPPRRRRMRRRRRRRJPK.............",
    ".....KMRRRRREEERMPRRRRRRRRRRREEERRRRMRRRRRRRJJJPK............",
    "....KMRRRRRRRRRMERPPPRRRRMRRRRRREERMRRRRRRRRJTJPK............",
    "...KMPRRRRRRRRRRREEERPPPMRRRRRRRRRMEERRRRRRJTJTJPK...........",
    "..KMERPPRRRRRMRRRRRREERMPPRRRRRRRRRRREERRRJTJHJTJPK..........",
    ".KRRREERPPPRMRRRRRRRRRMERRPPRRRRMRRRRRREEJJTHHHJTJJK.........",
    "KJJJRRREEERMPRRRRRRRRRRREEERRRRMRRRRRRRRRJTJHKHHTJJK.........",
    "KHTTJJJRRRMERPPPRRRRMRRRRRREERMRRRRRRRRRJTJHHKKHHTJJK........",
    "KHHHTTTJJRRREEERPPPMRRRRRRRRRMEERRRRRRRJTJHHK.KKHHTJJK.......",
    "KHHHHHHTTJJJRRREERMPPRRRRRRRRRRREERRRRJTJHHKKKOOKKHTJJK......",
    "KHHHHHHHHTTTJJJRRMERRPPRRRRMRRRRRREERRJTHHKKTOOOOOKHTJHK.....",
    ".KKHHHHHHHHHTTTJJRREEERRRRMRRRRRRRRRRJTJHHKKJTTOOOTKHTJK.....",
    "...KKKHHHHHHHHHTTJJJRREERMRRRRRRRRRRJTJHHK.KJJJTTTOOKHTJK....",
    "....KJKKKHHHHHHHHTTTJJJRMEERRRRRRRRJTJHHK..KJTJJOOOOOKHTJK...",
    "....KJTJJKKKHHHHHHHHTTTJJJREERRRRRRTJHHK...KJTJJOOOOOKKTJHK..",
    "....KJTJJOOOKKKHHHHHHHHTTTJJREERRRTJHHHKKKKKJTJJOOHOOK.KTJK..",
    "....KJTJJOOOOOKKKHHHHHHHHHTTJJJRRJTJHHKJJJJKKKKJOOHOOK..KTJK.",
    "....KJTJJOOOOOK..KKKHHHHHHHHTTTJJTJHHKOOOJJJJJJKKKHOOK...KTHK",
    "....KJTJJOOOOOK.....KKKHHHHHHHHTTJHHKJJJJOOOOJJJJJKOOK....KK.",
    "....KJTJJOOOOOK........KKKHHHHHHHHHHKHHHHJJJJOOOJJHKOK.......",
    "....KJTJJOOOOOK...........KKKHHHHHHKKHHHHHHHHJJJJJHKOK.......",
    "....KJTJJOOOOOK..............KKKHHK..KKKKHHHHHHHHHHKOK.......",
    "....KJTJJOOOOOK.K..KKKKKKKKKKSKKKKKKKKKK.KKKKHHHHHKOOK.......",
    "....KJJJJOOOOOKKSKKCCCCCCCCCCSCCCCCCCCCCKKSKJKKKKKOOOK.......",
    "....KJJJJOOOOOKCCSCCCCCCCCCCCSCCCCCCCCCCCSCKJTJJOOOOOK.......",
    "....KJJJJOOOOOKCCCSCBBBBBBBBBBBBBBBBBBBCSCCKJTJJOOOOOK.......",
    "....KJJJJOOOOOKCBBBBBBBBBBBBBBBBBBBBBBBBBBBKJTJJOOOOOK.......",
    "....KJJJJOOOOOKBBBBBDDDDDDDDDDDDDDDDDDDBBBBKJTJJOOOOOK.......",
    "....KJJJJOOOOOKBDDDDDDDDDDDDDDDDDDDDDDDDDDDKJJJJOOOOOK.......",
    "....KJJJJOOOOOKDDDDDDDDDDDDDDDDDDDDDDDDDDDDKJJJJOOOOOKK......",
    "...KKHJJJOOOOHKDDDDDDDDDDDDDDDDDDDDDDDDDDDDKJJJJOOOOOKCK.....",
    "...KKHHHJOOHHHKDDDDaaaaaaaaaaaaaaaaaaaaaDDDKJJJJOOOOOKCK.....",
    "...KSKHHHHHHHKDaaaaaaaaaaaaaaaaaaaaaaaaaaaaKJJJJOOOOOKSK.....",
    "...KCCKKHHHKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKJJJJOOOOOKCK.....",
    "...KCCCCKKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKJJJJOOOOOKCK.....",
    "...KACCCCBDaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKHJJJOOOOHKBK.....",
    "...KAACCCCSSaaaadddaaaaaadddaaaaaaaaaaaaaaaKHHHJOOHHHKBK.....",
    "...KAABCSSCCCaaaaaaddddddaaaaaaaaaaaaaaaaaaaKHHHHHHHKBBK.....",
    "...KSABACCCCCCCaaaaaaaaaaaaaaaaaaaaaaaaaaaaaCKKHHHKKBBBK.....",
    "...KSSBACCCCCCCCCCCSaaaaaaaaaaaaaaaaaaaaSCCCCCCKKKSABBBK.....",
    "...KSSBACCCCCBCCCCSCCCCCCCCCCSCCCCCCCCCCCSCCABSSSSSSBBDK.....",
    "...KSBSSACCCABCCCSCCCCCCCCCCCSCCCCCCCCCCAASAABSSSSBBBBDK.....",
    "...KSBSSAAAAABCCCCCCCCABCCCCCSCCCCABCAAAAAAAABSBBBBBABDK.....",
    "...KBBSSAAAAABACCCCCCCABCCCCCCCCCCABCAAAAAAAABBBBBBBDBDK.....",
    "...KBBSSABAAABAAAAACCCABCCCCCCCCCCABCAAASSSSSBBABBBBDDDK.....",
    "...KSBBSABAAAAAAAAAAAAABAAAAAAAAAAABASSSSSSSSSBABBBBDDDK.....",
    "...KSSBBABAAAAAAAABAAAAAAAAAAAAAAAAAASSSBSSSSSBABBDDDDDK.....",
    "...KSSBBSBSSAAAAAABAAAAAAAAAABAAAAAAASSABSSSSSBDBDDDBDDK.....",
    "...KBSBSASSSSSSAAABAAAAAAAAAABAAAAAAASSABSSSBDDDDDBABDDK.....",
    "...KBBBSAAAASSSSSABAAAAAAAAAABAAAAAAASSABBBBBDDBBBBABDDK.....",
    "....KBBSAAAAABASSSBSSSSSSSSSABSSSSSSSBBBBBBBSBBBBBBBBDK......",
    ".....KBBSAAAABAAAAASSSSSSSSSSBSSSSSSSBBBSSSSABBBBBDDDK.......",
    "......KBSSSSABAAAAAAAAABAAAAAAAAAAABASSSSSSSABBDDDDDK........",
    ".......KKSSSABSAAAAAAAABAAAAAAAAAAABASSSSSSSABDDDDKK.........",
    ".........KKKSBSSSSSAAAABAAAAAAAAAAABASSSBBBBBBDKKK...........",
    "............KKKSSSSSSSSBSSSSSSSSSSSBSBBBBBBBKKK..............",
    "...............KKKKSSSSSSSSSSSSSSSSSSBBBKKKK.................",
    "...................KKKKKKKKKKKKKKKKKKKKK....................."
  ] };
  const wheel = { x: 22, y: 18, rows: [
    ".......K.........",
    ".....KKOKKKK.....",
    "....KGOOOYGGK....",
    "...KYYOOOYGGGK...",
    "..KYYYOOOJJGGOK..",
    ".KGYYJJOOOJJGOHK.",
    ".KYYJJJCCAJJGGGK.",
    ".KGYJJCCCABGGGGGK",
    ".KGGGGCCAABGGGGK.",
    "KGGGGGAAABDGJOHK.",
    ".KGGGGJBDDJJJHHK.",
    ".KOGGJJJOOOJHHHK.",
    "..KOOOJJOOOHHHK..",
    "...KOOOOOOOHHK...",
    "....KHHHOOOHK....",
    ".....KKKKOKK.....",
    ".........K......."
  ] };
  const pail = { x: 19, y: 29, rows: [
    "........KKKKKK........",
    ".......KDDDDDDK.......",
    "......KDDDDDDDDK......",
    ".....KDDDDDDDDDDK.....",
    "....KDDDKKKKKKDDDK....",
    "...KDDDKKKKKKKKDDDK...",
    "..KDDDKTTTTTTTTTDDDK..",
    ".KDDTTdddddddddddTTDK.",
    "KDDTddddnnnnnddddddTDK",
    ".KDBddnndddddddddddBK.",
    "..KBdddddddddddddddBK.",
    "..KBBBdddddddddddBBBK.",
    "..KOBBBBBBBBBBBBBBBHK.",
    "..KOOOOBBBBBBBBBOJJHK.",
    "..KOOOOHOOOOOOHOOJJHK.",
    "..KOOOOHOOOOOOHOOJJHK.",
    "..KSSOOHOOOOOOHOOJSSK.",
    "..KJOSSHOOOOOOHOSSJHK.",
    "..KJOOOSSSOOOSSSJHHHK.",
    "...KOOOOOOSSSOJJJHHK..",
    "....KKKOOOOOOOJJKKK...",
    ".......KKKKKKKKK......"
  ] };
  const wall = { x: 3, y: 42, rows: [
    "KSSSS...........................................SSSSK",
    "KCCCCB.........................................BCCCCK",
    "KCCCCBD.......................................DBCCCCK",
    "KACCCCBD.....................................DBCCCCBK",
    "KAACCCCSSaa...............................aaSSCCCCBBK",
    "KAABCSSCCCaaaa.........................aaaaCCCSSCBBBK",
    "KSABACCCCCCCaaaaaaaa.............aaaaaaaaCCCCCCSABBBK",
    "KSSBACCCCCCCCCCCSaaaaaaaaaaaaaaaaaaaaSCCCCCCSSSSABBBK",
    "KSSBACCCCCBCCCCSCCCCCCCCCCSCCCCCCCCCCCSCCABSSSSSSBBDK",
    "KSBSSACCCABCCCSCCCCCCCCCCCSCCCCCCCCCCAASAABSSSSBBBBDK",
    "KSBSSAAAAABCCCCCCCCABCCCCCSCCCCABCAAAAAAAABSBBBBBABDK",
    "KBBSSAAAAABACCCCCCCABCCCCCCCCCCABCAAAAAAAABBBBBBBDBDK",
    "KBBSSABAAABAAAAACCCABCCCCCCCCCCABCAAASSSSSBBABBBBDDDK",
    "KSBBSABAAAAAAAAAAAAABAAAAAAAAAAABASSSSSSSSSBABBBBDDDK",
    "KSSBBABAAAAAAAABAAAAAAAAAAAAAAAAAASSSBSSSSSBABBDDDDDK",
    "KSSBBSBSSAAAAAABAAAAAAAAAABAAAAAAASSABSSSSSBDBDDDBDDK",
    "KBSBSASSSSSSAAABAAAAAAAAAABAAAAAAASSABSSSBDDDDDBABDDK",
    "KBBBSAAAASSSSSABAAAAAAAAAABAAAAAAASSABBBBBDDBBBBABDDK",
    ".KBBSAAAAABASSSBSSSSSSSSSABSSSSSSSBBBBBBBSBBBBBBBBDK.",
    "..KBBSAAAABAAAAASSSSSSSSSSBSSSSSSSBBBSSSSABBBBBDDDK..",
    "...KBSSSSABAAAAAAAAABAAAAAAAAAAABASSSSSSSABBDDDDDK...",
    "....KKSSSABSAAAAAAAABAAAAAAAAAAABASSSSSSSABDDDDKK....",
    "......KKKSBSSSSSAAAABAAAAAAAAAAABASSSBBBBBBDKKK......",
    ".........KKKSSSSSSSSBSSSSSSSSSSSBSBBBBBBBKKK.........",
    "............KKKKSSSSSSSSSSSSSSSSSSBBBKKKK............",
    "................KKKKKKKKKKKKKKKKKKKKK................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 11, 1, 1);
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const phase = t*Math.PI/28;
    const depth = Math.round(8-8*Math.cos(phase));
    paint(house);
    line("H",29,26,29,32+depth,2);
    turn(wheel,30,26,depth*0.23*180/Math.PI,0,0,true);
    paint(pail,0,depth);
    if (t<7) {
      const x = 39+Math.floor(t/3);
      disc("d",x,39+t,1);
      dot(x,39+t,"W");
    }
    paint(wall);
    return canvas;
  };
})();
return well_iso;
},
function(){
const dandelion_iso = (() => {
  // 綿毛のたんぽぽ　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 89;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", O: "#ca7026", H: "#733828",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55",
    T: "#ea9647", F: "#fff2ce", I: "#ffdf9e", J: "#aa5128"
  };
  const plant = { x: -6, y: 36, rows: [
    ".KK........KK................................................",
    "KVVKKKK...KVVKK......K.............................KK........",
    ".KUUVVVKKKKKVVVKK...KVKK................K.......KKKVVK.......",
    ".KVUUUVVVVVKUUVVVKKK.KVVKK.............KVK...KKKVVVVVK.......",
    "..KVUUUUUVVVUUUUVVVVKUVVVVK...........KVVKKKKVVVVUUVVK.......",
    "...KVUULLUUVUUUUUUVVVVUVVVVK........KKVNVKVVVVNUUUUVKKKKKKKK.",
    "...KVVUUNLLUUUUUUUUUVVUUVVVK.......KVVNUVVVVNUUUUUVVVVVVVVVVK",
    "....KVVUUNNLLUUUUUUUUUVUUVVK......KVVVUUVNNUUUUUUUVVVNNNNNVK.",
    "....KVVVUUNNNLLUUUUUUUUUUUVVK....KVVVUUUNUUUUUUUULLUUUUNNVK..",
    ".....KVVVUNNNNULLUUUUUUUUUUVK....KVVUUUUUUUUUULLLUUUUNNVVK...",
    "....KVVVUUUNNNNNULLUUUUUUUUUK...KVVUUUUUUUULLLUUUNNNNNVVK....",
    "...KVVVUUUUNNNNNNUULUUUUUUUUK...KVVUUUUUULLUUNNNNNNNVVVK.....",
    "..KVVVUUNNNNNNNNNNNULUUUUUUUVK.KVVUUUUULLUNNNNVVNNVVVVK......",
    "...KKVVVUNNNNNNNNNNNULUUUUUUVK.KVNUUUULUNNNNNVVVKVVVVK.......",
    ".....KKKKVVNNNNNNNNNNNLUUUUUVKKVVUUUULUNNNNNVVVK.KKVK........",
    "........KVVVNNNNNNNNNNNLUUUUUKKVNUULLNNVNNNVVVK....K.........",
    ".......KVVVVVVNNNNNNNNNNLUUUUVVNUULNNNNVVNVVVK...............",
    ".......KVVVVVVVVNNNNNNNNNLUUUVVNLLNNNNVKVVVVK................",
    "......KVVVVVVVVVVVNNNNNNNNLUUVNLNNNNNVK.KKVKKK...............",
    ".....KVVVVVVVVVVVVVVVNNNNNNLUVVVVVVNVKKKKKVVVVK..............",
    "......KKKKKKKKKKKKVVVVVNNNNNUVVUUUUUUVVVVVVVVVK..............",
    "..................KKKVVVVVNNVVVLLUUUUUUUUUUVVKK..............",
    ".....................KKKVVVVVVVVVLLLLUUUUUVVVVVKKKKK.........",
    "........................KKKVVVVVVVVUULLLLUUUUUVVVVVVKKK......",
    "...........................KKKVVVVVVUUUUULLUUUUUUUUUUVVK.....",
    ".............................KVVVVVVVUUUUUUUUUUUUUUVVKK......",
    ".............................KVVVVVVVVUUUUUUUUUVVVKKK........",
    ".............................KVVVVKKKKVVUUUVVVVVKK...........",
    "..............................KKKK....KVVVVVVKKK.............",
    ".......................................KVVKKK................",
    "........................................KK..................."
  ] };
  const stem = { x: 15, y: 18, rows: [
    "......VVV......",
    ".....VNNNV.....",
    "....VVUNNVV....",
    "....VVUNNVV....",
    "...VNNNNNNNV...",
    "..VNNNNNNNNNV..",
    ".VNNNNNNNNNNNV.",
    "VNNNNNNNNNNNNNV",
    "VNNNNNNNNNNNNNV",
    "VNNNNNNNNNNNNNV",
    ".VNNNNNNNNNNNV.",
    "..VNNNNNNNNNV..",
    "...VNNNNNNNV...",
    "...VVLNNVVV....",
    "...VVLNNVV.....",
    "...VVLNNVV.....",
    "...VVLNNVV.....",
    "...VNLNNVV.....",
    "..VVULNNVV.....",
    "..VVULNVVV.....",
    "..VVLNNVV......",
    "..VVLNNVV......",
    "..VVLNNVV......",
    "..VVLNNVV......",
    "..VVLNNVV......",
    "..VVLNNVV......",
    "..VVLNNVV......",
    "..VVLNNVV......",
    "..VVLNNVV......",
    "..VVLNNNV......",
    "..VVLUNNVV.....",
    "..VVVLNNVV.....",
    "...VVLNNVV.....",
    "...VVLNNVV.....",
    "...VVLNNVV.....",
    "...VVLNNVV.....",
    "...VVLNNVV.....",
    "...VVLNNVV.....",
    "...VVLNNVV.....",
    "...VVNNNVV.....",
    "...VVVVVVV.....",
    "....VVVVV......",
    ".....VVV......."
  ] };
  const puff = { x: 0, y: -4, rows: [
    ".................BBB.BBB.BBB.................",
    "..............BBBSSSBSSSBSSSBBB..............",
    ".............BSSSCCCSWWWSCCCSSSB.............",
    "...........BBSCCCCCCWWWWCCCCCCCSBB...........",
    "..........BSSCCCCWFWWWFWCWFCCCCCSSB..........",
    "........BBSWWCWFCCCCWWWWCCCCWFWWWWSBB........",
    ".......BSSWWWCCCCCCCWWWWWCCCCCWWWWWSSB.......",
    "......BSCCWWFWCCCWWCWWAWWCWWCCWWFWCCCSB......",
    ".....BSCCCWWWWWWCWWCWWAWWCWWCWWWWCWCCCSB.....",
    ".....BSCCFCWWWWWCWWCWWAWWCWWCWWWWCCFCCSB.....",
    "....BSCCWCCCWWAWWCWCCWCWCWWCWWAWWCCCCCCSB....",
    "...BSCCWCCCCWWWAWWFWWWWFWWWCWWWWWCCCWCCCSB...",
    "...BSCCFCCWWCWWAWCWCCWCWCWCWCWCWCCCCCFCCSB...",
    "..BSWCWCCCWWCWCWAWWACWAWCWCWWFWWWCCCCWWWWSB..",
    ".BSWWWCCCWCWWFWWWACAWCAWWWCACWCWWCCCCWWWWWSB.",
    ".BSWWFWWWWWCCWCCWAWCACAWTCWAWWWWWCCCCWWFWWSB.",
    ".BSWWWWWAAWWWWWWCWACAIIWTCAACWWCWCCAAWWWWWSB.",
    ".BSCWWWWWWAWWWCCWCIIAIIWITACWCWWFWWCCAWCCCSB.",
    "BSCCWCCWWWCWCAAWCWIIFFIIWATTCWWCWCCCCACCWCCSB",
    "BSCCFCCWWWWFWWWAAIWWIWFWITTWWAWCWCCCAACCFCCSB",
    "BSCCWCCCCCCWCAAAIIIICWAITTWTOOCCCCWCCCCCWCCSB",
    "BSCCCCCWWWWWWCCCAAFWFTWFWTTOOCCCCCWCAAWCWCWSB",
    "BSCCFCCCCCCCCCCCIIIITWCTTTTWWWWWWWFWWAWWFWWSB",
    "BSCCWCCWWWWWWAAAWWTWCTWWTTOOOCCCCCWCAAWCCCWSB",
    "BSWCWCWAAACWCWWWTTTTFTTFTOAOHHCCCCWCCCCCWCCSB",
    "BSWWFWWWWWWFWWWCCTATTTTOOOOAACCCWAAAAACCFCCSB",
    "BSWWWWWWWWCWCCCWCATTOOOOOWHHAAACWCAAASCCWCCSB",
    ".BSWWWCCWWCWWWCCAAOOWOOAOHWCCAWWFWWAASCCCCSB.",
    ".BSCCWCCCCWWWWWAAWCCWOHAHACWCCCCWCACCCCWCCSB.",
    ".BSCCFCCCCCCCWCAWCCCWACAHACWCWAAWAASSCCFCCSB.",
    ".BSCCWCCCCCWWFWWCCCWCACACCACCWCAAAASWWWWCCSB.",
    "..BSCCCWCCCCCWCCCCWWACCWCCAWWFWWASSWWWWWCSB..",
    "...BSCCFCCCCAWCCCCWCACCWCAAACWCACSSWWFWWSB...",
    "...BSCCCWCWACCCCWWFWWWWFWWAAAWASSCCCCWWWSB...",
    "....BSCCCWWWAACCCCWCAACWCAAAAACSSCCCWCWSB....",
    ".....BSWWFWWCCAACAWAAACWACAAASSCCCCFCCSB.....",
    ".....BSWWWWWCCCACAAAAACAACSSASCCCWCCCCSB.....",
    "......BSWWWWFCCCCAAAAACSSCSSWWWWFCCCCSB......",
    ".......BSSCCCWCCCCWWSCCCSCCCWWWWCCCSSB.......",
    "........BBSCCCWFWCWWWCCCCCCCCFWWCCSBB........",
    "..........BSSCCCCCFWWWFWWWFWCWWWSSB..........",
    "...........BBSCCCWWWWCCCCCCCCWWSBB...........",
    ".............BSSSWWWSCCCSCCCSSSB.............",
    "..............BBBSSSBSSSBSSSBBB..............",
    ".................BBB.BBB.BBB................."
  ] };
  const seed = { x: -5, y: -4, rows: [
    ".SS..S..SS",
    "..WWW.WWW.",
    "AW..CWC..A",
    "..BSOHSBS.",
    "....SHS...",
    "....H.....",
    "...T......",
    "..JT......",
    ".HJ.......",
    ".H........"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 13, 1, 1);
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
    const gust = Math.sin(t*Math.PI/30);
    const x = Math.round(4*gust);
    paint(plant);
    each(stem,(u,y,c)=>dot(u+Math.round(x*(57-y)/30),y,c));
    paint(puff,x);
    for (let i=0;i<3;i++) {
      const k = t-8-i*6;
      if (k<0 || k>25) continue;
      const dx = 40+Math.round(k*0.76);
      const dy = 9+i*8-Math.round(4*Math.sin(k/6)+k/5);
      turn(seed,0,0,0.28*Math.cos(k/4)*180/Math.PI,dx,dy);
    }
    return canvas;
  };
})();
return dandelion_iso;
},
function(){
const slotmachine_iso = (() => {
  // 絵合わせスロット　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 93;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", A: "#acbfe0",
    W: "#fffefd", R: "#f43c49", E: "#bf1c39", M: "#7e1933",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", i: "#cbb7ff", h: "#9c6cfa", g: "#7241b1",
    V: "#154336", N: "#237942", U: "#4db349", F: "#fff2ce",
    f: "#49266a"
  };
  const caseRed = { x: -7, y: -7, rows: [
    "..................................KKKKKK.K........................",
    "..............................KKKKMMMMMMKMKK......................",
    "...........................KKKMMMMMMEEEEEEMEKK...K................",
    ".......................KKKKMMMMMEEEEEEEEEEEEEEKKKMKK..............",
    "...................KKKKMMMMMMEEEEEEEEEEEEEEEEEEEMMMEKK............",
    "...............KKKKMMMMMMEEEEEEEEEEEEEEEEHHHHHHEHEEEEEKK..........",
    "..............KMMMMMMEEEEEEEEEEEEEEEEHHHHGGGGGGHHHHEEEEEK.........",
    ".............KKMMEEEEEEEEEEEEEEEEEHHHGGGGGGGGGGGGGHHEEEERK........",
    "............KMMMMEEEEEEEEEEEEEHHHHGGGGGGGGGGGGGGGGGHHRRRREK.......",
    "...........KMMMEEEEEEEEEEEHHHHGGGGGGGGGGGGGGGOOGGGGHHPRRREMK......",
    ".........KKMMMEEEEEEEEHHHHGGGGGGGGGGGGGGGOOOOOOGGGGGHHRRREMK......",
    "........KMMMMEEEEEEEEEGGGGGGGGGGGGGGGOOOOYYYOOOGGGGGGHRRREMK......",
    "........KMMEEEEEEEEEHHGGGGGGGGGGGGOOOYYYYYYYOOOGGGGGGHHRREMK......",
    ".......KMMMEEEEEEEEHGGGGGGGGGGOOOOYYYYYYYYYYOOOGGGGGHHHRREMK......",
    "....KKKKMMEEEEEEEEHGGGGGGGOOOOYYYYYYYYYYYOOOOOOGGGGGHHRRREMK......",
    "..KKMMMMMMEEEEEEHHGGGGOOOOYYYYYYYYYYYOOOOOOOOGGGGGGHHRRRREMK......",
    ".KMMMMMEEEEEEEEEHGGOOOYYYYYYYYYYYYOOOOOOOGGGGGGGGGHHRRRRREMK......",
    ".KMMMMMMMEEEEEEHGGGOOOYYYYYYYYOOOOOOOGGGGGGGGGGGHHHRYYYOREMK......",
    "KMMMMMMMMMMEEEEHGGGOOOYYYYOOOOOOOOGGGGGGGGGGGHHHYYYYDDYOREMEKK....",
    "KMMMMMMMMMMRRRRGGGGOOOOOOOOOOOGGGGGGGGGGGHHHHYYYDDDDADYOREMEEEKK..",
    "KMMMMMMMMRRPPPHGGGGOOOOOOOGGGGGGGGGGGHHHHYYYYDDDAAAAADYOREMEEEEEK.",
    "KMMMMMMMMRRPPPHGGGGOOOGGGGGGGGGGGGHHHYYYYDDDDAAAAAAAFDYOREMEEEEBBK",
    "KMMMMMMMMRRRRHGGGGGGGGGGGGGGGGHHHHYYYDDDDAAAAAAAFFFFWDYOREMBBBBABK",
    "KMMMMMMMMRRRRRHHGGGGGGGGGGHHHHYYYYDDDAADDAAAAFFFWWWWWDYORBBAAAAABK",
    "KMMMMMMMMRRRRRHHGGGGGGHHHHYYYYDDDDAAAAADDFFFFWWWWWWWWDYORBBAAAAABK",
    "KMMMMMMMMRRRRRRHHGGHHHYYYYDDDDAAAAAAAFFDDWWWWWWWWWWWWDYORBBAAAAABK",
    "KMMMMMMMMRRRRRRRHHHYYYDDDDDAAAAAAAFFFWWDDWWWWWWWWWWWWDYORBBAAAAABK",
    "KMMMMMMMMRRRRRRYYYYDDDAAADDAAAFFFFWWWWWDDWWWWWWWWWWWWDYORBBAAAABBK",
    "KMMMMMMMMRRYYYYDDDDAAAAAADDFFFWWWWWWWWWDDWWWWWWWWWWWFDYORBBBBBBBBK",
    "KMMMMMMMMROYDDDAAAAAAAFFFDDWWWWWWWWWWWWDDWWWWWWWFFFFFDYORBBBBBBBBK",
    "KMMMMMMMMROYDAAAAAAFFFWWWDDWWWWWWWWWWWWDDWWWWFFFFFFFFDYORBBBBBBBBK",
    "KMMMMMMMMROYDAAFFFFWWWWWWDDWWWWWWWWWWWWDDFFFFFFFFFFFFDYORBBBBBBKK.",
    "KMMMMMMMMROYDFFWWWWWWWWWWDDWWWWWWWWWWFFDDFFFFFFFFFFFFDYORBBKKKK...",
    "KMMMMMMMMROYDWWWWWWWWWWWWDDWWWWWWWFFFFFDDFFFFFFFFFFFADYOREMK......",
    "KMMMMMMMMROYDWWWWWWWWWWWWDDWWWFFFFFFFFFDDFFFFFFFAAAAADYOREMK......",
    "KMMMMMMMMROYDWWWWWWWWWWWWDDFFFFFFFFFFFFDDFFFFAAAAAAADDYOREMK......",
    "KMMMMMMMMROYDWWWWWWWWWFFFDDFFFFFFFFFFFFDDAAAAAAADDDDOOOOEEMK......",
    "KMMMMMMMMROYDWWWWWWFFFFFFDDFFFFFFFFFFAADDAAAADDDOOOOOOOOEEMK......",
    "KMMMMMMMMROYDWWFFFFFFFFFFDDFFFFFFFAAAAADDDDDDOOOOOOOEEEEREMK......",
    "KMMMMMMMMROYDFFFFFFFFFFFFDDFFFAAAAAAADDDDOOOOOOOEEEERRRRREMK......",
    "KMMMMMMMMROYDFFFFFFFFFFFFDDAAAAAAADDDOOOOOOOOEEERRRRRRRRREMK......",
    "KMMMMMMMMROYDFFFFFFFFFAAADDAAADDDDOOOOOOOEEEERRRRRRRKKRRREMK......",
    "KMMMMMMMMROYDFFFFFFAAAAAADDDDDOOOOOOOEEEERRRRRRRKKKKAKRRREMK......",
    "KMMMMMMMMROYDFFAAAAAAADDDDOOOOOOOOEEERRRRRRRRKKKAAAAAKRRREMK......",
    "KMMMMMMMMROYDAAAAAADDDOOOOOOOOEEEERRRRRRRRKKKAAAAAAAKKRRREMK......",
    "KMMMMMMMMROYDAADDDDOOOOOOOEEEERRRRRRRRRRRRKAAAAAKKKKKKRRREMK......",
    "KMMMMMMMMROYDDDOOOOOOOEEEERRRRRRRRRRROMRRRKAAKKKKKKKRRRRREMK......",
    "KMMMMMMMMROOOOOOOOOEEERRRRRRRRRRRRYYYOMRRRKKKKKKRRRRRRRRREMK......",
    "KMMMMMMMMROOOOOEEEERRRRRRRRRRRYYYYOOOOMRRRKKKRRRRRRRRRRRREMK......",
    "KMMMMMMMMROEEEERRRRRRRRRRRRROYOOOOOOOMMRRRRRRRRRRRRRRRRREEMK......",
    "KMMMMMMMMRERRRRRRRRRRRYOMRRROOOOOOMMMMMRRRRRRRRRRRRREEEEEEMK......",
    "KMMMMMMMMRRRRRRRRRRYYYOOMRRROOMMMMMMMRRRRRRRRRRREEEEEEEEEEMK......",
    "KMMMMMMMMRRRRRRYYYYOOOOOMRRRMMMMMMRRRRRRRRRRREEEEEEEEEEEMMMK......",
    "KMMMMMMMMRRRRROOOOOOOOMMMRRRMMRRRRRRRRRRREEEEEEEEEEEMMMMKKK.......",
    "KMMMMMMMMRRRRROOOOOMMMMMMRRRRRRRRRRRREEEEEEEEEEEMMMMKKKK..........",
    "KMMMMMMMMRRRRROMMMMMMMRRRRRRRRRRRREEEEEEEEEEEMMMKKKK..............",
    "KMMMMMMMMRRRRRMMMMMRRRRRRRRRRREEEEEEEEEEEMMMMKKK..................",
    "KMMMMMMMMRRRRRMRRRRRRRRRRREEEEEEEEEEEMMMMKKKK.....................",
    "KMMMMMMMMRRRRRRRRRRRRREEEEEEEEEEEEMMMKKKK.........................",
    "KMMMMMMMMRRRRRRRRRREEEEEEEEEEEMMMMKKK.............................",
    "KMMMMMMMMRRRRRREEEEEEEEEEEMMMMKKKK................................",
    "KMMMMMMMMRREEEEEEEEEEEMMMMKKKK....................................",
    ".KMMMMMMMEEEEEEEEEEMMMKKKK........................................",
    "..KKMMMMMEEEEEEMMMMKKK............................................",
    "....KKMMMEEMMMMKKKK...............................................",
    "......KKMMMKKKK...................................................",
    "........KKK......................................................."
  ] };
  const cherries = { x: 0, y: 0, rows: [
    "......UU...",
    "....UUUUUUU",
    "...UUUUUUU.",
    "....V.UUU..",
    "...V...PPR.",
    "..PPR.PWPRE",
    ".PWPRRPPPRR",
    ".PPPRRPPRRE",
    "RPPRRERRREE",
    ".RRREEEEEEM",
    ".EEEEM.MMM.",
    "..MMM......"
  ] };
  const lemon = { x: 0, y: 0, rows: [
    "........NNN",
    "......NUUU.",
    "...YYYVN...",
    "..YYYYYGG..",
    ".YYYYYYGGO.",
    "GYYYYYGGGOH",
    "GYYYYGGGGOH",
    "GGGGGGGOOOH",
    ".GGGGOOOOH.",
    "..OOOOOHH..",
    "...HHHHH..."
  ] };
  const plum = { x: 1, y: 0, rows: [
    ".....VVUU",
    "...ihVNNN",
    ".iiiihhh.",
    "hiiiihhhg",
    "iiiiihhhg",
    "hiiihhhhg",
    "hhhhhhhhg",
    "hhhhhhhgg",
    "hhhhhhggf",
    "ghhhhggff",
    ".gggggff.",
    "...fff..."
  ] };
  const ball = { x: 52, y: -6, rows: [
    ".....KKKKK.....",
    "...KKPPPRRKK...",
    "..KPPPPPPRREK..",
    ".KPPWWWPPPRREK.",
    ".KPPWWWPPRRREK.",
    "KRPPPPPPPRRREMK",
    "KRPPPPPPRRRREMK",
    "KRPPPPPRRRREEMK",
    "KRRRRRRRRREEEMK",
    "KERRRRRRREEEMMK",
    ".KERRRREEEEMMK.",
    ".KEEEEEEEEMMMK.",
    "..KMEEEEMMMMK..",
    "...KKMMMMMKK...",
    ".....KKKKK....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 20, 1, 1);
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
    const t = frame % 64;
    const age = (t+43)%64;
    const lever = Math.round(15*Math.max(0,Math.sin(age*Math.PI/14)));
    line("D",56,1+lever,56,20,5);
    line("A",57,1+lever,57,20,2);
    paint(caseRed);
    paint(ball,0,lever);
    for (let i=0;i<3;i++) {
      const motion = Math.max(0,Math.min(age-7,18+i*6));
      const shift = Math.round(motion*[7,5.25,8.4][i]);
      for (let j=0;j<12;j++) {
        const index = (j+shift)%42;
        const symbol = [cherries,lemon,plum][Math.floor(index/14)];
        const row = symbol.rows[index%14-symbol.y];
        if (!row) continue;
        for (let k=0;k<row.length;k++) {
          const x = 6+i*14+k+symbol.x;
          if (row[k]!==".") dot(x,20+j+Math.floor((x-26)*-0.27),row[k]);
        }
      }
    }
    if (age>=38 && age<55 && age%6<3) {
      for (const x of [18,26,34]) star(x,8+Math.floor((x-26)*-0.27),3,"W");
    }
    return canvas;
  };
})();
return slotmachine_iso;
},
function(){
const clipboard_iso = (() => {
  // チェックリスト　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 85;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", O: "#ca7026",
    H: "#733828", V: "#154336", U: "#4db349", L: "#adec55",
    I: "#ffdf9e", J: "#aa5128"
  };
  const board = { x: -8, y: -9, rows: [
    ".......................KKKK.........................",
    "....................KKKHHJJKKKK..........KKKKKK.....",
    "...................KHHJJJJJJJDDKK.....KKKHHJJJJKKKK.",
    "..................KHHJJJJJDDDBBDDKKKKKHHJJJJJJJIOJHK",
    "..................KHHJJJJDBBBWBBBDJJHJJJJJJJIIIOOJHK",
    ".................KHHJJJJJBBWWAAAABDJJJDDJIIIOOOOOJHK",
    "................KHHJJJJJDWWAAAAAABDDDDBBDOOOOOOOOJHK",
    "...............KHHJJJJJDBAAAADAAAABAAASBDOOOCBOOOJHK",
    "...............KHHJJJJDBWAADDDDAAABAAASBDWWWCBOOOJHK",
    ".............KKKHHJJJJDBAADDDDDAAABAAASBDWWWCBOOOJHK",
    "...........KKHHJJJJJJJBAAADDDDDAABAAAASBDWWWCBOOOJHK",
    "..........KHHJJJJJJDDDBAAADDDDAAABAAAASBDWWWCBOOOJHK",
    ".......KKKHHJJJJJDDAAABAAAADDAAABAACCCSBDWWWCBOOOJHK",
    "....KKKHHJJJJJJJDBBWWWABAAAAAAAACCCSSSSBDWWWCBOOOJHK",
    "..KKHHJJJJJJJIIIDBSWWWABAAAAACCCSSSSSSBBDWWWCBOOOJHK",
    ".KHHJJJJJJIIIOOODBSAAAAABCCCCBBSSSSBBBDDWWWWCBOOOJHK",
    "KHHJJJJJOIOOOOOODBSAAACCCSBBBSSSBBBDDDWWWWWWCBOOOJHK",
    "KHHJJJJHOOOOOWWWDBSACCSSSSSSSBBBDDDWWWWWWWWWCBOOOJHK",
    "KHHJJJJHOOOBWWWWDBSSSSSSSBBBBDDDWWWWWWWWWWWWCBOOOJHK",
    "KHHJJJJHOOOBWWWWDBSSSSBBBDDDDWWWWWWWWWWWWWWWCBOOOJHK",
    "KHHJJJJHOOOBWWWWDBSBBBDDDWWWWWWWWWWWWWWWWWWWCBOOOJHK",
    "KHHJJJJHOOOBWWWWDBBDDDWWWWWWWWWWWWWWWWWWWWWWCBOOOJHK",
    "KHHJJJJHOOOBWWWWWDDWWWWWWWWWWWWWWWWWWWWWWWWWCBOOOJHK",
    "KHHJJJJHOOOBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCBOOOJHK",
    "KHHJJJJHOOOBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCBOOOJHK",
    "KHHJJJJHOOOBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCBOOOJHK",
    "KHHJJJJHOOOBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCBOOOJHK",
    "KHHJJJJHOOOBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCBOOOJHK",
    "KHHJJJJHOOOBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCBOOOJHK",
    "KHHJJJJHOOOBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCBOOOJHK",
    "KHHJJJJHOOOBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCBOOOJHK",
    "KHHJJJJHOOOBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCBOOOJHK",
    "KHHJJJJHOOOBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCBOOOJHK",
    "KHHJJJJHOOOBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCBOOOJHK",
    "KHHJJJJHOOOBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCBOOOJHK",
    "KHHJJJJHOOOBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCBOOOJHK",
    "KHHJJJJHOOOBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCBOOOJHK",
    "KHHJJJJHOOOBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCBOOOJHK",
    "KHHJJJJHOOOBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCBOOOJHK",
    "KHHJJJJHOOOBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCBOOOJHK",
    "KHHJJJJHOOOBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCBOOOJHK",
    "KHHJJJJHOOOBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCBOOOJHK",
    "KHHJJJJHOOOBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCBOOOJHK",
    "KHHJJJJHOOOBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCBOOOJHK",
    "KHHJJJJHOOOBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCBOOOJHK",
    "KHHJJJJHOOOBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCBOOOJHK",
    "KHHJJJJHOOOBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCWCBOOOJHK",
    "KHHJJJJHOOOBWWWWWWWWWWWWWWWWWWWWWWWWWWCCCWWWCBOOOJHK",
    "KHHJJJJHOOOBWWWWWWWWWWWWWWWWWWWWWWWCCCWWWCCCABOOOJHK",
    "KHHJJJJHOOOBWWWWWWWWWWWWWWWWWWWWCCCWWWCCCAAABBOOOJHK",
    "KHHJJJJHOOOBWWWWWWWWWWWWWWWWWCCCWWWCCCAAABBBOOOOOJHK",
    "KHHJJJJHOOOBWWWWWWWWWWWWWCCCCWWWCCCAAABBBOOOOOOJJJHK",
    "KHHJJJJHOOOBWWWWWWWWWWCCCWWWWCCCAAABBBOOOOOOJJJJJJHK",
    "KHHJJJJHOOOBWWWWWWWCCCWWWCCCCAAABBBOOOOOOJJJJJJHHHK.",
    "KHHJJJJHOOOBWWWWCCCWWWCCCAAAABBBOOOOOOJJJJJJHHHKKK..",
    "KHHJJJJHOOOBWWCCWWWCCCAAABBBBOOOOOOJJJJJJHHHKKK.....",
    "KHHJJJJHOOOBWWWWCCCAAABBBOOOOOOOJJJJJJHHHKKK........",
    "KHHJJJJHOOOBWCCCAAABBBOOOOOOOJJJJJJHHHKKK...........",
    "KHHJJJJHOOOBCAAABBBOOOOOOJJJJJJJHHHKKK..............",
    "KHHJJJJHOOOBABBBOOOOOOJJJJJJJHHHKKK.................",
    "KHHJJJJHOOOBBOOOOOOJJJJJJHHHHKKK....................",
    "KHHJJJJHOOOOOOOOJJJJJJHHHKKKK.......................",
    "KHHJJJJHOOOOOJJJJJJHHHKKK...........................",
    "KHHJJJJHOOJJJJJJHHHKKK..............................",
    "KHHJJJJHJJJJJHHHKKK.................................",
    "KHHJJJJHJJHHHKKK....................................",
    ".KKKJJJHHHKKK.......................................",
    "....KKKKKK.........................................."
  ] };
  const row = { x: 7, y: 10, rows: [
    ".......................SSS",
    "....................SSSSSS",
    ".................SSSSSS...",
    "..............SSSSSS......",
    "............SSSSS.........",
    ".......BB...SS......AA....",
    "....BBBCB........AAAAA....",
    ".BBBCCCWB.....AAAAAA......",
    "BCCCWWWWB...AAAAA.........",
    "BCWWWWWWB...AA............",
    "BCWWWWWWB.................",
    "BCWWWWWWB.................",
    "BCWWWWWBB.................",
    "BCWWBBB...................",
    "BBBB......................",
    "B........................."
  ] };
  const tick = { x: 7, y: 11, rows: [
    "...........U",
    "..........LU",
    ".........UUU",
    "........ULU.",
    ".......ULU..",
    ".......LUU..",
    "......UUU...",
    ".....ULU....",
    ".U..ULU.....",
    "ULU.LUU.....",
    "UULUUU......",
    "VVUUU.......",
    "..VU........",
    "...V........"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 24, y + 17, 1, 1);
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
    const phase = (t+33)%60;
    paint(board);
    for (let i=0;i<3;i++) {
      paint(row,0,10*i);
      const amount = Math.min(12,Math.max(0,phase-i*11-3)*2);
      each(tick,(x,y,c,k)=>{
        if (k<amount) dot(x,y+i*10,c);
      });
    }
    if (phase>=33 && phase<=40) star(18,33,4-Math.abs(36-phase),"L");
    return canvas;
  };
})();
return clipboard_iso;
},
function(){
const forecast_iso = (() => {
  // 晴れ時々くもり　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 90;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", F: "#fff2ce"
  };
  const sun = { x: 5, y: 5, rows: [
    "............KKKKKKKKK............",
    ".........KKKYYYYYYYYYKKK.........",
    "........KYYYYYYYYYYYYYYGK........",
    "......KKYYYYYYYYYYYYYYYYGKK......",
    ".....KYYYYYYYFFFFYYYYYYYYGGK.....",
    "....KYYYYYYFFFFFFFFYYYYYYGGGK....",
    "...KYYYYYFFWWWWFFFFYYYYYYYGGGK...",
    "...KYYYYFFWWWWWFFFFYYYYYYYGGGK...",
    "..KYYYYFFWWWWWFFFFFYYYYYYYGGGGK..",
    ".KYYYYYFWWWWWFFFFFYYYYYYYYGGGGOK.",
    ".KYYYYFFWWWWFFFFFFYYYYYYYYGGGGOK.",
    ".KYYYYFFFFFFFFFFFYYYYYYYYYGGGGOK.",
    "KYYYYYFFFFFFFFFFYYYYYYYYYGGGGGOHK",
    "KYYYYYFFFFFFFFYYYYYYYYYYYGGGGGOOK",
    "KYYYYYYYFFFFYYYYYYYYYYYYGGGGGGOOK",
    "KYYYYYYYYYYYYYYYYYYYYYYYGGGGGGOHK",
    "KYYYYYYYYYYYYYYYYYYYYYYGGGGGGGOHK",
    "KYYYYYYYYYYYYYYYYYYYYYGGGGGGGOOHK",
    "KYYYYYYYYYYYYYYYYYYYYGGGGGGGGOOHK",
    "KGYYYYYYYYYYYYYYYYYYGGGGGGGGOOHHK",
    "KGGYYYYYYYYYYYYYYYYGGGGGGGGOOOHHK",
    ".KGGYYYYYYYYYYYYYGGGGGGGGGGOOHHK.",
    ".KGGGYYYYYYYYYYGGGGGGGGGGGOOHHHK.",
    ".KGGGGGGGGGGGGGGGGGGGGGGGOGOHHHK.",
    "..KGGGGGGGGGGGGGGGGGGGGOOGOHHHK..",
    "...KGGGGGGGGGGGGGGGGGGOGGOHHHK...",
    "...KOGGGGGGGGGGGGGGGOOGOHHHHHK...",
    "....KOGGGGGGGGGGGGOGGGOHHHHHK....",
    ".....KOOOGGGGGGGGGGOOHHHHHHK.....",
    "......KKOOOOOOOOOOOHHHHHHKK......",
    "........KHHOOOOHHHHHHHHHK........",
    ".........KKKHHHHHHHHHKKK.........",
    "............KKKKKKKKK............"
  ] };
  const cloud = { x: 8, y: 14, rows: [
    "........................KKKKKKKKK.......................",
    "......................KKWWWWWWWWCKK.....................",
    "....................KKWWWWWWWWWWWWCKK...................",
    "...................KWWWWWWWWWWWWWWWCCK..................",
    "..................KWWWWWWWWWWWWWWWWWCCK.................",
    ".................KWWWWWWWWWWWWWWWWWWCCAK................",
    "................KWWWWWWWWWWWWWWWWWWWCCCAK...............",
    "................KWWWWWWWWWWWWWWWWWWWWCCAK...............",
    "...............KWWWWWWWWWWWWWWWWWWWWWCCCAK..............",
    "...............KWWWWWWWWWWWWWWWWWWWWCCCCAK..............",
    "..............KWWWWWWWWWWWWWWWWWWWWWCCCCAAKKKKK.........",
    "..............KWWWWWWWWWWWWWWWWWWWWWCCCCAACCCCCKK.......",
    ".............KKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCK......",
    "............KWWWWWWCCCWWWCWWWWWWWWWWWWWWWWWWWCCCCCKK....",
    "...........KWWWWCCCWWWCCCWWWWWWWWWWWWWWWWWWWWWCCCCCAK...",
    "..........KWWWWWWWWWWWWWWCWWWWWWWWWWWWWWWWWWWWWCCCCCK...",
    ".........KKWWWWWWWWWWWWWWWCWWWWWWWWWWWWWWWWWWWWWCCCCAK..",
    "......KKKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCAAK.",
    ".....KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCAAK.",
    "....KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCAABK",
    "...KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCAABK",
    "..KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCAABK",
    ".KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCWWWWWWWWWWCCCAAABK",
    ".KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCWWWWCCWWWWWCCCCAABBK",
    "KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCWWWWWWCCCWWWCCCCAAABBK",
    "KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCWWWWWWCCCCCWCCCAAAABBBK",
    "KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCWWWWWWCCCCCCCCCCAAAABBK.",
    "KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCAAAABBBK.",
    "KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCAAAAABBBK..",
    "KCWWWWWWWWWWWWWWWWWWWWWWCCCCWWWCCCCCCCCCCCCAAAAABBBBK...",
    "KCCWWWWWWWWWWWWWWWWWCCWWCCCCCCCCCCCCCCCCCCCCCAABBBBBK...",
    ".KCCCCWWWWWWWWWWWWCCCCCCCCCCCCCCCCCCCCCCCCCCABBBBBKK....",
    ".KACCCCCCWWWWWWWCCCCCCCCCCCCCCCCCCCCCCCCCCCBBBBBBK......",
    "..KACCCCCCCCCAAAAACCCCCACCCCCCCCCCCCCCCCCCBBBBBKK.......",
    "...KAAAACAAAAAAAABBBBAACCCCCCCCCCCCCCCCBBBBKKKK.........",
    "....KAAAAAAAAAAAAAAAASSSSSSSSSSBBBBBBBBBBKK.............",
    ".....KBBBAABBBBBBBBSSSSSSSBBBBBBBBBBBBBKK...............",
    "......KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK.................",
    ".........KKKKKKKKKKBBBBBBBBBBBKKKKKK....................",
    "...................KKKKKKKKKKK.........................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 19, 1, 1);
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
    const t = frame % 60;
    const phase = t*Math.PI/30;
    for (let i=0;i<10;i++) {
      const angle = (i*2+1)*Math.PI/10;
      const len = 21+Math.round(2*Math.sin(phase*2-angle));
      for (let w=2;w>=1;w--) {
        for (let r=18;r<=len;r++) {
          const x = 21+Math.round(r*Math.cos(angle));
          const y = 21+Math.round(r*Math.sin(angle));
          for (let k=-w;k<=w;k++) {
            const span = Math.abs(k)===w ? w-1 : w;
            line(w===2 ? "H" : "G",x-span,y+k,x+span,y+k);
          }
        }
      }
    }
    paint(sun);
    paint(cloud,Math.round(5*Math.sin(phase)),Math.round(Math.cos(phase)));
    return canvas;
  };
})();
return forecast_iso;
}
]);
