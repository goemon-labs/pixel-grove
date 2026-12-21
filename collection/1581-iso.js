window.pixelBatch("1581-iso",[
function(){
const bacon_iso = (() => {
  // ベーコン　40コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", W: "#fffefa", R: "#da4740", M: "#9c2c2a",
    P: "#fe7770", H: "#702528", F: "#fff3cf", I: "#ffcc9c"
  };
  const strip = { x: -31, y: -15, rows: [
    "............................................H..................",
    "..........................................HHRMMM...............",
    "........................................HHRRRRIFMMMMM..........",
    "......................................HHMRRRIIFFFIPPMMM........",
    "....................................HHMRRRRIFFFFIPPPRRRMM......",
    "..................................HHMRRRRIIFFFFIPPPRRRRRIM.....",
    "..............................HHHHMRRRRIIFFFFFIPPPRRRRIIIIM....",
    ".........................HHHHHMMRRRRRIIIFFFFIPPPRRRRRIIIIIRM...",
    ".......................HHMRRRRRRRRRIIIFFFFFIPPPRRRRIIIIRRRRRM..",
    "......................HMRRRRRRRRRRIIIFFFFIIPPPRRRRFFIRRRMMMMMM.",
    ".....................HRRRRRRRRRIIIIIFFFFIIPPRRRRRFFIRRMHHHHHHHH",
    "....................HRRRRIIIIIIIIIIFFPPIPPRRRRRRFFIRMHHMMMMMMMM",
    "...................HRRIIFIIIIIIIIIIPPPIPPRRRRRFFFIRMHMMHHHHHHHH",
    "..................HRRIFFFFIIIIIIPPPPIIPRRRRRMFFFRRMHMHHHHHHHHHH",
    ".................HRIFWFFIIIIIIIIIIIIPPRRRRRMIIIRMMHMHHH........",
    "...............HHRIWWFIPPPPPPPPIIPPPRRRRRMMIIIRMHMMHH..........",
    "..............HMRPWFFPPPPRRRRPPPPPRRRRRRMIIIIRMHMHHH...........",
    "...........HHHRIPWWFPPPRRRRRRRRRRRRRRRMMIIIRMHHMHHH............",
    "......HHHHHMRRIPWWFIPPRRRRRRRRRRRRRRMIIIIIMMHMMHH..............",
    "...HHHMRRRRRRPPFWFIPPRRRRIIIIIIMMMIIIIIIMMHHMHHH...............",
    ".HHMRRRRRRRPPIFWFFPPRRRRIIIIIIIIIIIIIRMMHHMMHHH................",
    "HHMRRRRRRRRIIIWWFIPRRRRIIIIRRRRRRRRRMMHHMMHHH..................",
    "MMHHMRRRRRIIIFWFFPPRRRIIIIRRRRRRRRMMHHMMHHHH...................",
    "HHMMHMIIIIIIIFFFIPRPPRIIIRRRRRRMMMHHMMHHHH.....................",
    "HHHHMMMIIIIFFFFIPRPPRIIIRMMMMMHHHHMMHHHH.......................",
    "..HHHHMHMFFFFFFIPPPRIIIMMHHHHHMMMMHHHH.........................",
    "....HHHMHMFFFIIPPPRIIIMHHMMMMMHHHHHH...........................",
    "......HHMHMIIPPRRRRIIMHMMHHHHHHHHH.............................",
    ".......HHMMMMRRRRRIIMHMHHHHHHH.................................",
    "........HHHMHMMRRIIMHMHHH......................................",
    ".........HHHMMHMMMMHMHH........................................",
    "...........HHHMMMMMMHH.........................................",
    "............HHHHHHHHH..........................................",
    "..............HHHHHH..........................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 39, 1, 1);
  }
  function shine(x,y,r,color="W") {
    for(let i=-r;i<=r;i++){
      dot(x+i,y,color);
      dot(x,y+i,color);
    }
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
    const t = frame % 40;
    const heat=t*Math.PI/20;
    for(const edge of [true,false]){
      each(strip,(x,y,c)=>{
        const top=Math.max(x*.5-22.32,-9.46-x*.5)+1.3*Math.sin(x*.23-.21)+.53*Math.cos(x*.38);
        const curl=(x/30)**2*(2+2.4*Math.sin(heat+x*.072));
        const lift=Math.ceil(top)-Math.ceil(top-curl);
        if(edge)disc("K",x,y-lift,1);
        else dot(x,y-lift,c);
      });
    }
    if(t>=5&&t<=13)shine(-9,2,t<11?1:2,"F");
    if(t>=23&&t<30)shine(13,-6,1);
    return canvas;
  };
})();
return bacon_iso;
},
function(){
const shumai_iso = (() => {
  // シュウマイ　54コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", W: "#fffefa", H: "#905039", s: "#ffc894",
    w: "#dd9670", t: "#f5b88d", y: "#bd7254", T: "#dfab6a",
    F: "#fff6d5", I: "#ffe4ad", J: "#b2501e"
  };
  const dumpling = { x: -28, y: -27, rows: [
    "....................................K.....................",
    "...................KKK............KKJK....................",
    "..................KJJJKKKKKK....KKJJIJK...................",
    ".................KJIIJJJJJJJKKKKJJIIIIIK..................",
    "................KJIFFIIIIJJJJJJJIIIFFIIIKKKKKKK...........",
    "...............KIIFFFWFIIIIIIIIIIFFFTFIIIIJJJJJKK.........",
    "..............KIIFwWWFFFFIIIIIIFFFTTFTFIIIIIIIIIJKK.......",
    "...........KKKIFwWWFFFHHwwwwwwwwwHHFFTFIIIIIIIIIIJJK......",
    "........KKKJJIwwFHwwwwwwwwwwwwwwwwwwwwwHIIIIIFFFFIJJK.....",
    "......KKJJJIwwHwwwwwwwwwwwwwwwwwwwwwwwwwwwHFFFFFFFIJK.....",
    "....KKJJJFFwHwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwHFFFFFFIJK....",
    "...KJIFFFFHwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwHFFFFIIJK...",
    "..KIFFFWWHwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwHFFFFIJK...",
    "..KIFFWFwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwFFFFIJK..",
    ".KIIFFWHwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwHFFFIJK..",
    ".KIFFWHwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwHFFIJJK.",
    ".KIFFHwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwHFFJJK.",
    ".KIFWHwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwHFFIJJK",
    "KIIFFHwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwHFFIJJK",
    "KIIFFHwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwHFFIJJK",
    "KIIFFHwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwHFFIJJK",
    "KIIIFHHwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwHHFIIJJK",
    "KIIIFHHHwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwHHHFIIJJK",
    "KIIIFFHHwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwHHFFIIJJK",
    "KJIIFFFHHHwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwHHHFFIIIJJK",
    "KJIIFFFFHHHwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwHHHFFFIIIJJK",
    "KJIIFFFFFHHHHwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwHHHHFFFIIIIJJK",
    "KJIIFFFFFFHHHHHwwwwwwwwwwwwwwwwwwwwwwwwwwwHHHHHFFFFIIIIJJK",
    "KJIIIFFFFFFFHHHHHHwwwwwwwwwwwwwwwwwwwwwHHHHHHIIIIIIIIIIJJK",
    "KJIIIFFFFFFFFFHHHHHHHHHHwwwwwwwwwHHHHHHHHHHIIIIIIIIIIIIJK.",
    "KJIIIFFFFFFFFFFFFHHHHHHHHHHHHHHHHHHHHHHHIIIIIIIIIIIIIIIJK.",
    ".KIIIFFFFFFIIIIIIIIIIIHHHHHHHHHHHHHIIIIIIIIIIIIIIIIIIIIJK.",
    ".KIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIJK.",
    ".KIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIJK.",
    ".KJIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIJK.",
    ".KJIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIJK.",
    ".KJIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIJK.",
    ".KJIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIJK.",
    ".KJIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIJK.",
    ".KJIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIJK.",
    ".KJJIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIK..",
    ".KJJJIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIJK..",
    ".KJJJJJIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIJK...",
    "..KJJJJJIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIJJK...",
    "...KJJJJJIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIJJJK....",
    "....KKJJJJJIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIJJJK.....",
    "......KJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJKK......",
    ".......KJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJK........",
    "........KKJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJKK.........",
    "..........KKJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJKK...........",
    "............KKKKJJJJJJJJJJJJJJJJJJJJJJJJJJKKK.............",
    "................KKKKJJJJJJJJJJJJJJJJJJKKKK................",
    "....................KKKKKKKKKKKKKKKKKK...................."
  ] };
  const filling = { x: -21, y: -20, rows: [
    ".............ssssstw....ssstty.............",
    "............sIIIIIsttwysIIIsttww...........",
    "........tttttwssssttttttysstttttty.........",
    ".....tsssIssstttwttssstttwttsssttttwy......",
    ".....tsIIIIIstttwtsIIIstttssIIIsstttwy.....",
    "....ttsssIsssttttsIIIIIsttsIIIIIsttttwy....",
    "....wttttttttttttwsIIIstttssIIIssttttww....",
    "...ywttttttttttttttwysttttttsssttwtttwwy...",
    "..tttttyttssssssstttwwtytttttyttytttttwyy..",
    ".ssIsstttssIIIIIsstttwttsssttttwytssstttw..",
    "ysIIIstttssIIIIIssttttssIIIsstttwyIIIsttww.",
    "tssIsstttssIIIIIssttttsIIIIIsttttwyIIstttwy",
    "wtttttttttssssssstttwtssIIIssttttwwIIstttww",
    "wtttttytttttytttssstttwtssstttttwwwssttwtww",
    "ywttttssIsstttwsIIIsttwwtsssIssstttwttytwww",
    ".ywwwsIIIIIstttsIIIstttwtsIIIIIstttwwtttwwy",
    "..HyttssIssttttsIIIstttttsssIsssttttwwwwww.",
    "....wtttttttwtttsssttwtwttttttttwttwwwwwwH.",
    "....wttttttyttwtttttytwwtttttttytttwwwwHH..",
    "....HwwtttttwwytttttttwHwwwtttttwwwwwHH....",
    ".....HwwwwwwwwwwwtttwwwwHwwwwwwwwwwwH......",
    "......HHywwwyHHHwwwwwwwHyyHHwwwwwHH........",
    ".........HHH....HHwwwHH......HHH...........",
    "..................HHH......................"
  ] };
  const folds = { x: -29, y: -13, rows: [
    ".K.....................................................K...",
    "KTK...................................................KTK..",
    "KTTK..................................................KTTK.",
    "KTITK................................................KTTTK.",
    "KTFITK.....HH........................................KTTTTK",
    "KTFWITH.HHHIIH......................................HTTTTTK",
    "KTFWWITHIIIWIH.....................................HTTFTTTK",
    "KTFWWWIIIWWWIH....................................HTTTFTTTK",
    ".KTWWWIWWIWIITH...................................HTTFTTTTK",
    ".KTWWWWIIIWIWWTH...............................HHHTTTFTTTTK",
    ".KTWWWWIIIIITWTTH.......................H.....HTTyTTTFTTTTK",
    ".KTWWWWIIIIITWWTH........H.............HTH...HTTTyTTFTTTTTK",
    ".KTWWWWWIIITTWWTTHHH...HHTH..........HHTTTH.HTTTyTTTFTTTTTK",
    ".KTFWWWWIwTTTTWWTITTHHHTFTTH......HHHTTTWTTHTTIyyTTFTITTTTK",
    ".KTFWWWWwwTTTTWWTTFTTTTFFFTH...HHHTTTTTWTWTTTIyyyTFTTITTTK.",
    ".KTFWWWWwwTTTTWWWFFFFWFFFFTTHHHTTWTTTTWTTTWTIIyyyTTTTITTTK.",
    ".KTTWWWWWwTTITTWWFWWWWTFFFTTTTTWWTTTTTTTTTTTTIyyyTTTITTTTK.",
    ".KTTWWWWWwTTIITWWWWWWWWTFFTTWWWWWTTTFFFFTTTTTyyyTTTTIITTTK.",
    ".KTTWWWWWwTTTIIWWWWWWWWTFFTTWWWWWTTTFFFFFITTTTyyTTTTIITTTK.",
    ".KTTWWWWWwTTTIyIWWWWFWWTTFTTWWWWTTTTFFFFFIIITTyyTTTTIITTTK.",
    ".KTTWWWWWWwTTIyIIWWWFFFTTTTWWWWWTTTFFFFFFIIIIyyyTTTIIIwTTK.",
    ".KTTWWWWWWwTTIyIIIWWFFFTTTTWWWWWTTTFFFFFFIIIIyyyTTTIIIwTTK.",
    "..KTFWWWWWwTTTIyIIWWFFFFTWTWWWWWTTTFFFFFIIIIyyyyTTTIIwTTTK.",
    "..KTFWWWWWwTTTIyIIIWFFFFTWWWWWWWTTTFFFFFIIIIyyyTTTIIIwTTTK.",
    "..KTTFWWWWWTTTIyIIIWFFFFTFWWWWWTTTTFFFFFIIIIyyyTTTIIIwTTTK.",
    "..KTTFWWWWWTTTIyIIIFFFFFTFWWWWWTTTFFFFFIIIIIyyITTIIITwTTK..",
    "..KTTFFWWWWFTTFIyIIFFFFFTFWWWWWTTTFFFFFIIIIIyyITTIIIwTTTK..",
    "..KTTFFWWWWFFTTIyIIIFFFFTFWWWWWTTTFFFFFIIIIyyIITIIITwTTK...",
    "..KTTIFFWWWWFwTFIyIIFFFFFwFWWWTTTTFFFFIIIIIyyITTIIIwTTTK...",
    "..KTTTIIFWWWFFwTIyIIFFFFFTwWWWTTTTFFFFIIIIIyIITIIwwTTTK....",
    "...KTTTIIIFWWFFFFIyIIFFFFFwWWWTTTFFFFFIIIIIIIITIwTTTTTK....",
    "....KTTTTIIIWFFFFIIIIIFFFFTwWWTTTFFFIIIIIIIIIIIwTTTTTK.....",
    ".....KKTTTIIIIIFFFIIIIFFFFTwWWTTFFIIIIIIIIIIIITTTTTKK......",
    ".......KTTTIIIIIIIIIIIIFFFFTwWTTIIIIIIIIIIIITTTTTTK........",
    "........KTTTTIIIIIIIIIIFFFFTWITIIIIIIIIIIIITTTTTTK.........",
    ".........KKTTTTTTIIIIIIIIIIIIIIIIIIIIIIIITTTTTTKK..........",
    "...........KKTTTTTTTTTTTTIIIIIIIIIITTTTTTTTTTKK............",
    ".............KKKTTTTTTTTTTTTTTTTTTTTTTTTTTKKK..............",
    "................KKKKTTTTTTTTTTTTTTTTTTTTKK.................",
    "....................KKKKKKKKTTTTTTTTTKKK...................",
    "............................KKKKKKKKK......................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 38, y + 39, 1, 1);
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
      const row = part.rows[Math.round(j*(part.rows.length-1)/Math.max(1,h-1))];
      for (let i = 0; i < w; i++) {
        const c = row[Math.round(i*(row.length-1)/Math.max(1,w-1))];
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
    const t = frame % 54;
    const puff=pulse(t,3,14,18,32)-.28*pulse(t,31,34,37,44);
    const wobble=pulse(t,7,18,22,37);
    stretch(dumpling,0,19,1+.045*puff,1-.082*puff);
    paint(filling,Math.round(wobble),Math.round(3*puff-3*wobble));
    stretch(folds,0,19,1+.045*puff,1-.12*puff);
    return canvas;
  };
})();
return shumai_iso;
},
function(){
const springroll_iso = (() => {
  // 春巻き　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", G: "#ffb533", Y: "#ffd569", O: "#d9741d",
    H: "#813219", T: "#f29325", F: "#fff2c8", I: "#ffea91",
    J: "#aa461c"
  };
  const roll = { x: -31, y: -23, rows: [
    "............................................KKK................",
    "..........................................KKHHHKKKK............",
    "........................................KKHHGTJJHHHKK..........",
    "......................................KKHHGHHHGTTTJHHKK........",
    "....................................KKHHGGGGGOHHHTTTHHHKK......",
    "...................................KHHTGGIIYYGOOGHHTTHHHHK.....",
    ".................................KKHHGGGGYYIIIYYOOGHTTOHHHK....",
    "...............................KKHHGGGGYYYYYYYIIYYOYHHTOHHK....",
    ".............................KKHHTGGGIIYYYYYYYYYIYYOGTHOJHHK...",
    "...........................KKHHJGGGYYOTOYYYYYYYYYIGOGGHTOJHK...",
    "..........................KHHJGGGGYYYIIYYYYYYYIIGGIGOGGHTJHHK..",
    "........................KKHJTGGGYYYIIYYYYYYYYYOTOGGGGOTHTTJHK..",
    "......................KKHJTGGGYYYYIYYYYYYYYYGGGGGGGGTOTTHTJHHK.",
    "....................KKHJJGGGYYYYIIYYYYYYYOIIIOGGGGGTTTOTHTOJHK.",
    "..................KKHJJTGGYYYYIIOIIIOYYYYOOTOOGGGTTTTTOTTHOJHK.",
    "................KKHJJTGGGYYYJIYYOOTOOYYGGOOOOOGGTTIITTTOTHOJJK.",
    "...............KHJJJGGGYYYYIJYYYOOOOOYGGGGGGGGTTTTOTOTTOTOHJJK.",
    ".............KKJJJGGGYYYYIIYIYYYYYYYGGGGGGGGGTTTTTTTTTIITOHJJK.",
    "...........KKJJJTGGYYYYIIYYOIYYYYYGGGGGGGGGTTTTTTTTTTTOTOOHJJHK",
    ".........KKJJJTGGYYYYIIYYYYOIJYYYGGGGIIGGGTTTTTTTTTTTTTTOOHJJHK",
    ".......KKJJJJGGYYYYYIOTOYYYOIJYGGGGGGOTOTTTTTTTTTTTTTTTTOOHJJHK",
    "......KJJJJTGGYYYYIIFYYYYYYIOJGGGGGGGGGTTTTTTGGTTTTTTTOOOOOHJHK",
    ".....KJJJTGGYYYYIIFFYYYYYYYIOJGGGGGGGTTTTTTTTJTJTTTTOOOOOOOHHHK",
    "...KKJJJGGYYYYYIFFYYYYYYYYGIOJGGGGGGTTTTTTTTTTTTTTOOOOOOOOOHHHK",
    "..KHJJTOYYYJGGGJYYYYYYYYYGGIOJGGGGTTTTTTTTTTTTTJGGGJOOOOOJJHHK.",
    ".KHHTGHHOOGGJTJJYYYYYYYGGGJOJJGGTTTTTTTTTTTTTTTJJTJJOOGJJJOJHK.",
    "KHHHHHHHHHJTJJJJYYYYYGGGGGIOJGGTTTTTTTGGTTTTTOOJJJJJGGJJOOJJHK.",
    "KTHHHHTYTHHHOOYYYYYYGGGGGGIOJTTGGTTTTTJTJTTOOOOOOOGGJJJOJJJJHK.",
    "KHTTTYIIYTHHHYOOYYGGGGGGGGOJJTTJTJTTTTTTTOOOOOOOGGJJJOJJJJJHK..",
    "KHTYIIYYIYTHHHYYOGJTJGGGGGOJJTTTTTTTTTTOOOOOOOJGJJJOJJJJJHHHK..",
    "KHTTYYYYYIIYTHHHGOGGGGGGGIJJJTTTTTTTTTOOOOOOJJJJJJJJJJJHHHHK...",
    "KHTTYYYYYYYIYTHHHGOGGGGTTIJJTTTTTTTTOOOOOOJJJJJJJJJJJHHHHKK....",
    "KHHJJYYYYYYYIYTHHHOGGGTTTIJJTTTTTTJJJJJJJJJJJJJJJJJHHHHKK......",
    "KHHJJJJJJYYYYYTTHHGJTJTTTJJJJJJJJJJJJGGGJJJJTJJJJHHHHKK........",
    "KHHJJGJJJJJYYYYTHHHTOTTTTJJJJJGGGGGGGJJJJTTJJJJHHHHKK..........",
    "KHHTOOGGJJJJJYYTTHHTOTTTJGGGGGJJJJJJJJJTTJJJJHHHHKK............",
    "KHHHJOOOGGJJJJTTTTHHTOTTJJJJJJJOOOOOOTTJJJJHHHHKK..............",
    ".KHHJOOOOOGJJJJTTTTHTOTTTOOOOOOOOOOTGGJJJHHHHKK................",
    ".KHHHJOOOOOGGJJJTTTHHTOOOOOOOOOOOTTJJTJHHHHKK..................",
    "..KHHTOOOOOOOGJJTTTTHOOOOGGOOTTTTJJJJHHHHKK....................",
    "...KHHTOOOOOOOGJJTTTHHOOOJTJTOOJJJJHHHHHK......................",
    "....KHHTTOOOOOOJJTTTHHTTTOOOOJJJJHHHHHKK.......................",
    "....KHHHHTOOOOOOJJTTTTOOOOOJJJJHHHHHKK.........................",
    ".....KHHHHTOOOOOOJTHHHOOOJJJJHHHHHKK...........................",
    "......KHHHHHTOOOOOTHHHOOJJJHHHHHKK.............................",
    ".......KKHHHHTTTTTTHHHJJJHHHHHKK...............................",
    ".........KKHHHHTTTTHHHJOHHHHKK.................................",
    "...........KKHHHHHHHHHHHHHKK...................................",
    ".............KHHHHHHHHHHKK.....................................",
    "..............KKKKHHHHKK.......................................",
    "..................KKKK........................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 39, 1, 1);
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
    const t = frame % 56;
    const settle=pulse(t,3,15,18,30)-.35*pulse(t,30,34,35,42);
    turn(roll,0,0,-.117*settle*180/Math.PI,Math.round(settle),-Math.round(1.4*settle),true);
    if(t>18&&t<37){
      const i=t-19;
      const x=-15+i,y=2-Math.round(i*.64+1.5*settle);
      stroke(x,y,x+3,y-2,1,"F");
    }
    return canvas;
  };
})();
return springroll_iso;
},
function(){
const friedchicken_iso = (() => {
  // フライドチキン　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", S: "#818db3", C: "#deeeff", W: "#fffefa",
    G: "#ffb52f", Y: "#ffd562", O: "#e36715", H: "#76291e",
    T: "#f98922", F: "#fff2c8", I: "#ffe282", J: "#b14317"
  };
  const bone = { x: -31, y: -1, rows: [
    "........................KKKKK....",
    ".......................KCCCCCK...",
    ".....................KKCFFFFFCK..",
    "....................KCFFFFFFFFCK.",
    "...................KCFFFFFFFFFCK.",
    ".................KKFFFFFFFFFFFCSK",
    "................KCFFFFFFFFFFFFCSK",
    "...............KFFFFFFFFFFFFFFCSK",
    ".............KKFFFFFFFFFFFFFFCSSK",
    "............KFFFFFFWFFFFFFFFCSSSK",
    "..........KKFFFFFWWFFFFFFFCCSSSK.",
    ".........KFFFFFWWFFFFFFFFCCSSSK..",
    "....KKKKKFFFFWWFFFFFFFFCCSSSSK...",
    "...KWWWWWFFWWFFFFFFFFFCCSSSSK....",
    "..KWWWWWWWWFFFFFFFFFCCCSSSSK.....",
    ".KWWWWWWWWCFFFFFFFFCCSSSSKK......",
    "KWWWWWWWWWWCFFFFFCCCSSSSK........",
    "KWWWWWWWWWWWCCFFCCCSSSSK.........",
    "KWWWWWWWWWWWFFCCCSSSSKK..........",
    "KCWWWWWWSSWWWWWWSSSSK............",
    "KCCWWWSSWWWWWWWWWSSK.............",
    "KSCCWWSWWWWWWWWWWCK..............",
    ".KSCCSCWWWWWWWWWWWK..............",
    "..KSCSCWWWWWWWWWWWK..............",
    "...KSSSWWWWWWWWWWWK..............",
    "....KKSCWWWWWWWWWCSK.............",
    "......KCWWWWWWWWWCK..............",
    "......KCCWWWWWWWCCK..............",
    "......KSCCCCCCCCCSK..............",
    ".......KSCCCCCCCSK...............",
    "........KSSSSSSSK................",
    ".........KSSSSSK.................",
    "..........KKKKK.................."
  ] };
  const meat = { x: -21, y: -27, rows: [
    "........................KKKKKKKKKK..................",
    "...................KKKKKTTTTTTTTTOKK................",
    "..................KGGGGGGGTGGGGGGTTOKK..............",
    "..................KGYYYYYYGTTTTTTTTTOOKK............",
    ".................KGGYGGGGGGGTTTTTTTTTTOOKK..........",
    "...............KKTGGYGGGGGGGTTTTTTTTTTTOOJKK........",
    "..............KTTTGYGGGGFFGGGTTTOOOOOOOOOOJOK.......",
    "............KKTTTGGYGGFFGGGGGGTTOGGGGGGGTOOJOK......",
    "..........KKTTTTTGGGGGGGGTTTTTTTOGYYYYYYGTTOJOK.....",
    ".........KGGGGGGGGTGGGGGTTTTTTTOGYYGGGGGGGGTTJOK....",
    ".........KGYYYYYYYGTTTTTTTTTTTTOGYGYYGGGGGGGTTJHK...",
    "........KGGYGGGGGGGGTTTTTTTTTTTGGGGGGGGTTTTTTTJJHK..",
    "........KGGYGGGGGGGGGTYGTTTOGGGGGGGTGGTTTTTTTOJJHK..",
    ".......KTGYGGGGGGGGGGTOTGGGTGYYYYYYGTTYGTTTTTJJHOK..",
    "......KTGGYGGGIIIGGGTTGTTTTGGYGGGGGGGGOTTTTTOOJHOHK.",
    "......KTGGGGGIGGGTTTTGTTTTTGYGGGGGGGGGGTTTOOOTOHOHK.",
    ".....KTTOGGGIGGGTYGTTGTTTTGGGGGGGGTYGTTTTOOOTTTOOHK.",
    ".....KTTTTGIGGGGTOTTTTTTTTOGGGGGGTTOTTTTOOTTTTTTOOK.",
    ".....KTTTOGGGGIIGTTJTTTTTOOYGTTTTTTTTTTTTTTTTTTTTOOK",
    ".....KTTTGGIGGGGGGTTOOOOOOOOTTTTTTTTTGGOTTTTOOOOOOOK",
    "....KTTTTGIGYGGGGGGTJOOOTTTTTTTOTTOOGTTTOTTOOOOOOOJK",
    "....KTTTGGGGOTGTTTTTJJOOTGGGGGGTOTGTOOOTTOOOOGGOJOJK",
    "....KTTTOGGGGGTTTTTTOJJTTGTTTTTTTOTTTTTTTTOOGTTTJJHK",
    "....KTTTTTTTTTTTTTTTTJJTTGTTTTTTTOOTTTOOOOOOGTOOOJHK",
    "....KGGGGGTTTTTTTTTOTTTTGTTTTTTTTTOOTOOOOOOGTOOOOJJK",
    "...KGGIIIIITTTTTTTTTTTOTGTTTTTTTTTTOOOOOOOOJOOOJJJJK",
    "...KGIGIIGGGTTGTTGGGGGTOTTTTTTOOOOOOOOOOOOJJJOJJJJHK",
    "..KGGGGGGTTTTOYGTGTTTTTTOTTTTOOOOOOOJOOOJJYGJJJJJJK.",
    "...KGGGGTTTTTOGGGTTTTTTTOOOOOOOOOOOOJOJJJJOTOJJJJHK.",
    "...KTTTTTTTTOGGGYGTTTTTTTOOOGGTOOOOOJJJJJJJJJJJJHHK.",
    "..KHHTTTTTTOOGGGOTTTTOOOOOOOTTOOOOOJOOOJJJJJJJHHHHK.",
    "..KTTOOTTOOOGGTTTTTTOOOOOOJOOOJJOOOJJJJJJJJJJJHHHK..",
    "..KTGGGOOOOGGTTTTTTOOOOOOOJOYGOOOJJJJJJJJJJJJJHKK...",
    ".KTTGYGTTTTTYGTTTTTOOOOOOJJJOTJJJJJJJTTTJJJJJHK.....",
    ".KTGTOTTOTTTOTTTTTOOOOOOOJJJJJJJJOOOJOOOJJJJJHK.....",
    "KTTTTTTTOOTTTTTTTTOOOOOJJJOJJOOOJJJJJJJJJJJHHHK.....",
    "KJTTTTTOOOOTTTTTOOOOOJJJTJJJJOOJJJJJJHJJHHHHHK......",
    ".KOOOTOTTOOOGTTOOOOJJJJTJTTJHJJJJJJJJJHHHHHKK.......",
    ".KJOTOOOOOOTTOOOJJJJJJTJJJJJJJJJJJJJHHHHKKK.........",
    "..KJOOOOOOJOOJJJJJJJJHJJJJJHJJJJJJHHHHKK............",
    "..KJJJOOHJJJJJJJJJJJJHJJJJHHHHJJHHHHKK..............",
    "...KOOJJHJJJJJJJJJJJHHJJHHHHHHHHHHKK................",
    "....KJOOHHJJJJJJJJJJHHHHHHHHHKKKKK..................",
    "....KHJJJHHHHHHJJJHHHHHHKKKKK.......................",
    ".....KKHJHHHHJJHHHHHKKKK............................",
    ".......KKHJJHHHHHHKK................................",
    ".........KKKKKKKKK.................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 38, 1, 1);
  }
  function shine(x,y,r,color="W") {
    for(let i=-r;i<=r;i++){
      dot(x+i,y,color);
      dot(x,y+i,color);
    }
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
      const row = part.rows[Math.round(j*(part.rows.length-1)/Math.max(1,h-1))];
      for (let i = 0; i < w; i++) {
        const c = row[Math.round(i*(row.length-1)/Math.max(1,w-1))];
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
    const rattle=pulse(t,3,10,11,16)+.57*pulse(t,16,20,21,25);
    paint(bone,-1,3);
    stretch(meat,-13,11,1+.034*rattle,1+.057*rattle);
    for(const [x,y,start] of [[-10,-3,3],[6,-11,10],[15,-19,17],[19,-6,23]]){
      if(t>=start&&t<=start+7)shine(x,y,t-start<4?2:1,"I");
    }
    return canvas;
  };
})();
return friedchicken_iso;
},
function(){
const cupnoodles_iso = (() => {
  // カップ麺　62コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", B: "#505478", S: "#788eb7", A: "#abc4e5",
    C: "#daeefe", W: "#fffefb", R: "#f33743", E: "#bd1734",
    M: "#7a1536", P: "#ff7f7d", G: "#ffc523", Y: "#ffed76",
    O: "#d97a12", T: "#f79f2a", J: "#ad531d"
  };
  const cup = { x: -28, y: -30, rows: [
    "....................KKKKKKKKKKKKKKKKK....................",
    "...............KKKKKWWWWWWWWWWWWWWWWWKKKKK...............",
    "............KKKWWWWWWWWWWWWWWWWWWWWWWWWWWWKKK............",
    "..........KKWWWWWWWWWWWJJJJJJJJJJJWWWWWWWWWWWKK..........",
    "........KKWWWWWWWJJJJJJJJJJJJJJJJJJJJJJJWWWWWWWKK........",
    "......KKWWWWWWJJJJJJJJJJJJJJJJJJJJJJJJJJJJJWWWWWWKK......",
    ".....KWWWWWJJJJJJJJJYYJYGOJOGYJYYOJOOJJJJJJJJJWWWWWK.....",
    "....KWWWWJJJJJJYYJJOGGYTYJJJOGYYTYJJJOGYTYJJJJJJWWWWK....",
    "...KWWWWJJJJYTTTTYJJOYTOTYJJJOTTOTYJJJYTOTTJJJJJJWWWWK...",
    "..KWWWJJJJJYYOOOOTYJYTOJOTYJYYOOJOTYJYYOJOOYYJYJJJJWWWK..",
    ".KWWWJJJOTYYGYJJJOTYGYYJJOTYYGYJJJOTYYGYJJJTTYGYJJJJWWWK.",
    "KWWWWJJJJOYGOGYJJJYGOGGJJJOYGOGYJJJYGGOGYJJOYGOGYJJJWWWWK",
    "KWWWJJYJYYGOJOGYJYYOJOOYYJYGOJOGYJYYOOJOGYJYGOJOGYYJJWWWK",
    "KWWWJOGYYTYJJJOGYYTYJJJGGYTYJJJOGYYTYJJJOGYTYYJJOGGYJWWWK",
    "KCWWJJOYTOTYJJJOTTOTYJJOYTOTYJJJOYTOTYJJJYTOTTYJJOYTJWWCK",
    "KCWWJJYTOJOTYJYYOOJOTYJYTOJOTYYJYTOJOTYJYYOJOOTYJYTOJWWCK",
    "KCWWJYGYJJJOTYYGYJJJOTYYYYJJOTTYGYJJJOTYYGYJJJOTYGYYJWWCK",
    "KCCWWGOGYJJJOYGOGYJJJYGGGGYJJOYGOGYJJJOGGOGYJJJYGOGGWWCCK",
    "KACWWJJOGYYJYGOJOGYJYYOOOOGYJYGOJOGYJYYOOJOGYJYYOJOJWWCBK",
    "KSACWWJJOGGYTYJJJOGYYTYJJJOGYTYYJJOGYYTYJJJOGYYTYJJWWCBBK",
    "KSSACWWWJOYTOTYJJJOYTOTYJJJYTOTTJJJOYTOTYJJJYTTOTWWWCBBBK",
    ".KSSACWWWJTOJOTYJYYTOJOTYJYYOJOOYYJYTOJOTYJYYOOJWWWCBBBK.",
    "..KSSCCCWWWJJJOTYYGYJJJOTYYGYJJJTTYGYJJJOTYYGJWWWCCSBBK..",
    "...KSACCWWWWWWJOYGOGYJJJOGGOGYJJOYGOGYJJJOJWWWWCCSSBBK...",
    "...KWAAACCWWWWWWWJJJGYJYYOOJOGYJYGOJOJJJWWWWCCCSSBBBSK...",
    "...KWWAAAACCCWWWWWWWWWWJJJJJJJJJJJWWWWWWWCCCCASBBBBSSK...",
    "...KRWWWAAAACCCCWWWWWWWWWWWWWWWWWWWWCCCCCCAAASBBBSSSMK...",
    "....KWWWWCAAAAACCCCCCCCCCCCCCCCCCCCCCAAAAASSSSBSASSSK....",
    "....KRWWWWWCAAAAAAAACCCCCCCCCCCCCCCCCSSSSSSSSSAASSSMK....",
    "....KRRWWWWWWWCAAAAAAAAAAAAAAAAAAAAASSSSSSSCCCAASSMMK....",
    "....KRRRRWWWWWWWWCCCAAAAAAAAAAAAAAAASASSCCCCCCAAMMMMK....",
    "....KRRRRRWWWWWWWWWWWWWCCCCCCAAAAAWWCCCCCCCCCCAEMMMMK....",
    "....KRRRRRRRWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCEEEMMMMK....",
    ".....KRRRPPRRRRWWWWWWWWWWWWWWWWWWWWWCCCCCCEEEEEEMMMK.....",
    ".....KRRRPPPRRRRRRRWWWWWWWWWWWWWWWWWCCREEEEEEEEEMMMK.....",
    ".....KRRRPPPRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEEEMMMMK.....",
    ".....KRRRPPPRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEEEMMMMK.....",
    ".....KRRRRPPRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEEEMMMMK.....",
    "......KRRRPPRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEEEMMMK......",
    "......KRRRPPPRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEEEMMMK......",
    "......KRRRPPPRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEEEMMMK......",
    "......KERRPPPRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEEMMMEK......",
    "......KMRRPPPRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEEMMMMK......",
    "......KWERPPPRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEEMMESK......",
    ".......KWERRPRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEEMESK.......",
    ".......KWWMERRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEEMSSK.......",
    ".......KWWWMEERRRRRRRRRRRRRRRRRRRRRRRREEEEEEEMSSSK.......",
    ".......KOWWWWMEEERRRRRRRRRRRRRRRRRRRRREEEEEMAASSOK.......",
    ".......KGWWWWWWMMEEEERRRRRRRRRRRRRRREEEEMMCAASSSJK.......",
    "........KGWWWWWWWWMMMMEEEEEEEEEEEEEMMMMCCCCAASSJK........",
    "........KGGOWWWWWWWWWWMMMMMMMMMMMMMCCCCCCCCAAOJJK........",
    "........KGGGOOWWWWWWWWWWWWWWWWWWWWWCCCCCCCCOOOJJK........",
    "........KWGGGGOOWWWWWWWWWWWWWWWWWWWCCCCCCOOOOOJSK........",
    "........KWWGGGGYOOOWWWWWWWWWWWWWWWWCCCOOOTTOOOSSK........",
    "........KBWWWGGYYYYYOOOOOOWWWWWOOOOOOGGTTTTOSSSBK........",
    ".........KAWWWWYYYYYYYYYYYYGGGGGGGGGGGGTTTAASSBK.........",
    ".........KBAWWWWWYYYYYYYYYYGGGGGGGGGGGGTCCAASBBK.........",
    "..........KBAWWWWWWWWYYYYYYGGGGGGGGGCCCCCCAABBK..........",
    "...........KBBAWWWWWWWWWWWWWWWWWWWCCCCCCCCBBBK...........",
    "............KKBBAAWWWWWWWWWWWWWWWWCCCCCSSBBKK............",
    "..............KKBBAAAAWWWWWWWWWWWWCSSSSBBKK..............",
    "................KKKBBBBAAAAAAAAAAABBBBKKK................",
    "...................KKKKKBBBBBBBBBKKKKK...................",
    "........................KKKKKKKKK........................"
  ] };
  const foil = { x: -27, y: -30, rows: [
    ".................AAAAAAAWWWWWWWWCCCCCC.................",
    ".............AAAAAAAWWWWWWWWWWWCCCCCCCCCWW.............",
    "..........AAAAAWWWWWWWWWWWWWWWWWWWAASCCWWWWCC..........",
    "........AAAAAWWWWWASAWWWWWWWWCCCCCCSAWWASWCCCCC........",
    "......AAAAWWWWAAAAAAWWWWWWWWCCCCCCCCCWWWSAWSCCCCW......",
    ".....AAAWWWSAAAAAAAWWWWWWWWCCCCCCCCCCWWWCCCAAACCWW.....",
    "...AAAWWWAAAAAAAAAAWWWWWWWWCCCCCCCCCWWWWCCCCCCASWWCC...",
    "..AAWWWSAAAAAAAAAAWWWWWWWWCCCCCCCCCWWWWCCCCCCCWAACCCC..",
    "..AWAWAAAAAAAAAAAWWWWWWWWCCCCCCCCCWWWWCCCCCCCWWWCACCC..",
    ".AAAWAAAAAAAAAAAWWWWWWWWCCCCCCCCCWWWWCCCCCCCWWWCCCACCA.",
    "AAAASAAAAAAAAAAWWWWWWWWCCCCCCCCCWWWWCCCCCCCWWWCCCCASAAA",
    "AAAWAAAAAAAAAAWWWWWWWWCCCCCCCCCWWWWCCCCCCCWWWCCCCCCAAAA",
    "AAAWAAAAAAAAAWWWWWWWWCCCCCCCCCWWWWCCCCCCCWWWCCCCCCASAAA",
    "AAAWAAAAAAAAWWWWWWWWCCCCCCCCCWWWWCCCCCCCWWWCCCCCCAASAAA",
    "AAAASAAAAAAWWWWWWWWCCCCCCCCCWWWWCCCCCCCWWWCCCCCCAASAAAA",
    "AAAAWAAAAAWWWWWWWWCCCCCCCCCWWWWCCCCCCCWWWCCCCCCAAASAAAA",
    "AAAAAWAAAWWWWWWWWCCCCCCCCCWWWWCCCCCCCWWWCCCCCCAAASAAAAA",
    "SAAAAAWAWWWWWWWWCCCCCCCCCWWWWCCCCCCCWWWCCCCCCAASSAAAAAS",
    "BSAAAAAAAWWWWWWWCCCCCCCCCWWWWCCCCCCCWWWCCCCCCASAAAAAASB",
    ".BAAAAAWWAAAWWWCCCCCCCCCWWWWCCCCCCCWWWCCCCCSSSAAAAAAAB.",
    "..SSAAWWWWWSAAACCCCCCCCWWWWCCCCCCCWWWCCCSSSAAAAAAAASS..",
    "...BSAAAWWWWWCAAAASACCWWWWCCCCCCCWWSASSSACAAAAAAAASB...",
    "....BSSAAAWWCCCCCCAASSAAASSSSSSSSSAASCCCCAAAAAAASSB....",
    ".....BSSSAAAACCCCCCCWWWCCCCCCCCCCCCCCCCCAAAAAASSSB.....",
    ".......BSSSAAAAAACCWWWACWWWWWWWCCCBCCCAAAAAASSSB.......",
    ".........BBSSSAAAAAAAAACCCCCCCCCCCBAAAAAASSSBB.........",
    "...........BBBSSSSSAAAACCCCCCCCCCCAASSSSSBBB...........",
    "..............BBBBBSSBACCCCCCCCCCCABBBBBB..............",
    "...................BBBAACCCCCCCCCAAB...................",
    ".....................BBASSSSSSSSSABB...................",
    "......................BBAAAAAAAAABB....................",
    ".......................BBBBBBBBBBB.....................",
    "........................BBBBBBBBB......................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 39, 1, 1);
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
    const t = frame % 62;
    const peel=pulse(t,4,20,31,47);
    paint(cup);
    const h=Math.round(foil.rows.length*(1-.53*peel));
    for(const edge of [true,false]){
      for(let j=0;j<h;j++){
        const row=foil.rows[Math.round(j*(foil.rows.length-1)/(h-1))];
        for(let i=0;i<row.length;i++){
          if(row[i]===".")continue;
          const x=foil.x+i,y=foil.y+j+Math.round(peel);
          if(edge)disc("K",x,y,1);
          else dot(x,y,row[i]);
        }
      }
    }
    const y=-3-Math.round(13*peel);
    if(peel>.25){
      stroke(-6,y-3,8,y-3,2,"S");
      line("C",-5,y-2,7,y-2);
    }
    return canvas;
  };
})();
return cupnoodles_iso;
},
function(){
const natto_iso = (() => {
  // 納豆　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", B: "#575677", S: "#818db3", A: "#acbfdf",
    C: "#deeeff", W: "#fffefa", Y: "#f2ae59", O: "#d88534",
    H: "#8e4420", q: "#fff8d8b4", T: "#ea9e54", F: "#fff4d2",
    I: "#ffe3af", J: "#b05820", j: "#7c391c"
  };
  const tray = { x: -32, y: -24, rows: [
    "..............................KKKKK..............................",
    "............................KKCCCCCKK............................",
    "..........................KKCCWWWWWCCKK..........................",
    "........................KKCCWWjjjWWWWCCKK........................",
    "......................KKCCWWjjJJJjWWWWWCCKK......................",
    "....................KKCCWWWjTIIOOOjWWWWWWCCKK....................",
    "..................KKCCjjjjWjTYITTOOjSjjjjWWCCKK..................",
    "................KKCCWjJJJJjJOOTTTOOJjJJJJjWWWCCKK................",
    "..............KKCCWWjTIIOOOjOOOjjjjjIITTOOjWWWWCCKK..............",
    "............KKCCWjjjjTYITTOOjOjJJJJjYITTOOjWjjjjWCCKK............",
    "..........KKCCWWjJJJjjOTTTOOjjIITTOOjTOOOOHjJJJJjWWCCKK..........",
    "........KKCCWWWjIITTOOjOOOOOjTYITTOOjOjjjjjTIIOOOjWWWCCKK........",
    "......KKCjjjjWjTYITTOOjjjjjOjTTTOOOOHjJJOOjTYITTOOjWWWWCCKK......",
    "....KKCCjJJJJjJTTTOOOOjOOJJjHOOOOOOOjIITTOOjOTTTOOHjjjjWWCCKK....",
    "..KKCCWjTIIOOOjOOOOOOjTIIOOJjOOjjjjjJYITOOOjjjjOOOjJJJJjWWWCCKK..",
    ".KCCWWWjTYITTOOjOjjjjjOYITOOJjjJJJJjTTTOOOjjJJJjOjIITTOOjWWWWCCK.",
    "KCWWWWjHOOTTTOOjjJJOJjOOTTTOOjIITTOOjOOOOjTIIOOOjTYITTOOjWWWWWWCK",
    "KCCWWWjHOOOOOOOjIITTOOjOOjjjjTYITTOOjjjjOjTYITTOOjTTOOOOHjSWWWCCK",
    "KCCCCWWSHOOOOOjJYITOOOjjjJJJjjTTOOOjJJJJjJOOTTTOOJjOOOOOHSWWCCCCK",
    "KACCCCCWWjJJJJjTTTOOOOjJIITOOJjOOOjTIIOOOjOOOOOOOHjOOOOjWWCCCCCAK",
    "KAAACCCCWWWjHjHOOOOOOJjjjITTOOjOOOjTYITTOOjOOOOOOHjJJjWWWCCCCAAAK",
    "KBAAAACCCCWWWjHOOOOOjjJJJjTOOOJjjjjOOTjjjjJjJJJHHjHjWWWCCCCAAAABK",
    ".KBBAAAACCCCWWWjJOJjTIIOOOjOOOjJJJJjOjJJJJjjHHHHjjWWWCCCCAAAABBK.",
    "..KKBBAAAACCCCWWWjHjTYITTOOjOjIITTOOjTIIOOOjjjjjWWWCCCCAAAABBKK..",
    "....KCBBAAAACCCWWWWjOOTTTOOJjTYITTOOjTYITTOOjjWWWWCCCAAAABBSK....",
    "....KSCCBBAAAACCCWWWWjOOOOOHjTTTOOOjHOOTTTOjWWWWCCCAAAABBAAK.....",
    "....KSCCWWBBAAAACCCWWWWjOOOjHOOOOOOjHOOOOjWWWWCCCAAAABBAAASK.....",
    ".....KCCCWWWBBAAACCCWWWWWjHjHOOOOOOjHHOjWWWWWCCCAAABBSAAAASK.....",
    ".....KSCCWWWWWBBAAACCCWWWWWjjHJJJJHHjjWWWWWCCCAAABBASAAAAASK.....",
    ".....KSCCWWWWWWWBBAAACCCWWWWWjHHHHHjWWWWWCCCAAABBAAASAAAASK......",
    ".....KSSCWWWWWAWWWBBAAACCCWWWWWjjjWWWWWCCCAAABBAAACCSAAAASK......",
    "......KSSSWWWWAWWWWWBBAAACCWWWWWWWWWWWCCAAABBAAACCAASAAASK.......",
    ".......KKSSSWWAWWWWWWWBBAAACCWWWWWWWCCAAABBAAACCAAAAAASKK........",
    ".........KKSSSAWWWWWWWWWBBAAACCWWWCCAAABBAAACCAAAAAASKK..........",
    "...........KKSSSWWWWWWWWWWBBAAACCCAAABBAAACCAAAAAASKK............",
    ".............KKSSSWWWWWWWWWWBBAAAAABBAAACCAAAAAASSK..............",
    "...............KKSSCWWWWWWWWWCBBBBBAAACCAAAAAASSKK...............",
    ".................KSSSCWWWWWWWCWWCAAACCAAAAAASSKK.................",
    "..................KKSSSCWWWWWCWWCAACAAAAAASSKK...................",
    "....................KKSSSCWWWCWWCAAAAAAASSKK.....................",
    "......................KKSSSCCCWWCAAAAASSSK.......................",
    "........................KKSSSCWWCAAASSSKK........................",
    "..........................KKSSSCCASSSKK..........................",
    "............................KKSSSSSKK............................",
    "..............................KKKKK.............................."
  ] };
  const bean = { x: -6, y: -5, rows: [
    "....jjjjjjj..",
    "...jFFTOOOOj.",
    "..jFFFTTOOOOj",
    ".jTFFTTTYOOOj",
    "jOOTTTTTOOOOj",
    "jOOOTTOOOOOHj",
    "jOOOOOOOOOHHj",
    "jHOOOOOOOHHj.",
    ".jHHHHHHHHj..",
    "..jHHHHHjj...",
    "...jjjjj....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 44, 1, 1);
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
    const t = frame % 56;
    const lift=pulse(t,3,18,20,39);
    const h=Math.round(15*lift);
    paint(tray);
    for(const [x,y] of [[-13,-3],[3,2],[8,-6],[-5,1]]){
      stroke(x,y,-3+Math.round(lift),-7-h,1,"q");
    }
    stroke(-18,-10,9,-5,1,"q");
    stroke(4,-4,19,-10,1,"q");
    paint(bean,-3+Math.round(lift),-7-h);
    return canvas;
  };
})();
return natto_iso;
},
function(){
const potatochip_iso = (() => {
  // ポテトチップス　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", G: "#ffca39", Y: "#ffe86c", O: "#e2881d",
    H: "#974815", T: "#ffac28", F: "#fffcda", I: "#fff19f"
  };
  const crisp = { x: -31, y: -19, rows: [
    "................................HHH............................",
    "............................HHHHOOOHHHH........................",
    ".........................HHHHHGGGTTOOHHHH......................",
    "........................HHHTGGGGGGGGGTOOHHH....................",
    ".......................HHTGGGYYYYYYYYGGTTOHHH...............HH.",
    ".....................HHTGGGYYYYYYYYFYYYGGTTHHHH..........HHHOH.",
    "....................HTGGGYYYYYYYYYFYFYYYYGGTTHHHH....HHHHHOTGHH",
    "...................HGGGYYYYYYYYYYTYYYTYYYYYGGTHHHHHHHHHHHTTGIHH",
    "..................GGGYYYFFYYYYYYYYTTTYYYYYYYYGGTOOHHHHTTTTIIGHH",
    "................HGGYYYFFYYYYYYYYYYYYYYYYYYYYYYGGGTTTTTTTGIGGTOH",
    "..............HGGYYYFFYYYFFFYYYYYYYYYYYYYYYYYYYGGGGGTTGGIGGGTOH",
    "HHH.......HHHGGYYYFFYYYFFYYYFFYYYYYYYYYYYYYYYYYYGGGGGGGIGGGGTOH",
    "HGGGGGGGGGGGGYYYFFYYYYYYYYYYYYYYYYYYYYYYFYYYYYYYYGGGGGGIGGGGTOH",
    "HTGGGGGGGYYYFFFFYYYYYYTYYYYYYYTYYYYYYYFFYFFYYYYYYYGGGGIGGGGTTO.",
    "HOIGGYYFFFFFYYYYYYYYYYYTTYYYTTYYYYYYYYYYYYYYYYYYYGGGGIGGGGGTTO.",
    "HOTIGGYYFYYYYYYYYYFYYYYYYTTTYYYYYYYYYTYYYYYTYYYYYGGGIGGGGGGTTO.",
    "HOOGIGGYFYYYYYYYYFYFYYYYYYYYYYYYYYYYYYTYYYTYYYYYGGGIGGGGGGTTTH.",
    "HHOTGIGTYTYYYYYYTYYYTYYYYYYYYYYYYYYYYYYTTTYYYYYGGGIGGGGGGGTTOH.",
    "HHOTGIGGTYYYYYYYYTTTYYYYYYYYYYYYFYYYYYYYYYYYYYGGGGIGGGGGGTTTOH.",
    ".HOOTFIGGYYYYYYYYYYYYYYYYYYYYYFFYFFYYYYYYYYYYYGGGIGGGGGGTTTOOH.",
    ".HOOTGFIGGYYYYYYYYYYYYYYYFYYYYYYYYYYYYYYYYYYYGGGIGGGGGGTTTTOH..",
    ".HOOOTGFFIGYYYYYYYYYYYYYYFYYYTYYYYYTYYYYYYYYGGYFYGGGGGTTTTOOH..",
    ".HOOOTGGGFIGYYYYYYYYYYYYTYTYYYTYYYTYYYYYYYYGGYFYFYGGGTTTTTOH...",
    "..HOOTTGGGFFIYYYYYYYYYYYYTYYYYYTTTYYYYYYYGGGITYYYTGGTTTTTOOH...",
    "..HOOOTTGGGGFFIYYYYYYYYYYYYYYYYYYYYYYYYGGGIIGGTTTGGTTTTTTOH....",
    "...HOOTTTGGGGGFFIGGYYYYYYYYYYYYYYYYYYGGGGIGGGGGGGGTTTTTTOHH....",
    "...HHOOTTTTGGGGGFFIIGGGYYYYYYYGGGGGGGGGGGGGGGGGGGTTTTTTOOH.....",
    "....HHOOOTYYGGGGGGGGIIIIGGGGGGGGGGGGGGGGGGGGGGGGTTTTTOOOH......",
    ".....HHOTOOTYYGGGGGGGGIGIIIIIIIIGGGGGGGGGGGGGGTTTTTTOOOH.......",
    ".....HHOOOTOOTYYGGGGIIGIIGGGGGGGGGGGGIGGGGGTTTTTTTTOOHH........",
    "......HHOOOOTOOTYYYTTGGGTTGGGGGGGGGGIGIGTTTTTTTTTOOHHH.........",
    ".......HHHOOOTTOOTTGGTTTYGGGGGGGGGGTGGGTTTTTTTTOOHHHH..........",
    ".........HHHOOOTTOOTTTGGGGGGGGGGGGTTTTTTTTTTTOOHHHHH...........",
    "...........HHHOOOTTOOOOTTTTTTTTTTTTTTTTTTTTOOHHHHH.............",
    ".............HHHOOOTTTTOOOOOTTTTTTTTTTTTOOOOHH.................",
    "..............HHHHOOOTTTTTTTOOOTTTTTTTOOOOHH...................",
    "................HHHHHOOTTTTTTTTOOOOOOOOOHH.....................",
    "..................HHHHHHOOOOOOOOOOOOOOHHH......................",
    "....................HHHHHHHHHHHHHHHHHHH........................",
    "........................HHHHHHHHH.............................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 40, 1, 1);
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
    const a=t*Math.PI/28;
    function motion(x){
      const curl=4.2*(x/29)**2*Math.sin(a+x/18);
      return Math.round(curl+Math.cos(a)*(1-(x/30)**2));
    }
    for(const edge of [true,false]){
      each(crisp,(x,y,c,i,j)=>{
        const outside=(u,v)=>(crisp.rows[v]?.[u]||".")===".";
        const d=motion(x);
        if((outside(i,j+1)||outside(i,j-1))&&outside(i-1,j+d-motion(x-1))&&outside(i+1,j+d-motion(x+1)))return;
        if(edge)disc("K",x,y+d,1);
        else dot(x,y+d,c);
      });
    }
    return canvas;
  };
})();
return potatochip_iso;
},
function(){
const chococornet_iso = (() => {
  // チョココロネ　54コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", D: "#4b2430", G: "#ffb344", O: "#d4721b",
    H: "#6a281a", w: "#c57951", T: "#f69825", F: "#fff2c8",
    I: "#ffdc8d", J: "#ae4817", j: "#442028", k: "#864337"
  };
  const tip = { x: -30, y: -21, rows: [
    ".......KKKK......",
    ".....KKGGTTKK....",
    "....KGGIIGGTTK...",
    "...KGIFIIGGGTTK..",
    "..KGFFFIIGGGTTOK.",
    ".KGGFIIIGGGGTTOJK",
    ".KGGIIGGGGGGTTOOK",
    "KTGGGGGGGGGTTTOOK",
    "KTGGGGGGGGGTTTOOK",
    "KTGGGGGGGGTTTOOJK",
    "KTTGGGGGGTTTTOOJK",
    "KTTTTTTTTTTTOOOHK",
    "KTTTTTTTTTTOOOJHK",
    "KOTTTTTTTTOOOJHHK",
    "KOOOTTTTOOOOJHHK.",
    "KJOOOTTOOOOJHHHK.",
    ".KJOOOOOOJJHHHK..",
    "..KHJJJJJHHHHK...",
    "...KHHHHHHHHK....",
    "....KKHHHHKK.....",
    "......KKKK......."
  ] };
  const second = { x: -27, y: -23, rows: [
    "............KKKK.......",
    "..........KKTTTTKK.....",
    "........KKGIGGGGTTK....",
    ".......KIIIIIGGGGTTK...",
    "......KIFFFIIGGGGTTTK..",
    ".....KTFFFIIGGGGGGTTOK.",
    "....KTFFFIIIGGGGGTTTOK.",
    "....KGIIIIIGGGGGGTTTOK.",
    "...KTGGIGGGGGGGGGTTTOK.",
    "...KTGGGGGGGGGGGTTTTOJK",
    "..KTGGGGGGGGGGGGTTTOOJK",
    "..KTGGGGGGGGGGGTTTTOOHK",
    ".KTTGGGGGGGGGGTTTTTOOHK",
    ".KTTTGGGGGGGGTTTTTOOJK.",
    ".KTTTTGGGGGGTTTTTOOOJK.",
    ".KTTTTTTTTTTTTTTOOOJHK.",
    "KOTTTTTTTTTTTTTOOOOJHK.",
    "KOOTTTTTTTTTTTOOOOJHK..",
    "KOOOTTTTTTTTTOOOOJHHK..",
    "KJOOOTTTTTTOOOOOJHHK...",
    ".KOOOOTTTOOOOOOJJHHK...",
    ".KJOOOTTTOOOOJJHHHK....",
    ".KJJOOTTTOOOJJHHHHK....",
    ".KHJJJOOJJJJHHHHHK.....",
    "..KHHJJJJJHHHHHHK......",
    "...KHHHHHHHHHHHK.......",
    "....KHHHHHHHHKK........",
    ".....KKHHHHKK..........",
    ".......KKKK............"
  ] };
  const third = { x: -21, y: -23, rows: [
    "................KKKKK........",
    "..............KKTTTTTKK......",
    "...........KKKGGGGGGGTTK.....",
    ".........KKIIIIIGGGGGGTTK....",
    "........KIIFFIIIGGGGGGTTTK...",
    ".......KIFFFFIIIGGGGGGGTTTK..",
    ".......KFFFFFIIGGGGGGGGTTTK..",
    "......KIFFFFIIIGGGGGGGGTTTOK.",
    "......KIFFIIIIGGGGGGGGGTTTOK.",
    ".....KTIIIIIGGGGGGGGGGTTTTOK.",
    "....KTGGGGGGGGGGGGGGGGTTTTOJK",
    "....KTGGGGGGGGGGGGGGGGTTTTOJK",
    "...KTTGGGGGGGGGGGGGGGTTTTOOJK",
    "...KTTGGGGGGGGGGGGGGTTTTTOOJK",
    "..KTTGGGGGGGGGGGGGGGTTTTTOOJK",
    "..KTTTGGGGGGGGGGGGGTTTTTOOOHK",
    ".KOTTTGGGGGGGGGGGGTTTTTOOOJHK",
    ".KOTTTGGGGGGGGGGTTTTTTTOOOJK.",
    ".KOTTTTGGGGGGGGTTTTTTTOOOJHK.",
    ".KOTTTTTTTGTTTTTTTTTTOOOOJHK.",
    "KOOTTTTTTTTTTTTTTTTTOOOOJHHK.",
    "KOOTTTTTTTTTTTTTTTTOOOOJJHK..",
    "KOOTTTTTTTTTTTTTTTOOOOOJHHK..",
    "KOOOTTTTTTTTTTTTOOOOOOJHHK...",
    "KJOOOTTTTTTTTTTOOOOOOJJHHK...",
    "KJOOOOOTTTTTOOOOOOOOJJHHK....",
    "KHOOOOOTTTTTOOOOOOJJJHHHK....",
    ".KJOOOOTTTTTOOOOOJJHHHHK.....",
    ".KJJOOOTTTTTOOOJJJHHHHK......",
    ".KHJJOOOTTTOOJJJJHHHHHK......",
    "..KHJJJJJJJJJJJHHHHHHK.......",
    "..KHHHJJJJJJHHHHHHHHK........",
    "...KHHHHHHHHHHHHHHKK.........",
    "....KHHHHHHHHHHHHK...........",
    ".....KHHHHHHHHHKK............",
    "......KKHHHHHKK..............",
    "........KKKKK................"
  ] };
  const fourth = { x: -14, y: -21, rows: [
    "...................KKKKKKK.........",
    "..............KKKKKTGGGGTTKK.......",
    ".............KIIIIIGGGGGGGTTKK.....",
    "...........KKIIIIIIIGGGGGGGTTTK....",
    "..........KIIFFFFIIIGGGGGGGTTTOK...",
    "..........KIFFFFFIIIGGGGGGGGTTTK...",
    ".........KIFFFFFIIIGGGGGGGGGTTTOK..",
    "........KIFFFFFIIIGGGGGGGGGGTTTTK..",
    "........KIFFFFIIIIGGGGGGGGGGTTTTOK.",
    ".......KTIIIIIIIGGGGGGGGGGGGTTTTOK.",
    "......KTGGIIIIIGGGGGGGGGGGGGTTTTOK.",
    "......KTGGGGGGGGGGGGGGGGGGGTTTTTOJK",
    ".....KTGGGGGGGGGGGGGGGGGGGGTTTTTOOK",
    "....KTTGGGGGGGGGGGGGGGGGGGTTTTTOOOK",
    "....KTTGGGGGGGGGGGGGGGGGGGTTTTTOOJK",
    "...KTTTGGGGGGGGGGGGGGGGGGTTTTTTOOJK",
    "...KTTTGGGGGGGGGGGGGGGGGTTTTTTOOOJK",
    "..KOTTTGGGGGGGGGGGGGGGGTTTTTTTOOOHK",
    "..KTTTTGGGGGGGGGGGGGGGTTTTTTTOOOJHK",
    "..KTTTTGGGGGGGGGGGGGGTTTTTTTOOOOJK.",
    ".KOTTTTTGGGGGGGGGGGTTTTTTTTTOOOJJK.",
    ".KOTTTTTTGGGGGGGGGTTTTTTTTTOOOOJHK.",
    ".KOTTTTTTTTTGGTTTTTTTTTTTTOOOOJJHK.",
    ".KOTTTTTTTTTTTTTTTTTTTTTTOOOOOJHK..",
    "KOOTTTTTTTTTTTTTTTTTTTTTOOOOOJJHK..",
    "KOOOTTTTTTTTTTTTTTTTTTTOOOOOJJHHK..",
    "KOOOTTTTTTTTTTTTTTTTTOOOOOOJJHHK...",
    "KOOOOTTTTTTTTTTTTTTTOOOOOOOJHHHK...",
    "KJOOOOTTTTTTTTTTTTOOOOOOOOJJHHK....",
    "KJOOOOOOTTTTTTTOOOOOOOOOJJJHHHK....",
    "KJOOOOOOOTTTTTOOOOOOOOOJJJHHHK.....",
    "KHJOOOOOOTTTTTOOOOOOOOJJJHHHK......",
    ".KJJOOOOOTTTTTOOOOOOJJJHHHHHK......",
    ".KHJJOOOOOTTTOOOOOJJJJHHHHHK.......",
    ".KHJJJOOOOOOOOOOJJJJHHHHHHK........",
    "..KHJJJJJJJJJJJJJJHHHHHHHK.........",
    "..KHHHJJJJJJJJJJHHHHHHHHK..........",
    "...KHHHHHHHHHHHHHHHHHHHK...........",
    "...KHHHHHHHHHHHHHHHHHHK............",
    "....KHHHHHHHHHHHHHHHKK.............",
    ".....KKHHHHHHHHHHHHK...............",
    ".......KKHHHHHHHKKK................",
    ".........KKKKKKK..................."
  ] };
  const mouth = { x: -5, y: -18, rows: [
    ".....................KKK...........",
    ".................KKKKTTTKKK........",
    "..............KKKIGGGGGGTTTKK......",
    "............KKIIIIIIGGGGGGTTTK.....",
    "...........KIIIIIIIIGGGGGGGTTTK....",
    "..........KIIFFFFIIIGGGGGGGTTTTK...",
    ".........KIIFFFFFIIIGGGGGGGGTTTOK..",
    ".........KIFFFFFIIIGGGGGGGGGTTTTK..",
    "........KIFFFFFIIIIGGGGGGGGGTTTTOK.",
    ".......KTIFFFFIIIIGGGGGGGGGGTTTTOK.",
    "......KTGIIIIIIIIGGGGGGGGGGGTTTTOOK",
    "......KTGIIIIIIGGGGGGGGGGGGTTTTTOOK",
    ".....KTGGGGIGGGGGGGGGGGGGGGTTTTTOOK",
    "....KTTGGGGGGGGGGGGGGGGGGGGTTTTTOOK",
    "....KTGGGGGGGGGGGGGGGGGGGGTTTTTTOOK",
    "...KTTGGGGGGGGGGGGGGGGGGGGTTTTTOOOK",
    "...KTTGGGGGGGGGGGGGGGGGGGTTTTTTOOOK",
    "..KTTTGGGGGGGGGGGGGGGGGGGTTTTTTOOOK",
    "..KTTTGGGGGGGGGGGGGGGGGGTTTTTTOOOJK",
    "..KTTTGGGGGGGGGGGGGGGGGTTTTTTTOOOJK",
    ".KTTTTGGGGGGGGGGGGGGGGTTTTTTTOOOOJK",
    ".KTTTTGGGGGGGGGGGGGGGTTTTTTTOOOOJHK",
    ".KTTTTTGGGGGGGGGGGGTTTTTTTTTOOOOJHK",
    "KOTTTTTTGGGGGGGGGGTTTTTTTTTOOOOJJHK",
    "KOTTTTTTTTGGGGGTTTTTTTTTTTOOOOOJHK.",
    "KOTTTTTTTTTTTTTTTTTTTTTTTOOOOOJJHK.",
    "KOTTTTTTTTTTTTTTTTTTTTTTOOOOOOJHHK.",
    "KOOTTTTTTTTTTTTTTTTTTTTOOOOOOJJHK..",
    "KOOTTTTTTTTTTTTTTTTTTTOOOOOOJJHHK..",
    "KOOOTTTTTTTTTTTTTTTTTOOOOOOJJHHHK..",
    "KOOOOTTTTTTTTTTTTTTOOOOOOOJJHHHK...",
    "KOOOOOTTTTTTTTTTTOOOOOOOOJJJHHHK...",
    "KOOOOOOOTTTTTTOOOOOOOOOOJJJHHHK....",
    "KJOOOOOOOTTTTTOOOOOOOOOJJJHHHHK....",
    "KJOOOOOOOTTTTTOOOOOOOOJJJHHHHK.....",
    "KHJOOOOOOTTTTTOOOOOOJJJHHHHHK......",
    "KHJJOOOOOTTTTTOOOOJJJJHHHHHHK......",
    ".KHJJJOOOOOTOOOOJJJJJHHHHHHK.......",
    ".KHHJJJJJJOJJJJJJJJHHHHHHHK........",
    "..KHHJJJJJJJJJJJJHHHHHHHHK.........",
    "..KHHHHHJJJJJHHHHHHHHHHHK..........",
    "...KHHHHHHHHHHHHHHHHHHHK...........",
    "....KHHHHHHHHHHHHHHHHKK............",
    ".....KHHHHHHHHHHHHHHK..............",
    "......KKHHHHHHHHHHKK...............",
    "........KKKHHHKKKK.................",
    "...........KKK....................."
  ] };
  const chocolate = { x: 3, y: -10, rows: [
    ".............KKKKKKKK........",
    "...........KKGIIIIGGGKK......",
    ".........KKIIIIIIIIIIGGK.....",
    "........KGIIIIIIIIIIIIGGK....",
    ".......KIIIIIIIIjjjjIIIGGK...",
    "......KIIIIIIIjjjjjjjjIIGGK..",
    ".....KIIIIIIjjkkkkkkkjjjGGHK.",
    ".....KIIIIIjkkkkkwwwwwkjjGGK.",
    "....KIIIIIjkkkkwwwwwwwwkjGGHK",
    "...KIIIIIjkkkkwwFFFwwwwkDjGJK",
    "...KIIIIjkkkkwwFFFwwwwwkkjGJK",
    "..KIIIIjkFkkwwFFFwwwwwwkkkGTK",
    "..KIIIIjFkkkwwwwwDDwwwkkkkjTK",
    ".KIIIIjkFkwwwwDDDDDDDkkkkkDTK",
    ".KIIIIjFkkwkwDDDDDDDDDkkkkDTK",
    ".KIIIjFkkwkkDDDjjjjjkDDkkkDTK",
    "KHIIIjFkkwkkDDjjjjjjjkDDkkDTK",
    "KIIIIFDkkkkDDjjjjjjjjjkDkkDJK",
    "KIIIIFDkkkkDDjkkjjjjjjkDkkDJK",
    "KIIIjFDkkkkDkkkwwwwKjjkDkkDJK",
    "KIIIFjDkkkkkkkwHHKKKKjkwkDDHK",
    "KIIIFjDkkkkkkwHHKKKKKjjwkDDK.",
    "KIIIjjDDkkkkkkHHKKKKjjwkDDJK.",
    "KTIIjjDDDkkkkkkHHKHjjjwDDDHK.",
    "KJIIjjDDDkkkkkkkkkjjjDDDDJK..",
    "KJIIIjDDDDkkkkkkkjjjDDDDDHK..",
    "KJTIIjjDDDDDkkkkDDkDDDDDJK...",
    "KJTIIjjDDkDDDDDDDDDkkDDDK....",
    "KHJTIIjjDDkkDDDDDkkDDDDHK....",
    ".KJJTIjjDDDDkkkkkDDDDDJK.....",
    ".KHJTTTjjDDDDDDDDDDDJJK......",
    "..KJJTTTTjjDDDDDTTTJJK.......",
    "...KJJJTTTTTTTTTTJJJK........",
    "....KJJJJTTTTTJJJJHK.........",
    ".....KJJJJJJJJJJHKK..........",
    "......KKHJJJJHHKK............",
    "........KKKKKKK.............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 39, 1, 1);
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
      const row = part.rows[Math.round(j*(part.rows.length-1)/Math.max(1,h-1))];
      for (let i = 0; i < w; i++) {
        const c = row[Math.round(i*(row.length-1)/Math.max(1,w-1))];
        if (c !== ".") dot(left+i, top+j, c);
      }
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    const parts=[tip,second,third,fourth,mouth];
    parts.forEach((layer,i)=>{
      const puff=pulse(t,2+i*3,8+i*3,12+i*3,20+i*3);
      stretch(layer,0,2,1+.035*puff,1+.1*puff,0,-Math.round(puff));
    });
    const filling=pulse(t,17,24,25,32)-.6*pulse(t,31,34,35,42);
    stretch(chocolate,10,6,1+.074*filling,1,0,Math.round(filling));
    return canvas;
  };
})();
return chococornet_iso;
},
function(){
const creampuff_iso = (() => {
  // シュークリーム　54コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", G: "#ffc65a", Y: "#ffe589", O: "#dc7624",
    H: "#753320", T: "#f9a338", F: "#fff5c8", I: "#ffde91",
    J: "#aa4f1c"
  };
  const lower = { x: -28, y: -6, rows: [
    ".....................KKKKKKKKKKKKKKK.....................",
    "................KKKKKOOOOOOOOOOOOOOOKKKKK................",
    ".............KKKOOOOOOOOOOOOOOOOOOOOOOOOOKKK.............",
    "..........KKKOOOOOOOHHHHHHHHHHHHHHHHHOOOOOOOKKK..........",
    "........KKOOOOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOOOOKK........",
    ".......KOOOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOOOK.......",
    ".....KKOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOKK.....",
    "....KOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOK....",
    "...KOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOK...",
    "..KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK..",
    "..KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK..",
    ".KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK.",
    ".KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK.",
    "KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK",
    "KOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOK",
    "KOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOK",
    "KOTHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOOK",
    "KOTHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOOK",
    "KJTTTHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHTOOJK",
    "KJTTTTHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHTTOOJK",
    "KHJTTTGGHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHTTTOOJHK",
    ".KJOTTTGIIIHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHTTTTTOOOJK.",
    ".KHOOTTTIIIIIIHHHHHHHHHHHHHHHHHHHHHHHHHHHHHTTTTTTTOJOJHK.",
    "..KHOOTTTGIIIIIIIIIGHHHHHHHHHHHHHHHHHTTTTTTTTTTTTJJOJHK..",
    "..KHHJOOTTTGIIIIIIIIIGGGGTTTTTTTTTTTTTTTTTTTTTTJJOJJHHK..",
    "...KHHJJOOTTTGGIIIIIIGGGGGTTTTTTTTTTTTTTTTTJJJJOOJJHHK...",
    "....KHHJOJOOTTTGGGGGGGGGGGGTTTTTTTTTTTTTTJJOOOOJJJHHK....",
    ".....KHHHOJJJOOTTTGGGGGGGGTTTTTTTTTTTTTTJOOOJJJJHHHK.....",
    "......KHHOOOOJJJOOOOOTTTTTTTTTTTTTOOOTJJOJJJJJHHHHK......",
    ".......KKHHHHOOOOOJJJOOOOOOOOTTTTTTTTJJJJJJJHHHHKK.......",
    ".........KKHHHHHJJOOJJTTTTTTTJJJJJJJJJJJJHHHHHKK.........",
    "...........KKHHHHHHHOOJJJJJJJJJJJJJJHHHHHHHHKK...........",
    ".............KKKHHHHHHHHHHHHHHHHHHHHHHHHHKKK.............",
    "................KKKKKHHHHHHHHHHHHHHHKKKKK................",
    ".....................KKKKKKKKKKKKKKK....................."
  ] };
  const custard = { x: -29, y: -8, rows: [
    "...................KKKKKKKKKKKKKKKKKKKKK...................",
    "...............KKKKYYYYYYYYYYYYYYYYYYYYYKKKK...............",
    "....KKKKKK.KKKKYYYYYYYYYYYYYYYYYYYYYYYYYYYYYKKKK..KKKKK....",
    "...KYFFFFYKYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYKKYYYYYK...",
    "..KFFFFFFFYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYFFFFFYK..",
    ".KYFFFFFFFFYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYFFFFFFFFYK.",
    "KYFFFFFFFFYFFFFYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYFFFFFFYK.",
    "KYFFFFFFFYFFFFFFYYYYYYYYYYYYYYYYYYYYYYYYYYYFFFFFFFYFFFFFFYK",
    "KYFFFFFFYFFFFFFFFYYYFFFYYYYYYYYYYYYYYYYYYYFFFFFFFFFYFFFFYYK",
    "KFFFFFFYFFFFFFFFFYFFFFFFFYYYYYYYYYYYYYYYYFFFFFFFFFFYFFFFYYK",
    "KFFFFFFYFFFFFFFFYFFFFFFFFFYYYYYYYYYYFFFFFYFFFFFFFFFYYYFFYYK",
    "KYFFFFYFFFFFFFFYFFFFFFFFFYYFFFFFFYYFFFFFFFYYFFFFFFFYYFFYYYK",
    "KYFFFFYFFFFFFFFYFFFFFFFFFYFFFFFFFFFFFFFFFFFYFFFFFFFYYFYYYYK",
    "KYFFFFYFFFFFFFYFFFFFFFFFYFFFFFFFFFYFFFFFFFFYYFFFFFFYYYYYYTK",
    "KTYFFFYFFFFFFFYFFFFFFFFYFFFFFFFFFFYYFFFFFFFFYFFYFFFYYYYYYJK",
    "KJTYFFYFFFFFFFYFFFFFFFFYFFFFFFFFFFYYFFFFFFFFYYYFFFYYYYYYTK.",
    ".KJTYYTFFFFFFFYFFFFFFFFFFFFFFFFFFFYYFFFFFFFFYYYFFYYYYYYTJK.",
    "..KJTYJFFFFFFYYFFFFFFFYFFFFFFFFFFFYYFFFFYFFYYYFFYYYYTTTJK..",
    "...KJTTYFFFFFYYFFFFFFFYFFFFFFFFYFFYYFFFYFFFYYYFYYYYYJJJK...",
    "....KJJTYFFFYFYFFFFFFYFFFFFFFFYFFYYYFFFYFFYYYYYYYYYTJJK....",
    ".....KJJTYFFYFTFFFFFFYFFFFFFFFYFFYYYFFYFFYYYYTYYYYYJJK.....",
    "......KKJTYYYYJYFFFFYFFFFFFFFYFFYYYYFFYFYYYYYJYYYYTKK......",
    "........KJTYYYYTYYFFYYYFFFFFFYFYYYYYFYFYYYYYTYYYTTJK.......",
    ".........KJTTTTJTYYYYYYTFFFFYFYYYYYTYYYYYYYTJTTTJJK........",
    "..........KJJJJJJTTYYYYJTYYYYYYYYYTJYYYYYYTJJJJJJK.........",
    "...........KKKKKKJJTTTTTJYYYYYYYYYJTTYYTTTJJJJKKK..........",
    ".................KKJJJJJJJTYYYYYTJJJJJJJJJKKKK.............",
    "...................KKKKKKJJTTTTTJJKKKJJJKK.................",
    ".........................KKJJJJJKK...KKK...................",
    "...........................KKKKK..........................."
  ] };
  const top = { x: -29, y: -28, rows: [
    "...........................KKKKKK..........................",
    "........................KKKGGGGGGKK........................",
    "......................KKGGGGGGGGGGGKK......................",
    ".....................KGGGGGGGGGGGGGGGK.....................",
    "................KKKKKGGGIIIIIIGGGGGGGKKKKKK................",
    "..............KKGGGGGGIIIIFFFIGGGGGGGGGGGGGKKK.............",
    "............KKGGGGGGGIIIFFIIIIGGGGGGGGTGGGGGGGK............",
    "...........KGGGGGGGGGIIIIIIIIGGGGGGGGGTGGGGGGGGK...........",
    "..........KGGYYYYYYGGIIIIIIGGGGGGGGGGTTTGGGGGGGGK..........",
    ".........KGGYYYYYYYGGGGGGGGGGGGGGGGGGTTTGGGGGGGGGK.........",
    ".......KKGGYYYYFFFFTGGGGGGGGGTTTTGGGTTTTGGGGGGGGGTK........",
    "......KTTGGYYFFYYYYYGTGGGGTTTTTTTTTTTTTOGGGGGGGGGGK........",
    "......KTTGGYYYYGGGGGGGTGTTGGGGTTTTTTTTTOGIIIGGGGGGTK.......",
    ".....KTTGGGGGGGYYYYGGTTTTGGGGGGGTTTTTTTGGGGGIGGGGGTK.......",
    "....KTTTGGGGYYYYYFFGGOOTGTTGGGGGTTTTTTTTGGGGGIIGGGTTK......",
    "...KOTTTGGGGGGFFFIIIGGTGGGGTTYYTTTTTTTTTGGGGGGGIGTTTTK.....",
    "..KOTTTGGGGGGGIIGGGGGGTGGGYYGTTTTTTTTTTTTGGGGGGGGTTTTTK....",
    "..KTTGGGGGGGGGGGGGGGGTTGGGGGGGGTTTTTTTTTOTGGGGGGTTTOTTTK...",
    ".KTTGGGIGGGGGGGGGGGGGTTTTGGGGTTTTTTTOTTTOGTGGGGTTTTOTTTOK..",
    ".KTTGGIGGTGGGGGGGGGGGTTTTTTTTTTTTTTOTTTTOOTGGGTTTTTTTTTTOK.",
    "KTTGGIGGGTGGGGGGGGTTTTTTTTTTTOOTTOOTTTTOOTGGTTTTTTOTTTTTOK.",
    "KTTTGGGGIIIGGGGGTTGTTTTTTTTTOTTOOTTTTTTTTTTTTJTTTOTTTTTTOHK",
    "KTTTTTGITTOTTOGTGTTTTTTTTTTOTTTTTTTTTTTJJTTTJTTTOOTTTTTTOOK",
    "KTTTTTITTTOOOTTTTTTTTTOOTTOTTTTTTTTTTTJTTJJJTTTOOTTJTTTOOOK",
    "KOTTTTTTTTOOOTGTTTTTOOTTOOTTTTTTJJTTJJGGGGTTTTTTOTTJTTTOOOK",
    "KJTTTTTTTTTOTTTTOOOOTTTTTTTTTTTTTTJJGGIIIGGTTTTTTTJTTTOOOJK",
    "KOOTTOTTTTTOTTTTTTTTTGGGGGTTTTTOTTTTOIGGGGTTTTTTTOJTTTOOOJK",
    "KJJOTTOOTTTTOTTTTTTGGGIIIIGGTTTOTTTTOGGGGGGGGTTTTJTTTOOOOJK",
    "KJOOOOOTOTTTOTTTTGGGIIGGGGGGGGTTOTTOOOGGTTTTTTTTJOOOOOOOJJK",
    ".KJJJOOOOOOTOTTTTTGGGGGTTTTTTTTTOTTOOOTTTTTTTTTTJOOOOOOJJHK",
    ".KJOJJOOOOOOTOTTTTTTGTTTTTTTTTTTOOOOOOTTTTTTTTTJOOOOOOJJJK.",
    ".KHJJJJJJOOJTTOTTTTGTTTTTTTTTTTTTOOOOJTTTTTTTTJOOOJOJJJJHK.",
    "..KHJJJJJJOJOTOTTTTTGGTTTTGGGTTTOOOOOJTTTTTTTHOOOOJJJJJHK..",
    "..KHHJJJJJOOOOTOTTTTTTGGGGTTTTTOOOOOOHHTTTOHHOOOOJJJJJHHK..",
    "..KHHHJJJJOOOOOOTTTTTTTTTTTTTOOOOOOOOHOHHHHOOOOOJJJJJHHK...",
    "...KKHHHJJOOOJOOOOJJTTTTTOOOOOOOOOOJHOOOOOOOOOJJJJJJHKK....",
    ".....KKHHHJJOJJOJOOOJJOOOOOOOOOOOJJJHJJJJOJJJJJJJJHKK......",
    ".......KKHHHHHHHHHJOOOJJOOOOOOOJJJJOJJJJJJJJJJJJKKK........",
    ".........KKHHJJJJJHJJJJJJJJJJJJJJJJOOJJJJJJJJJKK...........",
    "...........KKHHHJJJHHJJJJJJJJJJJJJJJJJJJJJJHKK.............",
    ".............KKHHHJJJHJJJJJJJJJJJJJJJJHHHHKK...............",
    "...............KKKKHHJJJJHHHHHHHHHHHHHHHKK.................",
    "...................KKKKKKKHHHHHHHHHKKKKK...................",
    "..........................KKKKKKKKK........................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 42, 1, 1);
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
      const row = part.rows[Math.round(j*(part.rows.length-1)/Math.max(1,h-1))];
      for (let i = 0; i < w; i++) {
        const c = row[Math.round(i*(row.length-1)/Math.max(1,w-1))];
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
    const t = frame % 54;
    const lift=pulse(t,3,16,20,35);
    const squish=pulse(t,20,34,36,46);
    paint(lower);
    stretch(custard,0,9,1+.085*squish,1+.17*lift);
    paint(top,0,-Math.round(4*lift)+Math.round(squish));
    return canvas;
  };
})();
return creampuff_iso;
},
function(){
const montblanc_iso = (() => {
  // モンブラン　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", W: "#fffefa", G: "#ec9e3f", O: "#c07124",
    H: "#733821", T: "#efa439", F: "#fff0ac", I: "#ffd96b",
    J: "#994425"
  };
  const sponge = { x: -29, y: -2, rows: [
    "......................KKKKKKKKKKKKKKK......................",
    "................KKKKKKWWWWWWWWWWWWWWWKKKKKK................",
    ".............KKKWWWWWWWWWWWWWWWWWWWWWWWWWWWKKK.............",
    "..........KKKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWKKK..........",
    "........KKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWKK........",
    "......KKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWKK......",
    ".....KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWK.....",
    "....KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWK....",
    "...KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWK...",
    "..KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWK..",
    ".KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWK.",
    ".KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWK.",
    "KFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWK.",
    "KFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWIK",
    "KFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWIK",
    "KIFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWIIK",
    "KHFFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWIIHK",
    ".KIFFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWIIIK.",
    ".KHIFFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWIIIHK.",
    ".KOHIIFFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWIIIIHHK.",
    ".KOOHIIFFFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFIIIIHHHK.",
    ".KOOOHHIIFFFFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFIIIIHHHHHK.",
    ".KJOOIGHHIIIFFFFWWWWWWWWWWWWWWWWWWWWWWWWWWWFFIIIIIHHJJHHHK.",
    ".KJOOOIIGHHIIIIIFFFFFFWWWWWWWWWWWWWWWFFFFIIIIIIIHHJJJJHHHK.",
    "..KJOOGGIIGHHHHIIIIIIIIFFFFFFFFFFFIIIIIIIIIIHHHHJJJJJJHHK..",
    "..KJJOGGGGIIIGOHHHHIIIIIIIIIIIIIIIIIIIIIHHHHOOOJJJJJJJHHK..",
    "...KJJOGGGGJGIIGGGGHHHHHHHHHHHHHHHHHHHHHOOJOOOOJJJJJHHHK...",
    "....KJOOOGGGGGGIIIGGGGGGGGGGGGGGGGGGGGOOOOOOOOOJJJHHHHK....",
    ".....KKOOOOGGGGGGGIIIIIOGGGGGGGGGGGJGGOOOOOOOOJJHHHHKK.....",
    ".......KKOOOOOOGGGGGGGGGIIIIIIGGGGGGGGOOOOOJJJJHHHKK.......",
    ".........KKOOOOOOOOGGGGGGGGGGGGGGGGGGGOOJJJJJJJHKK.........",
    "...........KKKKOOOOOOOOOOOOOOOOOOOOOOJJJJJJJKKKK...........",
    "...............KKKKOOOOOOOOOOOOOOOOOOJJJKKKK...............",
    "...................KKKKKKKKKKKKKKKKKKKKK..................."
  ] };
  const filling = { x: -27, y: -27, rows: [
    "...........................K..........................",
    ".........................KKHKK........................",
    "........................KHHHOOK.......................",
    "......................KKOOOOOOOKK.....................",
    ".....................KOOOOOOOOOOHK....................",
    "...................KKOOOOOOOOOOOOHKK..................",
    "..................KHHOOOOOOOOOOOOOHHK.................",
    ".................KHHOOOOOOOOOOOOOOOHHK................",
    "................KHHOOOOOOOOOOOOOOOOOHHK...............",
    "................KHHOOOOOOOOOOOOOOOOOOHHK..............",
    "...............KHHOOOOOOOOOOOOOOOOOOOOHHK.............",
    "..............KHHOOOOOOOOOOOOOOOOOOOOOHHHK............",
    ".............KHHHOOOOOOOOOOOOOOOOOOOOOOHHHK...........",
    ".............KHHOOOOOOOOOOOOOOOOOOOOOOOOHHK...........",
    "............KHHOOOOOOOOOOOOOOOOOOOOOOOOOOHHK..........",
    "...........KHHHOOOOOOOOOOOOOOOOOOOOOOOOOOOHHK.........",
    "..........KHHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHK........",
    "..........KHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHK.......",
    ".........KHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHK......",
    "........KHHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHK......",
    "........KHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHK.....",
    ".......KHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHK.....",
    ".......KHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHK....",
    "......KHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHK....",
    ".....KHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHK...",
    ".....KHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHK...",
    "....KHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHK...",
    "....KHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHK..",
    "...KHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHK..",
    "...KHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHK.",
    "..KHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHK.",
    "..KHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHK",
    "..KHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHK",
    ".KHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHK",
    ".KHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHHK",
    "KHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHHHHK",
    "KHHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHHHHHHK",
    ".KHHHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHHHHHHHHK",
    "..KKHHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHHHHHHHHHHK",
    "....KHHHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHHHHHHHHHHHHK",
    ".....KHHHHHHHHHHHHHHHHHOOOOOOOOOOOOOOOHHHHHHHHHHHHHKK.",
    "......KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK...",
    "........KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK.....",
    "..........KKKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK.......",
    "..............KKKKHHHHHHHHHHHHHHHHHHHHHHHHKK..........",
    "..................KKKKKKKKKKKKKKKKKKKKKKKK............"
  ] };
  const swirl0 = { x: -29, y: 3, rows: [
    ".......................................................H...",
    "......................................................HOK..",
    ".....................................................HOTOK.",
    "....................................................HHOOOHK",
    "...H...............................................HHHOOOHK",
    "..KTHH............................................HHHHHOHHK",
    ".KTFTHHH........................................HHHTTTHHHK.",
    "KHTTTHHHHHHHHHHHHH............................HHHHTTTTOHK..",
    "KHTTTHIIHHHHHHHHHHHHHHHHH...................HHHHTTTTTOOH...",
    "KHHTHHIIIIIIFFFFFFHHHHHHHHHHHH...........HHHHHTTTTTOOOHH...",
    ".KHHHIIIIIIIFFFFFFFFFFFFFHHHHHHHHHHHHHHHHHHHTTTTTTOOOHH....",
    "..KHJJIIIIIIIIIIIIFFFFFFFFFIIIHHHHHHHHHHHIIITTTTOOOHHH.....",
    "...HHHJJIITTTTTTTTIIIIIIIFFIIIIIIIIIIIIIIIIITTOOOOHHH......",
    "....HHHHJJJJJJJJJJTTTTTTTIIIITIIIIIIIIIIITTTOOOOHHH........",
    "......HHHHHHHHHHHHOOOOOOOTTTTTTTTTTTTTTTTOOOOOHHHH.........",
    "........HHHHHHHHHHHHHHHHHOOOOOTTTTTTTTTOOOOOHHHH...........",
    "..................HHHHHHHHHHHHOOOOOOOOOOOHHHHH.............",
    ".........................HHHHHHHHHHHHHHHHHHH...............",
    "..............................HHHHHHHHHHH.................."
  ] };
  const swirl1 = { x: -29, y: 0, rows: [
    "...H.......................................................",
    "..KTH......................................................",
    ".KTFTHH....................................................",
    "KHTTTHHHH..............................................H...",
    "KHTTTHIHHHHH..........................................HOK..",
    "KHHTHHIIIHHHHHH.....................................HHOTOK.",
    ".KHHHIIIIIIIHHHHH.................................HHHHOOOHK",
    "..KHJIIIIIIIFFFHHHHH............................HHHHTHOOOHK",
    "...HHJJIIIIIFFFFFHHHHHH......................HHHHHTTTHHOHHK",
    "....HHHJJITTIIIFFFFFHHHHH.................HHHHHHTTTTTTHHHK.",
    ".....HHHHJJJTTTIIFFFFFFHHHHHH.........HHHHHHHTTTTTTTOOOHK..",
    ".......HHHHHJJJTTIIIFFFFFHHHHHHHHHHHHHHHHHIITTTTTTOOOOHH...",
    ".........HHHHHHJJTTTIIIFFFFIIHHHHHHHHHIIIIIITTTTOOOOHHH....",
    "............HHHHHJOOTTTIIFFIIIIIIIIIIIIIIITTTOOOOOHHHH.....",
    "...............HHHHHOOOTTIIIIIIIIIIIIITTTTOOOOOOHHHH.......",
    ".................HHHHHHOOTTTTTTTTTTTTTTOOOOOOHHHHH.........",
    "....................HHHHHOOOOTTTTTTTTTOOOOHHHHHH...........",
    ".......................HHHHHHOOOOOOOOOHHHHHHH..............",
    ".........................HHHHHHHHHHHHHHHHH.................",
    ".............................HHHHHHHHH....................."
  ] };
  const swirl2 = { x: -28, y: -5, rows: [
    ".....................................................H...",
    "....................................................HOK..",
    "...................................................HOTOK.",
    ".................................................HHHOOOHK",
    "...H..........................................HHHHHHOOOHK",
    "..KTH.......................................HHHHHTTHHOHHK",
    ".KTFTHH...................................HHHHTTTTTTHHHK.",
    "KHTTTHHHH..............................HHHHHTTTTTTTOOHK..",
    "KHTTTHIHHHH..........................HHHHHTTTTTTTOOOHH...",
    "KHHTHHIIIHHHHH....................HHHHHIIITTTTOOOOOHH....",
    ".KHHHIIIIIIHHHHHH...............HHHHHIIIIITTOOOOOHHH.....",
    "..KHJIIIIIIIFFHHHHHHHH.....HHHHHHHIIIIITTTOOOOHHHHH......",
    "...HHJJIIIIIFFFFFHHHHHHHHHHHHHHHIIIIITTOOOOOHHHHH........",
    "....HHHJJITIIIFFFFFFFFHHHHHIIIIIIITTTTOOOOHHHH...........",
    ".....HHHHJJTTTIIIFFFFFFFFFIIIIIITTTTTOOHHHHH.............",
    ".......HHHHJJJTTTIIIIIFFFFIITTTTTTOOOHHHHH...............",
    ".........HHHHHJJJTTTTTIIIIITTTTTOOHHHHH..................",
    "...........HHHHHHOOOOOTTTTTOOOOOHHHHH....................",
    "..............HHHHHHHHOOOOOHHHHHHH.......................",
    ".................HHHHHHHHHHHHHHH.........................",
    "......................HHHHH.............................."
  ] };
  const swirl3 = { x: -26, y: -9, rows: [
    "...H.................................................",
    "..KTH................................................",
    ".KTFTH...............................................",
    "KHTTTHH..............................................",
    "KHTTTHHH.............................................",
    "KHHTHHHHH........................................H...",
    ".KHHHIIIHHH.....................................HOK..",
    "..KHIIIIIHHH...............................HHHHHOTOK.",
    "...HJIIIIIIHHHH.................HHHHHHHHHHHHHHHHOOOHK",
    "...HHJIIIIIFHHHHHH.........HHHHHHHHHHHHHHHHTTTTHOOOHK",
    "....HHJJIIIFFFFHHHHHHHHHHHHHHHHHIIIIIIITTTTTTTTHHOHHK",
    ".....HHHJTTIFFFFFFHHHHHHHHHIIIIIIIIIIIITTTTTTTTTHHHK.",
    "......HHHJJTIIIFFFFFFFFFIIIIIIIITTTTTTTTTTTOOOOOOHK..",
    "........HHHJTTTIIIFFFFFFIIITTTTTTTTOOOOOOOOOOOOOHH...",
    ".........HHHJJJTTTIIIIIIIITTTTTTOOOOOOOOOOOHHHHHH....",
    "...........HHHHJOOTTTTTTTTTOOOOOHHHHHHHHHHHHHHHH.....",
    "............HHHHHHOOOOOOOOOHHHHHHHHHHHHHHHH..........",
    "...............HHHHHHHHHHHHHHHHH.....................",
    "..................HHHHHHHHH.........................."
  ] };
  const swirl4 = { x: -24, y: -10, rows: [
    ".............................................H...",
    "...H........................................HOK..",
    "..KTH......................................HOTOK.",
    ".KTFTH.................................HHHHHOOOHK",
    "KHTTTHHH.................HHHHHHHHHHHHHHHHHHHOOOHK",
    "KHTTTHHHHH...........HHHHHHHHHHHHHHHHHHTTTTHHOHHK",
    "KHHTHHIIHHHHHHHHHHHHHHHHHIIIIIIIIIIITTTTTTTTHHHK.",
    ".KHHHIIIIIHHHHHHHHHHHFIIIIIIIIIIIIIITTTTTTTOOHK..",
    "..KHJIIIIIIFFFFFFFFFFFIIITTTTTTTTTTTTTTOOOOOHH...",
    "...HHJIIIIIFFFFFFFFFFIIITTTTTTTTOOOOOOOOOOOHH....",
    "....HHJJITIIIIIIIIIIITTTTOOOOOOOOOOOOOOHHHHH.....",
    ".....HHHJJTTTTTTTTTTTOOOOHHHHHHHHHHHHHHHHHH......",
    "......HHHHJJJJJOOOOOOHHHHHHHHHHHHHHHHHH..........",
    "........HHHHHHHHHHHHHHHHH........................",
    "..........HHHHHHHHHHH............................"
  ] };
  const swirl5 = { x: -22, y: -14, rows: [
    "...H.........................................",
    "..KTH....................................H...",
    ".KTFTHH.................................HOK..",
    "KHTTTHHHHH.......HHHH..................HOTOK.",
    "KHTTTHIHHHHHHHHHHHHHHHHHHHH..........HHHOOOHK",
    "KHHTHHIIIIHHHHHHHFFFIHHHHHHHHHHHHHHHHHHHOOOHK",
    ".KHHHIIIIIFFFFFFFFFFIIIIIIIHHHHHHHHHHTTHHOHHK",
    "..KHJIIIIIFFFFFFFIIIIIIIIIIIIIIIITTTTTTTHHHK.",
    "...HHJJITTIIIIIIITTTTITTTTTIIIIIITTTTTTOOHK..",
    "....HHHJJJTTTTTTTOOOOTTTTTTTTTTTTTTTTOOOHH...",
    ".....HHHHHJJJJOOOHHHHOOOOOOTTOOOOOOOOOOHH....",
    ".......HHHHHHHHHHHHHHHHHHHHOOOOOOOOOOHHH.....",
    "..........HHHHHHH....HHHHHHHHHHHHHHHHHH......",
    "...........................HHHHHHHHHH........"
  ] };
  const swirl6 = { x: -19, y: -19, rows: [
    "...H...................................",
    "..KTHH.............................H...",
    ".KTFTHHHHHHHHH....................HOK..",
    "KHTTTHHHHHHHHHHHH................HOTOK.",
    "KHTTTHIIIFFFFFHHHHHH............HHOOOHK",
    "KHHTHHIIIFFFFFFFFHHHHH........HHHHOOOHK",
    ".KHHHIIIIIIIIIFFFFIIHHHHHHHHHHHHTHHOHHK",
    "..KHJJITTTTTTTIIIFIIIIHHHHHHHHTTTTHHHK.",
    "...HHHJJJJJJOOTTTIITIIIIIIIITTTTTOOHK..",
    "....HHHHHHHHHHOOOTTTTTIIIIIITTTTOOOH...",
    "......HHHHHHHHHHHOOOTTTTTTTTTTOOOHHH...",
    "..............HHHHHHOOTTTOOOOOOOHHH....",
    ".................HHHHHOOOOOOOOHHH......",
    "....................HHHHHHHHHHHH.......",
    "......................HHHHHHHH........."
  ] };
  const swirl7 = { x: -16, y: -24, rows: [
    ".............................H...",
    "............................HOK..",
    "...........................HOTOK.",
    "...HHH....................HHOOOHK",
    "..KTHHHHHHH.............HHHHOOOHK",
    ".KTFTIHHHHHHHH.........HHHTHHOHHK",
    "KHTTTHIIFFFHHHHH.....HHHTTTTHHHK.",
    "KHTTTHIIFFFFFFHHHHHHHHHITTTOOHK..",
    "KHHTHHIIIIIFFFFIHHHHHIIITTOOHH...",
    ".KHHHJITTTTIIIFIIIIIIIITOOOHH....",
    "..KHHHJJJJJTTTIIIIIIITTOOOHH.....",
    "...HHHHHHHHOOOTTTTTTTOOOHHH......",
    "......HHHHHHHHOOTTTTTOOHHH.......",
    "...........HHHHHOOOOOHHH.........",
    "..............HHHHHHHHH..........",
    "................HHHHH............"
  ] };
  const swirl8 = { x: -13, y: -32, rows: [
    "...............K...........",
    ".............KKHK..........",
    "........KKKKKHHTHKK........",
    "......KKTTTHHTIITHHKK......",
    "....KKTTTTHTIFTTIITHTKK....",
    "...KTTTTTHTIFTTTTTTTHTTK...",
    "..KTTTTTHTFFTTTTTTTHHJTTK..",
    ".KTTTTHTIFTTTTTTTTHHHHJJK..",
    "KHTTTHTITTTTTTTTHHHHHHTJJK.",
    "KHOTHTTTTTTTTHHHHHHHTTOJJHK",
    "KHOTFTTHHHHHHHHHHHTTTOOJJHK",
    "KHHOTFFTTTTHHHHTTTTOOOJJHHK",
    ".KHOOOTFFTTTTTTTTOGOJJJHHK.",
    ".KHHJOOOGGGFTTOOGGJJJHHHK..",
    "..KHHHJJOOOGGGGGJJJHHHHK...",
    "...KHHHHHJJJJJJJHHHHHHK....",
    "....KKHHHHHHHHHHHHHKKK.....",
    "......KKKHHHHHHHKKK........",
    ".........KKKKKKK..........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 42, 1, 1);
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
    const t = frame % 56;
    paint(sponge,0,-1);
    paint(filling);
    const layers=[swirl0,swirl1,swirl2,swirl3,swirl4,swirl5,swirl6,swirl7,swirl8];
    layers.forEach((layer,i)=>{
      const k=i*2+3;
      const wave=pulse(t,k,k+5,k+6,k+13);
      paint(layer,0,-Math.round(wave*2));
    });
    return canvas;
  };
})();
return montblanc_iso;
}
]);
