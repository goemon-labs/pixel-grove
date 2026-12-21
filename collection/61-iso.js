window.pixelBatch("61-iso",[
function(){
const diver_iso = (() => {
  // 深海の潜水士　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 85;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", b: "#2a56ae",
    a: "#202e63", c: "#258ee8", T: "#ea9647", d: "#64ceff",
    J: "#aa5128", j: "#482333", n: "#bcf4ff"
  };
  const hose = { x: -3, y: 7, rows: [
    "............KKKK............",
    "........KKKKjjjjKK..........",
    "......KKjjjjJJJJjjK.........",
    ".....KjjJJJJTTTJJjjK........",
    "....KjjJTTTTJJJTJJjjK.......",
    "...KjjJTJJJJJOOJTJJjjK......",
    "...KjJTJJJOOOJJJJTJJjK......",
    "..KjJTJJOOJJjjjjJTJJJjK.....",
    ".KjjTJJOJjjjKKKjJJTJJjjK....",
    ".KjTJJJOjKKK...KjJJTJJjjK...",
    "KjJTJJOjjK.....KjjJJJJJjK...",
    "KjJGGGOjK.......KjjJJJJJjK..",
    "KjJTJOJjK........KjjJJJjK...",
    "KjJTJOJjK.........KjjJjjK...",
    "KjJTJOJjK..........KKjKK....",
    "KjJTJOJjK............K......",
    "KjJTJOJjK...................",
    "KjJTJOJjK...................",
    "KjJTJOJjK...................",
    "KjHHHHHjK...................",
    "KjHHHHHjK...................",
    "KjJTJJJjK...................",
    "KjJJTJJjK...................",
    ".KjJTJJJjK.............K....",
    ".KjJJTJJjK...........KKjKK..",
    "..KjJTJJJjK.........KjjJjjK.",
    "..KjJJTJJjK........KjjJJJjK.",
    "...KjJTJJJjKK.....KjjJJJJJjK",
    "...KjJJTJJjjjKKK.KjjJJJJJjK.",
    "....KjJTTJJJJjjjKjjJJJJJjjK.",
    "....KjJJJTTTJJJJjjJJJJJjjK..",
    ".....KjJJJJJTTTJJJJJJJjjK...",
    ".....KjjJJJJJJJTTJJJJjjK....",
    "......KKjjJJJJJJJJJJjjK.....",
    "........KKjjjJJJJJJjjK......",
    "..........KKKjjjJJjjK.......",
    ".............KKKjjKK........",
    "................KK.........."
  ] };
  const suit = { x: 3, y: 21, rows: [
    "...........................KKK...................",
    "......................KKKKKaaaKK.................",
    "...............KKKKKKKKKKKKKKKKKK................",
    "..........KKKKKGGGGGGGGGGGGGGGGGKKKKK............",
    ".......KKKGGGGOOOOOOOOOOOOOOOOOOOGGGGKKK.........",
    ".....KKGGGOOOOOOOOOOOOOOOOOOOOOOOOOOOGGGKK.......",
    "....KGGGOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOGGGKKK....",
    "...KGGGOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOGGGKbK...",
    "...KOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOKbbK..",
    "...KOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOKcbbK.",
    "...KOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHKbbbK.",
    "...KOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHHKbbbaK",
    "...KJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJHHHKbbbaK",
    "..KKJJJOYGOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJHHHKbbbaK",
    ".KccKJJOGOOOOOOOOOOOOOOOOOOOOOOOOOOYGHHHHHKbbbaaK",
    ".KcdcKKOOOOOOOOOOOOOOOOOOOOOOOOOJJJGOHHHKKTTTTTjK",
    "KccccccKKKOOOOOOYGOOOOOOOYGOOJJJJJJHHKKKYTTTTTTjK",
    "KcccccccccKKKKKOGOOOOOOOOGOOOJJJKKKKKTTTTTTTTTTjK",
    "KccccccccbbbbaKKKKKKKKKKKKKKKKKKjjKjjjjSSSSSBBjjK",
    "KbccccccbbbbaaKbbbbbbbbbbbbbbjjjjOKjjjSSSSSSBBBjK",
    "KjTYYYYTTTTTTjKOjjbbbbbYGGGOjjjOOjjKKSSSSSSSBBBBK",
    "KjTYYYYTTTTTTjKjOOOjbbGGHHGOOOOjjjjjKSSSSSSBBBDDK",
    "KjTTTTTTTTTTTjKjjjjOOOGGHHGOjjjjjjbaKBSSSSBBDDBDK",
    "KjjjjSSSSSBBjjKjjjjjjjOGGGGOjjjbbbaaKBBBBBBBBBBDK",
    "KjjjSSSSSSBBBjKjjjjjjjjjjjjjjbbbaaaaKBBBBBBBBBDDK",
    ".KKSSSSSSSBBBBKbbbjjjjjjjjbbbbbaaaaaaKBBBBBBDDDK.",
    "..KSSSSSSBBBDDKabbbbjjjbbbbbbbaaaaaKKOKDDDDDDDK..",
    "..KBSSSSBBDDBDKaaaaaaaaabbbbaaaaaaKAAAAKKKKKKK...",
    "..KBBBBBBBBBBDKaaaaaaaaaaaaaaaaaKKCCCCCASSSBK....",
    "..KBBBBBBBBBDDKaaaaaaaaaaaaaaaKKAAAAAAASSSSBDK...",
    "...KBBBBBBDDDKaaaaaaaaaaaaKKKKSAAAAAASSSSSBBDDK..",
    "....KDDDDDDDKKaaaaaaaaaKKK.KDDBSSSSSSSSSBBBDDDK..",
    ".....KKKKKKKOOKKaaaKKKK....KDDBBBBBBBBBBBBBDDDK..",
    "........KHDDDDAAKKKASSSKK..KDDDDBBDDDBBBBDDDDK...",
    "........KHDDAAACCCCCASSSBK..KDDDDDBBBDDDDDDDDK...",
    ".........KDSAAAAAAAASSSSBDK..KKDDDDDDDDDDDKKK....",
    ".........KDSAAAAAASSSSSBBDDK...KKDDDDKKKKK.......",
    "........KDDBSSSSSSSSSBBBDDDK.....KKKK............",
    "........KDDBBBBBBBBBBBBBDDDK.....................",
    "........KDDDDBBDDDBBBBDDDDK......................",
    ".........KDDDDDBBBDDDDDDDDK......................",
    "..........KKDDDDDDDDDDDKKK.......................",
    "............KKDDDDKKKKK..........................",
    "..............KKKK..............................."
  ] };
  const helmet = { x: 3, y: -2, rows: [
    "....................KKKKKKK.....................",
    "................KKKKTTTTTTOKKKK.................",
    "..............KKTTTTTTTTTTTTTOOKK...............",
    "............KKTTTTTTTTTTTTTTTTOOOKK.............",
    "..........KKTTTTTTTTTTTTTTTTjjjjjjjKKK..........",
    ".........KTTTTTGTTTTTTTGGjjjGGGYHGGGGjKK........",
    "........KTTTTGTTTTGGGGGjjjGGGGGHHGGGGGGjK.......",
    ".......KTTTTTTTTGGYYTTjjGGGGGbcccccbGGGGGK......",
    "......KTTTTTTTGYYYTTTjjGGGGcccdddcccccGGGGK.....",
    "......KTTTTTGWWWTTTTjjYHGaccdddnndddcccaYHGK....",
    ".....KTTTTTGYYTTTTTjjGHHacdddnnddnnndcccHHGGK...",
    "....KTTTTTGYTTTTTTjjOGGacddWWWddddddddcccaGGOK..",
    "....KTTTTTYTTTTTTTjjGGGbcdWWWddddddddddccbGGGK..",
    "...KOTTTTGTTTTTTTjjOGGacdWWWddddddccccccccaGGOK.",
    "...KTTTTGTTTTTTTTjjGGGbcdWWddddddcccccccccbGGGK.",
    "...KTOOOjjTTTTTTTjjGGabddWddddddccccccccccbaGGK.",
    "..KOOOOOOOjTTTTTTjOGGabdnddddddcccccccccccbaGGOK",
    ".KTTTTHOOOOjTTTTjjOGGabcdnndddccccccccccccbaGGOK",
    ".KOHjjHHOOOjjTTTjjOYHabbdnnddccccccccccccdbaYHOK",
    "KOHHjjHHHOOOjjTTjjOHHabbcddddccccccccccccdbaHHOK",
    "KHHHjjHHHHOOjjTTjjOGGabbbdddccccccccccccdbbaGGOK",
    "KJJJJJJJJJOOjjTTjjOGGaabbbdccccccccccccndbaaGGOK",
    "KJJJJJJJJJOOjjTTTjOGGGabbbbcccccccccccndbbaGGGOK",
    "KHHHjjHHHHOOjjTTTjjOGGaabbbbbbcccccbbndbbaaGGOK.",
    "KHHHjjHHHHOjjjTTTjjOGGGaabbbbbbbbbbddbbbaaGGGOK.",
    "KjHHjjHHHOOjjjOOOjjOOGGaaabbbbbbbbdbbbbaaaGGOOK.",
    ".KjHjjHHOOjjjOOOOOjjOGGGaaabbbbbbbbbbbaaaGGGOK..",
    "..KjHHHOjjjjOOOOOOjjOOYHGaaaabbbbbbbaaaaYHGOOK..",
    "...KjjjjjjjOOOOOOOOjjOHHGGGaaaaaaaaaaaGGHHOOK...",
    "....KjjjjjJOOOOOOOOOjjOOGGGGGaaaaaaaGGGGGOOK....",
    ".....KKJJJJJJOOOOOOJJjjOOOGGGGGGGGGGGGGOOOK.....",
    ".......KJJJJJJJJJJJJJJjjOOOOGGGYHGGGGOOOOK......",
    "........KHJJJJJJJJJJJJJjjjOOOOOHHOOOOOOjK.......",
    ".........KHJJJJJJJJJJJJJJjjjOOOOOOOOOjKK........",
    "..........KKHHHJJJJJJJJHHHHHjjjjjjjKKK..........",
    "............KKHHHHHHHHHHHjjjjjjjjKK.............",
    "..............KKjjjjjjjjjjjjjjjKK...............",
    "................KKKKjjjjjjjKKKK.................",
    "....................KKKKKKK....................."
  ] };
  const bubble = { x: -2, y: 0, rows: [
    ".bccb.",
    "bdnnWb",
    "bndddb",
    "bddcdb",
    ".bccb."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 11, 1, 1);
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const wave = t*Math.PI/24;
    each(hose,(x,y,c,i,j) => dot(x+Math.round(2*Math.sin(j/8)*Math.sin(wave)),y,c));
    paint(suit);
    paint(helmet,0,Math.round(Math.sin(wave)));
    for (const start of [0,10]) {
      const age = t-start;
      if (age<0 || age>32) continue;
      const x = 53+Math.round(2*Math.sin(age*Math.PI/10))+(start?3:0);
      const y = 22-Math.floor(age*.72);
      if (start && age>2 && age<30) paint(bubble,x,y);
      else {
        disc("c",x,y,2);
        disc("n",x,y,1);
      }
    }
    return canvas;
  };
})();
return diver_iso;
},
function(){
const wyvern_iso = (() => {
  // 火吹きの幼竜　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 83;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", p: "#ff635d", o: "#ff6b22", F: "#fff2ce"
  };
  const legs = { x: -1, y: 22, rows: [
    ".........................KKKKK...................",
    "......................KKKRRRRRKKK................",
    "....................KKRRRRRRRRRRRKK..............",
    "..................KKRRRRRRRRRROOGGGKKK...........",
    ".................KRRRRRRRRRROGGGGYYYGGK..........",
    "................KRRRRRRRRRROGGGYYYYYYYGK.........",
    "...............KRRRRRRRRROOGKKKYYYYYYYYYK........",
    "...............KRRRRRRRRROGKppRKYYYYYYYYGK.......",
    "..............KRRRRRRRRROOKppppRKYYYYYYYYK.......",
    ".............KRRRRRRRRROOKpppppRRKYYYYYYYYK......",
    ".............KRRRRRRRRROOKpPPPpRRKYYYFYYYYK......",
    ".............KRRRRRRRRROKppPPPpRREKYYYFYYYGK.....",
    "............KRRRRRRRRROOKpppppRREEKYYYYFYYYK.....",
    ".K..........KRRRRRRRRROOKRpppRRREMKYYYYFYYYK.....",
    "KMK.........KRRRRRRRRROOKRRRRRREEMKYYYYYFYYK.....",
    "KMEKK.......KRRRRRRRRROOKRRRRRREEMKKKKKKFYYK.....",
    ".KEEMKKKK...KRRRRRRRRROOGKRRREEEMKppppRRKYYK.....",
    ".KEREEMMMKKKKRRRRRRRRROOGKEEEEEMMKppppRREKYK.....",
    ".KMERREMMMMMMERRRRRRRROOGGKEYYMMKppppppRREKK.....",
    ".KMEEERREEEEEERKKKKKKKOOGGGKYYMKppppppRRREKK.....",
    "..KEEEEERRRRREKpppppRRKOOGGYKKKpppppppRRREMKK....",
    "..KMEEEEEEEEEKppppppRREKOGGGGKRppppppRRRREMKK....",
    "...KMMEEEEEEKppppppppRREKOGGYKRpMMMMMMMMEEMKK....",
    "....KKGGGEEEKpppppppRRREKOGGGKRRMMRRRRRRRRRKK....",
    "......KMMGGKRpppppppRRREMKOGGKERMRRRRRRRRRRRKK...",
    ".......KKMMKRppppppRRRREMKOOGGKRRRRRRRRRRRRRRKK..",
    ".........KKKRpMMMMMMMMEEMKOOOGKRREERRRRRFRRRFRKK.",
    "..........KKRRMMRRRRRRRRRKEOOOOKRRREERRRFFRRFFKK.",
    "..........KKERMRRRRRRRRRRRKEOOOKMRRRREEFFFFFFFFKK",
    "...........KKRRRRRRRRRRRRRRKMMOKMMRRRRRFFFFFMMKK.",
    "...........KKRREERRRRRFRRRFRKMMKMMMMMMMMMMMMMMKK.",
    "............KKRRREERRRFFRRFFKMKKKKKKKKKKKKKKKKK..",
    "............KKMRRRREEFFFFFFFFKK.KKKKKKKKKKKKKK...",
    "............KKMMRRRRRFFFFFMMKK...................",
    "............KKMMMMMMMMMMMMMMKK...................",
    ".............KKKKKKKKKKKKKKKK....................",
    "..............KKKKKKKKKKKKKK....................."
  ] };
  const wing = { x: -1, y: 11, rows: [
    ".KK.....................",
    "KMMKKK..................",
    "KMMPPMKKKK..............",
    ".KMEEPPMMMKK............",
    ".KMEEEEPPPMMK...........",
    ".KMMEMEEEEPPMK..........",
    "..KMEEMEEEEEPMK.........",
    "..KMMEoMEEEEEPMK........",
    "..KMMEooMMEEEEPMK.......",
    "...KMMEoooMEEEEPMK......",
    "...KMMEooooMEEEEPMK.....",
    "..KMMEEooooMMEEEEPMK....",
    "..KMMEoooooMoMEEEEMMK...",
    ".KMMEoooEEMoooMEEEMMK...",
    ".KMMMMMEEEMoooMEEEMMK...",
    "KMMMMMMEEoMoooMoEEEMMK..",
    ".KKKKMMEEoMooEMooEEMMK..",
    "....KMMEEMoEEEoMoEEMMK..",
    "....KMMEEMEMEEoMooEMMK..",
    ".....KMEEMMMEEoMooEMMMK.",
    ".....KMMMMMMMEEMoooMMMK.",
    ".....KMMMMKMMEEMEEEEMMK.",
    ".....KMMMKKMMMEEEEEEMMK.",
    ".....KMKK..KMMEEEEEEMMK.",
    "......K.....KMMMMKMMMMMK",
    "............KMMMK.KKMMMK",
    ".............KMK....KKMK",
    "..............K.......K."
  ] };
  const snout = { x: 8, y: -2, rows: [
    ".......................K..................",
    "......................KMK.................",
    ".....................KMYMK................",
    ".....................KMYYMK...............",
    "........K............KMOFYMK..............",
    ".......KMKK.....KKKKKKKMYFOMK.............",
    "......KMYMMK.KKKRRRRRRRMYYFOMK............",
    "......KMYYOMKRRppppRRRRMOYFYOMK...........",
    "......KMOFYOMpppppppPPPMOYYFOMK...........",
    ".......KMYFYYMMpPPPPppRMOYYYYOMK..........",
    ".K.....KMYYFYYOMppppppRMOYYYYOMEK.........",
    "KMKK...KMOYFYYYOMpppppRRMOYYYOOMEK........",
    "KMRMKKKRMOYYFYYOMpppppRRMOYYOOOMEEK.......",
    ".KMRRMKRMOYYYYYYOMppppRRMOOOMMMEKKK.......",
    ".KMRRRRRMOYYYYYYOMppKRRRRMMMRRRKKWKK......",
    ".KMMRRRRpMOYYYYYOOMKKKKRRRRRRRRKKKKK......",
    ".KMMMRRRpMOYYYOOOOMWWKKKRRRRRRRKGGKMK.....",
    "..KMMRRRRMOOOOMMMMWWWKKKRRRRRRREKKEMK.....",
    "..KMMRRRRRMMMMppKKKWKKKKKRRRRREEEEEMK.....",
    "..KMMRRRRRRRRRRRKKKKKKKKKRRRRRERRRRMK.....",
    "...KMRRRRRRRRRRRKKKKKKKKKRRRRRRRRRRRRKK...",
    "....KRRRRRRRRRRRRKGGGGKKRRRRRPPPPPPPPRRK..",
    "....KRRRRRRRRRRRRKKGGKKKRRPPPRRRRRRRRRMRK.",
    "....KRRRRRRRRRRRRRKKKKKRRRRRRRRMRRRRRMMMK.",
    "....KERRRRRRRRRRRRRRKRRRRRRRRRMMMRRRRRMRRK",
    ".....KERRRRRRPPPPPRRRRRRRRRRRRRMRRRRRRRRRK",
    ".....KEERRRRRPPPPPRRRRRRRRRRRRRRRRRRRRRRRK",
    "....KMMEERRRRRRRRRRRRRRRRRRRRRRKKKKMMMMKK.",
    ".....KKEEEEEEEEEERRRRRRRRRRMMFFMMMMMMMGMK.",
    ".......KEEEEEEGGGGRRRKKMMMFFFFFMMMMMMMGMK.",
    "........KEEEEEGGYYRRYYYYYMMFFFMMMMMMMGGK..",
    ".........KEEEEEGGYYYYYYYYYYFFFMMMYYYGGGK..",
    "..........KMEEEGGGYYYYYYYYYYFYYYYYYYGMK...",
    "...........KKMMMGGGGYYYYYYYYYYYYYYGMMK....",
    ".............KKKMMGGGGGGYYYYYYGGGMMKK.....",
    "................KKKMGGGGGGGMMMMMMKK.......",
    "...................KKMMMMMMKKKKKK.........",
    ".....................KKKKKK..............."
  ] };
  const flame = { x: 47, y: 19, rows: [
    "......E.........",
    "......EE........",
    ".....EEE........",
    ".....EoEE..EE...",
    "....EooEEEEEEE..",
    "..EEooooEEooEE..",
    "EEooGGGGoooooEE.",
    "YYYYGGGGGGGoooE.",
    ".oGGYYYYGGGGoooE",
    "..EoGGGGYYGGGoEE",
    "...EEoGGGGGGGGE.",
    "....EEEooooooEE.",
    ".....EEEEoooEE..",
    ".......EEEE....."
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
    const breath = Math.min(1,Math.max(0,(t-3)/7),Math.max(0,(15-t)/5));
    paint(legs);
    paint(wing,-1-Math.round(breath),-Math.round(2*breath));
    paint(snout,-Math.round(2*breath),-Math.round(3*breath));
    if (t>=15 && t<=29) {
      const length = Math.min(16,4*(t-14),3*(30-t));
      each(flame,(x,y,c,i) => {
        if (i<length) dot(x,y+Math.round(i/9*Math.sin(t+i/5)),c);
      });
    }
    return canvas;
  };
})();
return wyvern_iso;
},
function(){
const kingfisher_iso = (() => {
  // カワセミ　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 84;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", W: "#fffefd",
    G: "#ffbf2f", O: "#ca7026", H: "#733828", b: "#2a56ae",
    a: "#202e63", c: "#c5d8ee", o: "#ff6b22", V: "#153938",
    N: "#237942", L: "#adec55", Z: "#10959a", X: "#3bd7bf",
    T: "#ea9647", d: "#64ceff", F: "#fff2ce", I: "#ffdf9e",
    J: "#aa5128", j: "#482333", z: "#9cffe7", Q: "#0b5263"
  };
  const perch = { x: -1, y: 36, rows: [
    "....................................................KKKK..",
    "..............................................KKKKKKjHHHK.",
    "..........................................KKKKjjjHHHHOOjK.",
    "........................................KKjjjHHHHOOOOHHjjK",
    "......................................KKjjjHHOOOOHHHHHjjjK",
    "....................................KKjjjHHOOHHHHHHHHjjKK.",
    ".K.................KKKKKKK........KKjjHHHOOHHHHHHHHjjKK...",
    "KNKKK.............KjjjjjjjKKKKKKKKjjHHJOOHHHHHHHjjKKK.....",
    "KNNLLKKKK........KjHHHHHHHjjjjjjjjHHJJOHHHHHHHjKKK........",
    ".KNNLLLLLKKK....KjHHHHHHTTTTTTHHHHJJOHHHHHHjjKK...........",
    ".KNVVNLLLLLNK..KjHHOOOOOHHHHHHOOJJOHHHHHjjjKK.............",
    ".KNNNVVVLLLLNKKjjHOHHHHHHHHJJJJJHHHHHHjjjKK...............",
    "..KNNNNNVNVLNKjjOOHHHJJJJJJHHHHHHHHjjjjKK.................",
    "...KKNNNNNNVVNOOHHHHHHHHHHjjjjjjjjjjjKK...................",
    ".....KKNNNNNNNHHHHjjjjjjjjjjjjjjjjjKK.....................",
    "....KKKHHHOONHHHjjjKKKKKKKKKKKKKKKK.......................",
    "..KKHHHOOOHHHHHjjjK.......................................",
    ".KHHHOOHHHHHHjjjKK........................................",
    ".KHOOHHHHHHjjjjK..........................................",
    ".KHHHHHHjjjjjKK...........................................",
    ".KHHjjjjjjKKK.............................................",
    ".KjjjjjKKK................................................",
    ".KjjKKK...................................................",
    "..KK......................................................"
  ] };
  const tail = { x: -1, y: 26, rows: [
    "...................K.......",
    ".................KKaK......",
    "...............KKaaQaK.....",
    "..............KaaQZQQaK....",
    "............KKaaZZQQQQaK...",
    "...........KaaZZQQQQQbQaK..",
    ".........KKaQZQQQQQbbQaaaK.",
    ".......KKaaZZXQQQbbQaaaaaaK",
    "......KaaZZXXQQbbQaaaaaaaK.",
    "....KKaaZXXQQQbQQaaaaaaKK..",
    "..KKaaZXXQQQbbQaaaaaaKK....",
    ".KaaZXXddQbbQQaaaaaKK......",
    "KaaXXddQbbQQaaaaaKK........",
    ".KKddabbQQaaaaaKK..........",
    "..KaabaaaaaaaKK............",
    ".KaaaaaaaaaKK..............",
    "KaaaaaKKKKK................",
    ".KKKKK....................."
  ] };
  const bird = { x: 4, y: -1, rows: [
    "..................KKKKKKKKKKK...............................",
    "...............KKKXXXXXXXXXZZKKK............................",
    ".............KKXXXXXXXXXXXXXXZZZKK..........................",
    "...........KKXXXXXXXXXXXXXXXXXZZZZKK........................",
    "..........KXXXXXXXXXXXzzzzzzzXXZZZZZK.......................",
    ".........KXXXXXXXzzzzzXXXXXXXzzzZZZZZK......................",
    "........KXXXXXXzzXXXXXXXXXXXXXXXZZZZZZK.....................",
    ".......KXXXXXzzXZZZZZZZzzZXXzzXXZZZZZZQK....................",
    ".......KXXXzzZZZZZZZZZZZXXXXXXXZZzzZZZQK....................",
    "......KXXZZZZZZZZZZzzZXXXXXXKKKZZZXZZZQQK...................",
    "......KXZZzzZZZzzZZXXXXXaaKKKKKKKZZZZZQQK...................",
    ".....KZZZZZXZZZZXXXXXXXXaaKWWWKKKaaZZZQQaK..................",
    ".....KQZZZZZZZZXXXXXzzXaaKKWWWKKKKaaZZQQaK..................",
    "....KQZzzZZZZZzzQXXXXXXaaKKWWWKKKKaaaQQQaK..................",
    "...KQZZZXZZZQQQXoooooooaaKKKKKKKKKaaaaKKKKKK................",
    "...KZZZZQQQQoooooooooooaaKKKKKKKKKKKKKBBBKKKKK..............",
    "..KQQQQQQQooooooooooooaaaKKKKKKKKKKBSSSSSSBKKKK.............",
    ".KQQQQQoooooooooooooWWaaaaKKKbbbKKKKKBBBBBSSBKKKK...........",
    "..KKQooooooooooooooWWWWaaaKKKKKKKKKKKKKKBBBBSSBKKKK.........",
    "....KKKoooooKKKoooWWWWWWaaaaKKKFFKKKOOOKKKKBBBSSBKKKK.......",
    ".......KQooKaaaKKKKWWWWWZaaaFFFFFFKKKKKOOOOKKKBBBBBKKK......",
    "......KQQQKaaaaZZaaKKWWZZZFFFFFFFFFKKKHHHHHHOOOOKBBBBKKK....",
    ".....KQQKKaaaZZXZZZQaKKQQQQFFFFFFFFFFFKKKKKKHHHHHHOKBBBKKK..",
    "....KQQKaaaZZzzzzXZZZQaKKQaaaFFFFFFFFFFFKKKKKKKKKKKKKKKBBKK.",
    ".....KKaaZZXzXXXZZZZQbaaaKaaaaaFFFFFFFFFK...KKKKKKKKKKKKKKKK",
    ".....KaQZXzzXXZZddQQbXXaaaKaaZZZQFFFFFFK.............KKKKKK.",
    "....KaQZXzXXZZZddQQbzzbbaaKQQQQQFFFFFFFK....................",
    "....KaQZzXZZZZZQQbddbbbaaaKQQQFFFFFFFFJK....................",
    "...KaQZXXZZZZQQQbddbbbaaaKooFFFFFFFFITTK....................",
    "...KaQXZZZZZddddbbbbbaaaaKoooFFFFFFFITTK....................",
    "..KaQZZZZZddQQbbbbbaaaaaaKooTTITFTTTITTK....................",
    "..KaQZZZQdQQbbbbbbaaaaaaKooTTTTIITTITTTK....................",
    "..KQZZQQQQbbbbbbbcaaaaaKooTTTTTTTIIITTHK....................",
    ".KaQQQQQbbbbbbaccaaaaaKoTTTTTTTTTTTITHHK....................",
    ".KQQQQbbbabbaccaaaaaKKoTTTTTTTTTTTTTTHK.....................",
    "KaQQbbbabbaaaaaaaaaKooTTTTTTTTTTTTTTHHK.....................",
    "KabbaaabaaaaaaaaaaKooTTTTTTTTTTTTTTHHHK.....................",
    ".KKaaaaaaaaaaaaKKKooTTTTTTTTTTTTTTHHHK......................",
    "...KKaaaaKKKKKKooooooooOOOOJJTTTTTHHK.......................",
    ".....KKKK....KJooooooooOJJJJTTTTTHHK........................",
    "..............KooooooooJJJJTTTTTHHK.........................",
    "..............KjHoooooJJJJTTTHHHHK..........................",
    "..............KjojHHooHHHHHHHHHGGKKK........................",
    "..............KjojKKHHHHHHHHHjooOGGGK.......................",
    "..............KjoGGKKKKKKKKKKjjjOoooK.......................",
    "..............KjooOGGGK......KjjOjjjjK......................",
    "..............KjjjOoooK.......KKOjjjK.......................",
    "...............KjjOjjjjK........KKKK........................",
    "................KKOjjjK.....................................",
    "..................KKKK......................................"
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
    const solid = (a,b) => !".K".includes(sample(a,b));
    for (let b = v-ry; b <= v+ry; b++) {
      for (let a = u-rx; a <= u+rx; a++) {
        let color = sample(a,b);
        if (outline && (color === "." || color === "K")) {
          const left = solid(a-1,b), right = solid(a+1,b);
          const above = solid(a,b-1), below = solid(a,b+1);
          if (left && right) color = sample(a-1,b);
          else if (above && below) color = sample(a,b-1);
          else color = left || right || above || below ? "K" : ".";
        }
        if (color !== ".") dot(cx+a+dx,cy+b+dy,color);
      }
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const flick = [0,0,0,0,1,3,5,6,5,3,1,0,1,2,1][t] || 0;
    paint(perch);
    turn(tail,17,31,.115*flick*180/Math.PI,1,0,true);
    paint(bird);
    return canvas;
  };
})();
return kingfisher_iso;
},
function(){
const pickaxe_iso = (() => {
  // 鉱夫のつるはし　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 85;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", T: "#ea9647",
    J: "#aa5128", j: "#482333"
  };
  const pick = { x: -1, y: 0, rows: [
    "..................KKKKKKKK...................................",
    "...........KKKKKKKDDDDDDDDKKKKK..............................",
    ".........KKDDDDAWWWWWWWWWWWWAAAKKKK....K.....................",
    "......KKKDDAWWWWCCCCCCCCCCCCWWWCAADKKKKHKK...................",
    "....KKDACWWWCCCCCCCCCCCCCCCCCCCWWWWADDHYYHK..................",
    "...KDCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCWWHYYYYYKK................",
    "....KKDBAACCCCCCCCCCCCCCCCCCCCCCCCCCHYYYYYGGHK...............",
    "......KKDDDBBBAAAAAAACCCCCCCCCCCCCCHYYYYYGGGGHK..............",
    "........KKKDDDBBBBAAAAAAAAAACCCCCCCYYYYYGGGGOHHK.............",
    "...........KKKDDDDBBBBAAAAAAAAACCCYYYYYGGGGOOOHHK............",
    "..............KKKDDDDBBBBBAAAAAAAYYYYYGGYYYOOOOHHK...........",
    ".................KKKKDDDBBBBBSSAYYYYYGGYWWYGOOOOHHK..........",
    ".....................KKKDDBBBBBYYYYYGGYYYYYGOOOOOHK..........",
    "........................KKDDBBYYYYYGGGYYYYGGOOOOOOHK.........",
    "..........................KDDHGYYYGGGHGGGGGOOHOOOOOHK........",
    "...........................KKHOGYGGGGGHGGGOOHOOOOOHGHK.......",
    "...........................KHOOOGGGGGGHHOOOHHOOOOYGHHHK......",
    "............................KHOOOOGGGOOHHHHHOOOOYGHHHK.......",
    ".............................KHHOOOGOOOOOHOOOOOYGHHHCDK......",
    "..............................KHHOOGOOOOOOOOOOOYHHHCCCDK.....",
    "...............................KHHHOGGOOOOOOOOYHHHAACCBDK....",
    "..............................KOKKHHHOGGOOOOOYHHHHAAACCBK....",
    ".............................KOOTTKHHHOOGGOOYHHHHSSAAACBDK...",
    "............................KOOTTTOKHHHHOOGGOHHHSSSSAACCBK...",
    "...........................KOOTTTOOOKKHHHHOOHHHBSSSSAAACBK...",
    "..........................KOOTTTOOOJJJKKHHHHHHDBBBSSSAACBDK..",
    ".........................KOOTTTOOOJJJJJjKKKHHKDDBBBSSAAACDK..",
    "........................KOOTTTOOOOJJJJHjK..KK.KDDBBBSSAACBK..",
    ".......................KOOTTTOOOOJJJJHjK.......KDDBBBSAACSDK.",
    "......................KOOTTTOOOOJJJJHjK.........KDDBBSSAACDK.",
    ".....................KOOTTTOOOOJJJJHjK...........KDDBBSAACDK.",
    "....................KJOTTTOOOOJJJJHjK.............KDBBSSASBDK",
    "....................KOTTTOOOOJJJJHjK...............KDBSSAABDK",
    "...................KOTTTOOOOJJJJHjK................KDBBSSABDK",
    "..............KKK.KOTTTOOOOJJJJHjK..................KDBSSABDK",
    ".............KGYGKODTTOOOOOJJJHjK...................KDBBSSBDK",
    ".............KGGYGHHHDDOOOJJJHjjK....................KDBSSBDK",
    "............KHGGGYGGHHDDOJJJHjjK.....................KDBSSBDK",
    ".............KHGGGYYGHHDDJJHjjK......................KDBBSDDK",
    "............KHJHGGGGYGHHDJHjjK........................KDBSDDK",
    "...........KHjjOHHGGGYGHDHjjK.........................KDBBDDK",
    "..........KHHHjjOHHGGGGGGDjK..........................KDDBDK.",
    ".........KHHHHHjjjHHGGGGGGK............................KDBDK.",
    "........KHJHHHHHHjjHHGGGGGGK...........................KDDDK.",
    ".......KHjjOJHHHHHjjjHHGGGGK............................KDK..",
    "......KHHHjjOOHHHHHHjjHHGGGK............................KDK..",
    ".....KHHHHHjjjJjHHHHHjjHHHK..............................K...",
    "....KHJHHHHHHjjJJHHHDDKjHK...................................",
    "...KHjjOJHHHHHjjjJjDDK.KK....................................",
    "..KHHHjjOOHHHHHHjjjjK........................................",
    ".KHHHHHjjjJjHHHHHjjjjK.......................................",
    ".KJHHHHHHjjJJHHHDDKjK........................................",
    "KjjOJHHHHHjjjJjDDK.K.........................................",
    "KDjjOOHHHHHHjjjjK............................................",
    ".KHjjjJjHHHHHjjjjK...........................................",
    ".KDHHjjJJHHHDDKjK............................................",
    ".KDDHHjjjJjDDK.K.............................................",
    "..KDDHHHjjjjK................................................",
    "...KDDDDDjjjjK...............................................",
    "....KKKDKKKjK................................................",
    ".......K...K................................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 12, 1, 1);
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
    const strike = [0,0,-.05,-.1,-.13,-.13,-.09,0,.13,.28,.39,.33,.31,.34,.34,.32,.26,.19,.12,.07,.03][t] || 0;
    turn(pick,22,35,strike*180/Math.PI,0,0,true);
    const age = t-10;
    if (age>=0 && age<6) {
      for (const [dx,dy] of [[-2,-1],[1,-2],[2,-1]]) {
        star(50+dx*age,57+dy*age-Math.min(age,3),age<4?2:1,"G","Y");
      }
    }
    return canvas;
  };
})();
return pickaxe_iso;
},
function(){
const ramen_iso = (() => {
  // 醤油ラーメン　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 84;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", S: "#8893b6", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", R: "#f43c49", E: "#bf1c39", M: "#7e1933",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", s: "#f39964", t: "#ffdab3", p: "#ff635d",
    o: "#ff6b22", V: "#154336", N: "#237942", U: "#31a760",
    L: "#adec55", T: "#ea9647", F: "#fff2ce", I: "#ffdf9e",
    J: "#aa5128", j: "#482333", n: "#257c51"
  };
  const soup = { x: -1, y: 5, rows: [
    "........................KKK..............................",
    "....................KKKKKKKK.............................",
    ".................KKKKKKKVVVKK............................",
    "..............KKKKKKVVVVNNVKK............................",
    "..........KKKKKKKVVVNNNNNVVKK............................",
    ".......KKKKKKKVVKVNNNNNNVVVVKK...........................",
    "......KKKKVVVVNNKVNNNNNnVVVVKK...........................",
    ".....KKVVVNNNNNVVKVNNNNnVVVVKK...........................",
    ".....KKVNNNNNNVVVKVNNNVVnNNVKK...........................",
    ".....KKVNNNNNnVVVKVNNVVVnNNVVKK..........................",
    "......KKVNNNNnVVVKVVNNVVnNNVVKK..........................",
    "......KKVNNNVVnNNKVVNNNVnVVVVKKK.........................",
    "......KKVNNVVVnNNVKVNNNNVnVVVKRRKKKKKKK..................",
    "......KKVVNNVVnNNVKVNNNVVnVVVKWWWWRRRRRKKKK..............",
    "......KKVVNNNVnVVVKVVNNVVVVVVVKWWWWWWWWWRRRKKK...........",
    ".......KKVNNWWWWWWWVVNVVVVVVVVKJJJJNNWWWWWWWNNKK.........",
    ".......KKWWWWWWWWWWWWWVVVVVVVVKJJJNLUJJJJWWNLUWRKK.......",
    ".....KKRWWWWWWWWWWWWWWWVVVVVKKTTTTUNYYYJJJJUNWNNWRKK.....",
    "....KRRWWWWWWWGGGGGWWWWWVVKKYTTTYYYOOOsssssJJNLUWWRRK....",
    "...KRWWWWWWWGYFFFYGGGWWWWKGOOYYYGGGssFFFFFFssUNJJWWWRK...",
    "..KRWWWWWWWWYYFFFYYGGWWWWTTGGGGGOssFFHHHtttHssssJJWWWRK..",
    "..KWWFWWWWWGYYYYYYYGGGWWWFYTTOOOsFFHtttttttttHsssJJWWWK..",
    ".KRWWWWWWWWGYYYYYYYGGGWWWWOYYTTsssHttttttttttttsssJJWWRK.",
    ".KWWJFWWWWWGGYYYYYGGGGWWWFGOOYJssHtttttttOstttttssJJJWWK.",
    "KRWWJFWWWWWoGGGGGGGGGoWWWFTGGGJsHtttHttOOHOssttJHsJJJWWRK",
    "KRWWJFWWWWWoGGGGGGGGGoWWWFTTTOJstttHtOOtHHHOttJHssJOJWWRK",
    "KRWWJHFWWWWWooGGGGGooWWWFHYTTTJsstssJttttttttJtHssJOJWWRK",
    "KMWWJOFFWWWWoooooooooWWNNOOYYTJJsssssJJtttJJJtHssJJOJWWEK",
    "KMRWWJHFFWWWWWoooooWWWNLUGGOOYHJJsssssHJJJtHHHssJJHJWWREK",
    "KMMWWWOHFFFFWWWWWWWFFFUNOYYGGGNNJJJssssHHHHsssJJJHOWWWEEK",
    "KMMRWWWOHHFFFNNFFFFFFNNGOOOYYNLUHJJJJJssssNNJJJJHOWWWREEK",
    ".KMMRWWWJHHHNLUFFFFHNLUTGGGOOUNYGHHJJJJJJNLUJJHHJWWWREEK.",
    ".KMMMRRWWWOOUNHHHHHTUNTTTTTGGGGGOONNHHJJJUNHHHHWWWRREEEK.",
    ".KMMMMMRWWWWJOOOOOOOOOTTTTTTTOOOTNLUOHHHHHHHJWWWWREEEEMK.",
    ".KSMMMMMMRWWWWWWOOOOOOOOOOOOOOOOOUNOOOOOOWWWWWWREEEEEMSK.",
    "..KSMMMMPEERRWWWWWWWJOOOOOOOOOOOOOOOJWWWWWWWRRRREEEEMSK..",
    "..KSSMMMMPPEEERRRWWWWWWWWWWWWWWWWWWWWWWWRRRRRRRREEMMSSK..",
    "...KSSAMEEEPPEEEERRRRRRWWWWWWWWWWWRRRRRRRRRRRRREEMSSSK...",
    "...KSSAAAEEEPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMASSSSK...",
    "....KSAAAAAEEEEPPPPPPPPRppppppppRRRRRRRRRRRRRRAASSSSK....",
    "....KSAAAAACCCCEEERRRRPPPPPPppppRRRRRRRRRRCAAAAASSSSK....",
    ".....KSAAAACCCCCCWWWWWWWWWWWEEERRRRRRCCCCCCAAAAASSSK.....",
    "......KAAAACCCCCCWWWWWWWWWWWWWWWWCCCCCCCCCCAAAASSSK......",
    "......KSAAAACCCCCWWWWWWWWWWWWWWWWCCCCCCCCCAAAASSSSK......",
    ".......KAAAACCCCWWWWWWWWWWWWWWWWCCCCCCCCCAAAAASSSK.......",
    "........KAAACCCCCWWWWWWWWWWWWWWWCCCCCCCCCAAAASSSK........",
    ".........KAAACCCCWWWWWWWWWWWWWWCCCCCCCCCCAAASSSK.........",
    "..........KAACCCCWWWWWWWWWWWWWWCCCCCCCCCAAASSSK..........",
    "...........KAACCCWWWWWWWWWWWWWWCCCCCCCCAASSSSK...........",
    "............KKACCCWWWWWWWWWWWWCCCCCCCCCCSASKK............",
    ".............KRACCCCCWWWWWWWWWCCCCCCCCAAASMK.............",
    ".............KERRCCWWCCCCCCCCCCCCCCCCAASEMMK.............",
    ".............KEERRRCWWWWWWWWWWCCCCCCAAEEEMMK.............",
    "..............KERRRRRRRWWWWWWCCCCCRRRRMMMMK..............",
    "...............KRRRRRRRRRRRRRRRRRRREEMMMMK...............",
    "................KKKRRRRRRRRRRRRRREEEEMKKK................",
    "...................KKKRRRRRRRRRRREEKKK...................",
    "......................KKKKKKKKKKKKK......................"
  ] };
  const sticks = { x: 22, y: 8, rows: [
    "................................KKK......",
    "...............................KHHHK.....",
    ".............................KKOOIHHK....",
    "............................KOOIIOOHK....",
    "..........................KKOIIOOOOHK....",
    "........................KKOIIOOOOOHHK....",
    ".......................KOOIOOOOOHHHK.KK..",
    ".....................KKOIIOOOOHHHKKKKjjK.",
    "...................KKOIIOOOOHHHKKKKjjTTjK",
    "..................KOIIOOOOHHHKKKKjjTTJJjK",
    "................KKOIOOOOHHHKKKjjTTTJJJJjK",
    "..............KKOIIOOOOHHKKKjjTTJJJJJJJjK",
    "............KKOIIOOOOHHKKjjTTTJJJJJJJjjjK",
    "...........KOIIOOOOHHKKjjTTJJJJJJJjjjjKK.",
    ".........KKOIOOOOHHKKjTTTJJJJJJjjjjKKK...",
    ".......KKOIIOOOHHKjjTTJJJJJJjjjjKKK......",
    "......KOIIOOOOHKjTTTJJJJJjjjjKKK.........",
    "....KKIIOOOOHjjTTJJJJJjjjjKKK............",
    "..KKOIOOOOHjJTTJJJJJjjjKKK...............",
    ".KOOOOOOHjJJJJJJJjjjKKK..................",
    "KOOOOOjJJJJJJJjjjKKK.....................",
    ".KOOjJJJJJJjjjKKK........................",
    ".KjJJJJJjjjKKK...........................",
    "..KJJjjjKKK..............................",
    "..KjjKKK.................................",
    "...KK...................................."
  ] };
  const noodles = { x: 22, y: 0, rows: [
    ".YGO.YGOYGYGO.",
    "..YGOYGYGOYGO.",
    "..YGOYGYGYGO..",
    "..YGYGYGOYGO..",
    ".YGYGOYGO.YGO.",
    ".YGYGO.YGOYGO.",
    "YGOYGO.YGO.YGO",
    "YGO.YGO.YGOYGO",
    ".YGO.YGOYGYGO.",
    ".YGO.YGOYGYGO.",
    "..YGOYGYGYGO..",
    "..YGYGYGOYGO..",
    ".YGOYGYGOYGO..",
    ".YGYGOYGO.YGO.",
    "YGOYGO.YGO.YGO",
    "YGO.YGOYGO.YGO",
    "YGO.YGO.YGOYGO",
    ".YGO.YGOYGYGO.",
    "..YGOYGYGOYGO.",
    "..YGOYGYGYGO..",
    "..YGYGYGOYGO.."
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const lift = Math.round(6-6*Math.cos(t*Math.PI/24));
    paint(soup);
    paint(sticks,0,-lift);
    each(noodles,(x,y,c) => {
      const row = y+15;
      if (row>=27-lift && row+Math.floor((x-24)/3)>=29-lift && row<34) dot(x,row,c);
    });
    return canvas;
  };
})();
return ramen_iso;
},
function(){
const rocker_iso = (() => {
  // 揺り椅子　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 85;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", R: "#f43c49", E: "#bf1c39", M: "#7e1933",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", p: "#ff635d", T: "#ea9647", J: "#aa5128",
    j: "#482333"
  };
  const chair = { x: -2, y: -2, rows: [
    "...........................jjj................................",
    ".........................jjJJJj...............................",
    ".......................jjJJTJJJj..............................",
    ".....................jjJJTTOJJJHj.............................",
    "...................jjJJTTOOJJJJHj.............................",
    ".................jjJJTTOYJJJJJHHj.............................",
    "...............jjJJTTOYYJJJJJHHj..............................",
    ".............jjJJTTOYYJJJJJHHHjj..............................",
    "...........jjJJTTOYYJJJJJHHHHjJj..............................",
    ".........jjJJTTOYYJJJJJHHHHjjJJHj.............................",
    ".......jjJJTTOYYJJJJJHHHHjjHTJJHj.............................",
    ".....jjjJTTOYYJJJJJHHHHjjHjHTJJHj.............................",
    "....jTJJjOYYJJJJJHHHHjjOJHjHOTJJj.............................",
    "...jHTJJYYJJJJJHHHHjjHjOJHjHJTJJHj............................",
    "..jjHOTJJjJJJHHHHjjOJHjHOJjHHTJJHj............................",
    "..jjHJTJJHjHHHHjjHjOJHjHOJHjHOTJJjj...........................",
    "..jjHHTJJHjHHjjOJHjHOJHjOJHjHJTJJHjjj.........................",
    "...jjHOTJJjjjHjOJHjHOJHjHOJjHHTJJHjJJjj.......................",
    "....jHJTJJHjJHjHOJHjOJHjHOJHjHOTJJjTTJJjj.....................",
    "....jHHTJJHjJHjHOJHjHOJHjOJHjHJTJJHjOTTJJjj...................",
    ".....jHOTJJjOJHjOJHjHOJHjHOJjHHTJJHjJOOTTJJjj.................",
    ".....jHJTJJHjJHjHOJHjOJHjHOJHjjjjjjjjJJOOTTJJjj...............",
    ".....jHHTJJHjJHjHOJHjHOJHjOJjjMMMEMMMjjJJOOTTJJjj.............",
    "......jHOjjjjOJHjOJHjHOJHjjjMMRRpppRRMMjjJJOOTTJJjjj..........",
    "......jHjTTJJjjHjHOJHjOJjjMMRRpPPPPPPpRMMjjJJOOTTJJjj.........",
    "......jjHOOTTJJjjHOJHjjjMMRRpPPpppppRRRRRMMjjJJOOTTJJjj.......",
    ".......jHJJOOTTJJjjJjjMMRRpPPpppppRRRRRRRRRMMjjJJOOTTJJjj.....",
    ".......jHHHJJOOTTJJjjMRRpPPpppppRRRRRRRRRRRRRMMjjJJOOTTJJj....",
    ".......jjHHHHJJOOTTJJjjPPpppppRRRRREERRRRRRRRRRMMjjJJOOTJJj...",
    ".......jHjjHHHHJJOOTTJJjjppRRRRRRRRpPRRRRRRRRRRRRMMjjJJOJJHj..",
    "........jHOjjHHHHJJOOTTJJjjRRRRRRRRRRRRRRRRRRRRRRRRMMjjJJJHj..",
    "........jHJTJjjHHHHJJOOTTJJjjRRRRRRRRRRRRRRRRRRRRRRRRMMjjHHj..",
    "........jHHTJJHjjHHHHJJOOTTJJjjjRRRRRRRRRREERRRRRRRRRRRMMjj...",
    ".........jHOTJJjpjjHHHHJJOOTTJJjjRRRRRRRRRpPRRRRRRRRRRREMj....",
    ".........jHJTJJHjRpjjHHHHJJOOTTJJjjRRRRRRRRRRRRRRRRRRREEMj....",
    ".........jHHOJJHjRRRpjjHHHHJJOOTTJJjjRRRRRRRRRRRRRRRREEMMj....",
    "..........jHJJJHjMRRRRpjjHHHHJJOOTTJJjRRRRRRRRRRRRREEMMMMjK...",
    ".........jjHHHHHjEMMRRRRpjjHHHGGJOOJJHjRRRRRRRRRREEMMEEMMjK...",
    ".........jHjHHHjMMEEMMRRRRRjjHGGHJJJJHjRRRRRRRREEMMEEMMMjJK...",
    ".........jHKjjjjjMMMEEMMRRRRjjjHHHHHHHjRRRRRREEMMEEMMMjjJJK...",
    "..K......jHTKjjjjjjMMMEEMMRRjHHjjHHHHjRRRRREEMMEEMMMjjJJjjK...",
    ".KTK.....jTOJKKjjjjjjMMMEEMMRjHTJjjjjRRRREEMMEEMMMjjJJjjjjK...",
    "KJJTK....jTJJJHKKjjjjjjMMMEEMjHTJJHjRRREEMMEMMMMjjJJjjjjKK....",
    "KHJTJK..jHTJJHj.jKKjjjjjjMMMEjHTJJHjREEMMEMMMMjjJJjjjjKKj.....",
    "KHJJTK..jHTJJHjjOOJKKjjjjjjMMjHTJJHjMMMEMMMMjjJJjjjjKKjjHj....",
    ".KHJJTK.jHTJjjOOJHHHHKKjjjjjjjHTJJHjEEMMMMjjJJjjjjKKjjOJjj....",
    ".KHHJJTKjHjjOOJHHHHjj..KKjjjjjHOJJHjMMMMjjJJjjjjKKjjOOJHHj....",
    "..KHHJTJKjOOJHHHHjj......KKjjjHHJHHjjjjjJJjjjjKKjjOOJHHHjjKK..",
    "...KHJJTKjHHHHHjj..........KKjjHHHjHOJJJjjjjKKjjOOJHHHHjjTTTK.",
    "....KHJJTKKHHjj..............KKjHjjHOJjjjjKKjjOOJHHHHjjjTJJJJK",
    "....KHHJJTTKjj.................KjjjjjjjjKKjjOOJHHHHjjJjJJJJJHK",
    ".....KHHJJJTKj..................jKKjjjKKjjOOJHHHHjjJJJJJJHHHHK",
    "......KHHJJJTKK.................jHTKKKjjOOJHHHHjjHHHHHHHHHKKK.",
    ".......KHHHJJTTKK...............jHTJjjOOJHHHHjj..KKKKKKKKK....",
    "........KKHHJJJTTKK.............jHTjOOJHHHHjj.................",
    "..........KHHJJJJTTKKK..........jHjOJHHHHjj...................",
    "...........KHHHJJJJTTTKK........jHjHHHHjj.....................",
    "............KKHHHJJJJJTTKKKKK...jHHjKKK.......................",
    "..............KKHHHJJJJJTTTTTKKKKKKKTTTK......................",
    "................KKHHHHJJJJJJJTTTTTTTJJJJK.....................",
    "..................KKKHHHJJJJJJJJJJJJJJJHK.....................",
    ".....................KKHHHHHHJJJJJJJHHHHK.....................",
    ".......................KKKKKHHHHHHHHHKKK......................",
    "............................KKKKKKKKK........................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 13, 1, 1);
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
    const rocking = Math.sin(t*Math.PI/24);
    turn(chair,26,54,.093*rocking*180/Math.PI,Math.round(rocking),-Math.round(Math.abs(rocking)),true);
    return canvas;
  };
})();
return rocker_iso;
},
function(){
const tram_iso = (() => {
  // 緑の路面電車　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 83;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", b: "#2a56ae", s: "#7182a5", a: "#202e63",
    V: "#154336", N: "#237942", U: "#4db349", Z: "#10959a",
    T: "#ea9647", d: "#64ceff", F: "#fff2ce", I: "#ffdf9e",
    j: "#482333", n: "#bcf4ff", Q: "#0b5263"
  };
  const wheel = { x: -6, y: -7, rows: [
    ".....KKK.....",
    "...KKDDDKK...",
    "..KDDDBDDDK..",
    "..KDBBDBBDK..",
    ".KDBDDDDDBDK.",
    ".KDBDDSDDBDK.",
    "KDBDDSSSDDBDK",
    "KDBDDSSSDDBDK",
    "KDBDDSSSDDBDK",
    ".KDBDDSDDBDK.",
    ".KDBDDDDDBDK.",
    "..KDBBDBBDK..",
    "..KDDDBDDDK..",
    "...KKDDDKK...",
    ".....KKK....."
  ] };
  const coach = { x: -1, y: 0, rows: [
    "...................KKK...........................................",
    ".................KKSSSKK.........................................",
    "...............KKSSAASSSKK.......................................",
    ".............KKSSAASSAASSSKK.....................................",
    "...........KKSSAASSSSSSAASSSKK...................................",
    ".........KKSSAASSSSSSSSSSAASSSKK.................................",
    ".......KKSSAASSSSSSSSSSSSSSAASSSKK...............................",
    ".....KKSSAASSSSSSSSSSSSSSSSSSAASSSKK.............................",
    "...KKSSAASSSSSSSSSSSSSSSSSSSSSSAASSSKK...........................",
    ".KKSSAASSSSSSSSSSSSSSSSSSSSSSSSSSAASSSKK.........................",
    "KssAASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAASSSKK.......................",
    "KBBssCSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAASSSKK.....................",
    "KBBBBsCCSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAASSSKK...................",
    "KBBBBBBsCCSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAASSSKK.................",
    "KaaBBBBBBsCCSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAASSSKK...............",
    "KaaaaBBBBBBsCCSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAASSSKK.............",
    ".KVVaaaBBBBBBsCCSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAASSSKK...........",
    ".KVIVVaaaBBBBBBsCCSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAASSSKK.........",
    ".KVFIIVVaaaBBBBBBsCCSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAASSSKK.......",
    ".KVFQQIIVVaaaBBBBBBsCCSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAASSSKK.....",
    ".KVFQnQQIIVVaaaBBBBBBsCCSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAASSSKK...",
    ".KVFQnndQQIIVVaaaBBBBBBsCCSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAASSSKK.",
    ".KVFQdndddQQIIVVaaaBBBBBBsCCSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAASssK",
    ".KVFQddddddQFFIIVVaaaBBBBBBsCCSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSssBBK",
    ".KVFQddddddQFFQQIIVVaaaBBBBBBsCCSSSSSSSSSSSSSSSSSSSSSSSSSSssBBBBK",
    ".KVFQddddddQFFQnQQIIVVaaaBBBBBBsCCSSSSSSSSSSSSSSSSSSSSSSssBBBBBBK",
    ".KVFQbdddddQFFQnndQQIIVVaaaBBBBBBsCCSSSSSSSSSSSSSSSSSSssBBBBBBaaK",
    ".KVIQbbbdddQFFQdndddQQIIVVaaaBBBBBBsCCSSSSSSSSSSSSSSssBBBBBBaaaaK",
    ".KVIQQbbbbdQFFQddddddQFFIIVVaaaBBBBBBsCCSSSSSCCCSSssBBBBBBaaaVVK.",
    "KMVTIIQQbbbQFFQddddddQFFQQIIVVaaaBBBBBBsCCCCCSSSssBBBBBBaaaVVVK..",
    "KMPPTTIIQQbQFFQddddddQFFQnQQIIVVaaaBBBBBBssSSSssBBBBBBaaaVVFIVK..",
    "KMRRRMTTIIQQFFQbdddddQFFQnndQQIIVVaaaBBBBBBsssBBBBBBaaaVVFFFIVK..",
    "KMRRRMNNTTIIIVQbbbdddQFFQdndddQQIIVVaaaBBBBBSBBBBBaaaVVFFQQFIVK..",
    "KMMMRMNNNNTTIVVVbbbbdQFFQddddddQFFIIVVaaaBBBSBBBaaaVVFFQQdQFIVK..",
    ".KMMMMZZNNNNTVNNVVbbbQFFQddddddQFFQQIIVVaaaBSBaaaVVFFQQdddQFIVK..",
    ".KVNMMZZZZNNNVNNNNVVbQFFQddddddQFFQnQQIIVVaaaaaVVFFQQdddddQFIVK..",
    ".KVVNNNNZZZZNVNNNNNNVVFFQbdddddQFFQnndQQIIVVaVVFFQQdddddddQFIVK..",
    ".KGGVVNNNNZZZVNNNNNNNVVIQbbbdddQFFQdndddQQIVVIFQQnndddddddQFIVK..",
    ".KjjGGVVNNNNZVNNNNNGNVVIQQbbbbdQFFQddddddQFVVIFQnnndddddddQFIVK..",
    ".KjjjjGGVVNNNVNNNNNGGVVTIIQQbbbQFFQddddddQFVVIFQnddddddddbQFIVK..",
    "..KKjjjjGGVVNVNNNNNNGVVNTTIIQQbQFFQddddddQFVVIFQdddddddbbbQIIVK..",
    "....KDjjjjGGVVNNNNNNNVVNNNTTIIQQFFQbdddddQFVVIFQdddddbbbbQQIIVK..",
    ".....KDDjjjjGVNNNNNNNVVZNNNNTTIIIIQbbbdddQFVVIFQdddbbbbQQIITTVK..",
    "......KKDDjjjjVVNNNNNVVZZZNNNNTTIIQQbbbbdQFVVIFQdbbbbQQIITTNNVK..",
    "........KKDDjjjjVVNNNVVNZZZZNNNNTTIIQQbbbQFVVIFQbbbQQIITTNNNNVK..",
    "..........KKDDjjjjVVNVVNNNZZZZNNNNTTIIQQbQFVVIFQbQQIITTNNUNNNVK..",
    "............KKDDjjjjVVVVNNNNZZZZNNNNTTIIQQFVVIFQQIITTNNUUUNNNVK..",
    "..............KKDDjjjjVGVVNNNNZZZZNNNNTTIIIVVIIIITTNNUUUUNNNNVK..",
    "................KKDDjjjjGGVVNNNNZZZZNNNNTTIVVIITTNNUUUUNNNNNNVK..",
    "..................KKDDjjjjGGVVNNNNZZZZNNNNTVVTTNNUUUUNNNNNNVVOK..",
    "....................KKDDjjjjGGVVNNNNZZZZNNNVVNNUUUUNNNNNNVVOOjK..",
    "......................KKDDjjjjGGVVNNNNZZZNNVVNUUUNNNNNNVVOOjjjK..",
    "........................KKDDjjjjGGVVNNNNZNNVVNUNNNNNNVVOOjjjjK...",
    "..........................KKDDjjjjGGVVNNNNNVVNNNNNNVVOOjjjjDDK...",
    "............................KKDDjjjjGGVVNNNVVNNNNVVOOjjjjDDKK....",
    "..............................KKDDjjjjGGVVNVVNNVVOOjjjjDDKK......",
    "................................KKDDjjjjGGVVVVVOOjjjjDDKK........",
    "..................................KKDDjjjjGVVOOjjjjDDKK..........",
    "....................................KKDDjjjjOjjjjDDKK............",
    "......................................KKDDjjjjjDDKK..............",
    "........................................KKDKjDDKK................",
    "..........................................KKDKK..................",
    "............................................K...................."
  ] };
  const lamp = { x: 48, y: 44, rows: [
    "...jGGGj...",
    "..jGYYYGj..",
    ".jGWWWYYGj.",
    ".jYWWWYYYj.",
    "jOYWWWYYYOj",
    "jOYYYYYYYOj",
    "jOGYYYYYGOj",
    ".jOGYYYGOj.",
    ".jOOGGGOOj.",
    "..jOOOOOj..",
    "...jjjjj..."
  ] };
  const wire = { x: 15, y: -2, rows: [
    ".................K...........",
    "...............KKBK..........",
    ".............KKWWBBK.........",
    "...........KKWWBBBK..........",
    ".........KKWWBBBBK...........",
    ".......KKWWBBBBDK............",
    ".....KKWWBBBBCCDDKK..........",
    "....KWWBBBBDDDDCADDK.........",
    "...KBBBBBDDKKKDDCCDDKK.......",
    "..KKDBBCDDK...KDDDCADDKK.....",
    ".KDDDCCDDK.....KKDDDADDDK....",
    "KDDACDDKK........KDDDAADDKK..",
    "KDADDDKK..........KKDDDAADDK.",
    "KDDAADDDK...........KKDDDADDK",
    ".KDDDAADDKK...........KDADDDK",
    "..KKDDDAADDKK........KDADDDDK",
    "....KBDDDAADDK......KDADDDDK.",
    ".....KBDDDDAADKK..KKAADDDDK..",
    "......KBBDDDDAADKKDADDDDBBBK.",
    ".......KKBBDDDDAADADDDDBBBK..",
    ".........KKBDDDDDADDDDBBBK...",
    "...........KKBDDDDDDBBBKK....",
    ".............KKBDDDBBKK......",
    "...............KKBBKK........",
    ".................KK.........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 8, 1, 1);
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
    for (const x of [5,15,30,40]) {
      const y = 39+Math.floor((x-1)/2);
      paint(wheel,x,y);
      for (const k of [-1,1]) {
        const angle = t*Math.PI/8;
        disc("A",x+k*Math.round(3*Math.cos(angle)),y+k*Math.round(3*Math.sin(angle)),1);
      }
    }
    paint(coach);
    for (let j=0;j<8;j++) {
      const beam = 61-Math.floor(t*1.5)-Math.floor(j/2);
      for (let i=0;i<4;i++) {
        const x = beam+i;
        if ([4,14,24,34].some(left => x>=left && x<left+6)) {
          dot(x,19+j+Math.floor((x-1)/2),i<2?"W":"n");
        } else if (x>=47 && x<57) {
          dot(x,40+j-Math.ceil((x-43)/2),i<2?"W":"n");
        }
      }
    }
    paint(lamp);
    paint(wire,0,2);
    return canvas;
  };
})();
return tram_iso;
},
function(){
const lotus_iso = (() => {
  // 睡蓮の花　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", m: "#981859", p: "#ff90b5",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55",
    u: "#ffcedc", F: "#fff2ce", z: "#9cffe7", r: "#de4180"
  };
  const leaf = { x: -31, y: -17, rows: [
    "........................KKKKKKKKKKKKKKK......................",
    "...................KKKKKLLLLLLLLLLLLLLLKKKKK.................",
    "...............KKKKLLLLLLUUUUUUUUUUUUULLLLLLKKKK.............",
    ".............KKLLLLLLLUUUUUUUUUUUUUUUUUUUUULLLLLKK...........",
    "..........KKKLLLLLLUUUUUUUUUUUUUUUUUUUUUUUUUUNNLLLKKK........",
    ".........KLLLLLUUUUUUUUUUUNUUUUUUUUUNUUUUUUUNNNNNLLLLK.......",
    ".......KKLLLLUUUUUUUUUUUUULUUUUUUUUULUUUUUUNNNNNNNNLLLKK.....",
    "......KLLLLUUUUNUUUUUUUUUUNLUUUUUUULNUUUUUNNNNNNNNNNNLLLK....",
    ".....KLLLUUUUUUUNNLLUUUUUUNLNNNNNNNLNUUUUNNLLNNNNNNNNNNLLK...",
    "....KLLUUUUUUUUUUUNNLUNNNNNNLNNNNNLNNNNNNNLNNNNNNNNNNNNNLLK..",
    "...KLLUUUUUUUUUUUUUUNLLNVVVVVVVVVVVNNNNNLLNNNNNNNNNNNNNNNLLK.",
    "..KLLUUUNUUULUUUUUNVVVVVVVVVVVVVVVVVVVVVNNNNNNNNNNLNNNNNNNLLK",
    ".KLLLUUUUNNNNLLLLVVVVVVVVVVVVVVVVVVVVVVVVVNNNNLLLLNNNNNNNNLLK",
    ".KLLUUUUUUUUUNNVVVVVVVVVVVVVVVVVVVVVVVVVVVVVLLNNNNNNNNNNVVVVK",
    ".KLLUUUUUUUUUUVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVNNNNNNVVVVVVVVVK",
    "KLLUUUUUUUUUUVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVKKKK.",
    "KLLUUUUUULLLVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVKKKKK.....",
    "KNNUUNNNNNNNVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVKKKK..........",
    "KNNUUUUUUUUUVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVK.............",
    "KNNUUUUUUUUUUVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVKKKK...........",
    "KVNNUUUUUUUUUUVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUUUUK..........",
    "KVNNUUUUUNzNUVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVNNVVVVUKKK.......",
    ".KNNNUUUNzWLVUUUUVVVVVVVVVVVVVVVVVVVVVVVVVNNNNNNNNVVVVKKK....",
    ".KVNNUUUNNUNUUUUUUNVVVVVVVVVVVVVVVVVVVVVVVUNNNNNNNNNNNVNNKK..",
    ".KVVNNUUUUUUUUUUUUUUVNNNVVVVVVVVVVVUNNNNNNVUUNNNNNNzNNNNNNNK.",
    "..KVVNNUUUUUUUUUUUVVUUNNNNNUNNNNNNNUNNNNNNNVVNNNNNNWNNNNNNVK.",
    "...KVVNNUUUUUUUUVVUUUUUNNNUVNNNNNNNVUNNNNNNNNVVNNNNNNNNNNVVK.",
    "....KVVNNNUUUUUVUUUUUUNNNNVNNNNNNNNNVNNNNNNNNNNVNNNNNUNNVVK..",
    ".....KVVVNNNUUUUUUUUUNNNNNVNNNNNNNNNVNNNNNNNNNNNNNNUUNVVVK...",
    "......KVVVNNNNUUUUUUNNNNNNVNNNNNNNNNVNNNNNNNNNNNNUUNNVVVK....",
    ".......KKVVVVNNNUUUNNNNNNNNNNNNNNNNNNNNNNNNNNUUUUNVVVVKK.....",
    ".........KVVVVVNNNNNNNNNNNNNNNNNNNNNNNNUUUUUUNNNVVVVVK.......",
    "..........KKKVVVVVVNNNNNNNNNNNNNNNNUUUUNNNNNVVVVVVKKK........",
    ".............KKVVVVVVVVVNNNNNNNNNNNNNNNVVVVVVVVVKK...........",
    "...............KKKKVVVVVVVVVVVVVVVVVVVVVVVVVKKKK.............",
    "...................KKKKKVVVVVVVVVVVVVVVKKKKK.................",
    "........................KKKKKKKKKKKKKKK......................"
  ] };
  const rear = { x: -19, y: -33, rows: [
    "...................m...................",
    "..................mrm..................",
    "..................mWm..................",
    ".................mrWrm.................",
    "................mrWWurm................",
    "................muWWupm................",
    ".........m.....mruWWuprm.....mm........",
    "........mrmm..mruuWWupprm..mmrrm.......",
    "........mrrrm.mruuWWupprm.mrWWrm.....m.",
    "........mrWurmmuuuWWuppprmrWWurm.mmmmmm",
    ".mmmmm..mrWWurrmuuWuuppmmruWWurmmmmmumm",
    "mmupmmmmmrWWupprmuWuupmrruWWuprmmpWWpm.",
    ".muupppmmruWWupprmWuumrpuuWWuprmpWWupm.",
    ".mWWupppmruWWuppprmumrppuWWuppmpWWupmm.",
    ".mmWWupppmuuWuuppprmmrpuWWupppmWWuppmm.",
    ".mmpWWpppmuuWWupppPmrppuWWupprmWupppmm.",
    ".mmppWWppmruuWWpppmrpppWWuppprmpppprmm.",
    "..mpppWWpmrpuWWuppmrpppWWpppprmppprrm..",
    "..mmpppWWmrpppWWpmrppppuppppPmpppprmm..",
    "..mmppppWmrppppppmrppppppppPrmppprrmm..",
    "...mpppppWmrppppmrppppppppPPrmpprrrm...",
    "...mmppppWmrppppmrpppppppPPrmprrrrmm...",
    "...mmppppppmrpppmrpppppppPPrmrrrrrm....",
    "....mmpppppmrpppmrppppppPrrmrrrrrmm....",
    ".....mppppppmrppmrpppppPrrmrrrrrmm.....",
    ".....mmrrrpppmrpmrppppPrrmrrrrrmmm.....",
    "......mmrrrrrrmrmrpppPrrmrrrrmmmm......",
    ".......mmrrrrrrmmrppPrrmrrrmmmmm.......",
    "........mmmrrrrrmrpPrrmmrmmmmmm........",
    ".........mmmmrrrmrPrmmrmmmmmm..........",
    "...........mmmmmmrmmmmrmmmm............",
    ".............mmmmmmmmmmmm..............",
    "..................mmm.................."
  ] };
  const seeds = { x: -12, y: -17, rows: [
    "..........OOOO.........",
    ".........OFFFFO........",
    ".....OOOOOFFFFOOOOO....",
    "....OFFFFOYGYGOFFFFO...",
    "....OFFFFYYGYGOFFFFOOO.",
    "....OYGYGYYYYYYYGYGOFFO",
    "...OYYGYYFFFFYYYYYGOFFO",
    "..OYYYYYYFFFFYYYYYYGYGO",
    ".OYYYGYYYYYYYYYYYYYGYGO",
    ".OYYYGYYYYYYYYYYYYYGYGO",
    "OGYYYYYYYYYYYYYYYYGOGGO",
    ".OGYYYYYYYYYYYYYGGOOGGO",
    ".OGGGGGGGGGGGGGGGOOOOO.",
    "..OGGGGGGGGGGGGOOOOOO..",
    "...OOGGGGGGGOOOOOOOO...",
    "....OOOOOOOOOOOOOOO....",
    "......OOOOOOOOOOO......",
    ".........OOOOO........."
  ] };
  const outerL = { x: -13, y: -23, rows: [
    "..mmm...........",
    ".mmmmm..........",
    ".muupmmm........",
    ".mWWpppmm.......",
    "mmpWupprmmm.....",
    "mmpWWppprrmm....",
    "mmpWWppprrrmm...",
    "mpppWWppprrrmm..",
    "mpppWWppprrrmm..",
    "mppppWppprrrrmm.",
    "mppppWWpprrrrmm.",
    "mpppppWppprrrmmm",
    "mmpppppppprrrmmm",
    "mmpppppppprrrmmm",
    "mmpppppppprrrmmm",
    ".mrrpppppprrrmmm",
    ".mmrrrrppprrrmmm",
    "..mmrrrrrprrrmmm",
    "..mmrrrrrrrrrmmm",
    "...mmrrrrrrrrmm.",
    "....mmmrrrrrrmm.",
    "......mmrrrrrmm.",
    ".......mmmmrrm..",
    ".........mmmmm..",
    "............m..."
  ] };
  const outerR = { x: -2, y: -23, rows: [
    "...........mmm..",
    "..........mmmmm.",
    "........mmmWWpm.",
    ".......mmpuWupm.",
    ".....mmmppWWppmm",
    "....mmppppWuppmm",
    "...mmppppWWpppmm",
    "..mmpppppWpppprm",
    "..mmppppWWppprrm",
    ".mmpppppWWppprrm",
    ".mmpppppWppprrrm",
    "mmrppppppppprrrm",
    "mmrrppppppprrrmm",
    "mmrrpppppprrrrmm",
    "mmrrrpppprrrrrmm",
    "mmrrrppprrrrrmm.",
    "mmrrrpprrrrrmmm.",
    "mmrrrrrrrrrmmm..",
    "mmrrrrrrrrmmmm..",
    ".mrrrrrrmmmmm...",
    ".mmrrrrmmmmm....",
    ".mmrrrmmmm......",
    "..mrrmmmm.......",
    "..mmmmm.........",
    "...m............"
  ] };
  const innerL = { x: -12, y: -29, rows: [
    "....m.............",
    "...mrm............",
    "...mrrmm..........",
    "..mrWWprm.........",
    "..mrWWuprm........",
    "..muWWupprm.......",
    ".mruWWWupprm......",
    ".mruuWWuppprm.....",
    ".mruuWWupppprm....",
    ".muuuWWuupppPrm...",
    "mruuuuWuuppppPrm..",
    "mrpuuuWWuppppPrm..",
    "mrppuuWWuppppPPrm.",
    "mrppppuWuppppPPrm.",
    "mrpppppuuppppPPrm.",
    "mrpppppppppppPPrrm",
    "mrpppppppppppPPrrm",
    ".mpppppppppppPPrrm",
    ".mrppppppppppPrrm.",
    ".mrpppppppppPPrrm.",
    "..mrppppppppPPrrm.",
    "...mppppppppPPrrm.",
    "...mrpppppppPrrm..",
    "....mrPPppppPrrm..",
    ".....mmrPPppPrrm..",
    ".......mrPPpPrm...",
    "........mmrPPm....",
    "..........mmrm....",
    "............m....."
  ] };
  const innerR = { x: -5, y: -29, rows: [
    ".............m....",
    "............mrm...",
    "..........mmrrm...",
    ".........mrWWurm..",
    "........mruWWurm..",
    ".......mruuWWupm..",
    "......mruuWWWuprm.",
    ".....mruuuWWuuprm.",
    "....mrpuuuWWupprm.",
    "...mrppuuWWuupppm.",
    "..mrpppuuWWupppprm",
    "..mrpppuuWuupppprm",
    ".mrpppppuWuppppPrm",
    ".mrpppppWWuppppPrm",
    ".mpppppppupppppPrm",
    "mrppppppppppppPPrm",
    "mrpppppppppppPPPrm",
    "mrpppppppppppPPrm.",
    ".mppppppppppPPrrm.",
    ".mPppppppppPPPrrm.",
    ".mrpppppppPPPrrm..",
    ".mrPpppppPPPrrm...",
    "..mPpppppPPrrrm...",
    "..mrPpppPrrmrm....",
    "..mrPppPrrrmm.....",
    "...mrpPrrrm.......",
    "....mPrrmm........",
    "....mrmm..........",
    ".....m............"
  ] };
  const front = { x: -17, y: -10, rows: [
    "..................m................",
    ".................mrm...............",
    "...............mmrWrm..............",
    "..............mruWWurm.............",
    ".mmmmmmmmm...mruuWWuprm..mmmmmmmmm.",
    "mmmmmmmmmmmmmrupuWWupprmmmmmmmmmmmm",
    "muupppprrrrmrpupuWuuppprmpppppWWWpm",
    "mmWWpppprrrmpppupWupppprmpppWWWupmm",
    ".mpWWWppprmrpppppWuppppPrmWWWppppm.",
    ".mmpWWWpppmrpppppuppppPPrmWWppppmm.",
    "..mpppWWWpmrppppppppppPPrmppppprm..",
    "..mmppppppmrpppppppppPPrrmpprrrmm..",
    "...mmppppppmppppppppPPrrrmrrrrmm...",
    "....mmpppppmrpppppppPrrrmrrrrmm....",
    ".....mmrrrrrmrPpppppprrmrrrrmm.....",
    "......mmmrrrrmrPppPrrrmmmmmmm......",
    ".......mmmmmmmmmPprrmmmmmmmm.......",
    "..........mmmm..mrmm.mmmm..........",
    ".................m................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 38, y + 44, 1, 1);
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
    const wave = (1-Math.cos((t+32)*Math.PI/32))/2;
    const outer = Math.min(1,wave*1.55)*180/Math.PI;
    const inner = (.16-.73*Math.max(0,(wave-.25)/.75))*180/Math.PI;
    paint(leaf);
    paint(rear);
    paint(seeds,0,-2);
    turn(outerL,-1,0,-outer);
    turn(outerR,1,0,outer);
    const spread = Math.round(4*Math.max(0,(wave-.25)/.75));
    turn(innerL,0,-2,inner,-spread);
    turn(innerR,0,-2,-inner,spread);
    paint(front);
    return canvas;
  };
})();
return lotus_iso;
},
function(){
const healburst_iso = (() => {
  // 回復のきらめき　40コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", Y: "#fff28a", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", z: "#9cffe7"
  };
  const seed = { x: -13, y: -11, rows: [
    ".........KKKK...........",
    "........KLLLLKK.........",
    ".......KVNNLzzzK........",
    "......KVNNNzYYYzK.......",
    "......KVNNzYWWYUzK......",
    "......KVNNzYWWLUzK......",
    "...KKKKVNNzYYLLUzKK.....",
    "..KVVVVVVNzYLLLUzLLKK...",
    ".KVVVVzzzzzYLLLLNNNNNK..",
    "KVVVVzYYYYYLLLLLYYYYYNK.",
    "KVVVzYWWYLLLLLLLLUUUUUNK",
    "KVVVzYWWLLLLLLLLUUUUUUNK",
    ".KVVzYWWLLLLLLLUUULLUUNK",
    "..KVVzUUUULLLLUUUUUUUNK.",
    "...KKVzzzzNYLUUUNNNNNK..",
    ".....KKVVVNYUUUUNKKKK...",
    "......KVVVNYUULUNK......",
    "......KVVVNYUULUNK......",
    ".......KVVNYUUUUNK......",
    "........KVVNUUUNK.......",
    ".........KKVNNNK........",
    "...........KKKK........."
  ] };
  const small = { x: -19, y: -17, rows: [
    "............KKKKKKK................",
    "...........KLLLLLLLKK..............",
    "..........KVVLLLLLLLLKK............",
    ".........KVVNNNLzzzzzzzK...........",
    ".........KVNNNNzYYYYYYYzK..........",
    ".........KVNNNzYWWWWYYYUzK.........",
    ".........KVNNNzYWWWWYYLUzK.........",
    ".........KVNNNzYLLYYYLLUzK.........",
    ".........KVNNNzYLYYYLLLUzK.........",
    "...KKKKKKKVNNNzYYYYLLLLUzKKK.......",
    "..KVVVVVVVVNNNzYYYLLLLLUzLLLKK.....",
    ".KVVVVVVVVVVVNzYYLLLLLLUzLLLLLKK...",
    "KVVVVVVzzzzzzzzYLLLLLLLLNNNNNNNNK..",
    "KVVVVVzYYYYYYYYLLLLLLLLLYYYYYYYYNK.",
    "KVVVVzYWWLLYYYLLLLLLLLLLLLUUUUUUUNK",
    "KVVVVzYWWLYYYLLLLLLLLLLLLUUUUUUUUNK",
    "KVVVVzYWWYYYLLLLLLLLLLLLUUUUUUUUUNK",
    "KVVVVzYLYYYLLLLLLLLLLLLUUUUUUUUUUNK",
    "KVVVVzYYYYLLLLLLLLLLLLUUUUUUUUUUUNK",
    ".KVVVzYYYLLLLLLLLLLLLUUUUUUUUUUNUNK",
    "..KVVzYYLLLLLLLLLLLLUUUUUULLLLLNUNK",
    "...KVVzUUUUUUULLLLLUUUUUUUUUUUUUNK.",
    "....KKVzzzzzzzNYLLUUUUUUNNNNNNNNK..",
    "......KKKKVVVVNYLUUUUUUUNKKKKKKK...",
    ".........KVVVVNYUUUUUULUNK.........",
    ".........KVVVVNYUUUUUULUNK.........",
    ".........KVVVVNYUUUUUULUNK.........",
    ".........KVVVVNYUUUUUULUNK.........",
    "..........KVVVNYUUUUUULUNK.........",
    "...........KVVNYUUUUUNNUNK.........",
    "............KVVNUUUUUUUNK..........",
    ".............KKVNNNNNNNK...........",
    "...............KKKKKKKK............"
  ] };
  const normal = { x: -25, y: -22, rows: [
    "................KKKKKKKKKK....................",
    "...............KLLLLLLLLLLKK..................",
    "..............KVNNLLLLLLLLLLKK................",
    ".............KVNNNNNLzzzzzzzzzK...............",
    ".............KVNNNNNzYYYYYYYYYzK..............",
    ".............KVNNNNzYWWWWWLYYYYzK.............",
    ".............KVNNNNzYWWWWWYYYYUzK.............",
    ".............KVNNNNzYLLLLYYYYLUzK.............",
    ".............KVNNNNzYLLLYYYYLLUzK.............",
    ".............KVNNNNzYLLYYYYLLLUzK.............",
    ".............KVNNNNzYLYYYYLLLLUzK.............",
    ".............KVNNNNzYYYYYLLLLLUzK.............",
    ".............KVNNNNzYYYYLLLLLLUzK.............",
    "...KKKKKKKKKKKVNNNNzYYYLLLLLLLUzKKKKKKK.......",
    "..KVVVVVVVVVVVVVNNNzYYLLLLLLLLUzLLLLLLLKK.....",
    ".KVVVVVVVVVVVVVVVVNzYLLLLLLLLLUzLLLLLLLLLKK...",
    "KVVVVVVVzzzzzzzzzzzzYLLLLLLLLLLNNNNNNNNNNNNK..",
    "KVVVVVVzYYYYYYYYYYYYLLLLLLLLLLLYYYYYYYYYYYYNK.",
    "KVVVVVzYWWLLLLYYYYLLLLLLLLLLLLLLLLLUUUUUUUUUNK",
    "KVVVVVzYWWLLLYYYYLLLLLLLLLLLLLLLLLUUUUUUUUUUNK",
    "KVVVVVzYWWLLYYYYLLLLLLLLLLLLLLLLLUUUUUUUUUUUNK",
    "KVVVVVzYLLLYYYYLLLLLLLLLLLLLLLLLUUUUUUUUUUUUNK",
    "KVVVVVzYLLYYYYLLLLLLLLLLLLLLLLLUUUUUUUUUUUUUNK",
    "KVVVVVzYLYYYYLLLLLLLLLLLLLLLLLUUUUUUUUUUUUNUNK",
    "KVVVVVzYYYYYLLLLLLLLLLLLLLLLLUUUUUUUUUUUUNNUNK",
    ".KVVVVzYYYYLLLLLLLLLLLLLLLLLUUUUUUUUUUUUNNNUNK",
    "..KVVVzYYYLLLLLLLLLLLLLLLLLUUUUUULLLLLLLLLNUNK",
    "...KKVVzYUUUUUUUUUULLLLLLLUUUUUUUUUUUUUUUUUNK.",
    ".....KKVzzzzzzzzzzzNYLLLLUUUUUUNNNNNNNNNNNNK..",
    ".......KKKKKKKVVVVVNYLLLUUUUUUUNKKKKKKKKKKK...",
    ".............KVVVVVNYLLUUUUUULUNK.............",
    ".............KVVVVVNYLUUUUUUULUNK.............",
    ".............KVVVVVNYUUUUUUUULUNK.............",
    ".............KVVVVVNYUUUUUUUULUNK.............",
    ".............KVVVVVNYUUUUUUUULUNK.............",
    ".............KVVVVVNYUUUUUUUULUNK.............",
    ".............KVVVVVNYUUUUUUUULUNK.............",
    ".............KVVVVVNYUUUUUUUNLUNK.............",
    "..............KVVVVNYUUUUUUNNLUNK.............",
    "...............KVVVNYUUUUUNNNNUNK.............",
    "................KKVVNUUUUUUUUUNK..............",
    "..................KKVNNNNNNNNNK...............",
    "....................KKKKKKKKKK................"
  ] };
  const burst = { x: -29, y: -26, rows: [
    "..................KKKKKKKKKKK........................",
    ".................KLLLLLLLLLLLKK......................",
    "................KVVLLLLLLLLLLLLKK....................",
    "...............KVVNNNLLLLLLLLLLLLKK..................",
    "...............KVNNNNNNLzzzzzzzzzzzK.................",
    "...............KVNNNNNNzYYYYYYYYYYYzK................",
    "...............KVNNNNNzYWWWWWWLYYYYYzK...............",
    "...............KVNNNNNzYWWWWWWYYYYYYzK...............",
    "...............KVNNNNNzYLLLLLYYYYYYUzK...............",
    "...............KVNNNNNzYLLLLYYYYYYLUzK...............",
    "...............KVNNNNNzYLLLYYYYYYLLUzK...............",
    "...............KVNNNNNzYLLYYYYYYLLLUzK...............",
    "...............KVNNNNNzYLYYYYYYLLLLUzK...............",
    "...............KVNNNNNzYYYYYYYLLLLLUzK...............",
    "...............KVNNNNNzYYYYYYLLLLLLUzK...............",
    "...KKKKKKKKKKKKKVNNNNNzYYYYYLLLLLLLUzKKKKKKK.........",
    "..KVVVVVVVVVVVVVVNNNNNzYYYYLLLLLLLLUzLLLLLLLKK.......",
    ".KVVVVVVVVVVVVVVVVVNNNzYYYLLLLLLLLLUzLLLLLLLLLKK.....",
    "KVVVVVVVVVVVVVVVVVVVVNzYYLLLLLLLLLLUzLLLLLLLLLLLKK...",
    "KVVVVVVVVzzzzzzzzzzzzzzYLLLLLLLLLLLLNNNNNNNNNNNNNNK..",
    "KVVVVVVVzYYYYYYYYYYYYYYLLLLLLLLLLLLLYYYYYYYYYYYYYYNK.",
    "KVVVVVVzYWWLLLLLYYYYYYLLLLLLLLLLLLLLLLLLLUUUUUUUUUUNK",
    "KVVVVVVzYWWLLLLYYYYYYLLLLLLLLLLLLLLLLLLLUUUUUUUUUUUNK",
    "KVVVVVVzYWWLLLYYYYYYLLLLLLLLLLLLLLLLLLLUUUUUUUUUUUUNK",
    "KVVVVVVzYLLLLYYYYYYLLLLLLLLLLLLLLLLLLLUUUUUUUUUUUUUNK",
    "KVVVVVVzYLLLYYYYYYLLLLLLLLLLLLLLLLLLLUUUUUUUUUUUUUUNK",
    "KVVVVVVzYLLYYYYYYLLLLLLLLLLLLLLLLLLLUUUUUUUUUUUUUUUNK",
    "KVVVVVVzYLYYYYYYLLLLLLLLLLLLLLLLLLLUUUUUUUUUUUUUUNUNK",
    "KVVVVVVzYYYYYYYLLLLLLLLLLLLLLLLLLLUUUUUUUUUUUUUUNNUNK",
    ".KVVVVVzYYYYYYLLLLLLLLLLLLLLLLLLLUUUUUUUUUUUUUUNNNUNK",
    "..KVVVVzYYYYYLLLLLLLLLLLLLLLLLLLUUUUUUUUUUUUUUNNNNUNK",
    "...KVVVzYYYYLLLLLLLLLLLLLLLLLLLUUUUUUULLLLLLLLLLLNUNK",
    "....KKVVzYYUUUUUUUUUUULLLLLLLLUUUUUUUUUUUUUUUUUUUUNK.",
    "......KKVzzzzzzzzzzzzzNYLLLLLUUUUUUUNNNNNNNNNNNNNNK..",
    "........KKKKKKKKVVVVVVNYLLLLUUUUUUUUNKKKKKKKKKKKKK...",
    "...............KVVVVVVNYLLLUUUUUUULUNK...............",
    "...............KVVVVVVNYLLUUUUUUUULUNK...............",
    "...............KVVVVVVNYLUUUUUUUUULUNK...............",
    "...............KVVVVVVNYUUUUUUUUUULUNK...............",
    "...............KVVVVVVNYUUUUUUUUUULUNK...............",
    "...............KVVVVVVNYUUUUUUUUUULUNK...............",
    "...............KVVVVVVNYUUUUUUUUUULUNK...............",
    "...............KVVVVVVNYUUUUUUUUUULUNK...............",
    "...............KVVVVVVNYUUUUUUUUUNLUNK...............",
    "................KVVVVVNYUUUUUUUUNNLUNK...............",
    ".................KVVVVNYUUUUUUUNNNLUNK...............",
    "..................KVVVNYUUUUUUNNNNNUNK...............",
    "...................KKVVNUUUUUUUUUUUNK................",
    ".....................KKVNNNNNNNNNNNK.................",
    ".......................KKKKKKKKKKKK.................."
  ] };
  const spark = { x: -2, y: -2, rows: [
    "..U..",
    ".LYL.",
    "UYWWU",
    ".LYL.",
    "..U.."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 38, 1, 1);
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
    const t = frame % 40;
    const age = (t+12)%40;
    if (age<26) {
      const cross = age<3 ? seed : age<6 ? small : age<9 ? normal : age<12 ? burst : normal;
      each(cross,(x,y,c) => {
        const fade = (Math.floor((x+30)/3)*7+Math.floor((y+27)/3)*13)%8;
        if (age<19+fade) dot(x,y,age>=16 ? (c==="K"?"U":"W") : c);
      });
    }
    for (let i=0;i<8;i++) {
      const climb = (age+9*i)%40;
      const x = (i%2?25:-28)+Math.round(2*Math.cos(climb*Math.PI/10));
      const y = 27-Math.round(1.36*climb);
      if (climb>4 && climb<35) paint(spark,x,y);
      else disc("L",x,y,1);
    }
    if (age>=20) {
      const k = age-20;
      for (let i=0;i<13;i++) {
        const x = Math.round((6+k*.6)*Math.cos(2.4*i));
        const y = 3+Math.round(11*Math.sin(2.4*i)-k);
        if (y>-26 && k<14+i%6) star(x,y,k<12?2:1,i%2?"L":"W",i%2?"L":"W");
      }
    }
    return canvas;
  };
})();
return healburst_iso;
},
function(){
const download_iso = (() => {
  // ダウンロード　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 84;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", b: "#2a56ae", a: "#202e63",
    c: "#258ee8", V: "#154336", N: "#237942", U: "#4db349",
    L: "#adec55", d: "#64ceff", z: "#c9ffae", n: "#bcf4ff"
  };
  const tray = { x: -5, y: 33, rows: [
    "...................................................KKKKKK.......",
    "..............................................KKKKKadddddKK.....",
    ".............................................KdddddddddddddKK...",
    ".............................................KaddddddddddddddKK.",
    ".............................................KaaaddddddddddddddK",
    ".......KKKKKK................................KaaaaadaddddbbbbbaK",
    "KKKKKKKdddddaKKK.............................KaaaaaaadbbbdcccbaK",
    "KdddddddddddddaKKK...........................KaaaaaaadddddcccbaK",
    "KadddddddddddddddaK..........................KaaaaaaaddddccccbaK",
    "KaaaddddddddddccdaK..........................KaaaaaaadcccccccbaK",
    "KaaaaadannnnccccdaK.......................KKKKaaaaaaadcccccccbaK",
    "KaaaaaaannnnccccdaK..............KKKKKKKKKcccccaaaaaadcccccccbaK",
    "KaaaaaaacddcccccdaK......KKKKKKKKccccccccccccccccaaaadcccccccbaK",
    "KaaaaaaacddcccccdaKKKKKKKcccccccccccccccccccccccccaaadcccccccbaK",
    "KaaaaaaacddcccccdaccccccccccccccccccccccccccccccccccadccccccbbaK",
    "KaaaaaaabddcccccdaccccccccccccccccccccccccccccaaaaaaadccccccbbaK",
    "KaaaaaaabddcccccdaccccccccccccccccccaaaaaaaaaaddddddddcccccbbbaK",
    "KaaaaaaabddcccccdacccccccaaaaaaaaaaaddddddddddnnncccccccccbbbbaK",
    "KaaaaaaabddcccccdaaaaaaaadddddddddddnnnnnnnnnncccccccccccbbbbbaK",
    "KaaaaaaabcccccccdddddddddnnnnnnnnnnnccccccccccccccccccccbbbbbbaK",
    "KaaaaaaabcccccccccnnnnnnncccccccccccccccccccccccccccccbbbbbbbbaK",
    "KaaaaaaabcccccccccccccccccccccccccccccccccccccbbbbbbbbbbbbbbbbaK",
    "KaaaaaaabbccccccccccccccccccccccccccbbbbbbbbbbbbbbbbbbbbbbbbbaaK",
    "KaaaaaaabbbbcccccccccccccbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaK.",
    "KaaaaaaabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaaaK..",
    ".KaaaaaabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaaaaaaaaaaaaaK...",
    "..KaaaaabbbbbbbbbbbbbbbbbbbbbbbbbbbbaaaaaaaaaaaaaaaaaaaaaKKK....",
    "...KaaaaabbbbbbbbbbbbbbbbaaaaaaaaaaaaaaaaaaaaaKKKKKKKKKKK.......",
    "....KaaaaabbbbaaaaaaaaaaaaaaaaaaaaaaKKKKKKKKKK..................",
    ".....KKaaaaaaaaaaaaaaaaaaKKKKKKKKKKK............................",
    ".......KKaaaaaKKKKKKKKKKK.......................................",
    ".........KKKKK.................................................."
  ] };
  const arrow = { x: 4, y: 4, rows: [
    ".....................KKKKKKKKKK................",
    "............KKKKKKKKKnnnnnnnnnnKK..............",
    "...........KnnnnnnnnnnnnnnnnnnnnnKK............",
    "...........KaannnnnnnnnnnnbbbbbbbbbK...........",
    "...........KaaaanbbbbbbbbdddddddccbK...........",
    "...........KaaaaabdddddWWWndddddccbK...........",
    "...........KaaaaabnWWWWnnndddddcccbK...........",
    "...........KaaaaabnnnnnnnndddddcccbK...........",
    "...........KaaaaabnnnnnnnddddddcccbK...........",
    "...........KaaaaabnnnnnndddddddcccbK...........",
    "...........KaaaaabnnnnnnddddddccccbK...........",
    "...........KaaaaabdnnnndddddddccccbK...........",
    "...........KaaaaabdddddddddddcccccbK...........",
    "...........KaaaaabdndddddddddcccccbK...........",
    "...........KaaaaabdndddddddddcccccbK...........",
    "...........KaaaaabdndddddddddcccccbK...........",
    "...........KaaaaabdndddddddddcccccbKKKKKKK.....",
    "...........KaaaaabdndddddddddcccccbdddddddKK...",
    ".......KKKKKaaaaabdndddddddddcccccbdddddddddKK.",
    ".KKKKKKaddddddaaabdndddddddddcccccbdddddbbbbbbK",
    "KdddddddddddddddabdndddddddddcccccbbbbbbbbbbbK.",
    ".KadddddddddbbbbbbdndddddddddcccccccccccccbbK..",
    "..KaadbbbbbbbbccccdndddddddddccccccccccccbbK...",
    "...KaaabbcccdddddnnndddddddddcccccccccccbbK....",
    "....KaaabbbccnnnnddddddddddddccccccccccbbK.....",
    ".....KaaabbbcccddddddddddddddccccccccccbbK.....",
    "......KKaabbbcccddddddddddddccccccccccbbK......",
    "........KaabbbcccddddddddddccccccccccbbK.......",
    ".........KaaabbccccdddddddccccccccccbbK........",
    "..........KaaabbccccddddcccccccccccbbK.........",
    "...........KaaabbcccccdcccccccccccbbK..........",
    "............KaaabbcccccccccccccccbbK...........",
    ".............KaaabbbccccccccccccbbK............",
    "..............KaaabbbccccccccccbbK.............",
    "...............KaaabbbccccccccbbK..............",
    "................KKaabbbcccccccbbK..............",
    "..................KaabbbcccccbbK...............",
    "...................KaaabbcccbbK................",
    "....................KaaabbcbbK.................",
    ".....................KKaabbbK..................",
    ".......................KKabK...................",
    ".........................KK...................."
  ] };
  const check = { x: 0, y: 1, rows: [
    ".........................................KK..............",
    "........................................KzzKK............",
    ".......................................KUUzzzKK..........",
    "......................................KUUUUzzzNK.........",
    ".....................................KUUUUUUzNzUKK.......",
    "....................................KUUUUUUUNzULUNK......",
    "...................................KUUUUUUUNzULLLLNK.....",
    "...................................KUUUUUUNzULLLLLLNKK...",
    "..................................KUUUUUUNzULLLLLLUUNNK..",
    ".................................KUUUUUUUzUWLLLLLUUUUNNK.",
    "................................KUUUUUUUNzWLLLLLUUUUUUNNK",
    "...............................KUUUUUUUNzWLLLLLUUUUUUNNK.",
    "..............................KUUUUUUUNzWLLLLLUUUUUUNNK..",
    ".............................KUUUUUUUNzWLLLLLUUUUUUNNK...",
    ".........KK.................KUUUUUUUNzWLLLLLLUUUUUNNK....",
    "........KLLKK..............KUUUUUUUNzWLLLLLLUUUUUNNK.....",
    ".......KLLLLLKK...........KUUUUUUUNzLWLLLLLUUUUUNNK......",
    "......KLLLLLLLNK.........KUUUUUUUNzUWLLLLLUUUUUNNK.......",
    ".....KLLLLLLLNzNK.......KUUUUUUUNzUWLLLLLUUUUUNNNK.......",
    "....KLLLLLLLNzWzNK......KUUUUUUNzUWLLLLLUUUUUNNNK........",
    "...KLLLLLLLNzWLWzNK....KUUUUUUNzUWLLLLLUUUUUNNNK.........",
    "..KLLLLLLLNzWLLLWzNK..KUUUUUUUzUWLLLLLUUUUUNNNK..........",
    ".KLLLLLLLNzWLLLLLWzNKKUUUUUUUNzWLLLLLUUUUUNNNK...........",
    "KLLLLLLLNzWLLLLLLLWzNUUUUUUUNzWLLLLLUUUUUNNNK............",
    ".KVLLLLNzLLLLLLLLLLWzNUUUUUNzLLLLLLUUUUUNNNK.............",
    "..KVVLNNNULLLLLLLLLLWzNUUUNzLLLLLLUUUUUUNNK..............",
    "...KVVVNNNUULLLLLLLLLWzNUNzLLLLLLUUUUUUNNK...............",
    "....KVVVNNNUULLLLLLLLLLzNzLLLLLLUUUUUUNNK................",
    ".....KVVVNNNUULLLLLLLLLLzLLLLLLLUUUUUNNK.................",
    "......KVVVNNNUUULLLLLLLLLLLLLLLUUUUUNNK..................",
    ".......KVVVNNNUUULLLLLLLLLLLLLUUUUUNNK...................",
    "........KVVVNNNUUULLLLLLLLLLLUUUUUNNK....................",
    "........KVVVVNNNUUUULLLLLLLLUUUUUNNK.....................",
    ".........KVVVVNNNUUUULLLLLLUUUUUNNK......................",
    "..........KVVVNNNNUUUULLLLUUUUUNNNK......................",
    "...........KVVVNNNNUUUUULUUUUUNNNK.......................",
    "............KVVVNNNNUUUUUUUUUNNNK........................",
    ".............KVVVNNNNUUUUUUUNNNK.........................",
    "..............KVVVNNNNUUUUUNNNK..........................",
    "...............KVVVNNNNUUUNNNK...........................",
    "................KKVVNNNNUNNNK............................",
    "..................KKVNNNNNNK.............................",
    "....................KKVNNNK..............................",
    "......................KKKK..............................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 9, 1, 1);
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
    const drop = [0,0,0,0,0,1,2,3,4,5,6,5,4,3,3,3][t] || 0;
    const bounce = [1,2,3,2,1][t-8] || 0;
    paint(tray,0,bounce-2);
    if (t<16 || t>=44) paint(arrow,-2,drop-4);
    else {
      const spring = [3,1,-1,-2,-1][t-16] || 0;
      paint(check,0,spring);
      if (t>18 && t<26) star(47,7,4-Math.abs(t-22),"W");
    }
    return canvas;
  };
})();
return download_iso;
}
]);
