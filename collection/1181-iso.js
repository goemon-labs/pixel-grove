window.pixelBatch("1181-iso",[
function(){
const recorder_iso = (() => {
  // リコーダー　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#261a2c", D: "#382132", B: "#8d6658", S: "#c29472",
    A: "#e9c696", C: "#ffe6b2", W: "#fffbe0", H: "#653d38",
    F: "#fff2ce", I: "#ffd793"
  };
  const pipe = { x: -3, y: -2, rows: [
    ".......................................................W.....",
    "......................................................BWW....",
    "......................................................WBWW...",
    ".....................................................WWWBWC..",
    ".................................................HHWWWWWWBCC.",
    ".............................................HHHWWWWWWWWWCBCC",
    "............................................HHWWWWWWWWWWCCCBC",
    "...........................................HHWWWWWWWWWWWCCCCS",
    "..........................................HHWWWWBWWWWWWCCCCCS",
    ".........................................HWWWWWBDBWWWCCCCCCCS",
    "........................................HWWWWWBDDDBCCCCCCCCCH",
    ".......................................HWWWWWBDDDDDBCCCCCCCSH",
    "......................................HWWWWWBDDDDDDDBCCCCCCSH",
    "......................................HHWWWWWIDDDDDDDBCCCCSSH",
    ".................................II....HCWWWWWIDDDDDDDBCCSSSH",
    ".................................SWII.BHHCWWWCCIBDDDDBCCSSSH.",
    ".................................SIWIIWHHCCWCCCCIBDBBBCSSSH..",
    ".................................HSIWWIIHHCCCCCCCIBBBCSSSH...",
    "..................................HSIIWIIHCCCCCCCCIBCSSSH....",
    "..................................HSSIIIIIHCCCCCCCCCSSSHH....",
    ".................................BWHSSIIIIICCCCCCCCSSSHH.....",
    "................................BWWWHSSIIIIICCCCSSSSSHH......",
    "...............................BWWWWWHSSIIIIISSSSSSSHH.......",
    "..............................BWWWWWWWHSSIIIIIHHHHHHH........",
    ".............................BWWWWBDWCCHHSSIIIIH.............",
    "............................BWWWWWDDCCCAHHSSIII..............",
    "...........................BWWWWWWSCCCASSHHSSSII.............",
    "..........................BWWWWBDWCCCASSBBBHHSSS.............",
    ".........................BWWWWWDDCCCASSBBBHHHHHH.............",
    "........................BWWWWWWSCCCASSBBBHH..................",
    ".......................BWWWWBDWCCCASSBBBHH...................",
    "......................BWWWWWDDCCCASSBBBHH....................",
    ".....................BWWWWWWSCCCASSBBBHH.....................",
    "....................BWWWWBDWCCCASSBBBHH......................",
    "...................BWWWWWDDCCCASSBBBHH.......................",
    "..................BWWWWWWSCCCASSBBBHH........................",
    ".................BWWWWBDWCCCASSBBBHH.........................",
    "................BWDWWWDDCCCASSBBBHH..........................",
    "...............BWDBWWWSCCCASSBBBHH...........................",
    "..............BWWWWBDWCCCASSBBBHH............................",
    ".......II....BWDWWWDDCCCASSBBBHH.............................",
    ".......SWII.BWDBWWWSCCCASSBBBHH..............................",
    ".......SIWIIWWWWBDWCCCASSBBBHH...............................",
    ".......HSIWWIIWWDDCCCASSBBBHH................................",
    "..CCCCCCHSIIWIIWSCCCASSBBBHH.................................",
    ".CCCCCCCHSSIIIIICCCASSBBBHH..................................",
    ".CCCCCCCCHSSIIIIICASSBBBHH...................................",
    ".CBBCCCCCCHSSIIIIISSBBBHH....................................",
    "AAAAABBCCCCHSSIIIIIBBBHH.....................................",
    "AWWAAAABBCCCHSSIIIIIBHH......................................",
    "AAAWWWAABBCCCHHSSIIIIH.......................................",
    "AADDDHWWAABCCCHHSSIII........................................",
    ".AADDDHHWAABBCCHHSSSII.......................................",
    ".AADDDDDHWWABBCCCHHSSS.......................................",
    "..AADDDDDHHWABBCCCHHHH.......................................",
    "...AADDDDDHHAABCCC...........................................",
    "....AAADDDHHAABBCC...........................................",
    ".....AAADDDHHAABCC...........................................",
    ".......AAAHHAAABBS...........................................",
    "........AAAAAAABB............................................",
    "..........AAAAABB............................................",
    ".............BB.............................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 12, 1, 1);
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
    const lean=Math.sin(t*Math.PI/30);
    const shift=y=>Math.round((54-y)*.045*lean);
    for(const edge of [true,false])each(pipe,(x,y,c)=>{
      if(edge)disc("K",x+shift(y),y,1);
      else dot(x+shift(y),y,c);
    });
    const y=42-Math.floor(t/2);
    if(y>18){
      const x=49-y+shift(y);
      line("F",x,y,x+2,y);
      line("C",x+1,y-1,x+3,y-1);
    }
    return canvas;
  };
})();
return recorder_iso;
},
function(){
const snaredrum_iso = (() => {
  // スネアドラム　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9", R: "#fa2c38",
    E: "#cb152e", M: "#84162d", P: "#ff7966"
  };
  const drum = { x: -31, y: -16, rows: [
    "........................KKKKKKKKKKKKKKK........................",
    "..................KKKKKKCCCCCCCCCCCCCCCKKKKKK..................",
    "..............KKKKCCCCCCCCCCCCCCCCCCCCCCCCCCCKKKK..............",
    "............KKCCCCCCCBBBBBBBBBBBBBBBBBBBBBCCCCCCCKK............",
    ".........KKKCCCCCBBBBBBBBBBBSSSSSSSBBBBBBBBBBBCCCCCKKK.........",
    "........KCCCCCBBBBBBSSSSSSSSSSSSSSSSSSSSSSSBBBBBBCCCCCK........",
    "......KKCCCBBBBBSSSSSAAAAAAAAAAAAAAAAAAAAASSSSSBBBBBCCCKK......",
    ".....KCCCBBBBSSSSAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSSSBBBBCCCK.....",
    "....KCCCBBBSSSAAAAAAAWWWWWWWWWWWWWWWCCCCCAAAAAAAASSSBBBCCCK....",
    "...KCCBBBSSAAAAAWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCAAAAAASSBBBCCK...",
    "..KCCBBSSAAAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCAAAASSBBCCK..",
    ".KCCBBSSAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCAAASSBBCCK.",
    ".KCCBSSAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCAASSBCCK.",
    "KCCBBSAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCAASBBCCK",
    "KCCBSAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCASBCCK",
    "KCCBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCAABCCK",
    "KCCBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCABCCK",
    "KCCBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCABCCK",
    "KAWCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCAK",
    "KBCWAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCACCBK",
    "KCACWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCACK",
    "KBCAWCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCACBK",
    "KBBBAWCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCABBBK",
    "KBBCSAWWCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCABCBBK",
    ".KBBCCAAWWCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCWWCAACCBBK.",
    ".KMBSSCAACWWWCCCWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCWWCCAACBBBMK.",
    ".KMBSSSCCAAACWWCCCCCCWWWWWWWWWWWWWWWCCCCCCCCCCCCWWCAAACCBBBBMK.",
    ".KMMBBSAACCAAACWWWCCCCCCCCCCCCCCCCCCCCCCCCCCCCWWCAAACCAABBBMMK.",
    ".KMMMMBAAAACCCAAAAWWCACCCCCCCCCCCCCCCCCCCACCCAAAACCCAAAABMMMMK.",
    ".KMMMEMBBAACCCCCCAAAAAAACCCCCCCCCCCCCCCAAAAAAACCCSSSAABBMEMMMK.",
    ".KMMMEEMDBBCCCWWWCCCCCAAAAAAAAAAAAAAAAAAACCCCCCCCSSSBBDMEEMMMK.",
    ".KMMMEEEMMDBBBWWWAAACCCCCCCCCCCCCCCCCCCCCSSAAACCCBBBDMMEEEMMMK.",
    ".KMMMEEEEEMEDDBBBAAACCCSSSSAAAAAACCCBBBBSSSAAABBBDDEMEEEEEMMMK.",
    ".KMMMEEEEERREEDDDBBBBBCSSSSAAAAAACCCBBBBSBBBBBDDDEERREEEEEMMMK.",
    "KCMMMEEEEERRRPEEEEDDDDBBBBBBBBBBBBBBBBBBBDDDDEEEERRRREEEEEMMMCK",
    "KCMMMEEEEERRRPPPPPEEEEDDDDDDDDDDDDDDDDDDDEEEERRRRRRRREEEEEMMMCK",
    "KCMMMEEEEERRRPPPPPRRRREEEEEEEEEEEEEEEEEEEEEEERRRRRRRREEEEEMMMCK",
    "KCMMMEEEEERRRPPPPPRRRRRRRRPPPPPRRRRRRRREEEEEERRRRRRRREEEEEMMMCK",
    "KCBMMEEEEERRRPPPPPRRRRRRRRPPPPPRRRRRRRREEEEEERRRRRRRREEEEEMMBCK",
    "KCCMMEEEEERRRPPPPPRRRRRRRRPPPPPRRRRRRRREEEEEERRRRRRRREEEEEMMCCK",
    "KCCBMEEEEERRRPPPPPRRRRRRRRPPPPPRRRRRRRREEEEEERRRRRRRREEEEEMBCCK",
    "KBCCBMEEEERRRPPPPPRRRRRRRRPPPPPRRRRRRRREEEEEERRRRRRRREEEEMBCCBK",
    "KBBCCBMEEERRRPPPPPRRRRRRRRPPPPPRRRRRRRREEEEEERRRRRRRREEEMBCCBBK",
    "KBBCCCBMEERRRPPPPPRRRRRRRRPPPPPRRRRRRRREEEEEERRRRRRRREEMBCCCBBK",
    "KDBBCCCBMMRRRPPPPPRRRRRRRRPPPPPRRRRRRRREEEEEERRRRRRRRMMBCCCBBDK",
    ".KDBSSCCBBMERPPPPPRRRRRRRRPPPPPRRRRRRRREEEEEERRRRRREMBBCCBBBDK.",
    "..KBSSSCCCBBEEPPPPRRRRRRRRPPPPPRRRRRRRREEEEEERRRREEBBCCCBBBBK..",
    "..KDBBSAACCCBBEEEERRRRRRRRPPPPPRRRRRRRREEEEEEEEEEBBCCCAABBBDK..",
    "...KDDBAAAACCCBBBBEEEERRRRPPPPPRRRRRRRREEEEEEBBBBCCCAAAABDDK...",
    "....KKDBBAACCCCCCCBBBBEEEEEEEEEEEEEEEEEEEBBBBCCCCSSSAABBDKK....",
    "......KDDBBCCCWWWCCCCCBBBBBBBBBBBBBBBBBBBCCCCCCCCSSSBBDDK......",
    ".......KKDDBBBWWWAAACCCCCCCCCCCCCCCCCCCCCSSAAACCCBBBDDKK.......",
    ".........KKDDDBBBAAACCCSSSSAAAAAACCCBBBBSSSAAABBBDDDKK.........",
    "...........KKKDDDBBBBBCSSSSAAAAAACCCBBBBSBBBBBDDDKKK...........",
    "..............KKKDDDDDBBBBBBBBBBBBBBBBBBBDDDDDKKK..............",
    ".................KKKKKDDDDDDDDDDDDDDDDDDDKKKKK.................",
    "......................KKKKKKKKKKKKKKKKKKK......................"
  ] };
  const lug = { x: -3, y: -1, rows: [
    ".KKKKKK.",
    "KWWWWSSK",
    "KSSSSSSK",
    ".KBWCBK.",
    ".KBWCBK.",
    ".KBWCBK.",
    "KCWWCCSK",
    "KCWWCCSK",
    "KBWWAASK",
    "KBWWAASK",
    "KBAAAASK",
    "KBSSSSSK",
    "KBSSSSSK",
    "KBBBBBBK",
    ".KBWCBK.",
    ".KBWCBK.",
    ".KBWCBK.",
    "KCCCCSSK",
    "KSSSSSSK",
    ".KKKKKK."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 27, 1, 1);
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
    paint(drum);
    for(const [x,y] of [[-28,9],[-17,16],[0,18],[17,16],[27,9]])paint(lug,x,y);
    const strike=t<10?t-2:t-13;
    if(strike>=0&&strike<9){
      const size=4+strike*2;
      const depth=strike<3?2:0;
      for(let x=-size;x<=size;x++){
        const curve=Math.sqrt(1-(x/size)**2);
        const dy=Math.round(curve*size*.34);
        dot(x,1-dy,strike<5?"A":"C");
        dot(x,1+dy,"C");
        if(depth&&dy)dot(x,1+depth,"A");
      }
    }
    return canvas;
  };
})();
return snaredrum_iso;
},
function(){
const harmonica_iso = (() => {
  // ハーモニカ　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9", H: "#703422",
    T: "#e99147", I: "#ffc779"
  };
  const body = { x: 0, y: 0, rows: [
    "............AAA................................................",
    "..........AAAAAAA..............................................",
    "........CCAAAAAAAAA............................................",
    "......CCWWCCAAAAAAAAA..........................................",
    "....CCWWWSBWCCAAAAAAAAA........................................",
    "..CCCCCCSDBSWWCCAAAAAAAAA......................................",
    "WWCCCCCCCWWWWWWWCCAAAAAAAAA....................................",
    "AAWWCCCCCCCCWWWWWWCCAAAAAAAAA..................................",
    "ACCAWWCCCCCCCCWWWWWWCCAAAAAAAAA................................",
    "AAACCAWWCCCCCCCCWWWWWWCCAAAAAAAAA..............................",
    "AAAAACCAWWCCCCCCCCWWWWWWCCAAAAAAAAA............................",
    "SSAAAAACCAWWCCCCCCCCWWWWWWCCAAAAAAAAA..........................",
    "DDSSAAAAACCAWWCCCCCCCCWWWWWWCCAAAAAAAAA........................",
    "BBDDSSAAAAACCAWWCCCCCCCCWWWWWWCCAAAAAAAAA......................",
    "IHBBDDSSAAAAACCAWWCCCCCCCCWWWWWWCCAAAAAAAAA....................",
    "IHKKBBDDSSAAAAACCAWWCCCCCCCCWWWWWWCCAAAAAAAAA..................",
    "IHKKKIBBDDSSAAAAACCAWWCCCCCCCCWWWWWWCCAAAAAAAAA................",
    "IHKKKIHKBBDDSSAAAAACCAWWCCCCCCCCWWWWWWCCAAAAAAAAA..............",
    "IHKKKIHKKKBBDDSSAAAAACCAWWCCCCCCCCWWWWWWCCAAAAAAAAA............",
    "TTBBKIHKKKIHBBDDSSAAAAACCAWWCCCCCCCCWWWWWWCCAAAAAAAAA..........",
    "BBTTBIHKKKIHKKBBDDSSAAAAACCAWWCCCCCCCCWWWWWWCCAAAAAAAAA........",
    "BBBSTTHBKKIHKKKIBBDDSSAAAAACCAWWCCCCCCCCWWWWWWCCAAAAAAAAA......",
    "BBBASSTTBBIHKKKIHKBBDDSSAAAAACCAWWCCCCCCCCWWWWWWCCAAAAAAAAA....",
    "BBBCAASSTTIHKKKIHKKKBBDDSSAAAAACCAWWCCCCCCCCWWWWWWCCAAAAAAAAA..",
    "BBBSCCAASSTTBBKIHKKKIHBBDDSSAAAAACCAWWCCCCCCCCWWWWSBCCAAAAAAAWA",
    "DDBBSSCCAASSTTBIHKKKIHKKBBDDSSAAAAACCAWWCCCCCCCCWSDBSWCCAAAWWAS",
    "..DDBBSSCCAASSTTHBKKIHKKKIBBDDSSAAAAACCAWWCCCCCCCCWWWWWWCWWABSS",
    "....DDBBSSCCAASSTTBBIHKKKIHKBBDDSSAAAAACCAWWCCCCCCCCWWWWWABBDSS",
    "......DDBBSSCCAASSTTIHKKKIHKKKBBDDSSAAAAACCAWWCCCCCCCWWABBDDSSS",
    "........DDBBSSCCAASSTTBBKIHKKKIHBBDDSSAAAAACCAWWCCCWWCBBDDSSSSD",
    "..........DDBBSSCCAASSTTBIHKKKIHKKBBDDSSAAAAACCAWWWCBBDDSSSSDDB",
    "............DDBBSSCCAASSTTHBKKIHKKKIBBDDSSAAAAACCASBSDSSSSDDBBH",
    "..............DDBBSSCCAASSTTBBIHKKKIHKBBDDSSAAAAAASSSSSSDDBBHHH",
    "................DDBBSSCCAASSTTIHKKKIHKKKBBDDSSAAAASSSSDDBBHHHBH",
    "..................DDBBSSCCAASSTTBBKIHKKKIHBBDDSSAASSDDBBHHHBBHH",
    "....................DDBBSSCCAASSTTBIHKKKIHKKBBDDSSDDBBHHHBBHHHH",
    "......................DDBBSSCCAASSTTHBKKIHKKKIBBDDBBHHHBBHHHHHH",
    "........................DDBBSSCCAASSTTBBIHKKKIHKBBHHHBBHHHHAHHC",
    "..........................DDBBSSCCAASSTTIHKKKIHKITHBBHHHHAAHCCS",
    "............................DDBBSSCCAASSTTBBKIHKITBHHHHAAHCCSSS",
    "..............................DDBBSSCCAASSTTBIHKITHHHAAHCCSSSSS",
    "................................DDBBSSCCAASSTTHBITHHHHCCSSSSSSS",
    "..................................DDBBSSCCAASSTTITHHCCSSSSSSSSD",
    "....................................DDBBSSCCAABBTTCCSSSSSSSSDDD",
    "......................................DDBBSSCCBBBCSSSSSSSSDDD..",
    "........................................DDBBSSBBBSSSSSSSDDD....",
    "..........................................DDBBBBBSSSSSDDD......",
    "............................................DDBBBSSSDDD........",
    "..............................................DDBSDDD..........",
    "................................................DDD............"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 16, 1, 1);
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
    const t = frame % 56;
    const phase=Math.sin(t*Math.PI/28);
    const shine=t*2%112-12;
    for(const edge of [true,false])each(body,(x,y,c)=>{
      const offset=Math.round((Math.floor((x+1)/2)*2-32)*.075*phase);
      const distance=.9*(x+y)-shine;
      const bright="SAC".includes(c)&&distance>=0&&distance<5;
      if(edge)disc("K",x,y+offset,1);
      else dot(x,y+offset,bright?"W":c);
    });
    return canvas;
  };
})();
return harmonica_iso;
},
function(){
const triangle_iso = (() => {
  // トライアングル　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9"
  };
  const metal = { x: -1, y: -2, rows: [
    "..........................AAAABB............................",
    "........................AACCCCAABB..........................",
    ".......................ACCCCCCCCABB.........................",
    "......................ACCCWWWWCCCABB........................",
    ".....................ACCWWCCCCCCCASBD.......................",
    "....................SACWCCAAAACCCCABB.......................",
    "....................ACWCCASSSACCWCCABB......................",
    "...................SACWCCASSSSACCWCASBD.....................",
    "...................ACWCCASSBDSSACWCCABB.....................",
    "..................ACCWCCASBBDDSACCWCASBD....................",
    ".................SACWCCASSBDDDSSACWCCABB....................",
    ".................ACCCCASSBBD..DSACCWCASBD...................",
    "................ACCCCCASBBDD..DSSACWCCABB...................",
    "...............SACCCCASSBDD....DSACCWCASBD..................",
    "...............ACCCCASSBBD.....DSSCCWCCABB..................",
    "..............SACCCCASBBDD......DSACCWCASBD.................",
    "..............ACCCCASSBDD.......DSSCCWCCABB.................",
    ".............ACCCCCASBBD.........DSACCWCASBD................",
    "............SACCCCASSBDD.........DSSCCWCCABB................",
    "............ACCCCASSBBD...........DSACCWCASBD...............",
    "...........ACCCCCASBBDD...........DSSCCWCCABB...............",
    "..........SACCCCASSBDD.............DSACCWCASBD..............",
    "..........ACWCCASSBBD..............DSSCCCCCABB..............",
    ".........SAWCCCASBBDD...............DSACCCCASBD.............",
    ".........ACWCCASSBDD................DSSCCCCCABB.............",
    "........ACWCCCASBBD..................DSACCCCASBD............",
    ".......SAWCCCASSBDD..................DSSACCCCABB............",
    ".......ACWCCASSBBD....................DSACCCCCABB...........",
    "......ACWCCCASBBDD....................DSSACCCCASBD..........",
    ".....SACWCCASSBDD......................DSSACCCCABB..........",
    ".....ACWCCASSBBD.......................DDSACCCCASBD.........",
    "....SAWCCCASBBDD........................DSSACCCCABB.........",
    "....ACWCCASSBDD..........................DSACCWCASBD........",
    "...ACWCCCASBBD...........................DSSACCWCABB........",
    "..SAWCCCASSBDD............................DSACCWCASBD.......",
    "..ACWCCASSBBD.............................DSSACCWCABB.......",
    ".SAWCCCASBBDD..............................DSACCWCASBD......",
    ".ACCCCASSBDD...............................DASACCWCABB......",
    "SACCCCASBBD.................................DAACCWCASBD.....",
    "SACCCASSBDD.................................DASACCWCABB.....",
    "SACCCCABBD...................................DAACCWCASBD....",
    "SACCCCAABB...................................DASACCWCABB....",
    "SSACCCCCAABB..................................DAACCWCASBD...",
    "DSACWWCCCCAAABB...............................DASACCWCABB...",
    "DSSACCWWWCCCCAAABB.............................DAACCCCASBD..",
    ".DSSAACCCWWWWCCCAAABB..........................DASACCCCABB..",
    ".DDSSSAACCCCCWWCCCCAAABB........................DAACCCCASBD.",
    "..DDSSSSAAACCCCCCCCCCCAABB......................DASACCCDDDD.",
    "...DDDSSSSSAAACCCCCCCCCCAAABB....................DAACDDSSADD",
    "....DDDDSSSBBSAAACCCCCCCCCCAAABB.................DASDSSAASSD",
    "......DDDDDSSBBBSAAACCCCCCCCCCAAABB...............DDDAASSSDD",
    "........DDDDDDSSBBBSAACCCCCCCCCCCAAABB............DDSSSSSSDD",
    "...........DDDDDDSSBBBAAACCCCCCCCCCCAAAAS..........DDSSSDDDD",
    "..............DDDDDDSSBBBAAACCCCCCCCAAAAAD..........DDDDDDD.",
    ".................DDDDDSSSBBBAAACCCCSAAAAAS...........DDDDD..",
    "....................DDDDDSSSBBBAAACSAAAAAS..................",
    "......................DDDDDDSSSBBBASSAAASS..................",
    ".........................DDDDDDSSSBDSSSSSD..................",
    "............................DDDDDDSDSSSSDD..................",
    "...............................DDDDDDDDDD...................",
    "..................................DDDDDD...................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 12, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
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
    const ring=pulse(t,2,4,7,28);
    const shake=Math.sin(t*Math.PI*.75)*ring;
    for(const edge of [true,false])each(metal,(x,y,c)=>{
      const u=x+Math.round(y*.037*shake);
      if(edge)disc("K",u,y,1);
      else dot(u,y,c);
    });
    if(ring>.2){
      const x=7+t%11*2;
      const y=40+Math.round(x/3);
      const dx=Math.round(y*.037*shake);
      line("W",x+dx,y,x+dx+3,y+1);
    }
    return canvas;
  };
})();
return triangle_iso;
},
function(){
const musicnote_iso = (() => {
  // 音符　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", C: "#dbf1ff", W: "#fffef9", b: "#1957b7",
    a: "#183783", c: "#128fea", d: "#48d4fc", n: "#9afaff"
  };
  const eighth = { x: -2, y: -1, rows: [
    ".........................nn.......................",
    ".......................nnnnnn.....................",
    ".....................nnnnnnCcaa...................",
    "....................nnnnnnndCcba..................",
    "....................annnnnddCccb..................",
    "....................acWnnddddCcba.................",
    "....................acWddddddCccb.................",
    "....................ccWddddddcCccb................",
    "....................cbWdddddddCccb................",
    "....................cbWcdddddddCccb...............",
    "....................caWcdddddddCccb...............",
    "....................caWcddddddddCccba.............",
    "....................canccddddddddCCccb............",
    "....................canccddddddddddCccbb..........",
    "....................canccccdddddddddCcccba........",
    "....................cdnbcccccddddddddCCcccb.......",
    "....................cdnbbbcccccddddddddCCccbb.....",
    "....................cdnbbbbbcccccddddddddCCccb....",
    "....................cdnabbbbbbbbccccdddddddcccb...",
    "....................cdnaaaaabbbbbbbccccdddddccca..",
    "....................cdndcaaaaaaabbbbbbbccccddccb..",
    "....................cdndccbaaaaaaaabbbbbbccccccca.",
    "....................cdnddcbbbaaaaaaaabbbbbccccccba",
    "....................cdnddcbbbaa.aaaaaaaabbbbccccba",
    "....................cdnddcbbbaa....aaaaaaabbbcccba",
    "....................cdnddcbbbaa.......aaaaabbcccba",
    "....................cdnddcbbbaa.........aaabbbccba",
    "....................cdnddcbbbaa..........aaabbccba",
    "....................cdnddcbbbaa..........aaabbbbba",
    "....................cdnddcbbbaa...........aabbbbaa",
    "....................cdndccbbbaa...........aabbbba.",
    "....................cdndccbbbaa...........aabbbaa.",
    "....................cdndccbbbaa...........aabbba..",
    "..............cccccccccdccbbbaa...........aabbaa..",
    "...........cdddddddddccdccbbbaa...........aaaaa...",
    ".........cddddddddddddcdcccbbaa...........aaaa....",
    ".......cddddnnnnCCddddddccccbaa...................",
    "......dddnnnnnnCCnddddddccccbaa...................",
    ".....dddnWWWWnnnndddddddccccbaa...................",
    "....ddnnWWWWWnnnndddddddccccbaa...................",
    "...ddnnWWWWWnnnnddddddddccccbaa...................",
    "..cdnnWWWWWnnnnddddddddcccccbaa...................",
    ".cddnnWWWWnnnddddddddddcccccbaa...................",
    ".cdnnnnnnnnnddddddddddcccccbbaa...................",
    "cddnnnnnndddddddddddddcccccbbaa...................",
    "cddddddddddddddddddddccccccbaaa...................",
    "cdddddddddddddddddddccccccbbba....................",
    "cddddddddddddddddddccccccbbbba....................",
    "ccdddddddddddddddcccccccbbbbaa....................",
    "cccddddddddddddccccccccbbbbaa.....................",
    "acccdddddddddcccccccccbbbbaa......................",
    "abccccccccccccccccccbbbbbaaa......................",
    ".abcccccccccccccccbbbbbbaaa.......................",
    ".abbbccccccccccbbbbbbbbaaa........................",
    ".aabbbbbbbbbbbbbbbbbbaaaa.........................",
    "..aaabbbbbbbbbbbbbbaaaa...........................",
    "...aaaabbbbbbbbaaaaaaa............................",
    "....aaaaaaaaaaaaaaaa..............................",
    "......aaaaaaaaaaa................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 18, y + 14, 1, 1);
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
    const t = frame % 36;
    const beat=Math.max(0,1-((t%18-8)/6)**2);
    const rise=Math.round(beat*(t<18?4:2));
    const lag=Math.sin((t-3)*Math.PI/9);
    for(const edge of [true,false])each(eighth,(x,y,c)=>{
      const wave=Math.round((x<31?0:x<35?.68:x<39?1.4:2.35)*lag);
      if(edge)disc("K",x,y-rise+wave,1);
      else dot(x,y-rise+wave,c);
    });
    return canvas;
  };
})();
return musicnote_iso;
},
function(){
const capsule_iso = (() => {
  // カプセル薬　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9", R: "#ff2940",
    E: "#cc1234", M: "#8b1031", P: "#ff7f7c"
  };
  const pill = { x: -28, y: -27, rows: [
    ".....................................RRRRRRRRRE...........",
    "...................................RRRRRRRRRRRRRE.........",
    ".................................RRRRRRRRRRRRRRRREE.......",
    "................................RRRRRRRRRRRRRRRRRREE......",
    "...............................RRRRRRRRRRRRRRRRRRRREE.....",
    ".............................RRRRRRPPRRRRRRRRRRRRRREEE....",
    "............................RRRRRPPPPPRRRRRRRRRRRRRREEE...",
    "...........................RRRRRPPPPPPRRRRRRRRRRRRRREEE...",
    "..........................RRRRPPPPPPPPRRRRRRRRRRRRRREEEE..",
    ".........................RRRRPPPPPPPPPRRRRRRRRRRRRRREEEE..",
    "........................RRRRPPPPPPPPPRRRRRRRRRRRRRRREEEEM.",
    ".......................RRRPPPPPPPPPPRRRRRRRRRRRRRRRREEEEM.",
    "......................RRRPPPPPPPPPPRRRRRRRRRRRRRRRRREEEEM.",
    ".....................RRRPPPPPPPPPPRRRRRRRRRRRRRRRRREEEEEM.",
    "...................RRRRPPPPPPPPPPRRRRRRRRRRRRRRRRRREEEEEMM",
    "..................RRRPPPPPPPPPPPPRRRRRRRRRRRRRRRRRREEEEEMM",
    ".................RRRPPPPPPPPPPPPRRRRRRRRRRRRRRRRRREEEEEEMM",
    "................ERRPPPPPPPPPPPPRRRRRRRRRRRRRRRRRRREEEEEMM.",
    "................ARRRRPPPPPPPPPRRRRRRRRRRRRRRRRRRREEEEEEMM.",
    "...............WAAARRRRPPPPPPRRRRRRRRRRRRRRRRRRREEEEEEEMM.",
    "..............WWWWAAARRRPPPPRRRRRRRRRRRRRRRRRRREEEEEEEMMM.",
    ".............WWWWWWWAAARRRPRRRRRRRRRRRRRRRRRRREEEEEEEMMM..",
    "............WWWWWWWWWWAARRRRRRRRRRRRRRRRRRRRREEEEEEEEMMM..",
    "...........WWWWWWWWWWWWAAARRRRRRRRRRRRRRRRRREEEEEEEEMMM...",
    "..........WWWWWWWWWWWWWWWAARRRRRRRRRRRRRRRREEEEEEEEMMMM...",
    "........WWWWWWWWWWWWWWWWWWAAEERRRRRRRRRRRREEEEEEEEMMMM....",
    ".......WWWWWWWWWWWWWWWWWWWWAAEERRRRRRRRRREEEEEEEEMMMM.....",
    "......WWWWWWWWWWWWWWWWWWWWWWAAEERRRRRRRREEEEEEEEMMMM......",
    ".....WWWWWWWWWWWWWWWWWWWWWWWWAAEERRRRRREEEEEEEEMMMM.......",
    "....WWWWWWWWWWWWWWWWWWWWWWWWWWAEERRRRREEEEEEEEMMMM........",
    "...WWWWWWWWWWWWWWWWWWWWWWWWWWCAAEERRREEEEEEEEMMMM.........",
    "...WWWWWWWWWWWWWWWWWWWWWWWWWCCCASEEREEEEEEEMMMMM..........",
    "..WWWWWWWWWWWWWWWWWWWWWWWWWCCCCCSEEEEEEEEEMMMM............",
    ".WWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCSSMMEEEEEMMMM.............",
    ".WWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCASMMEEEEMMMM..............",
    ".WWWWWWWWWWWWWWWWWWWWWWWCCCCCCCAASBMEEEMMMM...............",
    ".WWWWWWWWWWWWWWWWWWWWWWCCCCCCCAAAABMMEMMMM................",
    "WWWWWWWWWWWWWWWWWWWWWWCCCCCCCAAAAABMMMMMM.................",
    "WWWWWWWWWWWWWWWWWWWWWCCCCCCCAAAAASBDMMMM..................",
    "WWWWWWWWWWWWWWWWWWWWCCCCCCCAAAAASSBDMMM...................",
    "CWWWWWWWWWWWWWWWWWWCCCCCCCAAAAASSBDDMM....................",
    "CWWWWWWWWWWWWWWWWWCCCCCCCAAAAASSBDD.......................",
    ".WWWWWWWWWWWWWWWWCCCCCCCAAAAASSBDD........................",
    ".CWWWWWWWWWWWWWWCCCCCCCAAAAASSBDD.........................",
    ".CCWWWWWWWWWWWWCCCCCCCAAAAASSBDD..........................",
    ".ACCCWWWWWWWWCCCCCCCCAAAAASBBDD...........................",
    "..CCCCCCCCCCCCCCCCCCAAAASSBBDD............................",
    "...CCCCCCCCCCCCCCCAAAAASSBBDD.............................",
    "...ACCCCCCCCCCCCCAAAAASSBBD...............................",
    "....AACCCCCCCCAAAAAAASSBBD................................",
    ".....AAAAAAAAAAAAAAASSBBD.................................",
    "......AAAAAAAAAAAASSBBDD..................................",
    "........SAAAAAASSSBBBD....................................",
    "..........BSSSSBBBDD......................................"
  ] };
  const glaze = { x: -22, y: -23, rows: [
    "..................................WWWWW",
    "................................WWWWWW.",
    "...............................WWWWW...",
    "..............................WWWWWW...",
    "............................WWWWWWW....",
    "...........................WWWWWWW.....",
    "..........................WWWWWWW......",
    ".........................WWWWWW........",
    ".........................WWWWW.........",
    "........................WWWWW..........",
    "........................WWW............",
    ".......................................",
    ".......................................",
    ".......................................",
    ".......................................",
    ".......................................",
    ".......................................",
    ".......................................",
    ".......................................",
    ".......................................",
    ".......................................",
    ".......................................",
    "..........C............................",
    "........CCC............................",
    "......CCCCC............................",
    ".....CCCCC.............................",
    "....CCCCC..............................",
    "...CCCCC...............................",
    "..CCCCC................................",
    ".CCCCC.................................",
    "CCCCC..................................",
    "CCC....................................",
    "CCC....................................",
    "CC....................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 38, y + 39, 1, 1);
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
    const roll=Math.sin(t*Math.PI/24);
    turn(pill,0,0,4.6*roll,0,0,true);
    turn(glaze,0,0,4.6*roll,Math.round(2*roll),Math.round(2*roll));
    return canvas;
  };
})();
return capsule_iso;
},
function(){
const bandage_iso = (() => {
  // 絆創膏　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321a2b", W: "#fffefd", O: "#e99463", H: "#9c4e3a",
    T: "#ffb67d", F: "#fff0cb", I: "#ffd39a", J: "#bf6d48"
  };
  const band = { x: -30, y: -18, rows: [
    "..........................................FFFFFFFFF..........",
    ".......................................FFFFIIIIIIIIFFF.......",
    ".....................................FFFIIIIIIIIIIIIIIFF.....",
    "....................................FFIIIIIIIIIIOJIIIIIIF....",
    "..................................FFFIIIIIIIIIIJHIIIIIIIIFF..",
    "................................FFFIIIIIIIIIIIIIFIIIIIIIIII..",
    "..............................FFFIIIIIIIIIIOJIIIIIIIIOJIIIIF.",
    "............................FFFIIIIIIIIIIIJHIIIIIIIIJHIIIIITF",
    "..........................FFFIIIIIIIIIOJIIIFIIIIOJIIIFIIITTTO",
    "........................FFFIIIIIIIIIIJHIIIIIIIIJHIIIIIITTTTTO",
    "......................FFFIIIIITIIIIIIIFIIIIIIIIIFIIIITTTTTTTO",
    "....................FFFIIIIITWWTTIIIIIIIIIIOJIIIIIITTOJTTTTTO",
    "..................FFFIIIIITWWFIWWTTIIIIIIIJHIIIIITTTJHTTTTTTO",
    "................FFFIIIIITWWFIIFIIWWWTIIIIIIFIIITOJTTTFTTTTTOO",
    "..............FFFIIIIITWWFIIIIIIIIIFWWTIIIIIITTJHTTTTTTTTTOOO",
    "............FFFIIIIITWWFIIIFIIIIIFIIIFFTTIITTTTTFTTTTTTTTTOOJ",
    "..........FFFIIIIIFWWFFIFIIIIIFIIIIIFIFFITFTTTTTTTTTTTTTOOOJ.",
    ".......FFFFIIIIIIIJFFIIFFIIIIIIIIIIIFFIIFFOTTTTTTTTTTTTOOOO..",
    ".....FFFIIIIIIIIIIHJTFFIIFFFIIIIIFFFIIFTOOHTTTTTTTTTTOOOOJJ..",
    "....FFIIIIIIIIIIIIHHHTTFFIIFFIFIFFIIFTTOHHHTTTTTTTTOOOOOJ....",
    "..FFFIIIIIIIIIIIIIIHHHHTTFFIIFFFIIFTTOHHHHTTTTTTTOOOOOJJ.....",
    "..FIIIIIIIIIOJIIIIIIIHHHHTTFFIIIFTTOHHHHTTTTTTTOOOOOJJ.......",
    ".FFIIIIIIIIJHIIIIIIIIIIHHHHTTFFTTOHHHHTTTTTTTOOOOOJJ.........",
    "FFIIIIIIIIIIFIIIIIIIIIIIIHHHHTTOHHHHTTTTTTTOOOOOJJ...........",
    "FIIIIIIOJIIIIIIIIOJIIIIIITTHHHHHHHTTTTTTTOOOOOJJ.............",
    "FIIIIIJHIIIIIIIIJHIIIIITTTTTTHHHTTTTTTTOOOOOJJ...............",
    "FIIIIIIFIIIIOJIIIFIIITOJTTTTTTTTTTTTTOOOOOJJ.................",
    "FIIIIIIIIIIJHIIIIIITTJHTTTTTTTTTTTTOOOOOJJ...................",
    "FIIIIIIIIIIIFIIIITTTTTFTTTTTTTTTTOOOOOJJ.....................",
    "FIIIIIIOJIIIIIITTOJTTTTTTTTTTTTOOOOOJJ.......................",
    "OOIIIIJHIIIIITTTJHTTTTTTTTTTTOOOOOJJ.........................",
    "JOIIIIIFIIITOJTTTFTTTTTTTTTOOOOOJJ...........................",
    ".JFOIIIIITTJHTTTTTTTTTTTTOOOOOJJ.............................",
    "..OOOIITTTTTFTTTTTTTTTTOOOOOJJ...............................",
    "..JJOOOTTTTTTTTTTTTTTOOOOOJJ.................................",
    "....JOOOOOTTTTTTTTOOOOOOJJ...................................",
    ".....JJOOOOOOOOOOOOOOOJJ.....................................",
    ".......JJJOOOOOOOOOJJJ.......................................",
    "..........JJJJJJJJJ.........................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 39, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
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
    const t = frame % 56;
    const lift=pulse(t,6,19,23,44);
    for(const edge of [true,false])each(band,(x,y,c)=>{
      const rise=Math.round(lift*(Math.max(0,x-2)/28)**2*6);
      if(edge)disc("K",x,y-rise,1);
      else dot(x,y-rise,c);
    });
    return canvas;
  };
})();
return bandage_iso;
},
function(){
const syringe_iso = (() => {
  // 注射器　54コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", D: "#35314b", B: "#4a537e", S: "#6888b9",
    A: "#99bce6", C: "#dbf1ff", W: "#fffef9", c: "#128fea",
    d: "#48d4fc", n: "#9afaff"
  };
  const needle = { x: 32, y: -3, rows: [
    "...........................KK.",
    "..........................KCBK",
    ".........................KCBSK",
    "........................KCBSK.",
    ".......................KCBSK..",
    "......................KCBSK...",
    ".....................KCBSK....",
    "....................KCBSK.....",
    "...................KCBSK......",
    "...........KKKKKKKKCBSK.......",
    "..........KWAAASSSCBSK........",
    ".........KKAWAAAASSSK.........",
    "........KBKBAWWAASSK..........",
    "......KKBdBKBAAWAASBK.........",
    ".....KBddndBBBAAAAAK..........",
    "....KBddndddBBBAAAAAK.........",
    "..KKBdnndddddBBBAAAAK.........",
    ".KBddnddddddddBBBBBBK.........",
    "KBdddddddddddccBKKBK..........",
    ".KBdddddddddccccBKK...........",
    "..KBdddddddccccccBK...........",
    "..KBdddddcccccccBK............",
    "...KBdddcccccccBK.............",
    "....KBdcccccccBK..............",
    ".....KBcccccBBK...............",
    "......KBcccBBK................",
    "......KBBcBBK.................",
    ".......KBBBK..................",
    "........KBK...................",
    ".........K...................."
  ] };
  const barrel = { x: 8, y: 10, rows: [
    "........................KK................",
    "......................KKBBKKK.............",
    ".....................KBBBSSSAKK...........",
    "....................KBBBSSSAAACK..........",
    "...................KBBBSSSAAACCCKK........",
    "..................KBBBSSSAAACCCWWWK.......",
    ".................KBBBSSSAAACCCWWWWWK......",
    "................KBBBSSSAAACCCWWWWWWWK.....",
    "...............KBBBSSSAAACCCWWWWWWWWCK....",
    "..............KBBBSSSAAACCCWWWWWWWWCCCK...",
    ".............KBBBSSSAAACCCWWWWWWWWCCCCAK..",
    "............KBBBSSSAAACCCWWWWWWWWCCCCAAK..",
    "...........KBBBSSSAAACCCWWWWWWWWCCCCAAASK.",
    "..........KBBBSSSAAACCCWWWWWWWWCCCCAAASSK.",
    ".........KBBBSSSAAACCCWWWWWWWWCCCCAAASSSBK",
    "........KBBBSSSAAACCCWWWWWWWWCCCCAAASSSBBK",
    ".......KBBBSSSAAACCCWWWWWWWWCCCCAAASSSBBBK",
    "......KBBBSSSAAACCCWWWWWWWWCCCCAAASSSBBBK.",
    ".....KBBBSSSAAACCCWWWWWWWWCCCCAAASSSBBBK..",
    "....KBBBSSSAAACCCWWWWWWWWCCCCAAASSSBBBK...",
    "...KBBBSSSAAACCCWWWWWWWWCCCCAAASSSBBBK....",
    "..KBBBSSSAAACCCWWWWWWWWCCCCAAASSSBBBK.....",
    ".KAAAAASAAACCCWWWWWWWWCCCCAAASSSBBBK......",
    "KBAACCCAAACCCWWWWWWWWCCCCAAASSSBBBK.......",
    "KBACCCCCCAACWWWWWWWWCCCCAAASSSBBBK........",
    "KBACCCCCCCAAWWWWWWWCCCCAAASSSBBBK.........",
    ".KAACCCCCCCCAWWWWWCCCCAAASSSBBBK..........",
    ".KBACCCCCCCCCAWWWCCCCAAASSSBBBK...........",
    "..KBACCCCCCCCCAWCCCCAAASSSBBBK............",
    "..KBBACCCCCCCCCACCCAAASSSBBBK.............",
    "...KBBACCCCCCCCCACAAASSSBBBK..............",
    "....KBBACCCCCCCCCAAASSSBBBK...............",
    ".....KBBACCCCCCCCAASSSBBBK................",
    "......KBBAACCCCCCCASSBBBK.................",
    ".......KBBAACCCCCCASBBBK..................",
    "........KKBBAACCCAABBBK...................",
    "..........KBBBAAAAABBK....................",
    "...........KKBBBBBBBK.....................",
    ".............KKKBBBK......................",
    "................KKK......................."
  ] };
  const piston = { x: -2, y: 27, rows: [
    "..................KKKK............",
    ".................KDDDDKK..........",
    ".................KDDDDDDK.........",
    ".................KBBBDDDDKK.......",
    ".................KBBBBBDDDDK......",
    ".................KKBBBBBDDDDK.....",
    "..................KBBBBBBBDDDK....",
    "...................KBBBBBBBDDDK...",
    "..................KCWBBBBBBBDDDK..",
    ".................KCWWWBBBBBBBDDDK.",
    "................KCWWWWWBBBBBBBDDK.",
    "...............KCWWWWWCAKBBBBBDDDK",
    "..............KCWWWWWCAASKBBBBBDDK",
    ".............KCWWWWWCAASSBBKBBBDDK",
    "............KCWWWWWCAASSBBKKKKKKKK",
    "...........KCWWWWWCAASSBBK...KKKK.",
    ".KK.......KCWWWWWCAASSBBK.........",
    "KCCKKK...KCWWWWWCAASSBBK..........",
    "KCWCCCK.KCWWWWWCAASSBBK...........",
    "KACWCCCKCWWWWWCAASSBBK............",
    "KACCWWCCCWWWWCAASSBBK.............",
    "KAACCCWCCCWWCAASSBBK..............",
    "KSAACCCWCCCCAASSBBK...............",
    "KDSAACCCWWCCASSBBK................",
    ".KDSAACCCCWCCSBBK.................",
    "..KSAAACCCCCCCBK..................",
    "..KDSSAACCCCCCCK..................",
    "...KDSSAAACCCCCAK.................",
    "....KDSSAAACCCCCK.................",
    ".....KDDSSAAAACCK.................",
    "......KKDSSAAAAAK.................",
    "........KDDSSSSSK.................",
    ".........KKDDDDDK.................",
    "...........KKKKK.................."
  ] };
  const rim = { x: 4, y: 28, rows: [
    "..KK.......................",
    ".KCCKK.....................",
    "KAWCCCKK...................",
    "KACWCCCCK..................",
    "KBCCWWCCCKK................",
    ".KACCCWCCCCK...............",
    ".KBACCCWCCCCKK.............",
    "..KAACCCWCCCCCK............",
    "..KBAACCCWWCCCCK...........",
    "...KBAACCCCWCCCCK..........",
    "....KBAACCCCWCCCCK.........",
    ".....KBAACCCCWWCCCK........",
    "......KBAACCCCCWCCCK.......",
    ".......KBAACCCCCWCCCK......",
    "........KBAACCCCCCCCCK.....",
    ".........KBAACCCCCCCCCK....",
    "..........KBAAACCCCCCCCK...",
    "...........KBAAACCCCCCCCK..",
    "............KBBAAACCCCCCCK.",
    ".............KKBAAACCCCCCK.",
    "...............KBBAAACCCCK.",
    "................KKBBAAACCAK",
    "..................KKBBAAAAK",
    "....................KKBBBK.",
    "......................KKK.."
  ] };
  const ticks = { x: 14, y: 17, rows: [
    "..................WW.......",
    ".................WW........",
    "................WW.........",
    "...............WW..........",
    "..............WW...........",
    ".............WW............",
    "............WW.............",
    "...........WW........DB....",
    "..........WW..........DB...",
    ".........WW............DB..",
    "........WW..............DB.",
    ".......WW................DB",
    "......WW............DB.....",
    ".....WW........DB....DB....",
    "....WW..........DB....DB...",
    "...WW............DB........",
    "..WW..............DB.......",
    ".WW................DB......",
    "WW............DB...........",
    ".........DB....DB..........",
    "..........DB....DB.........",
    "...........DB..............",
    "............DB.............",
    ".............DB............"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 11, 1, 1);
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    const press=Math.round(7*pulse(t,6,22,26,46));
    paint(needle);
    paint(barrel);
    for(let i=0;i<14-press;i++){
      stroke(31-i,16+i,43-i,26+i,2,"c");
      stroke(31-i,16+i,40-i,24+i,2,"d");
      stroke(33-i,18+i,36-i,21+i,2,"n");
    }
    paint(piston,press,-press);
    paint(ticks);
    paint(rim);
    return canvas;
  };
})();
return syringe_iso;
},
function(){
const facemask_iso = (() => {
  // マスク　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", B: "#425779", S: "#6697bf", A: "#99c9e8",
    C: "#daf3ff", W: "#fffef9", n: "#b7ecff"
  };
  const ties = { x: -32, y: -2, rows: [
    ".......KKKKKKK.....................................KKKKKKK.......",
    ".....KKAAAAAAAKKK...............................KKKAAAAAAAKK.....",
    "....KAAWWWWWWAAAAK.............................KAAAAWWWWWWAAK....",
    "...KAWWWWWAAWWWAABK...........................KBAAWWWAAWWWWWAK...",
    "..KBWAWAABBBAAAAABK...........................KBAAAAABBBAAWAWBK..",
    "..KAWWABBBBBBBBBBBK...........................KBBBBBBBBBBBAWWAK..",
    ".KBWWAABBKKKBBBBBK.............................KBBBBBKKKBBAAWWBK.",
    ".KAWAABBK...KKKKK...............................KKKKK...KBBAAWAK.",
    "KBWAAABK.................................................KBAAAWBK",
    "KBWAABBK.................................................KBBAAWBK",
    "KBWAABK...................................................KBAAWBK",
    "KBWAABK...................................................KBAAWBK",
    "KBWAABK...................................................KBAAWBK",
    "KBWAABK...................................................KBAAWBK",
    "KBWAABK...................................................KBAAWBK",
    "KBWAABK...................................................KBAAWBK",
    "KBWWAAK...................................................KAAWWBK",
    "KBAWAABK.................................................KBAAWABK",
    "KBBWWAAK.................................................KAAWWBBK",
    ".KBAWAABK...............................................KBAAWABK.",
    ".KBBWWAAKK.............................................KKAAWWBBK.",
    "..KBAWWAAAKK.........................................KKAAAWWABK..",
    "..KBBAWWAAAAKKK...................................KKKAAAAWWABBK..",
    "...KBBAAWWAAAAAKK...............................KKAAAAAWWAABBK...",
    "....KBBBAAWWWAAAAK.............................KAAAAWWWAABBBK....",
    ".....KBBBBAAAWWAABK...........................KBAAWWAAABBBBK.....",
    "......KKBBBBBAAAABK...........................KBAAAABBBBBKK......",
    "........KKBBBBBBBBK...........................KBBBBBBBBKK........",
    "..........KKKBBBBK.............................KBBBBKKK..........",
    ".............KKKK...............................KKKK............."
  ] };
  const cloth = { x: -21, y: -3, rows: [
    "...KKKK.............................KKKK...",
    ".KKWWWWKKKKKK.................KKKKKKWWWWKK.",
    "KWWWWWWWWWWWWKKKKKKKKKKKKKKKKKWWWWWWWWWWWWK",
    "KWWCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCWWK",
    "KBWWACCCCCCCCWWWWWWWWWWWWWWWWWCCCCCCCCACCBK",
    "KBWAAAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAACBK",
    "KBWWASSAAAAAACCCCCCCCCCCCCCCCCAAAAAASSACCBK",
    "KBWWACCSSSSSSAAAAAAAAAAAAAAAAASSSSSSCCACCBK",
    "KBWAACCCWWWWWSSSSSSSSSSSSSSSSSWWWWWCCCAACBK",
    "KBWWAnnCCCCCCWWWWWWWWWWWWWWWWWCCCCCCnnACCBK",
    "KBWWAnnnnnnnnCCCCCCCCCCCCCCCCCnnnnnnnnACCBK",
    "KBWAASSnnnnnnnnnnnnnnnnnnnnnnnnnnnnnSSAACBK",
    "KBWWAAAAAAAAAnnnnnnnnnnnnnnnnnAAAAAAAAACCBK",
    "KBWWASSAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSACCBK",
    "KBWAACCSSSSSSAAAAAAAAAAAAAAAAASSSSSSCCAACBK",
    "KBWWACCCWWWWWSSSSSSSSSSSSSSSSSWWWWWCCCACCBK",
    "KBWWAnnCCCCCCWWWWWWWWWWWWWWWWWCCCCCCnnACCBK",
    "KBWAAnnnnnnnnCCCCCCCCCCCCCCCCCnnnnnnnnAACBK",
    "KBWWASSnnnnnnnnnnnnnnnnnnnnnnnnnnnnnSSACCBK",
    "KBWWAAAAAAAAAnnnnnnnnnnnnnnnnnAAAAAAAAACCBK",
    "KBWAASSAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSAACBK",
    "KBWWACCSSSSSSAAAAAAAAAAAAAAAAASSSSSSCCACCBK",
    "KBWWACCCWWWWWSSSSSSSSSSSSSSSSSWWWWWCCCACCBK",
    "KBWAAnnCCCCCCWWWWWWWWWWWWWWWWWCCCCCCnnAACBK",
    "KBWWAnnnnnnnnCCCCCCCCCCCCCCCCCnnnnnnnnACCBK",
    "KBWWASSnnnnnnnnnnnnnnnnnnnnnnnnnnnnnSSACCBK",
    "KBWWAWWAAAAAAnnnnnnnnnnnnnnnnnAAAAAAWWACCBK",
    "KCCCCCCWWWWWWAAAAAAAAAAAAAAAAAWWWWWWCCCCCCK",
    "KSSCCCCCCCCCCWWWWWWWWWWWWWWWWWCCCCCCCCCCSSK",
    "KSSSSSSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSSSSSSK",
    "KBBSSSSSSSSSSCCCCCCCCCCCCCCCCCSSSSSSSSSSBBK",
    ".KKBBBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBBKK.",
    "...KKKKBBBBBBSSSSSSSSSSSSSSSSSBBBBBBKKKK...",
    ".......KKKKKKBBBBBBBBBBBBBBBBBKKKKKK.......",
    ".............KKKKKKKKKKKKKKKKK............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 26, 1, 1);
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
    const inhale=(1-Math.cos(t*Math.PI/30))/2;
    paint(ties);
    for(let i=0;i<cloth.rows[0].length;i++){
      const x=cloth.x+i;
      const bulge=Math.max(0,1-(x/20)**2)*inhale;
      const extra=Math.round(2.4*bulge);
      const h=cloth.rows.length;
      for(let j=0;j<h+extra*2;j++){
        const row=Math.round(j*(h-1)/(h-1+extra*2));
        const c=cloth.rows[row][i];
        if(c!==".")dot(x,cloth.y+j-extra,c);
      }
    }
    return canvas;
  };
})();
return facemask_iso;
},
function(){
const clinicalthermometer_iso = (() => {
  // 体温計　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", D: "#35314b", B: "#4a537e", S: "#6888b9",
    A: "#99bce6", C: "#dbf1ff", W: "#fffef9", Y: "#fff28a",
    b: "#1957b7", c: "#128fea", V: "#197c3c", U: "#3bea61",
    Z: "#658a89", X: "#68dacf", d: "#48d4fc", z: "#bcfaea",
    Q: "#455f67"
  };
  const probe = { x: -5, y: 0, rows: [
    ".........................................................KKKKK...",
    "........................................................KSCSSSK..",
    ".......................................................KAWWCASSK.",
    "......................................................KAWWWWCSSK.",
    ".....................................................KAWWWWCASSBK",
    "...................................................KKAWWWWCAASSBK",
    ".................................................KKAWAAAWCAAASSBK",
    "...............................................KKCWBWWWAAAAASSBK.",
    ".............................................KKCWWWWBWWCAAASSBBK.",
    "..........................................KKKCWWWWWWWBWWAASSBBK..",
    "........................................KKCCCWWWWWWWWBBCAASBBK...",
    "......................................KKCCCCWWWWWWWWWWBBAASBK....",
    ".....................................KCCCCCWWWWWWWWWWCCCBASK.....",
    "...................................KKCCCCWWWWWWWWWWWWCCCABK......",
    "..................................KCAAACWWWWWWWWWWWWCCCCBSK......",
    ".............................KKKKKCCCCCAAAAWWWWWWWWCCCCCCBK......",
    "...........................KKSSSAACCCCWWWWWAWWWWWWCCCCCCBK.......",
    "..........................KSSSAAACCCCWWWWWWWAAWWWWCCCCCCBK.......",
    "........................KKSSAAAACCCCCCWWWWWWWWAWWCCCCCCBK........",
    ".......................KSSSAAACCCCCCCWWWWWWWWWWACCCCCCBK.........",
    "......................KSSSAAACCCCCCSSSSSSWWWWWWACCCCCCBK.........",
    ".....................KSSSAAACCCCCCSSCCCCSSWWWWWCACCCCBK..........",
    "....................KSSSAAACCCCCCBSCCCCCCSBWWWCCACCCBBK..........",
    "...................KSSSAAACCCCCCCBSCCCCCCCSWWCCCCACBBK...........",
    "..................KSSSAAACCCCCCCWBBSCCCCCCSBWCCCCCCBK............",
    ".................KSSSAAACCCCCCCWWWBSSCCCCSSBCCCCCCBBK............",
    "................KSSSAAACCCCWCCWWWWBBSSSSSSBBCCCCCBBK.............",
    "...............KSSSAAACCCCWCCWWWWWWBBBBBBBBCCCCCBBK..............",
    "..............KSSSAAACCCCWBCWWWWWWWWBBBBBBCCCCCAAK...............",
    ".............KSSSAAACCCCWBDBWWWWWWWWWWWWCCCCCCAAAK...............",
    "............KSSSAAACCCCWBDQDBWWWWWWWWWWCCCCCCAAAAAK..............",
    "...........KSSSAAACCCCWBDQZQDDBWWWWWWWCCCCCCAAAAAAK..............",
    "..........KSSSAAACCCCWBDQZZZQQDBWWWWWCCCCCCAAAAAASK..............",
    ".........KSSSAAACCCCWBDQZZZZZZQDBWWWCCCCCCAAAAAASSK..............",
    "........KSSSAAACCCCWBDQZZZZZZZZQDBWCCCCCCAAAAAAASSK..............",
    ".......KSSSAAACCCCWBDQZZZZZZZZZZQDBCCCCCAAAAAAASSK...............",
    "......KSSSAAACCCCWBDQZZZZZZZZZZZZZQDBCCAAAAAAASSSK...............",
    "......KSSSAAACCCWBDQZZZZZZZZZZZZZZZQDBAAAAAAASSSK................",
    ".....KSSSAAACCCWBDQZZZZZZZZZZZZZZZZZQDBAAAAASSSK.................",
    "....KSSSSAACCCWBDQZZZZZZZZZZZZZZZZZQDBAAAAASSSSK.................",
    "....KSSSAAACCWCCBDQZZZZZZZZZZZZZZZQDBAAAAASSSSK..................",
    "...KSSSAAACCWCCWWBDQZZZZZZZZZZZZZQDBAAAAASSSSK...................",
    "..KBBBBBBBCWCCCWWWBBDQZZZZZZZZZZQDBAAAAASSSSK....................",
    ".KbbbbbbBBWBCCWWWWWWBDQZZZZZZZZQDBAAAAASSSSK.....................",
    ".KcccccbbWBBBWWWWWWWWBDQZZZZZZQDBAAAAASSSSK......................",
    "KccdddccWbbbBBBWWWWWWWBDQQZZZQDBAAAAASSSSK.......................",
    "KcdddddWdccbbBBBWWWWWWWBDDQZQDBAAAAASSSSK........................",
    "KdddddddddccbbbBBWWWWCCCBBDQDBAAAAASSSSK.........................",
    "KdbbbbdCddddccbbBBWWCCCCCCBDBAAAAASSSSK..........................",
    ".KcccbbbCddddccbbBBCCCCCCCABAAAAASSSSK...........................",
    ".KcccccbbCddddccbbBBCCCCCAAAAAAASSSSK............................",
    ".KbcccccbbCCdddccbbBBCCAAAAAAAASSSSK.............................",
    "..KbcccccbbbCdddccbbBBAAAAAAAASSSSK..............................",
    "...KcccccccbbCdddccbbBBAAAAAASSSSK...............................",
    "....KcccccccbbbdddcbbBBAAAASSSSSK................................",
    "....KbcccccccbbbddccbbBBASSSSSSK.................................",
    ".....KbbcccccbbbdddccbbBSSSSSSK..................................",
    "......KbbcccccbbbddccbbBSSSSKK...................................",
    ".......KKbcccccbbbddccbBBSSK.....................................",
    ".........KbbcccbbbbdccbbSKK......................................",
    "..........KbbbbbbbbcccbBK........................................",
    "...........KKbbbbbbcccbK.........................................",
    ".............KKbbbbccKK..........................................",
    "...............KKKKKK............................................"
  ] };
  const display = { x: 13, y: 31, rows: [
    "........z.........",
    ".......zzz........",
    "......zzCzzz......",
    ".....zzCzzzzz.....",
    "....zzCzzzzzzz....",
    "...zzCzzzzzzzXXX..",
    "..zzCzzzzzzzXXXXX.",
    ".zzCzzzzzzzXXXXXXX",
    "zzCzzzzzzzXXXXXXX.",
    ".zzzzzzzzXXXXXXX..",
    "..zzzzzzXXXXXXX...",
    "....zzzXXXXXXX....",
    ".....zXXXXXXX.....",
    "......XXXXXX......",
    "........XXX.......",
    ".........X........"
  ] };
  const power = { x: 29, y: 20, rows: [
    ".VVVVVV..",
    ".VYYYUVV.",
    "VUYYYUUV.",
    "VUYYYUUUV",
    ".VUUUUUUV",
    ".VVUUUUV.",
    "..VVVVVV."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 9, 1, 1);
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
    const t = frame % 48;
    paint(probe);
    if((t>=4&&t<10)||(t>=15&&t<35))paint(power);
    if(t>=14&&t<40)paint(display);
    if(t>18&&t<30){
      const x=15+Math.floor((t-18)/2);
      stroke(x,54-x,x+5,59-x,1,"C");
    }
    return canvas;
  };
})();
return clinicalthermometer_iso;
}
]);
