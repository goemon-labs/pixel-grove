window.pixelBatch("351-iso",[
function(){
const astralmonk_iso = (() => {
  // 山寺の僧　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 77;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", s: "#f39964", t: "#ffdab3",
    h: "#512531", T: "#ea9647", F: "#fff2ce", I: "#ffdf9e",
    J: "#aa5128", j: "#ffd29e"
  };
  const monk = { x: 0, y: -2, rows: [
    "......................KKKKKKK........................",
    "..................KKKKtttttttKKKK....................",
    "................KKtttttttttttttttKK..................",
    "..............KKtttttIIIIItttttttttKK................",
    ".............KttttIIIIIIIIIIttttttttsK...............",
    "............KttIIIIIIIIIIIIIIttttttttsK..............",
    "...........KttIIFFFFFIIIIIIIItttttttttsK.............",
    "..........KttIFFFFFFFIIIIIIIItttttttttssK............",
    ".........KtIIFFFFFFFIIIIIIIIItttttttttsssK...........",
    "........KttIFFFFFFFIIIIIIIIIttttttttttssssK..........",
    "........KtIIFFFFFIIIIIIIIIIIttttttttttssssK..........",
    ".......KttIIIIIIIIIIIIIIIIttttttttttttsssssK.........",
    ".......KttIIIIIIIIIIIIIIItttttttttttttsssssK.........",
    ".......KttIIIIIIIIIIIIIItttttttRttttttsssssK.........",
    "......KttttIIIIIIIIIItttttttttRERttHHHsssssHK........",
    "......KttttttIIIIItttttttttttttEttttHHHHsssHK........",
    "......KttttttttttttttttHHHHtttttttttssHHHssHK........",
    "......KttttttttttttttHHHHHHtttttttttsssssssHK........",
    ".....KttttttttttttttHHHttttttttttttsssssssHHK........",
    "....KttttttttsttttttttttttttttttttsKsssKssHHK........",
    "....KtttsssttstttttttttttttttttttsssKKKssHHHK........",
    "...KtttsHHsttsHtttttttKttttKttttsssssssssHHK.........",
    "...KtttstjjjssHttttttttKKKKtttssssssssPPPjjj.........",
    "...KstttjOOJjHHttttttttttttttssssssssPPPjOOJj........",
    "....KttjTTOOJjtttttPPPPPtttsssssssssssPjTTOOJj.......",
    "....KsjOOOOJJjjjtttPPPPPssssssHsssHssHjOOOOJJHj......",
    ".....KjJOOJJjOOJjssPPPPPsssssssHHHssHHjJOOJJHjj......",
    "......jJJJJjTTOOJjjjjssssssssssssssHHjjJJJJJHjj......",
    ".......jHHjOOOOJJjOOJjsssssssssssHHHjTTjHHHHjj.......",
    "........jjjJOOJJjTTOOJjjjjsssssHHHjjOOOOjjjjj........",
    "........KjjJJJJjOOOOJJjOOJjsjjjHHjOjJOOJJjjj.........",
    "........KMMjHHHjJOOJJjTTOOJjOOJjjTTjJJJJJHjj.........",
    "........KMMMjjjjJJJJjOOOOJjTTOOjOOOOjHHHHjj..........",
    "........KMMEEjjjjHHHjJOOJjOOOOJjJOOJJjjjjjK..........",
    "........KMMEERRRRjjjjJJJJjJOOJJjJJJJJHjjjMKKKKK......",
    ".......KOMMMERRRRRjjjjHHHjJJJJJHjHHHHjjMMMOOOOOKK....",
    ".....KKOTMMMEERRRRRRRRjjjjjHHHHjjjjjjjEMMMMOOOOOOK...",
    "....KOOTTMMMMERRRRRRRRRjjjYjjjjjRRjjjEEEMMMTTTTTTOK..",
    "...KOOTTTMMMMEERRRRRRRRRYGGGjjjRREEEEEMMMMMMTTTTTTOK.",
    "...KOOJOOMMMMMERRRRRRRYYGGGGGHHHHEEEMMMMMMTTTTTTTTTK.",
    "..KOJOOOOMMMMMEERRRYYYGGGGGHHttttHHHMMMMTTTTTTTTTTOOK",
    ".KJOOOOOOMMMMMYYYYYGGGGGGGHtttttttttHHTTTTTTTTTTTTOOK",
    ".KJOOOOOOMMYYYGGGGGGGGHHHHstttttttttttHTTTTTTTTTTOOK.",
    "KJOOOOOOOMMMMGGGGGGHHHttttHHtttttttttttHTTTTTTTTOOOK.",
    "KJOOOOOOOMMMMGGGGHHtttttttttHtttttttssttHTTTTTTOOOK..",
    "KJJOOOOOOOMMMMMMHtttttttttttsHttttttttsssHTTTOOOOOK..",
    ".KJOOOOOOOOOMMMHttttttttttttsHtttttsttttsHOOOOOOKK...",
    "..KJOOOOOOOOOMHtttttttttssttsHstttttssttsHOOOOOK.....",
    "..KJJJOOOOOOOHstttttttttttsssHssssttttsssHOOOKK......",
    "...KKJJOOOOOOHsttttttttsttssHHHsssssssssHOOKK........",
    ".....KJJJJOOOHstttttttttsssHJJJHHHHHHHHHKKK..........",
    "......KKJJJJJHsssttttsssssHJJJJhhhhhhKKK.............",
    "........KKJJJJHsssssssssHHJJJhhhhKKKK................",
    "..........KKKJJHHHHHHHHHJJJKKKKKK....................",
    ".............KKKKKKKKKKKKKK.........................."
  ] };
  const left = { x: 7, y: 24, rows: [
    "......................KKK..",
    ".....................KHHHK.",
    "....................KHstsHK",
    "....................KHstsHK",
    "...................KHsttsHK",
    "...................KHsttsHK",
    "..................KHssttsHK",
    "...KKKKKK....K....KHststtHK",
    "..KOOOOJJKKKKJK..KHsststtHK",
    ".KOTTTTOOJJGKKJKKHssttsttHK",
    "KHOTTTTTTOOOGJJJHsttttsttHK",
    "KOOTTTTTTTTTTGOHsttttstttHK",
    "KHOOOTTTTTTTTGTHstttstttsHK",
    "KHOOOOOTTTTTTTGHstttttsssHK",
    "KHHJOOOOOOOTTTGHstttssssHK.",
    ".KHHHJOOOOOOOOGHsssssssHK..",
    "..KHHHHJOOOOOGOHsssssHHK...",
    "...KKHHHHHHJOGOOHHHHHKK....",
    ".....KKHHHHHHGHHJHHHK......",
    ".......KKKKHHHHHHHHK.......",
    "...........KKKKKKKK........"
  ] };
  const right = { x: 28, y: 21, rows: [
    "...jjj................",
    "..jKKKj...............",
    ".jKHHHKj..............",
    "jKHstsHKj.............",
    "jKHstsHKj.............",
    "jKHsttsHKj............",
    "jKHsttsHKj............",
    "jKHsttssHKj...j.......",
    "jKHttstsHKj..jKjjjjj..",
    "jKHttstssHKjjKJKKKKJj.",
    "jKHttsttssHKKJKKGJJOj.",
    "jKHttsttttsHJJJGOOOTTj",
    "jKHtttsttttsHOGTTTTTTj",
    "jKHstttstttsHTGTTTTTTj",
    "jKHssstttttsHGTTTTTTTj",
    ".jKHsssstttsHGTTTOOOOj",
    "..jKHsssssssHGOOOOOOOj",
    "...jKHHsssssHOGOOOOOJj",
    "....jKKHHHHHOOGOJHHHj.",
    ".....jjKHHHJHHGHHHHHj.",
    ".......jKHHHHHHHHKKj..",
    "........jKKKKKKKKjj...",
    ".........jjjjjjjj....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 13, 1, 1);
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
    const y=Math.round(2*Math.sin(t*Math.PI/30));
    const k=(t+26)%60,gap=Math.round(5*(1-Math.min(1,k/11,(60-k)/9)));
    paint(monk,0,y);
    paint(right,gap,y);
    paint(left,-gap,y);
    if(k>=10&&k<52){
      for(let i=0;i<5;i++){
        const angle=(k-10-i)*Math.PI/20;
        const x=26+Math.round(27*Math.cos(angle)),v=25+Math.round(24*Math.sin(angle))+y;
        if(!i)star(x,v,3,"Y");
        else disc("G",x,v,i<3?1:0);
      }
    }
    return canvas;
  };
})();
return astralmonk_iso;
},
function(){
const candlebeast_iso = (() => {
  // ろうの小悪魔　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", W: "#fffefd", a: "#202e63",
    c: "#258ee8", i: "#cbb7ff", h: "#9c6cfa", g: "#7241b1",
    L: "#adec55", d: "#64ceff", n: "#bcf4ff", f: "#49266a"
  };
  const imp = { x: -1, y: 6, rows: [
    "..............................................K...........",
    "...........K.................................KgK..........",
    "..........KgK................................KggK.........",
    ".........KggK...............................KgggK.........",
    ".........KggK..........KKKKKKKKKKK..........KggggK........",
    "........KghgK.......KKKgiiiDDDiiigKKK.......KggggK........",
    ".......KggiggK....KKiiiiiiiDDDiiiiiiiKK.....KghgggK.......",
    ".......KggihgK...KiiiiiiihhDDDhhiiiiiiiK...KghigggK.......",
    "......KgggihgK..KiiiiiihhhhDDDhhhhiiiiiiK.KKhihgggK.......",
    "......KgghhigK.KiiiiiihhhhfDDDfhhhhiiiiiiKghhihgggK.......",
    "......KgghhihKKKiiiiihhhhffDDDffhhhhiiiiighhihhgggK.......",
    "......KgghhihgggiiiiiihhhhfffffhhhhiiiiiighihhhggK........",
    "......KgghhihhggiiiiiiihhhhhhhhhhhiiiiiigghhhhhggK........",
    "......KggghhiihhiiiiiiiiiihhhhhhhhhiiiigghhhhhgggK........",
    ".......KggghhhihiiigiiiiiiiiiiiihhhiigggghhhhhggK.........",
    ".......KgggghhhhiiigggggiiiiiiiiihhhggggghhhgggK..........",
    "........KgggghhhiiihggggiiigggggghhhghggggDDgggK..........",
    ".........KgggghhiiihDDhggiggggggghhhhgggDDDKggK...........",
    ".........KggggghihihKDDDhhhhhhhhhhhhhgDDKKKDgDKKKK........",
    ".......KKKKggggghhhhDKKKDDDDhhhhhhhhgDKLLLKDfDKfffKK......",
    "....KKKfffKKKgghhhhhDKLLLKKKDDhhhhhggDLWWLKDfDKhhfffKK....",
    "...KfhhhhhfffKKKhhhhhDLWWLLLKDhhhhgggDLWLLDfDDKhhhhfffK...",
    "..KghhhhhhhhhfffKhhhhDKWWLLLKDhhgggggDKLLDffDDKiiihhhffK..",
    "..KhhhiihhhhhhgffKKhhhDLLLLKDhggggggggDDDffDDDKhhhihhgffK.",
    ".KghiihhiiihhhhhfffKhhhDKKKDgggggggggfffffDDDKhhhhhihhffK.",
    ".KgihhhhhhhihhhhhgffKhhhgggggKKgggggffKffDDDDKhhhhhhhgffDK",
    ".KgghhhhhhhhihhhhhgffKggggggggKKggffKKffDDDDKgghhhhhhgffDK",
    ".KDgghhhhhhhhhhhhhhgffKggggggggWKKKKKffDDDDDKgggghhgggffDK",
    "KKDghihghhhhhhhhhhhhffKggggggffWWKKKfDDDDDDKggggggggggfDK.",
    "KgKDhihggghhhhhhhhhhgfDKffffffffWffDDDDDDDKgggggggggggDDK.",
    "KgKhhihhgghhhhhhhhhhgffKfffffffffDDDDDDDDKfggggggggggDDK..",
    "KgKhhihhDDhhhghhhhhggfDKfffffDDDDDDDDDDKKDDDggggKDgggKK...",
    "KgKhhhhhDDhhhgghhhggffDKDDDDDDDDDDDDDKKDDDKKggggKKggK.....",
    "KghKhhhKKKhhhgggggggffDKDDDDDDDDDDKKKDDfDK..KgggK.KgK.....",
    "KghKhhhK.KhhhDfgggfffDKKKKKKKKKKKKhhhggfDK..KggK...K......",
    "KghgKKK...KKKDDDDfDDDDKggggghhhhhhhhhgggfK...KgK..........",
    "KgghfffKK..KgKKDDDDDKKggggghhhhhhhhhhgggffK...K...........",
    "KDgghhffDKKhhhhKKKKKhggggfghhhhhhhhhggggffK...............",
    "KDDggghfffhhhiihhhhhhggggffhhhhhhhhgggggffDK..............",
    "KDDDggghhhhhhhhhhhhhhggggffghhhhhhgggggfffDK..............",
    ".KDDDfgggghhhhhhhhhhgggggffDggggggggggfffDDK..............",
    "..KDDDDgggghhhhhhhggggggfffDgggggggggfffDDK...............",
    "...KKDDDfgggggggggggggffffDDggggggfffffDDDK...............",
    ".....KDDDDgggggggggggffffDDDfffffffffDDDDK................",
    "......KKKKffggggggfffffDDDDDDDfffffDDDDDK.................",
    "..........KffffffffffDDDDDKKKKKDDDDDDDKK..................",
    "...........KKDDDDDDDDDDDKK.....KKKKKKK....................",
    ".............KKKDDDDDKKK..................................",
    "................KKKKK....................................."
  ] };
  const flame = { x: 17, y: -7, rows: [
    "..........K.........",
    ".........KaK........",
    "........KaaK........",
    "........KacaK.......",
    ".......KaacaK.......",
    "......KaacccK.......",
    "......KaacccaK......",
    "..K..KaaccccaK......",
    ".KaK.KaaccccaaK.....",
    ".KaaKKaaccdccaaKK...",
    ".KcaaKaaccddcaaaaK..",
    "KaccaaaaccddccaaaaK.",
    "KaaccaacccdddcccaaaK",
    "KaacccaccddnddcccaaK",
    "KaaccccccdnnddcccaaK",
    ".KacccccddnnnddccaaK",
    ".KaaccdddnnnnddccaaK",
    "..KacccddnWWnndccaaK",
    "..KaacccdnWWnndcaaK.",
    "...KKaaccnWWnncaaK..",
    ".....KKaacdnncaaK...",
    ".......KKaaaaaaK....",
    ".........KKKKKK....."
  ] };
  const wax = { x: 43, y: 32, rows: [
    "...KKK...",
    "..KgggK..",
    "..KgggK..",
    "..KgggK..",
    "..KgggK..",
    "..KgggK..",
    "..KihgK..",
    ".KiiihhK.",
    "KhiiihhgK",
    "KhiiihhgK",
    "KhhihhhgK",
    "KhhhhhgfK",
    "KghhhggfK",
    ".KgggffK.",
    "..KKfKK..",
    "....K...."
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
    paint(imp);
    const h=Math.round(15+5*Math.cos(a)+Math.sin(a*4));
    for(let j=0;j<h;j++){
      const row=flame.rows[Math.floor(j*flame.rows.length/h)];
      const shift=Math.round(3*Math.sin(a*3+j*.18)*(1-j/h));
      for(let i=0;i<row.length;i++)if(row[i]!==".")dot(flame.x+i+shift,15-h+j,row[i]);
    }
    const age=t%24;
    if(age<14)paint(wax,0,Math.round(age*.3)-4);
    else if(age<22){
      const y=44+Math.round((age-14)**2*.18);
      disc("f",47,y,2);
      disc("i",47,y,1);
    }
    return canvas;
  };
})();
return candlebeast_iso;
},
function(){
const macaw_iso = (() => {
  // 宝石色のコンゴウインコ　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 77;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    C: "#daeaff", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", q: "#363047", a: "#202e63",
    c: "#258ee8", i: "#ffb198", V: "#154336", U: "#4db349",
    T: "#ea9647", d: "#64ceff", J: "#a84d2f", j: "#ffd29e",
    r: "#f5ad41"
  };
  const roost = { x: 1, y: 31, rows: [
    ".................................................KKKK...",
    ".............................................KKKKHHHHK..",
    ".........................................KKKKHHHOOOOHHK.",
    ".....................................KKKKHHHOOOTTOOOJHHK",
    ".................................KKKKHHHOOOTTTTOOOOOJHHK",
    ".............................KKKKHHHOOOTTTTOOOOOOOJJJHHK",
    ".........................KKKKHHHOOOTTTTOOOOOOOJJJJJJHHjK",
    ".....................KKKKHHHOOOOTTTOOOOOOOVVJJJJJJHHHjjK",
    ".................KKKKHHHOOOOTTTTOOOOOOJJJVVVUUVHHHHjjjK.",
    ".............KKKKHHHOOOOTTTTOOOOOOJJJJJJVVVVVVUUUjjjKK..",
    ".........KKKKHHHOOOOTTTTOOOOOOJJJJJJJJHHHVVVVUVVUUKK....",
    ".....KKKKHHHOOOOTTTTOOOOOOJJJJJJJJHHHHHjjjVVVVUUVUUK....",
    "...KKHHHOOOOTTTTOOOOOOJJJJJJHHHHHHHjjjjjKKKKVVVUUUUUK...",
    "..KTTTOOTTTTOOOOOOJJJJJJHHHHHHHjjjjjKKKK....KVVVVVUUUK..",
    ".KTTTTOTOOOOOOJJJJJJHHHHHHHjjjjjKKKK.........KKKKVVVVVK.",
    "KTTTTTOOOOJJJJJJHHHHHHHjjjjjKKKK.................KKKKK..",
    "KTTTTTOOJJJJJJHHHHHjjjjjKKKK............................",
    "KTTTTOOHJJHHHHHjjjjjKKKK................................",
    "KOTTOOOHHHHjjjjjKKKK....................................",
    "KOOOOOHHjjjjKKKK........................................",
    ".KOOHHHjKKKK............................................",
    "..KHHHKK................................................",
    "...KKK.................................................."
  ] };
  const parrot = { x: 3, y: 12, rows: [
    "......................KKKKKKKKK..........",
    "....................KKRRRRRRRRRKK........",
    "..................KKRRRRRRRRRRRREKK......",
    ".................KRRRRRRRRRRRRRRREEK.....",
    "................KRRRRRRRRRRRRRRRRREEK....",
    "...............KRRRRRRRRRRRRRRRRRREEMK...",
    "..............KRRRRRRRRRRRRRRRRRRREEEMK..",
    "..............KRRRRRRRRRRRRRRRRRRREEEMK..",
    ".............KRRRRRRRRRRRRRRRRRRRREEEEMK.",
    ".............KRRRRRRRRRRRRRRRRRRRREEEEMK.",
    "............KRRRRRRRRRRRRRRRRRRRRREEEEMMK",
    "............KRRRRRRRRRRRRRRRRRRRRREEEEMMK",
    "............KRRRRRRRRRRRRRRRRRRRREEEEMMMK",
    "............KRRRRRRRRRRRRRRRRRRRREEEEMMMK",
    "............KRRRRRRRRRRRRRRRRRRREEEEEMMMK",
    "............KRRRRRRRRRRRRRRRRRRREEEEMMMMK",
    "............KRRRRRRRRRRRRRRRRRREEEEEMMMMK",
    "............KRRRRRRRRRRRRRROOrrrrrOOMMMMK",
    "............KERRRRRRRRRRROOrrrrrrrrrOEMMK",
    "............KEERRRRRRRRROrrrrrrrrrrrEOMMK",
    "............KEEERRRRRRROrrrrrrrrrrrErOOMK",
    ".............KEEEEEEEEEOrrrrrrrrKEEKrOOK.",
    ".............KMEEEEEEEOOrrrrEErKDKKDKOOK.",
    "..............KMEEEEEEEOrrEErrKDDDSDDKK..",
    "..............KMMEEEEKOEKErrrrKDSSSDDKK..",
    "..............KaMMMMKDKKDKOrrrKDSDDSDK...",
    ".............KaacMMKDDDSDDKOOOKDSDKSDDK..",
    "............KaaccdMKDSSSDDKOOOKSDDKDDDK..",
    "............KaccdcMKDSDDSDKMMMKSDDKDDDK..",
    "...........KaaccdcMKDSDKSDDKMMKDDDKKDK...",
    "..........KaaccdccRKSDDKDDDKKKKDDDK.K....",
    "..........KaccdccMRKSDDKDDDK...KDK.......",
    ".........KaacdcccRRKDDDKKDK.....K........",
    "........KaaccdccMRRKDDDKaK...............",
    ".......KaaccdcccRRRMKDKaK................",
    ".......KaccdcccMRRMMMKaK.................",
    "......KaaccdcccRRRMMaaaK.................",
    ".....KaaccdcccMRRMMaaaK..................",
    ".....KaccdcccaRRMMMaaK...................",
    "....KaacdccccMRMMMaaaK...................",
    "...KaaccdcccaMMMKaaaK....................",
    "...KaccdcccKKKKKKaaK.....................",
    "..KacccccaK.....KaaK.....................",
    ".KaacccaaK......KaK......................",
    ".KaccaaaK........K.......................",
    "KaaaaKKK.................................",
    ".KKKK...................................."
  ] };
  const head = { x: 17, y: 1, rows: [
    "..........KKKKKKKKKKK...................",
    "........KKRRPPRRRRRRRKK.................",
    ".......KRPRRRRRRPRRRRRRK................",
    ".....KKPRRRPPPPRRRRRRRRRKK..............",
    "....KRRRPPPPiiPPRRRRRRRRREK.............",
    "...KRRPPiiiiPPPPRRRRRRRRRREK............",
    "...KRPiiPPPPPPPPRRRRRRRRRRRK............",
    "..KRRPPPPPPPPPPRRCWWWWWWWWREK...........",
    ".KRRRPPPPPPPPRRCCWWWWWWWWWWEMK..........",
    ".KRRRRPPPPRRRRCCWWWWOOOWWWWWEK..........",
    "KRRRRRRRRRRRRCCWWWOOKWWOOWWWKKKK........",
    "KRRRRRRRRRRRCCWWWWKKKWWKKWWKqqKKKK......",
    "KRRRRRRRRRRRCCWWWOKKKKKKKOKqqBqqKKK.....",
    "KRRRRRRRRRRRCWWWWOKKKKKKKOKqBBBBqqKK....",
    "KRRRRRRRRRRRCWWWWOKKKKKKKKqBCCCCBBqKK...",
    "KRRRRRRRRRRCCWWWWWKHHHHKKKqBBBBBCBBqKK..",
    "KRRRRRRRRRRCCWWWWWOOKKKOOKqqBBBBBCBBqKK.",
    "KRRRRRRRRRRRCCWWWWWWOOOWWKqqBBBBBBCBqqKK",
    ".KRRRRRRRRRRCPPWWWWWWWWWKqqqBBBBBBBBBqKK",
    ".KRRRRRRRRRRCCCPPWWWWWWWKqqqqqBBBBBBBqKK",
    ".KERRRRRRRRRRCRCWPPWWWWWKqqqqqqqBBBBBqKK",
    "..KERRRRRRRRRRCRRWWWWWWWKDDDqqqqqqBBBqKK",
    "...KRRRRRRRRRRRCCRRCCCCCKDDDDDDqqqqBBqKK",
    "...KEEEERRRRREEECCCCCCCCMKDDDDDDqqqqBqKK",
    "....KMEEEREEEEEEEEEMMMMMMKDDDDDDKqqqqKK.",
    ".....KKEEEEEEEEEEMMMMMMMKKDDDKKKKqqqqKK.",
    ".......KMMMMMMMMMMMMMMMK.KKKKKKKKqqqKK..",
    "........KKMMMMMMMMMMMKK...KKK..KKqqKK...",
    "..........KKKKKKKKKKK..........KKqqKK...",
    "...............................KKqKK....",
    "................................KKK.....",
    ".................................K......"
  ] };
  const wing = { x: 6, y: 15, rows: [
    "............KKKKKKK.......",
    "..........KKRPPRRRRKK.....",
    ".........KPPPPPPPRRRRK....",
    "........KPPPPPPPPRRRRRK...",
    ".......KPPPPPPPPPRRRRREK..",
    "......KRPPPPPPPPRRRRRREMK.",
    "......KRRPRRRRRRRRRRRRRMK.",
    "......KRRRRRRRRRRRRRRREMK.",
    "......KRRRRRRRRRRRRRRREMaK",
    ".....KRRRRRRRRRRRRRRREMMaK",
    ".....KRRRRRRRRRRRRRRRMMaK.",
    ".....KRRGERRRRREERRRMMaaK.",
    "....KaOGYYERREEEEMMMMOaaK.",
    "....KaGYGGGGMMMMMMMGGOaK..",
    "...KaOGGGGGGGGGGGGGGOOaK..",
    "...KaaOGGGGOGGGGOOGGOaaK..",
    "..KaaaOOGOOOOGGGOOOOOaK...",
    "..KaacdOOOdcOOGOOccOOaK...",
    ".KaaadcaacdcaOOOccaaaaK...",
    ".KaacdcaacdcaaOccaaaaK....",
    ".KaacdcaadccaadcaaaaaK....",
    ".KaadccaadcaaccaaaaaK.....",
    ".KaadcaaccaaacaaaaaK......",
    "KaaccaaacaaaaaaaaKK.......",
    "KaacaaaaaaaaaaaaK.........",
    "KaaaaaaaaaaaaaaK..........",
    "KaaaaaaaaaKKaKK...........",
    "KaaaaKKaKK..K.............",
    ".KaKK..K..................",
    "..K......................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 9, 1, 1);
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
    const a=t*Math.PI/30,spread=Math.max(0,Math.sin(a+.6));
    paint(roost);
    paint(parrot);
    turn(wing,23,21,.89*spread*180/Math.PI,0,0,true);
    turn(head,31,20,.21*Math.sin(a-.9)*180/Math.PI);
    return canvas;
  };
})();
return macaw_iso;
},
function(){
const caltrop_iso = (() => {
  // 忍びのまきびし　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    C: "#daeaff", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", q: "#363047", b: "#2a56ae", a: "#202e63",
    c: "#258ee8", d: "#a7edff", Q: "#0b5263"
  };
  const pouch = { x: -1, y: -1, rows: [
    "...................KKKK...................",
    ".................KKaaaaKKKK...............",
    "...............KKaaaaaaaaaaK..............",
    ".............KKaaaaaaaaaaaaaK.............",
    "...........KKbbbbbbbbbbbaaaaaK............",
    ".........KKbcccccccbbbbbbbaaaaK...........",
    "........KbccccccccccbbbbbbbbaaaK..........",
    "......KKccccccbbbbbbbbbbbccbbaaaK.........",
    ".....KaccccccbbbbbbbbcccccbbbbaaaK........",
    "....KacccccbbbbbbccccccccbbbbbbaaaK.......",
    "....KbccccbbbbccccccccccbbbbbbbaaaK.......",
    "...KbccccbbbccdcccccccbbbbbbbabbaaK.......",
    "...KbccbbbccddcccccccbbbbbbbabbbbaaK......",
    "..KbccbbccddcccccccccbbbbbbabbbOOOaK......",
    "..KbccbccdcccccccccccbbbbbabbbOGOOQK......",
    ".KbbcbbcdcccccccccccbbbbaabbOOGOOOQK......",
    ".KbbcbccdcccccccccccbbbabbbOGGOOOQQbK.....",
    ".KbbbbcdcccccccccccbbbabbbOGOOOOQQbbK.....",
    ".KbbbccdcccccccccbbbbaabOOGGOYGQQbbbbKK...",
    "KabbbcdcccccccccbbbbaabOGGOGGQGQbbbbbaaK..",
    "KabbcccccccccccbbbbbbOOGOOGGGqbbbbbbbbaaK.",
    "KabbcccccccccbbbbbbOOGGOOOQqqDqbqqqbbbaaK.",
    ".KbbcccccccccbbbOOOGGOOOOQqDDDqqqqqqqqqaaK",
    ".KbbbcccccccbbOOGGGOOOOQQQqDCDDqqqqqqqqqaK",
    ".KbbbccaccccbOGGOOOOOQQQQbqDCDDqqqqqqqqqaK",
    ".KbbbcccaccbOGOOOOQQQQQbbqDSCSDqqqqqqqqqqK",
    "..KbbcccacOOGOOOQQQQQbbbbqDSWCDqqqqqqqqqqK",
    "..KbbbcccOGGOOOQQQbbbbbqqqDCWCDDqqqSSDqqqK",
    "..KabbbcOGOOOOQQbbbbqqqqqqDWWCSDSSSCDqqqqK",
    "..KaabbOGOOOQQQbbbbqqqqqqDSWWCSSSCCDqqqqDK",
    "...KaaQGOOOQQQbbbbbqqqqqqDWWWCCCCSDDqqqqDK",
    "...KaaQOOOQQbbbbbbqqqqqqDSWWWCCSSDDqqqqDK.",
    "...KaaQQQQQbbbbbbbqqqqqDSWWWWCCSDDqqqqqcK.",
    "...KaaaQQQbbbbbbbqqqqDDSWWWCBSSCSDDqbbcbK.",
    "....KaaabbbbbbbbbqqqDDSCCCCDDBBSCCbbbcbbK.",
    "....KaaaabbabbbbqqqDDSCCSDqqqDDBbbbccbbbK.",
    "....KaaaaaabaaDDqqqDDSSqqqqqqqDbbbcbbbbK..",
    ".....KaaaaaaaaDDqqqqqqqqqqqqqbbbbcbbbbK...",
    "......KaaaaaaaaDDqqqqqqqqqqqbbbbcbbbbqK...",
    ".......KaaaaaaaDDqqqqqqqqqqbbbccbbbbqK....",
    "........KaaaaaaaDDqqqqqqqqbbccbbbbKKK.....",
    ".........KaaaaaaaDDDqqqqqbccbbbbbK........",
    "..........KaaaaaaaDDDDDDDcbbbbbKK.........",
    "...........KKKKKKKaaaDDDDbbbbKK...........",
    "..................KKKKKKKKKKK............."
  ] };
  const spike = { x: -10, y: -11, rows: [
    "...........K.........",
    ".........KKDK........",
    "........KDDDK........",
    "........KDCDDK.......",
    "........KDCDDK.......",
    ".......KDSCSDK.......",
    ".......KDSWCDK...KKK.",
    ".......KDCWCDDKKKSSDK",
    ".......KDWWCSDSSSCDK.",
    "......KDSWWCSSSCCDK..",
    "......KDWWWCCCCSDDK..",
    ".....KDSWWWCCSSDDK...",
    "...KKDSWWWWCCSDDK....",
    "..KDDSWWWCBSSCSDDK...",
    ".KDDSCCCCDDBBSCCDK...",
    "KDDSCCSDKKKDDBBSCDK..",
    "KDDSSKKK...KDDDBBDK..",
    ".KKKK.......KKDDDDDK.",
    "..............KKKDDK.",
    ".................KK.."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 15, 1, 1);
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
    const k=(t+37)%72;
    const tip=Math.min(1,k/14,(72-k)/20);
    turn(pouch,16,21,-.5*tip*180/Math.PI,0,-Math.round(3*tip),true);
    for(let i=0;i<2;i++){
      const age=k-10-i*11;
      if(age<0||age>49)continue;
      const roll=Math.min(1,age/21,(49-age)/12);
      const x=Math.round(27+(23-16*i)*roll);
      const y=Math.round(22+18*Math.min(1,roll*2)-4*Math.abs(Math.sin(roll*2*Math.PI))+i*5*roll);
      turn(spike,0,0,360*roll,x,y);
    }
    return canvas;
  };
})();
return caltrop_iso;
},
function(){
const chocolate_iso = (() => {
  // 板チョコレート　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", R: "#f43c49", E: "#bf1c39", M: "#7e1933",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", T: "#ea9647", J: "#aa5128", j: "#482333"
  };
  const bar = { x: -1, y: -3, rows: [
    "........................KKK..................",
    ".....................KKKjjjKK................",
    ".................KKKKjjjOjjHHKK..............",
    ".............KKKKjjjjTTOJHjHHHjK.............",
    "..........KKKjjjjTTTTJJJJHHHHHjK.............",
    "......KKKKjjjjjOTJJJJHHJJHHHHHjK.............",
    "...KKKjjjjOOjjjOJHHHHJJJJHHHHHjK.............",
    ".KKjjjTTTTJJHHjOJHJJJJJJJHHHHHjK.............",
    "KjjTTTJJJJJJHHjOJHJJJJJJJHHHHHjK......KK.....",
    "KjOJJJHHHHJJHHjOJHJJJJJJJHHHHHjK...KKKjjKK...",
    "KjOJHHJJJJJJHHjOJHJJJOOJJHHHHHjKKKKjjjjjHHKK.",
    "KjOJHJJJJJJJHHjOJJOOOJJJHHHHHHjjjjjTOOHjHHHjK",
    "KjOJHJJJJJJJHHjOJJJJJHHHHHjHjjjTTTTJJJHHHHHjK",
    "KjOJHJJJJJJJHHjJJHHHHHHHjjjjOTTJJJJHJJHHHHHjK",
    "KjOJHJOOOOJJHHjHHHHHHjjjOjjjOJJHHHHJJJHHHHHjK",
    "KjOJJOJJJJHHHjjHHjjjjTTOJHjjOJHJJJJJJJHHHHHjK",
    "KjOJJJHHHHHHHjjjjTTTTJJJJHHjOJHJJJJJJJHHHHHjK",
    "KjJHHHHHHHjjjjjOTJJJJHHJJHHjOJHJJJJJJJHHHHHjK",
    "KjHHHHjjjjOOjjjOJHHHHJJJJHHjOJHJJJJOJJHHHHHjK",
    "KjHjjjTTTTJJHHjOJHJJJJJJJHHjOJHOOOOJJJHHHHHjK",
    "KjjTTTJJJJJJHHjOJHJJJJJJJHHjOJJJJJJHHHHjHHHjK",
    "KjOJJJHHHHJJHHjOJHJJJJJJJHHjJJJHHHHHHHjjHHHjK",
    "KjOJHHJJJJJJHHjOJHJJJOOJJHHjHHHHHHHjjjjjHHHjK",
    "KjOJHJJJJJJJHHjOJJOOOJJJHHHjHHHjjjjTOOHjHHHjK",
    "KjOJHJJJJJJJHHjOJJJJJHHHHHjjjjjTTTTJJJHHHHHjK",
    "KjOJHJJJJJJJHHjJJHHHHHHHjjjjOTTJJJJHJJHHHHHjK",
    "KjOJHJOOOOJJHHjHHHHHHjjjOjjjOJJHHHHJJJHHHHHjK",
    "KjOJJOJJJJHHHjjHHjjjjTTOJHjjOJHJJJJJJJHHHHHjK",
    "KjOJJJHHHHHHHjjjjTTTTJJJJHHjOJHJJJJJJJHHHHHjK",
    "KjJHHHHHHHjjjjjOTJJJJHHJJHHjOJHJJJJJJJHHHHHjK",
    "KjHHHHjjjjOOjjjOJHHHHJJJJHHjOJHJJJJOJJHHHHHjK",
    "KjHjjjTTTTJJHHjOJHJJJJJJJHHjOJHOOOOJJJHHHHHjK",
    "KjjTTTJJJJJJHHjOJHJJJJJJJHHjOJJJJJJHHHHjHHHjK",
    "KjOJJJHHHHJJHHjOJHJJJJJJJHHjJJJHHHHHHHjjHHHjK",
    "KjOJHHJJJJJJHHjOJHJJJOOJJHHjHHHHHHHjjjjjHHHjK",
    "KjOJHJJJJJJJHHjOJJOOOJJJHHHjHHHjjjjTOOHjHHHjK",
    "KjOJHJJJJJJJHHjOJJJJJHHHHHjjjjjTTTTJJJHHHHHjK",
    "KjOJHJJJJJJJHHjJJHHHHHHHjjjjOTTJJJJHJJHHHHHjK",
    "KjOJHJOOOOJJHHjHHHHHHjjjOjjjOJJHHHHJJJHHHHHjK",
    "KjOJJOJJJJHHHjjHHjjjjTTOJHjjOJHJJJJJJJHHHHHjK",
    "KjOJJJHHHHHHHjjjjTTTTJJJJHHjOJHJJJJJJJHHHHHjK",
    "KjJHHHHHHHjjjjjOTJJJJHHJJHHjOJHJJJJJJJHHHHHjK",
    "KjHHHHjjjjOOjjjOJHHHHJJJJHHjOJHJJJJOJJHHHHHjK",
    "KjHjjjTTTTJJHHjOJHJJJJJJJHHjOJHOOOOHHHHHHHHjK",
    "KjjTTTJJJJJJHHjOJHJJJJJJJHHjOJJHHHHHHHHHHjKK.",
    "KjOJJJHHHHJJHHjOJHJJJJJJJHHjHHHHHHHHHHjKKK...",
    "KjOJHHJJJJJJHHjOJHJJJOOJHHHHHHHHHHjKKKK......",
    "KjOJHJJJJJJJHHjOJJOOOHHHHHHHHHHjKKK..........",
    "KjOJHJJJJJJJHHjOJHHHHHHHHHHjKKKK.............",
    "KjOJHJJJJJJJHHHHHHHHHHHHjKKK.................",
    "KjOJHJOOOOHHHHHHHHHHjKKKK....................",
    "KjOJJOHHHHHHHHHHjKKKK........................",
    "KjOHHHHHHHHHHjKKK............................",
    ".KHHHHHHHjKKKK...............................",
    "..KKHHjKKK...................................",
    "....KKK......................................"
  ] };
  const chip = { x: 25, y: -7, rows: [
    "............KK.....",
    ".........KKKjjKK...",
    ".....KKKKjjjjjHHKK.",
    "..KKKjjjjTOOHjHHHjK",
    ".KjjjTTTTJJJHHHHHjK",
    "KjOTTJJJJHJJHHHHHjK",
    "KjOJJHHHHJJJHHHHHjK",
    "KjOJHJJJJJJJHHHHHjK",
    "KjOJHJJJJJJJHHHHHjK",
    "KjOJHJJJJJJJHHHHHjK",
    "KjOJHJJJJOJJHHHHHjK",
    "KjOJHOOOOJJJHHHHHjK",
    "KjOJJJJJJHHHHjHHHjK",
    "KjJJJHHHHHHHHHHHHjK",
    "KjHHHHHHHHHHHHHHHjK",
    "KjHHHHHHHHHHHHHjKK.",
    "KjHHHHHHHHHHjKKK...",
    ".KHHHHHHjKKKK......",
    "..KKHjKKK..........",
    "....KK............."
  ] };
  const foil = { x: -4, y: 10, rows: [
    "............................................K......",
    "...........................................KBKK....",
    "..........................................KBBBBKK..",
    ".........................................KBBABBBBK.",
    "...................................K....KBBACBBBBK.",
    "..................................KBKKK.KAACBBBBBK.",
    ".................................KBABBBKBAABCBBBBK.",
    ".................................KAWABABAABCCBBBBBK",
    "...............................KKAWWCCCAABCCCBBBBBK",
    "..............................KBACWCCBBBCCCCCBBBBBK",
    "....................KKK.K..K..KCCWWCCCCCBMMMCBBBBBK",
    "..........K........KBBBKBKKBKKBWWWCCCCCCCEEMBBBBBBK",
    ".........KBKKK...KKKAAABABBBBACWWWCCCCEEEEEMBBBBBBK",
    ".KK.....KBABBBKKKBBBACAAAAAACCWWWWCMMMEEEEEMBBBBBBK",
    "KBBKK.KKBAWAAABBBBAACCCAAAAWWWWWWCEEEEREEEEMBBBBBBK",
    "KBBBBKBBACWAAAAAAAACCBCCWWWWWWWMEERRRRREEEEMBBBBBK.",
    "KBABBBAAAWWWAAABBCCCBCCWWWWWWWMEEERRRRREEEEMBBBBBK.",
    "KBACABACCWWWAAAAWBCCCCCCWWWWMMEERRRRRRREEEEMBBBBBK.",
    "KBACCACCCWWWWWWWMBCBCCCCCWWEEEERRRRRRRREEEEMBBBBBK.",
    "KBAACACCWWWWWMMMMMMCMCCCCMMEERRRRRRRRRREEEEMBMMBBK.",
    "KBAACCCCWWWWWEEMEEEMRMMCMEERRRRRRRRRRRREEEEMMMMMMK.",
    "KBMMCCEECEEEEEEERRRRRRRMREERRRRRRRRRRRREEEEMMMMMMK.",
    "KBMMEEEEEEEEERRRRRRRRRRGGRRRRRRRRRRRRRREEEEMMMMMK..",
    "KBMMEERRRRRRRRRRRRRRRRGYYGRORRRRRRRRRRREEEEMMMMMK..",
    "KBMMERRPPRRRRRRRRRRRRGYYYYGGORRRRRRRRRREEEEMMMMMK..",
    "KBMMERRPPRRPRRRRRRRRGGYYYYGGGORRRRRRRRREEEEMMMMMK..",
    "KBMMERRPPRRPRRRRRRROGYYYYYYGORRRRRRRRRREEEEMMMMMK..",
    ".KMMERRPPRRPRRRRRROGYYYYYYGORRRRRRRRRRREEEEMMMMMK..",
    ".KMMERRPPRRPRRRRROGGGYYYGGGRRRRRRRRRRRYYYMMMMMMMK..",
    ".KMMERRPPRRPRRRRRROGGGGYGOORRRRRRRYYYYMMMMMMMMMMK..",
    ".KMMERRPPRRPRRRRRRROOOGGORRRRRRYYYMMMMMMMMMMMMMMK..",
    ".KMMERRPPRRPRRRRRRRRRROGRRRYYYYMMMMMMMMMMMMMMKKK...",
    ".KMMERRPPRRPRRRRRRRRRRROYYYMMMMMMMMMMMMMMMKKK......",
    ".KMMERRPPRRPRRRRRRRRYYYYMMMMMMMMMMMMMMKKKK.........",
    ".KMMERRPPRRRRRRRYYYYMMMMMMMMMMMMMMMKKK.............",
    ".KMMERRPPRRRRYYYMMMMMMMMMMMMMMMKKKK................",
    ".KMMERRRRYYYYMMMMMMMMMMMMMMMKKK....................",
    ".KMMERYYYMMMMMMMMMMMMMMMKKKK.......................",
    ".KMMYYMMMMMMMMMMMMMMKKKK...........................",
    ".KMMMMMMMMMMMMMMMKKK...............................",
    "..KMMMMMMMMMMKKKK..................................",
    "...KKMMMMMKKK......................................",
    ".....KKKKK........................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 17, y + 19, 1, 1);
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
    const t = frame % 60;
    const k=(t+20)%60;
    const pop=Math.min(1,Math.max(0,(k-9)/5),Math.max(0,(48-k)/12));
    paint(bar);
    paint(foil);
    turn(chip,32,2,pop*.46*180/Math.PI,Math.round(6*pop),-Math.round(6*pop+2*Math.sin(pop*Math.PI)),true);
    if(k>=10&&k<23){
      const h=k-10;
      for(let i=0;i<4;i++)disc(i%2?"H":"O",27+Math.round(h*(i-1)*.7),Math.round(7-8*Math.sin(h/4)+i),1);
    }
    return canvas;
  };
})();
return chocolate_iso;
},
function(){
const monowheel_iso = (() => {
  // 一輪バイク　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 77;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    W: "#fffefd", R: "#f43c49", E: "#bf1c39", M: "#7e1933",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", q: "#363047", b: "#455173", a: "#202e63",
    c: "#258ee8", d: "#64ceff", F: "#fff2ce", n: "#bcf4ff"
  };
  const tyre = { x: 1, y: -1, rows: [
    "............................KKKKKKK....................",
    "........................KKKKDDDDqqqKKKK................",
    "......................KKDDDDDDqqqqqqqqqKK..............",
    "....................KKDDDDDDqqqqqqqqqqqqqKK............",
    "..................KKDDDDDDqqqqqqqqqqqqqqqqqK...........",
    "................KKDDqqqqqqqKqqqqqqqqqqqqqqqqK..........",
    "..............KKqqqqqqqqqqqqqqqKqqqqqqqqqqqqqK.........",
    "............KKqqqqqDDDDDDDDDqqqqqKqqqqqqqqqqqqK........",
    "...........KqqqqDDDDDDDDDDDDDDDqqqqKqqqqqqqqqqqK.......",
    "..........KqqqDDDDDDDDDDDDDDDDDDDqqqKqqqqqqqqqqqK......",
    ".........KqqqDDDDDBBBBBBBBBBBDDDDDqqqKqqqqqqqqqqqK.....",
    "........KqqDDDDDBBBSSSSSSSSSBBBDDDDDqqKqqqqqqqqqqqK....",
    ".......KqqDDDDBBBSSSSSSSSSSSSSBBBDDDDqqKqqqqqqqqqqK....",
    "......KqqDDDDBBSSSBKDKKKKKKKBSSSBBDDDDqqKqqqqqqqqqqK...",
    ".....KqqDDDDBBSSBKDDDK......KKBSSBBDDDDqqKqqqqqqqqqK...",
    "....KqqDDDDBSSSBKDDDK.........KBSSSBDDDDqqKqqqqqqqqqK..",
    "....KqqDDDBSSBKDDDDK...........KKBSSBDDDqqKqqqqqqqqqK..",
    "...KqqDDDBBSBKDDDDDK.............KBSBBDDDqqKqqqqqqqqqK.",
    "...KqqDDBBSSBKDDDDK..............KBSSBBDDqqKqqqqqqqqqK.",
    "..KqqDDDBSSBKDDDDDK...............KBSSBDDDqqKqqqqqqqqK.",
    "..KqqDDBBSBKDDDDDK.................KBSBBDDqqKqqqqqqqqK.",
    ".KqqDDDBSSBKDDDDDK.................KBSSBDDDqqKqqqqqqqqK",
    ".KqqDDBBSBKDDDDDDK..................KBSBBDDqqKqqqqqqqqK",
    ".KqqDDBSSBKDDDDDDK..................KBSSBDDqqKqqqqqqqqK",
    ".KqDDDBSBKDDDDDDDK...................KBSBDDDqKqqqqqqqqK",
    "KqqDDBBSBKDDDDDDK....................KBSBBDDqqKqqqqqqqK",
    "KqqDDBSSBKDDDDDDK....................KBSSBDDqqKqqqqqqqK",
    "KqqDDBSSBKDDDDDDK....................KBSSBDDqqKqqqqqqqK",
    "KqqDDBSBBKDDDDDDK....................KBBSBDDqqKqqqqqqqK",
    "KqDDDBSBKDDDDDDDK.....................KBSBDDDqKqqqqqqqK",
    "KqDDDBSBKDDDDDDDDK....................KBSBDDDqKqqqqqqqK",
    "KqDDDBSBKDDDDDDDDK....................KBSBDDDqKqqqqqqqK",
    "KqDDDBSBKDDDDDDDDK....................KBSBDDDqKqqqqqqqK",
    "KqDDDBSBKDDDDDDDDK....................KBSBDDDqKqqqqqqqK",
    "KqqDDBSBBKDDDDDDDK...................KBBSBDDqqKqqqqqqK.",
    "KqqDDBSSBKDDDDDDDDK..................KBSSBDDqqKqqqqqqK.",
    "KqqDDBSSBKDDDDDDDDK..................KBSSBDDqqKqqqqqqK.",
    "KqqDDBBSBKDDDDDDDDDK.................KBSBBDDqqKqqqqqqK.",
    ".KqDDDBSBKDDDDDDDDDK.................KBSBDDDqKqqqqqqK..",
    ".KqqDDBSSBKDDDDDDDDDK...............KBSSBDDqqKqqqqqqK..",
    ".KqqDDBBSBKDDDDDDDDDDK..............KBSBBDDqqKqqqqqK...",
    ".KqqDDDBSSBKDDDDDDDDDK.............KBSSBDDDqqKqqqqqK...",
    "..KqqDDBBSBKDDDDDDDDDDKK...........KBSBBDDqqKqqqqqK....",
    "..KqqDDDBSSBKDDDDDDDDDDDK.........KBSSBDDDqqKqqqqqK....",
    "...KqqDDBBSSBKDDDDDDDDDDDKK......KBSSBBDDqqKqqqqqK.....",
    "...KqqDDDBBSBKDDDDDDDDDDDDDKKKKKKKBSBBDDDqqKqqqqK......",
    "....KqqDDDBSSBKDDDDDDDDDDDDDDDDDqBSSBDDDqqKqqqqK.......",
    "....KqqDDDDBSSSBKDDDDDDDDDDDDDqBSSSBDDDDqqKqqqK........",
    ".....KqqDDDDBBSSBKDDDDDDDDDDqqBSSBBDDDDqqKqqqK.........",
    "......KqqDDDDBBSSSBKDDDDDDqqBSSSBBDDDDqqKqqqK..........",
    ".......KqqDDDDBBBSSSSSSSSSSSSSBBBDDDDqqKqqqK...........",
    "........KqqDDDDDBBBSSSSSSSSSBBBDDDDDqqKqqqK............",
    ".........KqqqDDDDDBBBBBBBBBBBDDDDDqqqKqqKK.............",
    "..........KqqqDDDDDDDDDDDDDDDDDDDqqqKqKK...............",
    "...........KqqqqDDDDDDDDDDDDDDDqqqqKKK.................",
    "............KKqqqqqDDDDDDDDDqqqqqKKK...................",
    "..............KKqqqqqqqqqqqqqqqKKK.....................",
    "................KKKKqqqqqqqKKKKK.......................",
    "....................KKKKKKKK..........................."
  ] };
  const seat = { x: 8, y: 11, rows: [
    ".....................KK..........",
    "..........KK........KDDKKK.......",
    "........KKaaKK.....KBBDDDDKK.....",
    "......KKaaabbaKK..KqqDBBBDDDK....",
    "....KKaaabbbccaaK..KqqqDDBBDDK...",
    "...KaaabbbccdcbaK...KqqqqqDDqqK..",
    "..KaabbbccdddcbaK....KKqqqqqqBK..",
    "..KaabccdddddccaK......KKKqqBDK..",
    "..KaaaccdddddccbK........KBBBDK..",
    "...KaabcdddddccbaK.......KBBBK...",
    "...KaabccdddddcbaK......KBBBDK...",
    "...KaabccdddddcbaK......KBBBDK...",
    "...KaaaccdddddcbaK......KBBBK....",
    "....KaabcdddddccaKKKK..KBBBDK....",
    "....KaabcdddddccbaaaaKKKBBBDK....",
    "....KaabccdddcccbaaaaaaaBBBK.....",
    "....KaaaccddcccccccccccBBBDK.....",
    "....KaaabcncccccccccccnBBBDaK....",
    ".....KaabccnncccccccnncBBBcbK....",
    ".....KaabccccnncccnnccBBBDbbK....",
    ".....KaaabbccccnnncccBBBBDbbaK...",
    "...KKKaaabbbbccYYGcBBBBBDbaaaK...",
    ".KKOOKKaaaabbGYYYYGOBBBDDaaKK....",
    "KHYYOOOaaaaaaYYYYYGGBDDDaKK......",
    "KGGGYYYaaaaaYYYHHHGGODaKK........",
    "KHGGGGGYYaaaYYYYHHGGOKK..........",
    "KHHOGGGGGYYaGYHHHHHOOOKKKKKKKK...",
    "KHHHHOOGGGGGGGGHHHOOHOOOOOOOOOKK.",
    ".KKHHHHHOGGGOGGHHHOHHYYYYYYYYOOHK",
    "...KKKHHHHOOGOOOOOHHGGGGGGGGGGOOK",
    "......KKHHHHHHOOOHHHOGGGGGGGGOOHK",
    "........KKKHHHHHHHHHHHOOOOOOOOHHK",
    "...........KKKKKKKKKHHHHHHHHHHHHK",
    "....................KKKKKKKKKKKK."
  ] };
  const fairing = { x: 1, y: -3, rows: [
    "......................KKKKKKKKKKKK..........................",
    "....................KKMMMMMMMMMMMMKKK.......................",
    ".................KKKMMRRRRRRRRRRRRRMMKKKK...................",
    "...............KKMMMRRPYYYYYYYPPPPRRRRRMMKK.................",
    ".............KKMMMRRPYYPPPPPPPPPRRRRRRRRRRMK................",
    "............KMMMRPYYYPPPPPPPPRRRRRRRRRRRRRRMK...............",
    "..........KKMMRPYYPPPPPPPPRRRRPPRRRRRRRRRRRRMKK.............",
    ".........KMMRRYYPPPPPPPRRRRRRRRRPPPRRRRRRRRRRMMK............",
    ".......KKMERPPPPPPPPRRRREEEEEEEERRRPPPRRRRRRRRMMK...........",
    "......KMEERPPPPPPEEEEEEEEEEEEEEEEERRRRPPRRRRRRMMMK..........",
    ".....KEEERPPPPEEEEEEEEEEEEEEEEEEEEEEERRRPRRRRRRMMMK.........",
    ".....KERPPPPEEEEEEEEEEEEEEEEEEEEEEEEEEERRPRRRRRRMMMK........",
    "....KERPPPEEEEMMMMMMMMMMMMMEEEEEEEEEEEEERRPRRRRRRMMK........",
    "....KRPPEEEEMMMMMKKKKMMMMMMMMEEEEEEEEEEEERRPRRRRRRMMK.......",
    "...KEEEEEEMMMKKKK....KKKKKKMMMMEEEEEEEEEEERRPRRRRRMMK.......",
    "...KEEEEMMKKK..............KKKMMMEEEEEEEEERRRPRRRRMMMKK.....",
    "..KEEEMMKK....................KKMMMEEEEEEEERRRKKKKKKKKKK....",
    "..KEEMMK........................KKMMMEEEEEEEKKGGGGFFFYYKK...",
    ".KEEMKK...........................KKMMEEEEEKGGGGGFFFFFYYKK..",
    ".KEMK...............................KMEEEEKGGGGGFWWWFFYYGKK.",
    "KEKK................................KMMEEEKGGGGYFWWWFYYYGGKK",
    ".K...................................KMMEKGGGGGYFWWWFYYYGGKK",
    "......................................KMMKGGGGGYFFFFYYYGGGKK",
    "......................................KMMKGGGGGYYYYYYYYGGGKK",
    ".......................................KMKGGGGGYYYYYYYGGGOKK",
    "........................................KKOGGGGGYYYYGGGGGOKK",
    "........................................KKOOGGGGGGGGGGGGOOKK",
    "........................................KKOOOOOOGGGGGGGOOKK.",
    ".........................................KKOOOOOOGGGGGOOKK..",
    ".........................................KKHOOOOOOOOOOOHKK..",
    "..........................................KKHHHHHHHHHHHKK...",
    "...........................................KKKHHHHHHHKKK....",
    "............................................KKKKKKKKKKK.....",
    "..............................................KKKKKKK......."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 7, y + 11, 1, 1);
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
    const a=t*Math.PI/24;
    paint(tyre);
    for(let i=0;i<16;i++){
      const angle=a+i*Math.PI/8,u=Math.cos(angle),v=Math.sin(angle);
      const x=24+Math.round(22*u),y=30+Math.round(26*v);
      if(2*u-v>.15)line("K",x,y,x+7,y-4);
      line(i%4?"q":"B",x,y,24+Math.round(19*u),30+Math.round(22*v));
      if(i%2===0)disc("W",24+Math.round(17*u),30+Math.round(20*v),1);
    }
    turn(seat,25,35,.1*Math.sin(a*2)*180/Math.PI,0,Math.round(Math.sin(a*3)),true);
    paint(fairing);
    if(t%24<5)star(54,17,2,"W");
    return canvas;
  };
})();
return monowheel_iso;
},
function(){
const strawberryplant_iso = (() => {
  // いちごの苗　84コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", A: "#acbfe0", C: "#daeaff", W: "#fffefd",
    R: "#f43c49", E: "#bf1c39", M: "#7e1933", P: "#ff8980",
    G: "#ffbf2f", Y: "#fff28a", O: "#ca7026", H: "#733828",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55"
  };
  const leaf = { x: -4, y: -3, rows: [
    "..........................KKKKK...............................",
    "........................KKVVVVVKKK............................",
    ".......................KVVUUUNNVVVK...........................",
    ".....................KKVUUUUUNNNNNVK..........................",
    "....................KVVUUUUUULNNNNNVK.........................",
    "...................KVUULUUUUULNNNNUNVK........................",
    "...................KVUUULUUUULNNUUNNNVK.......................",
    "............K......KVUUUULLUULNUNNNNVK.............K..........",
    ".........KKKVKKKKKKVUULUUUULULUNNNNNNVK.......KKKKKVKK........",
    ".......KKVVVNVVVVVVUUUUUUUUUULNNNNNUNVK...KKKKVVVVVUVVKKK.....",
    "......KVVNUNNNNNNNVVVUUUUUUULNNNNNNNNNVK.KVVVVUUUUUUUUVVVK....",
    ".....KVNNNUNNNNNNNNNNVUUUULLLNUUNNNNNNVKKVUUUUUUUUUULUUUUVK...",
    "....KVNNNNUNNNUNNNNNNNVUUUUULUNNNNNNNNVVVUUUUUUULUUULUUUUUVK..",
    "...KVNNNNNUNNNNNNNNNNNNVUUUULNNNNNNNNVUUUUUULUUUUUUULUUUUUUVK.",
    "...KVULNNNNUNNNNNNNNNNNNVLUULNNNNNNNVUUUUUUUUUUUUUUULUUUUUNVK.",
    "..KVUUULLNNUNNNNNNNNNNNNNVLLLUUNNNNVUUUULUUUUUUUUUULUUUULLNVK.",
    "..KVUUUUULLUNNUNNNNNNNNNNNVULNNNNNVUUUUUUUUUUUULUUULUULLNNNNVK",
    "..KVUUUUUUULNNUNNNNNNNNNNNNVLNNNNVUUUUUUUUUUUUULUUUULLNNNNNNVK",
    "..KVUUUUULLULLUNNNUNNNNNNNNNVNNNVUUUUUUUUUULUUULULLLUUNNNNNVK.",
    "..KVUUULLUUUUULLNNUNNNNNNNNNVUUNVUUUUUUUUUULUUULLNNNNNUUNNNVK.",
    "..KVULLUUUUULLUULNUNNUNNNNNNVNNVUUUUUUULUUULLLLNUUNNNNNNUUNVK.",
    "..KVUUUUUUUUUUUUKLLNNUNNNNNNNVUVUUUUUUULUULLNNNNNNUNNNNNNNVK..",
    "..KVUUUUUUUUUUKKAKKLLUNNUNNNNVNVUUUULUULLLNNUUNNNNNNNNNNNNVK..",
    "...KVVUUUUUUUKAAWAAKLLNNUNNNNNNUUUULULLLNNNNNNNNNNNNNUNNNNVK..",
    "....KKVUUUUUKAWWWWWAKULLUNNNUNNVUUULLNNNUUNNNNNNNNNNNNNNVVK...",
    ".....KVUUUUKAWWWWWWWAKUULNNUNNNVULLNUUNNNNNNNNNNNNNNNNNVKK....",
    "......KVVUKACWWWWWWWCAKLNUUNNNVVUNNNNNUNNNNNNNNNNNNNNNNVK.....",
    ".......KKVKAWWWWWWWWWAKNUNNNNVVVNNNNNNNNNNNNNNNNNNNNVVVK......",
    ".....KKKKKKAWWWWWWWWWAKKKKKKVVKKVNNNNNNNNNNNNNNNNNNVKKK.......",
    "...KKAAAAAACWWWWWWWWWCAAAAAAKK..KVNNNNNNNNNNNNNNVVVK..........",
    "..KAAWWWWWWAWWWWWWWWWAWWWWWWAAK..KVVVNNNNNNNNNNVKKK...........",
    ".KAWWWWWWWWWAWWWWWWWAWWWWWWWWWAK..KKKVVVVVVVVVVK..............",
    ".KAWWWWWWWWWWAWWWWWAWWWWWWWWWWAK.....KKKKKKKKKK...............",
    "KACWWWWWWWWWWWAYYGAWWWWWWWWWWWCAK.............................",
    "KACWWWWWWWWWYYYYYYGGOWWWWWWWWWCAK.............................",
    "KACWWWWWWWWYYYGYYGYGGOWWWWWWWWCAK.............................",
    "KAACWWWWWWWYYYYYGYGGGOWWWWWWWCAAK.............................",
    "KAACCWWWWWGYYYGYYYGGGOHAWWWWCCAAK.............................",
    ".KAACCWWWWGYYYYYGGGGOOHWAWWCCAAK..............................",
    ".KAAACCCCCGGGGGGGGGOOHHWWACCAAAK..............................",
    "..KAAAACCCCGGGGGGOOOHHWWWWAAAAK...............................",
    "...KKAAAAAAOOOOOOOOHHHWWWWAAKK................................",
    "....KACAAAAAHOOOOHHHHWWWWWCAK.................................",
    "....KAWWWWWWWWWHHHWWWWWWWWWAK.................................",
    "....KAWWWWWWWWWWCAWWWWWWWWWAK.................................",
    "....KACWWWWWWWWCAAWWWWWWWWCAK.................................",
    "....KACWWWWWWWCCAACWWWWWWWCAK.................................",
    "....KAACWWWWCCCAAACCCWWWWCAAK.................................",
    "....KAACCCCCCCAAKAACCCCCCCAAK.................................",
    ".....KAAAACAAAAK.KAAAACAAAAK..................................",
    "......KAAAAAAAK...KAAAAAAAK...................................",
    ".......KAAAAKK.....KKAAAAK....................................",
    "........KKKK.........KKKK....................................."
  ] };
  const berry = { x: -1, y: -2, rows: [
    ".................K..............",
    "......KK........KVK......KK.....",
    ".....KVVKKK....KVVVK...KKVVK....",
    "....KVVVVVVKKKKKVVVKKKKVVVVVK...",
    ".....KVVVVVVVVVKVVVVVVVVVVVK....",
    "......KVLLVVVVVVVVVVVVVLLVVK....",
    "......KVVVLLVVVVVVVVVLLNVVK.....",
    "......KKVVVNLLLVVVLLLNNVVVKK....",
    "....KKRVVVVNNNNLLUUUNNNVVVVVKK..",
    "..KKVVVVNNNNNNNUUNNNUUUNNNNVVVK.",
    ".KVVVVNNNNNNNUUNNNNNVVVVVVVVVVVK",
    "KVVVVVVVVVVVNNNNVNNNVVVVVVVVVVK.",
    ".KVVVVVVVVVVNNVVVVNNNVRRRREEEEK.",
    "..KRRRPPPPVNVVVVVVVVNVVRRREEEEK.",
    "..KRRRPPPVVVVVVVRVVVVVVRRREYEEK.",
    ".KRRRRRPPVVVVVPRRRRVVVVRRREMEEMK",
    ".KRRRYPPWPVVPPPRRRRRRVYRRREEEEMK",
    ".KRRRMPWPPYPPPRRYRRRRRMRRREEEMMK",
    "..KRRRPPPPMPPRRRMRRRRRRRREEEEMK.",
    "..KRRRPPPPPPRRRRRRRRRRRRREEEEMK.",
    "..KMEEPPPPPRRRRRRRRRRRRRRYEEEMK.",
    "..KMMERRRRRRRRRRRRRRRRRRRMEEMK..",
    "...KMEEYRRRRRYRRRRRYRRRREEEEMK..",
    "...KMMEMRRRRRMRRRRRMRRRREEEMMK..",
    "....KMMERRRRRRRRRRRRRRREEEEMK...",
    "....KMMERRRRRRRRRRRRRRYEEEMMK...",
    ".....KMMERRRRRRRRRRRREMEEEMK....",
    "......KMEEEYRRRRRYRREEEEEMMK....",
    "......KMMEEMRRRRRMREEEEEMMK.....",
    ".......KMMEEEERRRREEEEEMMK......",
    "........KMMEEEEEEEEEEMMMK.......",
    ".........KKMMEEEYEEEMMKK........",
    "...........KMMEEMEEMMK..........",
    "............KKMMMMMMK...........",
    "..............KKKKKK............"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 11, 1, 1);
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
    const t = frame % 84;
    const k=(t+47)%84;
    const ripe=Math.min(1,k/47,(84-k)/17);
    paint(leaf);
    const rise=Math.round(6*ripe);
    for(let i=0;i<=13;i++){
      const y=Math.round(22-4*Math.sin(i*Math.PI/13)+rise*i/13);
      disc("V",24+i,y,1);
      dot(24+i,y,"U");
    }
    const w=Math.round(16+15*ripe), h=Math.round(18+16*ripe);
    const green={M:"V",E:"N",R:"U",P:"L"};
    for(let j=0;j<h;j++){
      const row=berry.rows[Math.floor(j*berry.rows.length/h)];
      for(let i=0;i<w;i++){
        const c=row[Math.floor(i*row.length/w)];
        if(c!==".")dot(37+i-Math.floor(w/2),18+rise+j,j/h<2-2*ripe?green[c]||c:c);
      }
    }
    return canvas;
  };
})();
return strawberryplant_iso;
},
function(){
const toolbox_iso = (() => {
  // 大工の工具箱　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", O: "#ca7026",
    H: "#733828", q: "#363047", b: "#2a56ae", a: "#202e63",
    c: "#258ee8", d: "#64ceff", I: "#ffdf9e", k: "#b56b42",
    n: "#bcf4ff"
  };
  const base = { x: -1, y: 13, rows: [
    ".......................................KK...................",
    ".....................................KKaaKK.................",
    "..................................KKKaaaaaaKK...............",
    "...............................KKKaaaaaqqqaaaKK.............",
    ".............................KKaaaaaqqqqqqqqaaaKK...........",
    "..........................KKKaaaaaqqqqqqqqqqqqaaaKK.........",
    "........................KKaaaaaqqqqqqqqqqqqqqqqqaaaKK.......",
    ".....................KKKaaaaqqqqqqqqqqqqqqqqqqqqqqaaaKK.....",
    "..................KKKaaaaqqqqqqqqqqqqqqqqqqqqqqqqqqqaaaKK...",
    "................KKaaaaaqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqaaaKK.",
    ".............KKKaaaaqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqaaaK",
    "...........KKaaaaqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqaaaKK.",
    "........KKKaaaqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqaaaaKK...",
    ".....KKKaaaqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqaaaKKK.....",
    "...KKaaaaqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqaaaKKK........",
    ".KKaaaqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqaaaaKK...........",
    "KaaaqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqaaaaKKK.............",
    ".KaaaaqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqaaaaKK................",
    "..KKaaaaqqqqqqqqqqqqqqqqqqqqqqqqqqqaaaaKKK..................",
    "....KKaaaaqqqqqqqqqqqqqqqqqqqqqqaaaaKKK.....................",
    "......KKaaaaqqqqqqqqqqqqqqqqqaaaaaKK........................",
    "........KKaaaaqqqqqqqqqqqqaaaaaKKK..........................",
    "..........KKaaaaqqqqqqqqaaaaaKK.............................",
    "............KKaaaaqqqaaaaaKKK...............................",
    "..............KKaaaaaaaKKK..................................",
    "................KKaaaKK.....................................",
    "..................KKK......................................."
  ] };
  const chest = { x: -1, y: 22, rows: [
    ".........................................................KK.",
    "....................................................K..KKnnK",
    ".................................................KKKKKKnncaK",
    "...............................................KKKKKSKncccaK",
    "..............................................KKKCCCSKccccaK",
    "............................................KKKCCWWCSKccccaK",
    ".K........................................KKnKSWWWWCSKccccaK",
    "KaKK...................................KKKnncKSWWCCCSKccccaK",
    "KannKK..............................KKKnnncccKSCCBBBSKccccaK",
    "KabbnnKK.....................K....KKnnnccccccKSBBBBBSKccccaK",
    "KabbbbnnKK................KKKKKKKKnncccccKKccKSBBAACSKccccaK",
    "KabbbbbbnnKK............KKKKKSKnnncccccKKBDKcKSCAAASDKccccaK",
    "KabbbbbbbbnnKK.........KKKCCCSKcccccKKKBBBDKcKSSADDDDKccccaK",
    "KabbabbbbbbbnnKK......KKCCWWCSKcccKKBBBBBDDKcKSDDDDDKcccccaK",
    "KabbaaabbbbbbbnnKK...KKSWWWWCSKccKBBBBBDDDDKcKDDDKKKccccccaK",
    "KabbacbaabbbbbbbnnKKKnKSWWCCCSKcKDBBDDDDDKKccKDKKcccccccccaK",
    "KabbabccbaabbbbbbbnnncKSCCBBBSKcKDDDDDDKKcccccKcccccccccccaK",
    "KabbabbbccbaabbbbbbdccKSBBBBBSKcKDDDKKKcccccccccccccccccddaK",
    "KabbabbbbbccbaabbbbdccKSBBAACSKcKDKKcccccccccccccccccbbdccaK",
    "KabbabbbbbbbccbaabbdccKSCAAASDKccKcccccccccccccccccbbdccbbaK",
    "KabbabbbbbbbbbccabbdccKSSADDDDKcccccccccccccccccbbbccbbbaaaK",
    "KabbabbbbbbbbbbbabbdccKSDDDDDKcccccccccccccccbbbdccbbaaaaKK.",
    "KabbabbbbbbbbbbbabbdccKDDDKKKccccccccccccccbbdccbbbaaaaKK...",
    "KabbabbbbbbbbbbbabbdccKDKKccccccccccccccbbbdcbbbaaaaKKK.....",
    "KabbbaabbbbbbbbbabbdcccKccccccccccccccbbdccbbaaaaKKK........",
    "KaabbbbaabbbbbbbabbdcccccccccccccccbbbdcbbbaaaaKK...........",
    "KaaaabbbbaabbbbbabbdcccccccccccccbbdcbbbaaaaKKK.............",
    ".KaaaaabbbbaabbbabbdccccccccccbbbcbbbaaaaaKK................",
    "..KKaaaaabbbbaababbdcccccccbbbdcbbaaaaaKKK..................",
    "....KKaaaaabbbbaabbdcccccbbdcbbbaaaaKKK.....................",
    "......KKaaaaabbbbbbdcccbbdbbbaaaaaKK........................",
    "........KKaaaaabbbbdcddcbbaaaaaKKK..........................",
    "..........KKaaaaabbddbbbaaaaaKK.............................",
    "............KKaaaaabbaaaaaKKK...............................",
    "..............KKaaaaaaaKKK..................................",
    "................KKaaaKK.....................................",
    "..................KKK......................................."
  ] };
  const tools = { x: 3, y: 0, rows: [
    "..........................................KKK....",
    "........................................KKPEEKK..",
    "...................KKK.................KRPPPREMK.",
    ".................KKDDDKKK.............KRPPPPPEEK.",
    "...............KKDDCWWDDDK............KPPPPPREEMK",
    "............KKKDDCWWCCCCDK...........KRPPPPPREEMK",
    "..........KKDDCWWWCCCCWSDDK..........KPPPPPRREMMK",
    ".......KKKDDCWWCCCCCSSSWSDK.........KRPPPPPREEMK.",
    ".....KKDDCWWWCCCCCSSSSSWSDK.........KPPPPPRREMMK.",
    "...KKDCWWWCCCCCCSSSSSSSSWSDK.......KRPPPPPREEMK..",
    ".KKDCWWCCCCCCCSSSSSSSSSSWSDK.......KPPPPPRREMMK..",
    "KDCWWCCCCCCCSSSSSSSSSSSSSWDK......KRPPPPPREEMK...",
    "KDSCCCCBBBSSSSSSSSSDDSSSSWSK......KPPPPPRREMMK...",
    ".KDSBBBBBBSSSSSSSDDDDSSSSSSDK.KKKKRPPPPPREEMK....",
    ".KDSBBBBBBSSSSDDDDKKDDSSSSDDKKBBBKPPPPPRREMMK....",
    ".KDSBBBBBBBDDDDDKKKKDDSSDDKK.KCBBBBPPPPREEMK.....",
    "..KDSBBBBBBDDKKKOOK.KDDKKK..KqBCCBBBBPRREMMK.....",
    "..KDSBBBBBBKKIIIOOHK.KK......KqBBCCBBBBEEMK......",
    "..KDSBBBBDKHHIIIOOHK..........KqqBBCCBBBBMK......",
    "..KDDBBSDK.KHIIIIOOK...........KqqqBBCCBBK.......",
    "...KDSSDDK.KHkIIIOOHK...........KMqqqBBBBqK......",
    "...KDDDKK..KHHIIIOOHK...........KMMMqqqqqK.......",
    "....KKK.....KHIIIIOOK..........KDWBMMMqqK........",
    "............KHkIIIOOHK.........KWBBDDKKK.........",
    "............KHHIIIIOOK........KDWBBDK............",
    ".............KHIIIIOOHK.......KWBBDDK............",
    ".............KHHIIIOOHK......KDWBBDK.............",
    "..............KHIIIIOOK......KWBBDDK.............",
    "..............KHkIIIOOHK....KDWBBDK..............",
    "..............KHHIIIOOHK....KWBBDDK..............",
    "...............KHIIIIOOK...KDWBBDK...............",
    "...............KHkIIIOOHK..KWBBDDK...............",
    "...............KHHIIIIOOK.KDWBBDK................",
    "................KHIIIIOOHKKWBBDDK................",
    "................KHHIIIOOHKDDBDDK.................",
    ".................KHIIIIOOKKDDDK..................",
    ".................KHkIIIOOHKKDK...................",
    ".................KHHIIkOOHK.K....................",
    "..................KHkkkOOHK......................",
    "..................KHHOOOHHK......................",
    "...................KHHHHHK.......................",
    "....................KHHHK........................",
    ".....................KKK........................."
  ] };
  const handle = { x: -3, y: -11, rows: [
    "......................K....",
    "...................KKKqKK..",
    ".................KKqqqqqqK.",
    "..............KKKqqBBqBqqqK",
    "...........KKKqqqBBqqBqBqqK",
    ".........KKqqqBBBqqqqqqqqqK",
    "......KKKqqBBBqqqqqqqqqqqqK",
    "....KKqqqBBqqqqqqqqKKqqqqqK",
    "...KqqBBBqqqqqqqqKK.KqqqqqK",
    "..KKBBqqqqqqqqKKK...KqqqqqK",
    ".KqqqqqqqqqKKK......KqqqqK.",
    "KqBBqqqqqKK.........KqqqK..",
    "KqBqqqKKK............KKK...",
    "KqBqqqK....................",
    "KqBqqqK....................",
    "KqBqqqK....................",
    "KqBqqqK....................",
    "KqqqqqK....................",
    "KqqqqK.....................",
    ".KqqK......................",
    "..KK......................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 13, 1, 1);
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
    const open=Math.min(1,Math.max(0,(k-5)/9),Math.max(0,(55-k)/11));
    const rise=Math.min(1,Math.max(0,(k-12)/11),Math.max(0,(46-k)/9));
    paint(base);
    const x=Math.round(18*(1-open)),y=Math.round(9-20*open);
    const lid=(c,d,edge)=>{
      for(let i=0;i<=39;i++){
        const v=28-Math.round(i*15/39);
        line(c,i,v-d,x+i,v+y-d,edge);
      }
    };
    lid("K",7,3);
    for(let d=0;d<7;d++)lid(d===6?"d":d===0?"a":"b",d,2);
    for(let i=0;i<=39;i++){
      const v=28-Math.round(i*15/39)+y;
      line("c",i+x,v-5,i+x,v-1);
      dot(i+x,v-6,"n");
      dot(i+x,v,"a");
    }
    line("K",-1,28,-1,21);
    line("K",-1,21,x-1,21+y);
    if(y<0)line("K",41,13,41+x,13+y);
    else line("K",40,6,x+40,6+y);
    line("K",x+41,13+y,x+41,6+y);
    paint(handle,10+Math.round(.5*x),17+Math.round(.5*y));
    if(rise>0){
      const shift=Math.round(27*(1-rise));
      each(tools,(x,y,c)=>{
        if(y+shift<38-Math.round((x-18)*15/39))dot(x,y+shift,c);
      });
    }
    paint(chest);
    if(k>=23&&k<32)star(7+2*(k-23),11-Math.round((k-23)*.8),2,"W");
    return canvas;
  };
})();
return toolbox_iso;
},
function(){
const aimreticle_iso = (() => {
  // 照準を合わせる　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", R: "#f43c49", M: "#7e1933",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    X: "#3bd7bf", F: "#fff2ce", J: "#aa5128", n: "#bcf4ff",
    Q: "#0b5263"
  };
  const bracket0 = { x: -27, y: -22, rows: [
    "...........KKKK....",
    "........KKKBBBBKK..",
    ".....KKKBBBBBBBBBK.",
    "...KKBBBBBBBBBSSSSK",
    "..KBBBBBBBBSSSWWWWK",
    ".KBBBBBBSSSWWWCWWWK",
    "KBBBBBSSWWWCCCWWWCK",
    "KBBBBWWWCCCCCCWWCCK",
    "KBBBSWCCCCCCCWAAAAK",
    "KBBBSWCCCCCAAAKKKK.",
    "KBBBSWCCCAAKKK.....",
    "KBBBSWCCCAK........",
    "KBBBSWCCCAK........",
    "KBBBSWCCCAK........",
    "KBBBSWCCWAK........",
    "KBBBSWCCWAK........",
    "KBBBSWCWWAK........",
    ".KBBSWWWCAK........",
    "..KKSWWWKK.........",
    "....KKKK..........."
  ] };
  const bracket1 = { x: 6, y: -32, rows: [
    "............K......",
    "........KKKKBKK....",
    ".....KKKBBBBBBBK...",
    "..KKKBBBBBBBBBBSK..",
    ".KBBBBBBBBBSSSSWWK.",
    "KBBBBBBBSSSWWWWCWSK",
    "KBBBBSSSWWWCCCCCWSK",
    "KBBBSWWWCCCCCCCCWSK",
    "KBBBWWWCCCCCCCCCWSK",
    "KBBBWWWWWCCAACCCWSK",
    "KBBBCCWWAAABACCCWSK",
    ".KBBCAAAKBBBACCCWSK",
    "..KKAKKKKBBBACCCWSK",
    "....K...KBBBAWCCWSK",
    "........KBBBAWWWWSK",
    ".........KBBAWWWWSK",
    "..........KKACWKKK.",
    "............KKK...."
  ] };
  const bracket2 = { x: 6, y: 0, rows: [
    "............KKK....",
    ".........KKKBBBKK..",
    "........KBBBBBBBBK.",
    "........KBBBBBBWWSK",
    "........KBBBACWWWSK",
    "........KBBBAWWCWSK",
    "........KBBBAWWCWSK",
    "........KBBBAWCCWSK",
    "........KBBBACCCWSK",
    ".....KKKBBBBACCCWSK",
    "..KKKBBBBBBBACCCWSK",
    ".KBBBBBBBBBAACCCWSK",
    "KBBBBBBBAAACCCCCWSK",
    "KBBBBAAAWCCCCCCCWSK",
    "KBBBACWWCCCCCCCWWK.",
    "KBBBCWWWCCCWWWWSK..",
    "KBBBCWWCWWWSSSSK...",
    "KBBBWWWWSSSKKKK....",
    ".KBBWSSSKKK........",
    "..KKSKKK...........",
    "....K.............."
  ] };
  const bracket3 = { x: -27, y: 12, rows: [
    ".....KK............",
    ".KKKKBBKK..........",
    "KBBBBBBBBK.........",
    "KBBBBBBBCAK........",
    "KBBBSWWWWAK........",
    "KBBBSWWWWAKKKKK....",
    "KBBBSWCWWAKBBBBKK..",
    "KBBBSWCCCABBBBBBBK.",
    "KBBBSWCCCABBBBAAAAK",
    "KBBBSWCCCABAAAWWCCK",
    "KBBBSWCCCAACCWWWWCK",
    "KBBBSWCCCCCCCCCWWWK",
    "KBBBSWCCCCCCCCWWWWK",
    ".KBBSWCCCCCWWWSSSSK",
    "..KBSWCCWWWSSSKKKK.",
    "...KBWWWSSSKKK.....",
    "....KKSSKKK........",
    "......KK..........."
  ] };
  const cross = { x: -23, y: -22, rows: [
    ".....................K......................",
    "...................KKQKK....................",
    "..................KQQQQQK...................",
    ".................KQQQQQQQK..................",
    ".................KQQQQQQXQK.................",
    ".................KQQQQXXXQK.................",
    ".................KQQQQXXXQK.................",
    ".................KQQQQWXXQK.................",
    ".................KQQQQWXXQK.................",
    ".................KQQQQWXXQK.................",
    ".................KQQQQWXXQK.................",
    ".................KQQQQWXXQK..........KK.....",
    ".................KQQQQWXXQK.......KKKQQKK...",
    ".................KQQQQWXXQK....KKKQQQQQQQK..",
    ".................KQQQQWXXQKKKKKQQQQQQQQQQQK.",
    ".................KQQQQWXXQKQQQQQQQQQQQQQXXQK",
    ".................KQQQQWXXQQQQQQQQQQQQnnnXXQK",
    ".................KQQQQWXXQQQQQQQQQnnnXXXXXQK",
    "..............KKKQQQQQWXXQQQQQnnnnXXXXXXQQK.",
    "...........KKKQQQQQQQQWXXQQnnnXXXXXXXQQQKK..",
    ".......KKKKQQQQQQQQQQQWXnnnXXXXXXXQQQKKK....",
    "....KKKQQQQQQQQQQQQQnnWnXXXXXXQQQQKKK.......",
    "..KKQQQQQQQQQQQQQnnnXXWXXXXQQQKKKK..........",
    ".KQQQQQQQQQQQQnnnXXXXXWXXQQKKK..............",
    "KQQQQQQQQQnnnnXXXXXXQQWXXQK.................",
    "KQQQQQQnnnXXXXXXXQQQQQWXXQK.................",
    "KQQQQXXXXXXXXXQQQKQQQQWXXQK.................",
    ".KQQQXXXXXQQQQKKKKQQQQWXXQK.................",
    "..KQQXXQQQKKKK...KQQQQWXXQK.................",
    "...KKQQKKK.......KQQQQWXXQK.................",
    ".....KK..........KQQQQWXXQK.................",
    ".................KQQQQWXXQK.................",
    ".................KQQQQWXXQK.................",
    ".................KQQQQWXXQK.................",
    ".................KQQQQWXXQK.................",
    ".................KQQQQWXXQK.................",
    ".................KQQQQWXXQK.................",
    ".................KQQQQWXXQK.................",
    "..................KQQQXXXQK.................",
    "...................KQQXXQK..................",
    "....................KKQQK...................",
    "......................KK...................."
  ] };
  const lock = { x: -18, y: -18, rows: [
    "...................K..............",
    "................KKKMKKKK..........",
    "............KKKKMMMMMMMMKK........",
    "...........KMMMMMMMMMMPMMMK.......",
    ".........KKMMMMMMMMPPPPPPPPKK.....",
    "........KMMMMMMPPPPPPPPPPPPPMK....",
    ".......KKMMMMMPKKPPPPPMPPPPPPPK...",
    "......KMMMMMPPKOOKKMMMMMMMPPPPPK..",
    ".....KMMMMMMPKOOOOOKKKKKMMMPPPPK..",
    ".....KMMMMPPKOOOOOJJKK.KMMMMPRRRK.",
    "....KMMMMPPKOOOOOJYYJOK.KMMMMRRRRK",
    "...KMMMMMPPKOOOOJYFYYJJKKMMMMRRRRK",
    "..KMMMMMPPKOOOOJYFFYYGGJOKMMMMRRRK",
    "..KMMMMPPKOOOOOYFFFYYYYGJJKMMMRRRK",
    ".KMMMMPPKOOOOOJFFFFYYYYYGGJKMMRRRK",
    ".KMMMMPPKOOOOJGFFFFYYYYYGGGJKMRRRK",
    ".KMMMPPKOOOOJGYFFFFYYYYYYGJKMMRRRK",
    "KMMMMPKOOOOOGYFFFFFYYYGGGJKMMRRRK.",
    "KMMMMKOOOOOJYFFFFFFGGGGGGKMMMRRRK.",
    "KMMMPPKOOOJGFFFGGGGGGGGGJKMMMRRRK.",
    "KMMMPPPKOJGYGGGGGGGGGGGJKMMMMRRK..",
    "KMMMPPPMKOJGGGGGGGGGGGJKMMMMRRRK..",
    "KMMMPPPMMKKJJGGGGGGGGJKMMMMRRRK...",
    "KMMMPPPMMK.KOJGJGGGGJJKMMMRRRK....",
    ".KMMPPPPMMK.KKJJJGGJJKMMMRRRRK....",
    "..KMPPPPMMKKKKKOJJGJKMMMMRRRK.....",
    "..KMMPPPMMMMMMMKOJJKMMMRRRRK......",
    "...KMMPPPPMMMMMMKKJKMMRRRKK.......",
    "....KMPPPPRMMMMMMMKRRRRRRK........",
    ".....KMPPPRRRRMRRRRRRRRKK.........",
    "......KKPPRRRRRRRRRRRRK...........",
    "........KKRRRRRRRRRKKK............",
    "..........KKKKRKKKK...............",
    "..............K..................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 40, 1, 1);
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
    const k=(t+25)%48;
    const pinch=Math.round(4*Math.max(0,Math.min(1,(k-4)/13,(46-k)/10)));
    paint(cross);
    [bracket0,bracket1,bracket2,bracket3].forEach((part,i)=>{
      const x=[1,-1,-1,1][i]*pinch;
      paint(part,x,[1,1,-1,-1][i]*pinch-Math.round(.3*x));
    });
    if(k>=16&&k<37){
      paint(lock);
      if(k<24)star(-1,-2,k<20?3:1,"W");
    }
    return canvas;
  };
})();
return aimreticle_iso;
},
function(){
const wallet_iso = (() => {
  // 電子財布　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", R: "#f43c49", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", b: "#2a56ae",
    a: "#202e63", c: "#258ee8", T: "#ea9647", d: "#64ceff",
    F: "#fff2ce", J: "#aa5128", j: "#482333", n: "#bcf4ff"
  };
  const back = { x: -8, y: 4, rows: [
    "...............................................K......",
    "...........................................KKKKHKK....",
    ".......................................KKKKHHHHHHHK...",
    "...................................KKKKHHHHHHHHHHTTK..",
    "...............................KKKKHHHHHHHHHHTTTTTTTK.",
    "...........................KKKKHHHHHHHHHHTTTTTTTTjTTHK",
    ".......................KKKKHHHHHHHHHHTTTTTTTTjjjjjTTHK",
    "...................KKKKHHHHHHHHHHTTTTTTTTjjjjjjjjjTTHK",
    "...............KKKKHHHHHHHHHHTTTTTTTTjjjjjjjjjjjjjTTHK",
    "...........KKKKHHHHHHHHHHTTTTTTTTjjjjjjjjjjjjjjjjjTTHK",
    ".......KKKKHHHHHHHHHHTTTTTTTTjjjjjjjjjjjjjjjjjjjjjTTHK",
    "....KKKHHHHHHHHHHTTTTTTTTjjjjjjjjjjjjjjjjjjjjjjjjjTTHK",
    "...KHHHHHHHHHTTTTTTTTjjjjjjjjjjjjjjjjjjjjjjjjjjjjjTTHK",
    "..KHHHHHHTTTTTTTTjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjTTHK",
    "..KHHTTTTTTTTjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjTTHK",
    ".KHHHTTTTjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjTTHK",
    "KHHHTTjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjTTHK",
    "KHHHTTjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjTTHK",
    "KHHHTTjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjTTHK",
    "KHHHTTjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjTTHK",
    "KHHHTTjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjTTHK",
    "KHHHTTjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjTTHK",
    "KHHHTTjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjTTHK",
    "KHHHTTjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjTTHK",
    "KHHHTTjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjTTHK",
    "KHHHTTjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjTTHK",
    "KHHHTTjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjTTHK",
    "KHHHTTjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjTTHK",
    "KHHHTTjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjTTHK",
    "KHHHTTjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjTTTK.",
    "KHHHTTjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjTTTTTTK..",
    "KHHHTTjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjTTTTTTTTHK...",
    "KHHHTTjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjTTTTTTTTHHHHK....",
    "KHHHTTjjjjjjjjjjjjjjjjjjjjjjjjjjjTTTTTTTTHHHHKKKK.....",
    "KHHHTTjjjjjjjjjjjjjjjjjjjjjjjTTTTTTTTHHHHKKKK.........",
    "KHHHTTjjjjjjjjjjjjjjjjjjjTTTTTTTTHHHHKKKK.............",
    "KHHHTTjjjjjjjjjjjjjjjTTTTTTTTHHHHKKKK.................",
    "KHHHTTjjjjjjjjjjjTTTTTTTTHHHHKKKK.....................",
    "KHHHTTjjjjjjjTTTTTTTTHHHHKKKK.........................",
    "KHHHTTjjjTTTTTTTTHHHHKKKK.............................",
    ".KHHTTTTTTTTTHHHHKKKK.................................",
    "..KHTTTTTHHHHKKKK.....................................",
    "...KKHHHHKKKK.........................................",
    ".....KKKK............................................."
  ] };
  const card = { x: 1, y: -7, rows: [
    "...............................KKK.....",
    "...........................KKKKaaaKK...",
    ".......................KKKKaaaaaaaaaK..",
    "...................KKKKaaaaaaaaabbbbbK.",
    "...............KKKKaaaaaaaaabbbbbbbbbaK",
    "...........KKKKaaaaaaaaabbbbnnnncccbbaK",
    ".......KKKKaaaaaaaaabbbbnnnncccccccbbaK",
    "....KKKaaaaaaaaabbbbnnnncccccccccccbaaK",
    "...KaaaaaaaabbbbnnnnccccccccccccaaaaaaK",
    "..KaaaaabbbbnnnnddddccccccccaaaaaaaaaaK",
    "..KabbbbnnnndddddddcccccaaaaaaaaaaaaaaK",
    ".KaannnnddddddddddccaaaaaaaaaaaaaaaaaaK",
    "KaabndddddddddddaaaaaaaaaaaaaaaaaaaabaK",
    "KaabndddddddaaaaaaaaaaaaaaaaaaaacccbbaK",
    "KaabndddaaaaaaaaaaaaaaaaaaaaccccRccbbaK",
    "KaabaaaaaaaaaaaaaaaaaaaaccccGcRRRRcbbaK",
    "KaaaaaaaaaaaaaaaaaaaccccccGGGGRRRRRbbaK",
    "KaaaaaaaaaaaaaaacccccccccGGGGGGRRRRbbaK",
    "KaaaaaaaaaaadcccccccccccGGGGGGGRRRRbbaK",
    "KaaaaaaaddddccccccccccccGGGGGGGRRRcbbaK",
    "KaaabdddddddGGOcccccccccGGGGGGRRRccbbaK",
    "KaabbdddYYOGGGOccccccccccGGGGcRRcccbbaK",
    "KaabbddYYYOGGGOcccccccccccGGcccccccbbK.",
    "KaabbddYGGOGGGOcccccccccccccccccbbbbK..",
    "KaabbddGGGOGGGOcccccccccccccbbbbbbbbK..",
    "KaabbddGGGOGOOOcccccccccbbbbbbbbaaaK...",
    "KaabbddGOOOOccccccccbbbbbbbbaaaaKKK....",
    "KaabbdcOccccccccbbbbbbbbaaaaKKKK.......",
    "KaabbcccccccbbbbbbbbaaaaKKKK...........",
    "KaabbcccbbbbbbbbaaaaKKKK...............",
    ".KabbbbbbbbbaaaaKKKK...................",
    "..KbbbbbaaaaKKKK.......................",
    "...KKaaaKKKK...........................",
    ".....KKK..............................."
  ] };
  const wallet = { x: -6, y: 10, rows: [
    "..............................................KK.........",
    "..........................................KKKKHHKK.......",
    "......................................KKKKHHHHHHJJKK.....",
    "..................................KKKKHHHHHHJJJJJJJJK....",
    "..............................KKKKHHHHHHJJJJJJJJJJJjjKK..",
    "..........................KKKKHHHHHHJJJJJJJJJJJjjjjHHHJK.",
    "......................KKKKHHHHHHJJJJJJJJJJJjjjjHHHHHHHHjK",
    "..................KKKKHHHHHHJJJJJJJJJJJjjjjHHHHHHHHJJHHjK",
    "..............KKKKHHHHHHJJJJJJJJJJJjjjjHHHHHHHHOOOOJJHHjK",
    "..........KKKKHHHHHHJJJJJJJJJJJjjjjHHHHHHHHTTTTJJTTJJHHjK",
    "......KKKKHHHHHHJJJJJJJJJJJjjjjHHHHHHHHTTTTJJTTJJJOTJHHjK",
    "....KKHHHHHHJJJJJJJJJJJjjjjHHHHHHHHTTTTJJTTJJJJJJJOTJHHjK",
    "...KHHHHJJJJJJJJJJJjjjjHHHHHHHHTTTTJJTTJJJJJJJJJJJOJJHHjK",
    "..KHHHJJJJJJJJJjjjjHHHHTTHHTTTTJJTTJJJJJJJJJJJJJJJOJJHHjK",
    ".KHHHJJJJJJjjjjHHHHTTTTOOTTJJTTJJJJJJJJJJJJJJJJJJJOTJHHjK",
    ".KHHJJJJJjjHHHHTTTTOOOOJJTTOOOOJJJJJJJJJJJJJJJJJJJOTJHHjK",
    "KHHHJJJJHHHTTTTHOOOJJTTOOOOJJJJJJJJJJJJJJJJJJJJJJJOJJHHjK",
    "KHOTJJJHHTTOOTOHJTTJOOOJJJJJJJJJJJJJJJJJJJJJJJJJJJOJJHHjK",
    "KHHTOOJHHJOJJTJHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJOTJHHjK",
    "KHHTJJOOHJOJJTJHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJOTJHHjK",
    "KHHTJJjOHJOJJTJHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJOJJHHjK",
    "KHHTJJjOHJTJJTJHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJOJJHHjK",
    "KHHTJJjOHJTJJTJHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJOTJHHjK",
    "KHHTJJjOHJOJJTJHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJOTJHHjK",
    "KHHTJJjOHJOJJTJHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJOJJHHjK",
    "KHHTJJjOHJTJJTJHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJOJJHHjK",
    "KHHTJJjOHJTJJTJHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJOTJHHjK",
    "KHHTJJjOHJOJJTJHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJOTJHHjK",
    "KHHTJJjOHJOJJTJHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJOJJHHjK",
    "KHHTJJjOHJTJJTJHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJOJJHHjK",
    "KHHTJJjOHJTJJTJHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJTTJJHHK.",
    "KHHTJJjOHJOJJTJHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJTTOOOOHHHHK.",
    "KHHTJJjOHJOJJTJHJJJJJJJJJJJJJJJJJJJJJJJJJTTOOOOHHHHHHHK..",
    "KHHTJJjOHJTJJTJHJJJJJJJJJJJJJJJJJJJJJTTOOOOHHHHHHHHjjK...",
    "KHHTJJjOHJTJJTJHJJJJJJJJJJJJJJJJJTTOOOOHHHHHHHHjjjjKK....",
    "KHHTJJjOHJOJJTJHJJJJJJJJJJJJJTTOOOOHHHHHHHHjjjjKKKK......",
    "KHHTJJjOHJOJJTJHJJJJJJJJJTTOOOOHHHHHHHHjjjjKKKK..........",
    "KHHTJJjOHJTJJTJHJJJJJTTOOOOHHHHHHHHjjjjKKKK..............",
    "KHHTJJjOHJTJJTJHJTTOOOOHHHHHHHHjjjjKKKK..................",
    "KHHTJJjOHJOJJTJHOOOHHHHHHHHjjjjKKKK......................",
    ".KHTJJjOHJOOOOOHHHHHHHHjjjjKKKK..........................",
    "..KKTJjHHJOHHHHHHHHjjjjKKKK..............................",
    "....KTTHHHHHHHHjjjjKKKK..................................",
    ".....KKTHHHjjjjKKKK......................................",
    ".......KKjjKKKK..........................................",
    ".........KK.............................................."
  ] };
  const clasp = { x: 27, y: 20, rows: [
    "......................K.....",
    "..................KKKKjK....",
    "..............KKKKjjjjTTK...",
    "..........KKKKjjjjTTTTTHHK..",
    "......KKKKjjjjTTTTHHHTTHHjK.",
    "....KKjjjjTTTTHHHHJJJTTHHjjK",
    "...KjjHFFFYYHHJJJJJJJTTHHjjK",
    "..KHHFFFFFFYYGJJJJJJJTTHHjjK",
    ".KHHFFFYYYGYYGOJJJJJJTTHHjjK",
    ".KHHFFFFFYYGGGGJJJJJJTTHHjjK",
    "KjHYFYFFFYYYGGGOJJJJJTTHHjjK",
    "KjHYFYFFFYYYGGOOJJJJJTTHHjjK",
    "KjHYYYYYYYYYGGOHJJJJJTOOHjjK",
    "KjHYYGYYYYYGGGOHJJOOOOHHjjjK",
    "KjHGYGGYYYGGGGHHOOHHHHjjjjK.",
    "KjHHGGGGGGGGGOHHHHjjjjjjjK..",
    "KjHHOGGGGGGOOHHjjjjjjjjjK...",
    "KjHHHOOOOOOHHHjjjjjjjjjK....",
    ".KjHHHjHHHHHjjjjjjjKKKK.....",
    ".KjjjjjjjjjjjjjKKKK.........",
    "..KKjjjjjjjKKKK.............",
    "....KjjKKKK.................",
    ".....KK....................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 16, 1, 1);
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
    const k=(t+23)%60;
    const out=Math.min(1,Math.max(0,(k-9)/13),Math.max(0,(45-k)/10));
    const lift=Math.min(1,k/8,Math.max(0,(51-k)/7));
    paint(back);
    paint(card,0,Math.round(20*(1-out)));
    paint(wallet);
    turn(clasp,49,29,lift*.72*180/Math.PI,0,0,true);
    if(k>=51&&k<56)star(35,30,2,"F");
    return canvas;
  };
})();
return wallet_iso;
}
]);
