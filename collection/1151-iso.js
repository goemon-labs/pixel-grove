window.pixelBatch("1151-iso",[
function(){
const flame_iso = (() => {
  // 炎　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 77;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#331330", W: "#fffdfa", R: "#ff3921", E: "#d11425",
    M: "#8b152c", G: "#ffb800", Y: "#ffea20", o: "#ff6711",
    T: "#ff8a01", F: "#fff590"
  };
  const ember = { x: 0, y: -1, rows: [
    "...............................MM................",
    ".............................MMEM................",
    "...........................MMEEE.................",
    "..........................MMEEEM.................",
    "........................MMEEEEEM.................",
    "......................MMEEEEEEEM.................",
    ".....................MMEEEEEREM..................",
    "....................MMEEEEERREM..................",
    "....................MMEEERRREEM..................",
    "...................MMEEERRRREEMM.................",
    "..................MMMEERRRREEEEM.................",
    "..................MMEEERRRREEEEMM.........M......",
    ".................MMEEERRRRREEEEMM.........MM.....",
    "......M..........MMEEEoRRRRREEEMMM........MM.....",
    "......MMM........MEEERoRRRRREEEEMM........MEM....",
    "......MEMM......MMEEEoRRoRRRREEEMMM.......MEEM...",
    "......MEEMMM....MMEERoRRooRRREEEMMMM......MEEM...",
    ".......EEEMMM...MMEEoRRRoooRREEEEMMM......MMEEM..",
    ".......MEEEMMM..MEEEoRRRoooRRREEEEMMM.....MMEEM..",
    ".......MEEEEMMEEEEEoRRRoooooRREEEEEMMM...MMMEEEM.",
    ".......MEREEEEEEERRRRRRooooooRRREEEEEM...MMMEEEM.",
    ".......MERREEERRRRRRRRRTooooooRRRRREEEE.MMMEEREE.",
    "......MEERRRRRRRRRRRRooTTTooooRRRRRRREEEMMMERREE.",
    "......MEERoRRRRRRoooooooTTToooooRRRRRREEEMEERREEM",
    ".....MEEERoRRRooooooooooTTTTTooooooRRRRREEERRREEM",
    ".....MEERRoRRoooooooooooTTTTTTooooooRRRRRERRRREEM",
    "....MEERRRoooooooooooooTTTTTTTooooooooRRRRRRRREEM",
    "....EERRRooooooooTTTTTTTTTTTTTTooooooooRRRRRRREMM",
    "...EEERRRooooooTTTTTTTTTTTTTTTTTooooooooRRRoRREMM",
    "..MEERRRoooooTTTTTTTTTTTTTTTTTTTTToooooooRooRREM.",
    "..EEERRooooTTTTTTTTTTTTTTTTTTTTTTTTTooooooooRREM.",
    ".MEERRRoooTTTTTTTTTTTTTTTTTTTTTTTTTTToooooooRREM.",
    ".MEERRoooTTTTTTTTTTTTTTTTTTTTTTTTTTTTTooooooRREM.",
    ".EERRRooTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTooooooREE.",
    "MEERRoooTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTooooooREEM",
    "MEERRooTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTToooooREEM",
    "MEERRooTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTToooooREEM",
    "MEERooTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTooooREEM",
    "MEERRoTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTToooRREEM",
    "MEERRoTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTToooRREEM",
    "MEERRoTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTToooRREEM",
    "MEERRoTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTToooRREEM",
    "MMEERoTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTToooREEMM",
    ".MEERRTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTooRREEM.",
    ".MEEERoTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTToooREEEM.",
    ".MMEERRTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTooRREEMM.",
    "..MEEERoTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTToooREEEM..",
    "..MMEERRTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTooRREEMM..",
    "...MMEERRTTTTTTTTTTTTTTTTTTTTTTTTTTTTTooRREEMM...",
    "....MMEERRTTTTTTTTTTTTTTTTTTTTTTTTTTTooRREEMM....",
    ".....MMEERRTTTTTTTTTTTTTTTTTTTTTTTTTooRREEMM.....",
    "......MMEEERRTTTTTTTTTTTTTTTTTTTTTooRREEEMM......",
    ".......MMEEERRoTTTTTTTTTTTTTTTTToooRREEEMM.......",
    "........MMEEEERRRTTTTTTTTTTTTTooRRREEEEMM........",
    ".........MMMEEEEERRRRoooooooRRRREEEEEMMM.........",
    "...........MMMEEEEEEERRRRRRREEEEEEEMMM...........",
    ".............MMMMEEEEEEEEEEEEEEEMMMM.............",
    "................MMMMMEEEEEEEMMMMM................",
    ".....................MMMMMMM....................."
  ] };
  const gold = { x: 9, y: 12, rows: [
    ".................G..............",
    ".................G..............",
    ".................GG.............",
    "................GGG.............",
    "................GGG.............",
    "................GGG.............",
    "................GYGG............",
    "...............GGYGG............",
    "...............GGYGG............",
    "...............GYYYG............",
    "...............GYYYGG...........",
    "..............GYYYYGG...........",
    "..............YYYYYGGG..........",
    ".............GYYYYYYGG..........",
    "............GYYYYYYYGGG.........",
    "...........GYYYYYYYYGGGG........",
    "..........GGYYYYYYYYYGGG........",
    ".........GGYYYYYYYYYYGGGG.......",
    "........GGGYYYYYYYYYYYGGG.......",
    "G.....GGYYYYYYYYYYYYYYYGGG.....G",
    "GG..GGYYYYYYYYYYYYYYYYYYYGG...GG",
    "GGGGGYYYYYYYYYYYYYYYYYYYYYGG..GG",
    "GGGGYYYYYYYYYYYYYYYYYYYYYYYGGGGG",
    "GGGYYYYYYYYYYYYYYYYYYYYYYYYYGGGG",
    "GGGYYYYYYYYYYYYYYYYYYYYYYYYYYGGG",
    "GGYYYYYYYYYYYYYYYYYYYYYYYYYYYGGG",
    "GGYYYYYYYYYYYYYYYYYYYYYYYYYYYGG.",
    "GGYYYYYYYYYYYYYYYYYYYYYYYYYYYGG.",
    "GGYYYYYYYYYYYYYYYYYYYYYYYYYYYGG.",
    "GGYYYYYYYYYYYYYYYYYYYYYYYYYYYGG.",
    ".GYYYYYYYYYYYYYYYYYYYYYYYYYYYGG.",
    ".GYYYYYYYYYYYYYYYYYYYYYYYYYYYGG.",
    ".GGYYYYYYYYYYYYYYYYYYYYYYYYYGG..",
    "..GYYYYYYYYYYYYYYYYYYYYYYYYYG...",
    "..GGYYYYYYYYYYYYYYYYYYYYYYYGG...",
    "...GGYYYYYYYYYYYYYYYYYYYYYGG....",
    "....GGYYYYYYYYYYYYYYYYYYYGG.....",
    "......GGYYYYYYYYYYYYYYYGG.......",
    "........GGGYYYYYYYYYGGG.........",
    "..........GGGGGGGGGGG..........."
  ] };
  const core = { x: 16, y: 24, rows: [
    ".........F.......",
    ".........F.......",
    "........FFF......",
    "........FFF......",
    "........FFF......",
    "........FFFF.....",
    ".......FFFFF.....",
    ".......FFFFF.....",
    ".......FFWFF.....",
    "......FFFWFFF....",
    "......FFWWWFF....",
    ".....FFFWWWFFF...",
    "...FFFFWWWWFFF...",
    "..FFFFWWWWWWFFF..",
    ".FFFWWWWWWWWWFFF.",
    ".FFWWWWWWWWWWWFF.",
    "FFFWWWWWWWWWWWFFF",
    "FFWWWWWWWWWWWWWFF",
    "FFWWWWWWWWWWWWWFF",
    "FFWWWWWWWWWWWWWFF",
    "FFFWWWWWWWWWWWFFF",
    ".FFWWWWWWWWWWWFF.",
    ".FFFWWWWWWWWWFFF.",
    "..FFFFWWWWWFFFF..",
    "...FFFFFFFFFFF...",
    "......FFFFF......"
  ] };
  const tongue = { x: 5, y: 0, rows: [
    ".K.....................",
    "KMKK...................",
    "KMMMKK.................",
    ".KEMMMKK...............",
    ".KEEEMMMK..............",
    ".KMEEEMMMKK............",
    ".KMEEEEEMMMK...........",
    "..KMEEEEEEMMK..........",
    "..KMEEREEEEMMKK........",
    "..KMMERREEEEMMMK.......",
    "..KMMEERREEEEMMMK......",
    "...KMEERRRREEEMMMK.....",
    "...KMMEERRRREEEMMMK....",
    "...KMMEERRRRREEEMMK....",
    "....KMMERRRRRREEEMMK...",
    "....KMMEERRRRRREEMMK...",
    "....KMMMERRRRRREEEMMK..",
    "....KMMMEERRRRRREEMMK..",
    ".....KMMMEERRRRREEEMMK.",
    ".....KMMMMERRRRRREEMMK.",
    "......KMMMMERRRRREEMMMK",
    ".......KMMMEERRRRREEMMK",
    "........KMMMEEERRREEMMK",
    ".........KMMMEEEERRMMK.",
    "..........KMMMMMMMMMMK.",
    "...........KKKKMMMMMK..",
    "...............KKKKK..."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 10, 1, 1);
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
    const phase=t*Math.PI/18;
    const flicker=Math.sin(phase*3);
    const split=pulse(t,4,11,14,26);
    if(split)stretch(tongue,17,22,.79+.26*split,split,Math.round(2*split),-2);
    const offsets=ember.rows.map((row,j)=>{
      const y=ember.y+j;
      return Math.max(0,43-y)*(.054*Math.sin(phase*2+y*.19)+.105*split);
    });
    const field=ember.rows.map((row,j)=>".".repeat(8+Math.round(offsets[j]))+row+"......");
    for(const edge of [true,false])field.forEach((row,j)=>{
      for(let i=1;i<row.length-1;i++){
        const c=row[i];
        if(c===".")continue;
        if(j>1&&j<field.length-1){
          const count=(row[i-1]!==".")+(row[i+1]!==".")+
            (field[j-1][i]!==".")+(field[j+1][i]!==".");
          if(count<2)continue;
        }
        const x=ember.x+i-8,y=ember.y+j;
        if(edge)disc("K",x,y,1);
        else dot(x,y,c);
      }
    });
    stretch(gold,24,48,1,.94+.1*Math.sin(phase*2),Math.round(flicker));
    stretch(core,24,46,1+.09*flicker,.95+.14*flicker);
    return canvas;
  };
})();
return flame_iso;
},
function(){
const icecube_iso = (() => {
  // 氷　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#171c3b", C: "#d6fdff", W: "#fffefd", b: "#195ac8",
    a: "#19347f", c: "#208df6", d: "#66caff", n: "#a4f3ff"
  };
  const cube = { x: -2, y: -3, rows: [
    "..........................KKKKKKKK............................",
    "........................KKaaaaaaaaKK..........................",
    "......................KKaaCCCCCCCaaaKK........................",
    "....................KKaaCCCCCCCCCCCaaaKK......................",
    "..................KKaaCCCCCCnnnnnnCCCaaaKK....................",
    "................KKaaCCCCCCnnWWWWWWnnCCCaaaKK..................",
    "..............KKaaCCCCCCnnWWddddddnnnnCCCaaaKK................",
    "............KKaaCCCCCCnnWWddddddddddnnnnCCCaaaKK..............",
    "..........KKaaaCCCCCnnWWddddddddddddddnnnnCCCaaaKK............",
    "........KKaaaCCCCCnnWWddddddddddddddnnddnnnnCCCaaaKK..........",
    "......KKaaaCCCCCnnWWdddddddddnddddddddnnddnnnnCCCaaaKK........",
    "....KKaaaCCCCCnnWWdddddddddnnCnnddddddddnnddnnnnCCCaaaKK......",
    "...KaaaCCCCCnnWWdddddddddnnCCCCnnnddddddddnnddnnnnCCCaaaKK....",
    "..KaaCCCCCnnWWddddddddddnCCCCCCCCnnnddddddddnnddnnnnCCCaaaK...",
    "..KCCCCCnnWWddddddddddnCCCCCCCCCCCnnndddddddddddddnnnnCCCaaK..",
    ".KCCCCnnWWddddddddddnCCCCCCCCCCCCnnnnnndddddddddddddnnnnCCaaK.",
    ".KaCCCWWnddddddddddCCCCCCCCCCCCnnnnnnnnnndddddddddddddnnnCCaK.",
    "KabcWWCCCnnddddddCCCCCCCCCCCCnnnnnnnnWnnnnndddddddddnnnnnnCCaK",
    "KabdCWWCCCCnnddCCCCCCCCCCCCCnnnnnnnnWWWnnnnnndddnnnnnnnnCCCCaK",
    "KabdCCCWWCCCCnCCCCCCCCCCCCnnnnnnnnnnnWnnnnnnnnnnnnnnnnCCCCCbaK",
    "KabdCdCCCWWCCCCnCCCCCCCCnnnnnnnnnnnnnnnnnnnnnnnnnnnnCCCCCCcbaK",
    "KabdCdddCCCWWCCCCnnnCCnnnnnnnnnnnnnnnnnnnnnnnnnnnnCCCCCCCCcbaK",
    "KabdCdWdddCCCWWCCCCnnnnnnnnnnnnnnnnnnnnnnnnnnnnnCCCCCCdddCcbaK",
    "KabdCdWnddddCCCWWCCCnnnnnnnnnnnnnnnnnnnnnnnnnnCCCCCCdddddCcbaK",
    "KabdCdWnnnddddCCCWWCCCnnnnnnnnnnnnnnnnnnnnnnCCCCCCdddddddCcbaK",
    "KabdCdWnnnnnddddCCCWWCCCnnnnnnnnnnnnnnnnnnCCCCCCdddddddddCcbaK",
    "KabdCdWnnnnnnnndddCCCWWCCCnnnnnnnnnnnnnnCCCCCCnndddddddddCcbaK",
    "KabdCdWnnnnnnnnnndddCCCWWCCCnnnnnnnnnnCCCCCCnnndddddddddcdcbaK",
    "KabdCdWnnnnnnnnnnnndddCCCWWCCCnnnnnnCCCCCCnnnndddddddddccdcbaK",
    "KabdCdWnnnnnnnnnnnnnnnddCCCWWCCCnnCCCCCCnnnnnddddddddccccdcbaK",
    "KabcdCnnndnnnnnnnnnnnnnnddCCCWWWWWCCCCnnnnnnndddddWdcccccccbaK",
    "KabcdCnnnnddnnnnnnnnnnnnnnddCCWCCCCCnnnnnnnndddddWWWcccccccbaK",
    "KabcdCWnnnddddnnnnnnnnnnnnnnddWCcdnnnnnnnnnddddddcWccccccccbaK",
    "KabcdCWnnnndddWdnnnnnnnnnnnnddWCcnnnnnnnnnddddddcccccccccccbaK",
    "KabcdCWnnnnndWWWdnnnnnnnnnnnddWCcnnnnnnnnnddWddccccccccccccbaK",
    "KabcdCcnnnnnddWdddnWnnnnnnnnddWCcnnnnnnnnddWWWcccccccccccccbaK",
    "KabcdCcnnnnnndddddWWWnnnnnnnddWCcnnnnnnnccWWnWWcccccccccnccbaK",
    "KabcdCcnnnnnnndddWWnWWnnnnnnddWCcnnnnnnccccWWCccccccccccnccbaK",
    "KabcdCcnnnnnnnddddWWCnnnnnnnddWCcnnnncccccnnWccccccccccncccbaK",
    "KabcdCcnnnnnnnnddddWdnnnnnnnddWCcnndcccccnnncccccccccccncccbaK",
    "KabcdCcnnnnnnnnnddddddnnnnnnddWCcndddcccnnnnccccccccccnccccbaK",
    "KabcdCdcnnnnnnnnddddddnnnnnnndWCcndddcnnnnncccccccccccnccccbaK",
    "KabcddCdccnnnnnnnddddWdnnnnnndWCcndddnnnnnncccccccccnncccccbaK",
    "KabbcddCdcccnnnnnnddWWWdnnnnnddCcnddnnnnnnccccccccnncccccccbaK",
    "KabbbcddCdnnccnnnndddWdddnnnnddCcnddnnnnnnccccccnncccdccccbbaK",
    ".KabbbcddCCdnncnnnnddddddnnnnddCcndnnnnnnccccccnccccdcccccbaaK",
    ".KaabbbcdddCCdnncnnnndddddnnnddCcndnnnnnncccccccccdccccccbbaK.",
    "..KaabbbbcdddCCdnncnnnnnnddnnddCcndnnnnnccccccccdcccccccbbaaK.",
    "...KaaabbbbcdddCCdnncnnnnnnnnddCcnnnnnnnccccccdcccccccbbbaaK..",
    "....KKaaabbbbcdddCCdnncnnnnnnddCcnnnnnncccccdcccccccbbbaaaK...",
    "......KKaaabbbbcdddCCdnnccnnnddCcnnnnnccccdcccccccbbbaaaKK....",
    "........KKaaabbbbcdddCCdnnccdddCcnnnndccdcccccccbbbaaaKK......",
    "..........KKaaabbbbcdddCCdnndddCcnnndddcccccccbbbaaaKK........",
    "............KKaaabbbbcdddCCddddCnncddcccccccbbbaaaKK..........",
    "..............KKaaabbbbcdddCCddCncccccccccbbbaaaKK............",
    "................KKaaabbbbcdddddCccccccccbbbaaaKK..............",
    "..................KKaaabbbbcdddCccccccbbbaaaKK................",
    "....................KKaaabbbbcddccccbbbaaaKK..................",
    "......................KKaaabbbbcccbbbaaaKK....................",
    "........................KKaaabbbbbbaaaKK......................",
    "..........................KKaaaaaaaaKK........................",
    "............................KKKKKKKK.........................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 11, 1, 1);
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
    paint(cube);
    const travel=pulse(t,0,24,27,46);
    if(t>1&&t<30){
      const x=Math.round(10+travel*18),y=Math.round(13+travel*13);
      line("W",x-2,y,x+3,y);
      line("W",x-1,y-1,x+4,y-1);
    }
    const glint=pulse(t,20,26,27,35);
    if(glint){
      const r=Math.round(glint*6);
      disc("W",28,26,Math.round(glint*2));
      line("W",28-r,26,28+r,26);
      line("W",28,26-r,28,26+r);
    }
    if(t>27&&t<40)line("W",28,28+(t-27)*2,29,28+(t-27)*2);
    return canvas;
  };
})();
return icecube_iso;
},
function(){
const feather_iso = (() => {
  // 羽根　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 77;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", B: "#52527c", S: "#7488bc", A: "#aec6f0",
    C: "#deedff", W: "#fffef5"
  };
  const quill = { x: -1, y: -2, rows: [
    ".....................................................BB",
    "..................................................BBSSB",
    "..............................................BBBBSCCSB",
    "...........................................BBBBSCCWWASB",
    ".........................................BBBSCCCWWWCSBB",
    ".......................................BBBCCCWWWWWCASB.",
    ".....................................BBBCCCWWWWWWCCSSB.",
    "...................................BBBCCWWWWWWCWCSASSB.",
    ".................................BBBCCWWWWWWCCWCSASSBB.",
    "...............................BBBBCWWWWWWWCWWCSCASSBB.",
    "..............................BBBCWWWWWWWCCWWCSCASSSB..",
    ".............................BBCCWWWWWWCCWWWCSCCASSSB..",
    "...........................BBCCWWWCWWCCWWWWCCSCASSSBB..",
    "..........................BBCWWWWCWCCWWWWWCCSCCAASSBB..",
    "..........................BCWWWCCCCWWWWWWCWSCCAASSSB...",
    ".........................BBCWWCWWWWWWWWCCWSCCCASSSBB...",
    ".........................BCWWCWWWWWWWWCCWSCCCASSSBBB...",
    ".........................BCWCWWWWWWWWCCWSCCCASSSBBB....",
    "...................BB....CWWCWWWWWWWCCWSCCCACSSBBBB....",
    "..................BBB...BCWCWWWWWWWCCWSCCACCSSBBBB.....",
    "..................BBC...CWWCWWWWWWCCWCCAACCSSBBBBB.....",
    ".................BBBC...CWCWWWWWWWCWCAACCCAWWSSSB......",
    ".................BBCCS..WWWWWWWWWCWAACCCCWWWAAABB......",
    "................BBBCCS.SWWWWWWSWCWCCCCCWWWWAAABB.......",
    "................BBCCCS.SWWWWWSSCWCCCCCWWWAAASSB........",
    "...............BBBCCCBSWWWWWSSCWCCCCCWWWAASSSBB........",
    "...............BBCWCCSSWWWWSSCWBCCCWWWWAS.SSBB.........",
    "...............BBCWCCCSWWWSSCWBCCCWWWAS...SB...........",
    "...............BCCWWCCCWWWSCWBCCCWWWS..................",
    "...............BCWWWCCWWWSCWBWCCWWS....................",
    "...............BCWWWWCWWSCWBBCAWW......................",
    "..........B....BCWWWWCWSCWBBCWW........................",
    "..........BB..BBCWWWWWSSWBBAW..........................",
    "..........BBB.BACWWWWSSWBBA.........BBBBB..............",
    ".........BBBB.BCWWWWSSCWBSWSBBBSSSSSSSBB...............",
    ".........BBSBBBCWWWSSCWBSSSSSSSAAASSSBB................",
    ".........BBSSBBCWWCSCWBASAAAWWWAASSBBB.................",
    ".........BBSSSACCCSCWBAAWWWWAAASSSBBB..................",
    "..........BSSSACCSCWBBWWAAAAASSSBBB....................",
    "..........BBSSAASCWBBAAAAAASSSBBB......................",
    "..........BBSSASCWBBAAAAASSBBBB........................",
    "..........BBSASCWBBAAASSBBBBB..........................",
    "...........BSSCWBBAASBBBB..............................",
    "...........BSCWBBBBBBBBB...............................",
    "...........SCWBBBBBBBBBBBB.............................",
    "..........SCWBB..BBBBBBBBBB............................",
    ".........SCWBB.........................................",
    "........SCWWB..........................................",
    ".......SCWWB...........................................",
    "......SCWWB............................................",
    ".....SCWWB.............................................",
    "....SCWWB..............................................",
    "...SCWWB...............................................",
    "..SCWWB................................................",
    ".SCWWB.................................................",
    "SCWWB..................................................",
    "BWWB...................................................",
    "BBB...................................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 11, 1, 1);
  }
  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const left = part.x + Math.round(shift(j,part.y+j));
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(left+i, part.y+j+dy, row[i]);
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
    const t = frame % 60;
    const a=Math.sin(t*Math.PI/30);
    const offsets=quill.rows.map((row,j)=>{
      const y=j+quill.y;
      return Math.round((50-y)*.05*a+Math.max(0,23-y)*.09*Math.sin(t*Math.PI/15+y*.09));
    });
    each(quill,(x,y,c,i,j)=>disc("K",x+offsets[j],y,1));
    bend(quill,j=>offsets[j]);
    return canvas;
  };
})();
return feather_iso;
},
function(){
const bone_iso = (() => {
  // 骨　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192a", B: "#825d57", S: "#bd9280", C: "#eed6b8",
    W: "#fff8e0", F: "#ffffff", I: "#ffefd6"
  };
  const bone = { x: -2, y: -1, rows: [
    ".....................................WWWWW...................",
    "..................................WWWWWWWWWWC................",
    ".................................WWWFFFFFWWWWC...............",
    "................................WWWFFFFFFFWWWCC..............",
    "...............................WWWFFFFFFFWWWWCCC.............",
    "...............................WWFFFFFFFWWWWWCCC.............",
    "..............................WWWWFFFFFWWWWWWCCCS............",
    "..............................WWFFWWWWWWWWWWWCCCS............",
    "..............................WWFFWWWWWWWWWWCCCCS............",
    "..............................WWWWWWWWWWWWWWCCWWWWWWWWW......",
    "..............................WWWWWWWWWWWWWCWWWWWWWWWWWWC....",
    "..............................CWWWWWWWWWWWWWWWCFFFFFWWWWCC...",
    "..............................CCWWWWWWWWWWWWWWCFFFFFFWWWWCC..",
    "...............................CWWWWWWWWWWWWWFFCFFFFWWWWWCC..",
    "...............................CWWWWWWWWWWWWWFFCCFFWWWWWWCCC.",
    "...............................IWWWWWWWWWWWWWFFFFCCWWWWWWCCC.",
    "..............................IIWWWWWWWWWWWWWWWWWWWWWWWWCCCCB",
    ".............................SIWWWWWWWWWWWWWWWWWWWWWWWWWCCCSB",
    ".............................IWWWWWWWWWWWWWWWWWWWWWWWWWCCCCSB",
    "............................IWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCSB",
    "...........................IWWWWIWWWWWWWWWWWWWWWWWWWWCCCCCSSB",
    "..........................IWWWWIFIWWWWWWIWWWWWWWWWWCCCCCCSSB.",
    ".........................IWWWWIFIIWWWWWCCCCWWWWWWCCCCCCCSSBB.",
    "........................IWWWWIFIIWIIWCCCCCSSCCCCCCCCCCCSSBB..",
    ".......................IWWWWIFIIWIIICCCCSSCCSSCCCCCCCCSSBBB..",
    "......................IWWWWIFIIWIIICCCCCSSSSCCSCCCCSSSSBBB...",
    ".....................IWWWIWFIIWIIICCCCCSSSSSSSSSSSSSSBBBB....",
    "....................IWWWIWFIIWIIICCCCCSSSBB...BBBBBBBBB......",
    ".......WWWWWWW.....IWWWIWFIIWIIICCCCCSSSBB...................",
    ".....WWWWWWWWWWC..IWWWIWFIIWIIICCCCCSSSBB....................",
    "...WWWWFFFFFWWWWCCIWWIWFIIWIIICCCCCSSSBB.....................",
    "...WWWFFFFFFFWWWWCWWIWFIIWIIICCCCCSSSBB......................",
    "..WWWFFFFFFFWWWWWCCIWFIIIIIICCCCCSSSBB.......................",
    ".WWWFFFFFFFWWWWWWCCSWWIIIIICCCCCSSSBB........................",
    ".WWWWFFFFFWWWWWWWWWCWWWWIICCCCCSSSBB.........................",
    ".WWFFWWWWWWWWWWWWWWCWWWWWCCCCCSSSBB..........................",
    "WWWFFWWWWWWWWWWWWWWWCWWWWCCCCSSSBB...........................",
    "WWWWWWWWWWWWWWWWWWWWCWWWCCCCSSSBB............................",
    "CWWWWWWWWWWWWWWWWWWWWCCWCCCSSSSB.............................",
    ".WWWWWWWWWWWWWWWWWWWWWWCCCSSSSB..............................",
    ".CWWWWWWWWWWWWWWWWWWWWWWWSSSSBB..............................",
    ".CCCWWWWCCWWWWWIIFWWWWWWWCCSBB...............................",
    "..CCCCCCCCCWWIIFFFFFFFWWWWCCB................................",
    "...CCCCCCCCWSWFFFFFFFWWWWWCC.................................",
    "...SCCCCCCWWSFFFFFFFWWWWWWCCS................................",
    ".....SSSSSWSWWFFFFFWWWWWWCCCC................................",
    ".......BBWSSFFWWWWWWWWWWWCCCCB...............................",
    "........SSWWFFWWWWWWWWWWWCCCSB...............................",
    ".........WWWWWWWWWWWWWWWCCCCSB...............................",
    ".........CWWWWWWWWWWWWWCCCCCSB...............................",
    ".........CWWWWWWWWWWWWCCCCCSBB...............................",
    "..........CWWWWWWWWWCCCCCCSSB................................",
    "..........CCCWWWWCCCCCCCCSSBB................................",
    "...........CCCCCCCCCCCCCSSBB.................................",
    "...........SCCCCCCCCCCSSSBBB.................................",
    "............SCCCCCCCSSSBBBB..................................",
    "..............SSSSSSSBBBB....................................",
    "...............BBBBBBBBB....................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 14, 1, 1);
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
    const t = frame % 48;
    const lift=Math.max(0,1-((t-12)/10)**2);
    const settle=Math.sin((t-18)*Math.PI/8)*pulse(t,12,19,20,32);
    for(const edge of [true,false])each(bone,(x,y,c)=>{
      const v=y-Math.round(4*lift+settle*x*.08);
      if(edge)disc("K",x,v,1);
      else dot(x,v,c);
    });
    return canvas;
  };
})();
return bone_iso;
},
function(){
const ironore_iso = (() => {
  // 鉄鉱石　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#382637", B: "#514e66", S: "#787d95",
    A: "#abb7cd", C: "#d4e7f0", W: "#fffdf6", H: "#5e3532",
    J: "#8e5140", k: "#57404a"
  };
  const lump = { x: -2, y: -4, rows: [
    "..................................KK...........................",
    "...............................KKKKKK..........................",
    "...........................KKKKKKKAAKK.........................",
    ".........................KKKKKKAAAAAAKK........................",
    "........................KKKDAAAAAACCAAKKK......................",
    ".......................KKDAAAAACCCCAAAAKKK.....................",
    "......................KKDAAAACCCCCAAAAAAAKK....................",
    "...................KKKKAAAACCCCCCAAAAAAAAAKK...................",
    "..................KDDKAAACCCCCCCAAAAAAAAAAAKK..................",
    ".................KDKKAACCCCCCCCAAAAAAAAAAAAAKKKK...............",
    ".................KKAACCCCCCCCCAAAAAAAAAAAAASSKDDKKKK...........",
    "................KKACCCCCCCCCAAAAAAAAAAAAASSSDKkkkDDDK..........",
    "................KKBBAAACCCCAAAAAAAAAAAASSSSDKkkkkkkDDK.........",
    "...............KDKDBBCCCAAAACCAAAAAAASSSSSSDKkkkkJJkDDK........",
    "...............KDkKBBBBBCCCCAAAAAAASSSSSSSDDKkDJJJJJDDK........",
    "..............KDkkKDBBBBBBAAAAAAASSSSSSBSDDDKKKKJJJJkDDK.......",
    ".............KkkKKKDBBSBBBBBSSABBSSSSBBDDDDKKDDDKKKKKKDDK......",
    "...........KKkkKAADKKBBSSBBBBBBBSSSBBBBDDDKKACCCAAAAAAKDDK.....",
    ".........KKDkKKAACCADDBBBSSSSBBSBBBBBBDDDKACCCCCCCCCAAAKDK.....",
    ".......KKDkkKAACCCCCCABBBBBBBBSSBBBBBDDDKACCCCCCCCCAAAAAKDK....",
    "......KDDkkKAACCCCCCAAAABBBBBSSBBBBBBDKKACCCCCCCCAAAAAAAKDDK...",
    ".....KDkkKKACCCCCCAAAAAAAABBKSSBBBDBDKACCCCCCCCAAAAAAAAAAKDK...",
    ".....KkkKACCCCCCAAAAAAAAASSSSKSBBDDKKACCCCCCCAAAASAAAAAAAAKK...",
    "....KDDKACCCCCAAAAAAAAASSSSSSSKBBDDDCCCCCCCAAAAAASAAAASSBBKDK..",
    "....KDKAAAAAAAAAAAAAASSSSSSSSSKBDDHDCCCCCAAAASSSSAAASSSBBBKHK..",
    "...KDDKBSAAAAAAAAAASSSSSSSSSSSSKDDHDAAAAAASSSAAAAASSSBBDBDDKK..",
    "...KDDDKBSSSSAAAASSSSSSSSSSSSSBDDHHDSSAASSSSSAAASSSSBBBDDDDKK..",
    "..KDDDJJJJSSSSSSSSSSSSSSSSSSSBDDDHHDDSSSSSSSSSSSSSSBBBDDDDKHDK.",
    "..KDJJJKHJJJJSSSSSSSSSSSSSSSBDDDDJHHDSSSSSSSSSSSSBBBBBDDDDKHDK.",
    ".KDJJJJKHHJJJJSSSSSSSSSSBSSBDDDDHHJHDDSSSSSSSSSSBBBBBDDDDDDHDK.",
    ".KJJJJJHHHHJJJJBBSSSSSBSSSSBDDDDHHJHDDSSSSSSSSSSBBBBBDDDDDHHHK.",
    "KDJJJJJHHHHHHJJBBBBBBSSSSSBDDDHHJJHHDDDSSSSSSSSBBBBBDDDDDHHHHDK",
    "KDJJJJHHHHHHHHJJBBBBSSSSSBDDHHHJHHHHHHDDSSSSSSBBBBBDDDDDkkkkHDK",
    "KDDDDDHHHHHHHHHJJDSSSSSBBDHHHHHHHHHHHHHDDSSSBBBBBBDDDDDSSkkkHDK",
    "KDDJJJDHHHHHHHHHJJDDBBBBDDDDDDDDDDDDDDDDDSSSBBBBDDDDDSSBBBkHHDK",
    "KDDJJJJJJHHHHHHHJJDDDDBDDKAAAAAAAAAAADDDDDSSBBBDkDDDSBBBBkkHHK.",
    "KDDJkJJJJJJKHHHHHJJDDDDDKAACCCCCCCAAAAKKBBBSBBDkDDSBBBBBkkDHHK.",
    "KDDDDkkJJJJJKDHHHDJDDDDKAACCCCCCCAAAAAAAKDBBDDkDBSBBBBBkkkDDDK.",
    "KDDDDHJkkHHHHKKDHHDDDDDACCCCCCCCAAAAAAAAAKDDDkkBSBBBBkkkkDDDDK.",
    "KDDDDDkJJkkHHHHKDDDDKAACCCCCCCAAAAAAAAASDDKDkkBSBBBBkkkDDDDDK..",
    ".KDDDDHkkJJkkHHHKKDKAACCBCAAAAAAAAAAASSSSSDKkBBBBkkkkDDDDDDDK..",
    ".KDDDDDHkkkJJkkHHDKKSSSSSBBAAAAAAASSSSSSDDKkkkkkkkkDDDDDDDDK...",
    "..KDDDDHHkkkkJkkJDHKKSSSSBBBBBBBBSSSSSBBDDkkkkkkDDDDDDDDDDDK...",
    "...KDDDDHHkkkkJkkJDHKDBSSSBBBBBBSSSSDDBDDkkkDDDDDDDDDDDDDKK....",
    "...KDDDDHHkkkkJkkHJDDKDDDDDDBBBSSDDDDDDDDKDDDDDDDDDDDDDKK......",
    "....KDDDDDHkkkkJkkHJDDDDDDDDDHDDDDDDDDDDKDDDDDDDDDDDDKK........",
    ".....KKDDDDDkkkJkkkHJDDDDDDHHHHHDDDDDDDDKDDDDDDDDDDKK..........",
    ".......KKDDDDDkkkkkkHJDDDHHHHHHHHHDDDDDKDDDDDDDDDKK............",
    ".........KKDDDDDkkkkHJHDDDDHHHHHHHDDDDKDDDDDDDDKK..............",
    "...........KKDDDDDDkkHJHDDDDDDDHHDDDDKDDDDDDDKK................",
    ".............KKDDDDDDDJDHDDDDDDDDDDDKDDDDDDKK..................",
    "...............KKDDDDDDDDDDDDDDDDDDKDDDDDKK....................",
    ".................KKDDDDDDDDDDDDKDDKDDDDKK......................",
    "...................KKKKKKKKKDDDDKKDDDKK........................",
    "............................KKKKKKKKK.........................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 16, 1, 1);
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
    paint(lump);
    const glints=[[21,7,12,0],[10,17,8,9],[34,19,15,17],[24,35,7,28]];
    glints.forEach(([x,y,width,start],i)=>{
      const age=t-start;
      if(age<0||age>width)return;
      const k=x+age;
      const level=y-Math.round(2*Math.sin(Math.PI*age/width));
      const r=age>2&&age<width-2?1:0;
      for(let v=level-r;v<=level+r;v++){
        for(let u=k-1;u<=k+1;u++){
          const c=lump.rows[v-lump.y][u-lump.x];
          if("BSAC".includes(c))dot(u,v,i===3?"C":"W");
        }
      }
    });
    return canvas;
  };
})();
return ironore_iso;
},
function(){
const goldbar_iso = (() => {
  // 金の延べ棒　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2b1626", W: "#fffeff", G: "#ffbf13", Y: "#ffdf33",
    O: "#db7510", H: "#78311a", T: "#ef9516", F: "#fff8cd",
    I: "#ffeb73", J: "#b44b15"
  };
  const ingot = { x: -3, y: -2, rows: [
    ".......................................KKKK.....................",
    ".....................................KKGGGGKK...................",
    "...................................KKGGYYYGGGKK.................",
    ".................................KKGGYYIFFYYGGGKK...............",
    "...............................KKGGYYFFFFIIIYYGGGKK.............",
    ".............................KKGGYYFFFFFFIIIIIYYGGGKK...........",
    "...........................KKGGYYFFFFFFFIIIIIIGIYYGGGKK.........",
    ".........................KKGGYYFFFFFFFFIIIIIGGIYYYYYGGGKK.......",
    ".......................KKGGYYFFFFFFFFFIIIIGGGGYYYYYYYYGGGK......",
    ".....................KKGGYYFFFFFFFFFFFIIIGGGGYYYYYYYYYYYGGK.....",
    "...................KKGGYYFFFFFFFFFFFFIIIIGGGGYYYYYYYYYIYYGK.....",
    ".................KKGGYYFFFFFFFFFFFFFIIIYGGGGYYYYYYYYIIYYIGK.....",
    "...............KKGGYYFFFFFFFFFFFFFFIIIYYGGGGYYYYYYIIYYIIGGHK....",
    ".............KKGGYYFFFFFFFFFFFFFFFFIYYYGGGGYYYYYIIYYIIGGGOOK....",
    "...........KKGGYYFFFFFFFFFFFFFFFFFYYYYYGGGGYYYIIYYIIGGGTGTOK....",
    ".........KKGGYYFFFFFFFFFFFFFFFFFFYYYYYGGGGYYIIYYIIGGGTTTTGOK....",
    ".......KKGGYYFFFFFFFFFFFFFFFFFFFYYYYYGGGGGIIYYIIGGGTTTOTTGOHK...",
    "......KGGYYFFFFFFFFFFFFFFFFFFFYYYYYYYGGGIIYYIIGGGTTTOOOTTGTOK...",
    ".....KGIYFFFFFFFFFFFFFFFFFFFYYYYYYYYGGIIYYIIGGGTTTOOOOOTTTGOK...",
    ".....KGGIIYFFFFFFFFFFFFFFFYYYYYYYYYYIIYYIIGGGTTTTOOOOOTTTTGOK...",
    "....KHGGGGIIYFFFFFFFFFFFYYYYYYYYYYIIYYIIGGGTTTTOOOOOOOTTTTGOHK..",
    "....KHGYGGGGIIYFFFFFFFYYYYYYYYYYIIYYIIGGGTTTTOOOOOOOOOTTTTGTOK..",
    "....KHYYYYGGGGIIYFFFYYYYYYYYYYIIYYIIGGGTTTTGOOOOOOOOOOTTTTTGOK..",
    "....KHYYYYYYGGGGIIYYYYYYYYYYIIYYIIGGGTTTTTGGOOOOOOOOOOTTTTTGOK..",
    "...KHHYYYYYYYYGGGGIIYYYYYYIIYYIIGGGTTTTTGGGGOOOOOOOOOTTTTTTGTHK.",
    "...KHGYYYYYYYYYYGGGGIIYYYIYYIIGGGTTTTTOGGGGOOOOOOOOOOTTTTTTTGOK.",
    "...KHYYYYYYYYYYYGGGGGGIIIIIIGGGTTTTTOOOGGGGOOOOOOOOOOTTTTTTTGOK.",
    "...KHYYYYYYYYYYYGGGGGGGGGGGGGTTTTTTOOOGGGGGOOOOOOOOOOTTTTTOOOOK.",
    "..KHHYYYYYYYYYYGGGGGGGGGGGGTTTTTTOOOOOGGGGGOOOOOOOOOOTTTOOOOOJHK",
    "..KHGYYYYYYYYYYGGGGGGGGGIFTTTTTOOOOOOOGGGGOOOOOOOOOOTTOOOOOTJHHK",
    "..KHGYYYYYYYYYGGGGGGGGGGIFTTTTOOOOOOOTGGGGOOOOOOOOOOOOOOOTTHHHK.",
    ".KHHGYYYYYYYYYGGGGGGGGGGIFTTTTOOOOOOOGGGGGOOOOOOOOOOOOOTTHHHKK..",
    ".KHHYYYYYYYYYGGGGGGGGGGGIFTTTTOOOOOOOGGGGGOOOOOOOOOOOTTHHHKK....",
    ".KHGYYYYYYYYYGTTGGGGGGGGIFTTTOOOOOOOTGGGGOOOOOOOOOOTTHHHKK......",
    ".KHGYYYYYYYYGTTGGGGGGGGGIFTTTOOOOOOOGGGGGOOOOOOOOTTHHHKK........",
    "KHHGYYYYYYYYTTGGGGGGGGGTIFTTTOOOOOOOGGGGGOOOOOOTTHHHKK..........",
    "KHHJGYYYYYYTTTGGGGGTTTTTIFOTTOOOOOOTGGGGGOOOOTTHHHKK............",
    ".KHHHGGYYYTTTGGTTTTTTTTTIFOTOOOOOOOTGGGGOOOTTHHHKK..............",
    ".KHHHHHGGYGGTTTTTTTTTTTTIFOTOOOOOOOGGGGGOTTHHHKK................",
    "..KKHHHHHGGGGGTTTTTTTTTTIOOTOOOOOOTGGGOTTHHHKK..................",
    "....KKHHHHHGGGGGTTTTTTTTIOOTOOOOOOOOOTTHHHKK....................",
    "......KKHHHHHJGGGGGTTTTTIOOOOOOOOOOTTHHHKK......................",
    "........KKKHHHHHGGGGGTTTIOOOOOOOOTTHHHKK........................",
    "...........KKHHHHHJGGGGTIOOOOOOTTHHHKK..........................",
    ".............KKHHHHHJGGGIOOOOTTHHHKK............................",
    "...............KKHHHHHJGGOOJTHHHKK..............................",
    ".................KKKHHHHJJJHHHKK................................",
    "....................KKHHHHHHKK..................................",
    "......................KKHHKK....................................",
    "........................KK......................................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 17, 1, 1);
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
    paint(ingot);
    if(t<=28){
      const x=5+Math.round(t*1.68);
      const y=16+Math.round(Math.min(x-4,16)*.5)-Math.round(Math.max(0,x-21)*.5);
      line("W",x-1,y,x+1,y);
      line("W",x,y-1,x,y+1);
      if(x>21)line("W",x-3,y+1,x,y);
    }
    const flash=pulse(t,26,32,33,41);
    if(flash){
      const d=Math.round(5*flash);
      disc("W",52,9,Math.round(2*flash));
      line("W",52-d,9,52+d,9);
      line("W",52,9-d,52,9+d);
    }
    return canvas;
  };
})();
return goldbar_iso;
},
function(){
const plank_iso = (() => {
  // 木の板　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", O: "#c96a2d", H: "#703422", T: "#e69945",
    F: "#ffeaa7", I: "#ffc771", J: "#9c4926", j: "#49212b"
  };
  const board = { x: 0, y: 0, rows: [
    "........................................I....................",
    "......................................IITII..................",
    "....................................IITOOTTII................",
    "..................................IITOOTTITTTII..............",
    "................................IITOOTTIITTTTTTII............",
    "..............................IITOOTTIITTTTTOTTTTII..........",
    "............................IITOOTTTITTTTTOOTTTTTTOII........",
    "..........................IITOOTTTIITTTTOOTTTTTTOOTTTII......",
    "........................IITTOTTTIITTTTOTTTTTTTOOTTTTTTTII....",
    "......................IITTOOTTTITTTTOTTTTTTTOOTTTTTTTTOTTII..",
    "....................IITTOOTTTIITTTTTTTTTTTTOTTTTTTTTOOTTTTTFI",
    "..................IITTOOTTTIITTTTTTJJJTTTTOTTTTTTTOOTTTTTFFIO",
    "................IITTOOTIIIITTTTJTIIIJJTTTOTTTTTTOOTTTTTFFIOOO",
    "..............IITTOOIIITTTTTTJIIOOOOJJTTOTTTTTOOTTTTTFFIOOOOO",
    "............IITTOOIITTTTTTTJIIOHHHOIJJOOTTTTTOTTTTTFFIOOOOOOO",
    "..........IITTOOIITTTTTTTTIIIOHHHOIJJOTTTTTOOTTTTFFIOOOOTOOOO",
    "........IITTOOIITTTTTTOOOIIIOHHHOJJJTTTTTOOIITTFFIOOOOTTOOOOO",
    "......IITTOOTITTTTTOOOTTTIIOOOOJJJTTTTTOOIITTFFIOOOOTTOOOJOOO",
    "....IITTOOTIITTTTOOTTTTTIIIIIJJJTTTTTOOIITTFFIOOOOTTOOOJJJJJJ",
    "..IITTOOTIITTTTOOTTTTTIITJJJJTTTTTTOOIITTFFIOOOOTTOOOJJJJOJJJ",
    "IITTOOTIITTTTOOTTTTTIIOOOTTTTTTTOOOIITTFFIOOOOTTOOOJJOJOJJJJJ",
    "TOFTTIITTTTOOTTTTIIIOOTTTTTTTTOOTIITTFFIOOOOTTOOOOJOOOJJJJJJJ",
    "HTTOFTTTTOOTTTTIITOOTTTTTTTOOOTIITTFFIOOOOTTOOOOJJOOJJJJJJJJJ",
    "HTOTTOFOOTTTTIITOOTTTTTTTOOTTIITTFFIOOOOOOOOOOJJOOJJJJHJJJJHj",
    "HTTTTTTOFTTIITOOTTTTTTTOOTTIITTFFIOOOOOOOOOOJJOOJJJJHHJJJHHj.",
    "HOOOOOTTTOFTTOTTTTTTTOOTTIITTFFIOOOOOOOOOOJJOOJJJJHHJJJHHj...",
    "HOOOOOOOTTTOFTTTTTTOOTTIITTFFIOOOOOOOOOOJJOOJJJJHHJJJHHj.....",
    "HOOJOJOOOOTTTOFTTTOTTIITTFFIOOOOOOOOJJJJOTTJJJHHJJJHHj.......",
    "HJJOJOJJOOOOTTTOFTTIITTFFIOOOOOOOOJJOTTTTJJJHHJJJHHj.........",
    "HJOOOOOOJJOOOOTTTOFTTFFIOOOOOOOOJJOTTOJJJJHHJJJHHj...........",
    "HOOOOOOOOOJJOOOTOTTIFIOOOOOOOOJJOTTOJJJJHHJJJHHj.............",
    "HOOOOTTTOOOOJJOOTTOIHOOOOOOOJJOTTOJJJJHHJJJHHj...............",
    "HOOOTTJJTTOOOOOOOTOIHOOOOOJJOTTOJJJJHHJJJHHj.................",
    "jHHOOOJJJJTTOOJJOOTIHOOOJJOTTOJJJJHHJJJHHj...................",
    ".jjHHOOOJJJJTOOOOOOIHOJJOTTOJJJJJHJJJHHj.....................",
    "...jjHHOOOJJJTOOJOOIHOOOOOJJJJJJJJJHHj.......................",
    ".....jjHHOOOJTOOOJOIHOOOJJJJJJJJJHHj.........................",
    ".......jjHHOOOTOOJOIHOJJJJJJJJJHHj...........................",
    ".........jjHHOOOOOJIHJJJJJJJJHHj.............................",
    "...........jjHHOOOJIHJJJJJJHHj...............................",
    ".............jjHHOOIHJJJJHHj.................................",
    "...............jjHHOHJJHHj...................................",
    ".................jjHHHHj.....................................",
    "...................jjj......................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 18, 1, 1);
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
    const t = frame % 56;
    const roll=Math.sin(t*Math.PI/28);
    const shift=x=>Math.round(((x>40?Math.ceil(x/2):Math.floor(x/2))*2-28)*roll*.074);
    for(const edge of [true,false])each(board,(x,y,c)=>{
      if(edge)disc("K",x,y+shift(x),1);
      else dot(x,y+shift(x),c);
    });
    const x=4+Math.round(36*(1-Math.cos(t*Math.PI/28))/2);
    const y=20-Math.floor(x/2)+shift(x)+2;
    line("F",x,y,x+3,y);
    line("F",x+3,y-1,x+5,y-1);
    return canvas;
  };
})();
return plank_iso;
},
function(){
const rope_iso = (() => {
  // ロープ　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", O: "#c66b27", H: "#6d3425", T: "#eaa844",
    I: "#ffdd8a", J: "#904020"
  };
  const outer = { x: -3, y: -3, rows: [
    ".....................KKKKKKKKKKKKKK....................",
    ".................KKKKTTIIITTTHTTTTTKK..................",
    "..............KKKTTIHJTTIIITITJTTITTTKKK...............",
    ".............KTTIITTITJTTIITTTJTTIITTTHTKK.............",
    "............KTTIIIITTITJTTTTTTTJTTTTTTJTTTKK...........",
    "..........KKHHTTTTITTTTOJTTTTTTJTTTTTTJTTTTOK..........",
    ".........KTIITJJTTTTTTTOJOTTTTOJOTTTTTJTTTTTOK.........",
    "........KTTTTTITJJOTTTTOOJOOOOOJOTTTTOJTTTTTTHK........",
    ".......KTIIITTTTTOJJOOOOOJJOOOOJJOTTOOJTTTTTOJOK.......",
    "......KTTTTTTTTTTOOJJJOJJHHHJJJHJOOOOOJTTTTTOJTTK......",
    ".....KHHJJTTTTTTOOOJHHHHHJJJJHHHHJOOOJOTTTTTJTTTTK.....",
    "....KOTTTTOJJJOOOOJHJJJJJJJJJJJJJJHJJHOOTTOOJTTTTOK....",
    "....KTTTTTTOOOJJHHJJJJJJJHHHHJJJJJJJJHOOOOOJTTTTTOK....",
    "...KTTTTTTTTOOJHJJJJHHHHHKKKKHHHHHJJJJJOOOJOTTTTOOHK...",
    "..KTTTTTTTTOOOJJJJHHKKKKK....KKKKKHHHJJJJJJOTTTTOJHOK..",
    "..KTTTTTTOOOJJJJHHKK..............KKKHJJJHOTTTTTJJOOK..",
    "..KOJJJJJJJJHJJHKK...................KHHJJOTTTTJJTTOJK.",
    "..KHOTTTOOOJHJHK......................KKHJOOOOJJTTTOOK.",
    ".KOTTTTTTTOOJHK.........................KHJOOJOTTTTOOK.",
    ".KTTTTTTTOOJJK...........................KJJJTTTTTTOJK.",
    ".KTTTTTTOOHJHK...........................KHOOTTTTTOOHK.",
    "KOTTTTTJJJJJK.............................KOTTTTTOJJOK.",
    "KJTTOJJOOOOHK.............................KJTTTTJJOOOK.",
    "KJOJJTTTTTOJK.............................KJOOJJTTTOOJK",
    "KHHOTTTTTTOJK.............................KHHTTTTTTOOJK",
    ".KOOTTTTTOJJK.............................KTTTTTTTTOJJK",
    ".KOTTTTTOJOOK.............................KTTTTTTOOJHHK",
    ".KOTTTTJJOOOOK...........................KTTTTTTOOJHJK.",
    ".KJOTTJJTTTTOK...........................KHOOJJJJJJJJK.",
    ".KJOOJJTTTTTOHK.........................KTTTTTTTOOOJHK.",
    ".KJJHJOTTTTTJOOKK......................KTTTTTTTTTOOJK..",
    ".KHJHJOTTTTTJTTTOK...................KKTTTTTTTTTOOJJK..",
    "..KJJOOTTTTJTTTTTHKKK..............KKTHJTTITTOOOOJJJK..",
    "..KHJJOTTTJOTTTTTHTTTKKKKK....KKKKKTIITTTJJJOOJJHHJHK..",
    "...KHJOOOOJOTTTTTOTTTTHTTTKKKKTTTHTTTIITTTTOOJJHHJHK...",
    "....KJJOOJJOTTTTJTTTTTJTTITTHITIITJTITTTTTTTOOJJJJK....",
    "....KHJJJJJOTTTTJTTTTTJTTIITJTTIIITJJTTTTTTOOOJJJHK....",
    ".....KHJJHJOOTTOJOTTTTTTTTITTJTTTTTTTJJOOOOOJJJJHK.....",
    "......KHJJHJOOOOJOTTTTTJTTTTTTJTTTTTTOOJJJJHHJJHK......",
    ".......KHJJHOOOOJOOTTTTJOTTTTTJOTTTTTOOOJHHJJJHK.......",
    "........KHJJJJJJJJOOTTOJOOTTTTOJJOOOOOOJJHJJJHK........",
    ".........KHJJJJHHHJOOOOOJOOOOOOOJJJJJJJHHJJHHK.........",
    "..........KHHJJJJJHJJOOJJHJOOOOJJJHHHHJJJJHKK..........",
    "...........KKHHJJJJJHJJJHHHHJJJJHHJJJJJJJHK............",
    ".............KKHHHJJJJJJJJJJJJJJJJJJJJHHHK.............",
    "...............KKKHHJJJJJJJJJJJJJJHHHHKKK..............",
    "..................KKHHHHHHHHHHHHHHKKKK.................",
    "....................KKKKKKKKKKKKKK....................."
  ] };
  const inner = { x: 8, y: 5, rows: [
    "............KKKKKKKKK............",
    ".........KKKTTTIITTTHKKK.........",
    ".......KKTITJJTTIITTTJTTKK.......",
    "......KTIITTITJTTTTTTJTTTTK......",
    ".....KTIIITTTTOJTTTTTJTTTTTK.....",
    "....KTTTTTTTTTOJOTTTOJTTTTTOK....",
    "...KOTJJJJOOOOOJJOOOOOOTTTTOHK...",
    "..KTTTTTOOJJJOJJHHOOOJOTTTTJOOK..",
    ".KTTTTTTTOJHHHHJJJJJJHOTTTOJTTOK.",
    ".KTTTTTTOOJHJJJJJJJJJJOOOTJTTTOK.",
    "KTTTTTOOJHJJJJJHHHHJJJJOOOJTTTOK.",
    "KTTJJJOJHJJJHHHKKKKHHHJJJJTTTTOJK",
    "KHJTTOOOJJHHKKK....KKKHJHOTTTOOHK",
    "KOTTTTTOJHKK..........KHJTTTTOJOK",
    "KOTTTTOOJK.............KJTTTJJOOK",
    "KTTTTTJJHK.............KHOJJTTOOK",
    "KTTTTJOOOK.............KOTTTTTOOK",
    "KOTOJTTTTK.............KTTTTTTOJK",
    "KOOJOTTTTHKK..........KTTTTTOOJJK",
    "KJHOOTTTTJOOK......KKKHTTTTOOJHJK",
    "KJJOOTTTJTTTTKKKKKKTIITTTJJJJJHHK",
    "KHJJOTTTJTTTTJITITHITIITTTTOOJJK.",
    ".KHJOOOOJTTTTJTTIITJTTTTTTOOJJJK.",
    "..KJJOOOOOTTTTOTTTTTJOOOOOOJJJHK.",
    "..KHJJJJJOOTTTJTTTTTTOJJJJHJJHK..",
    "...KHJJHHJOOOOJOOOTTOOOJHHJJHK...",
    "....KHJJJHJOOOOJJJOOOOJHJJJHK....",
    ".....KHJJJJHJJJHHHHHHHJJJJHK.....",
    "......KHHJJJJJJJJJJJJJJJHHK......",
    ".......KKHHJJJJJJJJJJJHHKK.......",
    ".........KKHHHHHHHHHHHKK.........",
    "...........KKKKKKKKKKK..........."
  ] };
  const binding = { x: 0, y: 21, rows: [
    "..............KKK.......",
    "............KKTTTK......",
    "..........KKTTTTTOK.....",
    ".........KTTITTTTOK.....",
    ".......KKTTITTTTOHK.....",
    "......KTTIITTTTTOHKKKK..",
    ".....KTTITTTTTTOHKKTTTK.",
    "....KTTITTTTTTOKKTTTTTOK",
    "...KTTITTTTTTOKTTITTTTOK",
    "..KTIITTTTTTKKTTITTTTOHK",
    "..KITTTTTTOKTTIITTTTTOHK",
    ".KITTTTTTOKTTITTTTTTOHHK",
    "KHTTTTTOOKTTITTTTTTOOHK.",
    "KOTTTOOOKTTITTTTTTOOHK..",
    "KOOOOOOKTIITTTTTTOHHHK..",
    "KHHHHHHKITTTTTTOOHHHK...",
    ".KHHHHKITTTTTTOOHHHK....",
    "..KKKKHTTTTTOOHHHHK.....",
    ".....KOTTTOOOHHHKK......",
    ".....KOOOOOOHHHK........",
    ".....KHHHHHHHKK.........",
    "......KHHHHKK...........",
    ".......KKKK............."
  ] };
  const free = { x: 28, y: 27, rows: [
    "....TTTOO......................",
    "...TIIITOOTTTOO................",
    "..TTIITTOTTIITOO...............",
    ".HTIIITTTTIIITOO...............",
    ".TTIITTHTIIITTOOOTTOO..........",
    "HTIIITTTIIITTTOOTIITOO.........",
    "HTTTTTHTIITTTTOTIIITTOO........",
    "HTTTTTHTTTTTTTTIIITTTOO........",
    "HTTTTTHTTTTTTTIIITTTTOOOO......",
    "HTTTTHOTTTTTHTIITTTTTTITTOO....",
    "HOTTTHOTTTTTTTTTTTTTIIITTOO....",
    "HOOOOHHOTTTHTTTTTTTIIITTTOO....",
    "HHOOOHHOOOOHTTTTTTIIITTTTOO....",
    "HHHHHHHHOOOHOTTTTTITTTTTTOO....",
    ".HHHH.HHHHHHOOTHTTTTTTTTTTTTOO.",
    ".......HHH.HHOOHTTTTTTTIIIITOO.",
    "...........HHHOHTTTTTIIIIITTOOO",
    "............HHHHTTTTIIIITTTTOOO",
    ".............HHHOOOTTTTTTTHHHHH",
    "..............HHOOHTTTTTHOOOOOH",
    "..............HHHHHTTTTHOOOOOOH",
    "...............HHHOTTTHIOOJJOOH",
    ".................HOTTHOJTOTOOH.",
    ".................HHOHTJOOJIOH..",
    ".................HHOHOOOOOOH...",
    ".................HHHHOOOOOH....",
    "...................HHHHHH......"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 15, 1, 1);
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
    const unwind=pulse(t,4,21,25,49);
    paint(outer);
    paint(inner);
    paint(binding);
    for(const edge of [true,false])each(free,(x,y,c)=>{
      const up=Math.round(Math.max(x-33,0)*.33*unwind);
      const u=x+Math.round(2*unwind);
      if(edge)disc("K",u,y-up,1);
      else dot(u,y-up,c);
    });
    return canvas;
  };
})();
return rope_iso;
},
function(){
const brick_iso = (() => {
  // レンガ　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2b1726", R: "#d85236", E: "#ac3426", M: "#641b25",
    P: "#ef7950", O: "#bb4426", H: "#481721", T: "#ffad79"
  };
  const clay = { x: -1, y: -1, rows: [
    ".....................................HH......................",
    "..................................HRPPPP.....................",
    "................................HRPPPPPPPP...................",
    "..............................HRPPPPPPPPPPPP.................",
    "............................HRPPPPPPRRRRRPPPPP...............",
    "..........................HRPPPPPPRRRRRRRRRPPPPP.............",
    "........................HRPPPPPPRRRRRRRHHHHHHHPPPP...........",
    "......................HRPPPPPPRRRRRRRRHHHHHHHHHPPPPP.........",
    "....................HRPPPPPPRRRRRRRRRHHMMMMMMMHHRPPPPP.......",
    "..................HRPPPPPPRRRRRRRRRRRHMMEOOOMMMHRRRPPPPP.....",
    ".................RPPPPPPRRRRRRRRRRRRRHEOOEEEOOEHRRRRRRRPP....",
    "...............RPPPPPPRRRRRRRRRRRRRRRPMEEEEEEEEPRRRRRRRRR....",
    ".............RPPPPPPRRRRRRRHHHHHHHRRRRPEEEEEEEPRRRRRRRRRR....",
    "...........RPPPPPPRRRRRRRRHHHHHHHHHRRRRPPPPPPPRRRRRRRRRRRTPRH",
    ".........RPPPPPPRRRRRRRRRHHMMMMMMMHHRRRRRRRRRRRRRRRRRTTTTPRRR",
    ".......RPPPPPPRRRRRRRRRRRHMMEOOOMMMHRRRRRRRRRRRRRRRRRRPPMMMMH",
    ".....RPPPPPPRRRRRRRRRRRRRHEOOEEEOOEHRRRRRRRRRRRRRRRRPPRRMMMMH",
    "...RPPPPPPRRRRRRRRRRRRRRRPMEEEEEEEEPRRRRRRRRRRRRRRPPRRRRMMMMH",
    ".RPPPPPPPTTTRRRHHHHHHHRRRRPEEEEEEEPRRRRRRRRRRRRRPPRRRREEMMMMH",
    "HRRPPPPPRRRRRRHHHHHHHHHRRRRPPPPPPPRRRRRRRRRRRRPPRRRREEEEEMMMH",
    "HRTTPPPPRRRRRHHMMMMMMMHHRRRRRRRRRRRRRRRRRRRRPPRRRREEEEEEEMMEH",
    "HRRRTTPRRRRRRHMMEOOOMMMHRRRRRRRRRRRRRPRRERPPRRRREEEEEEEEEEEEH",
    "HRRRPPTTRRRRRHEOOEEEOOEHRRRRRRRRRRRRRRROPPRRRREEEEEEEEEEEEEEH",
    "HRRRRRPPTTRRRPMEEEEEEEEPRRRRRRRRRRRRRRPPRRRREEEEEEEEEEEEEEEEH",
    "HRRRRRRRPPTTRRPEEEEEEEPRRRRRRRRRRRRRPPRRRREEEEEEEEEEEEEEEEEEH",
    "HRRRRRRRRRPPTTRPPPPPPPRRRRRRRRRRRRPPRRRREEEEREEEMEEEEEEEEEEEH",
    "HRRRRRRRRRRRPPTTRRRRRRRRRRRRRRRRPPRRRREEEEEEEOEREEEEEEEEEEEEH",
    "HRRRRRRRRRRRRRPPTTRRRRRRRRRRRRPPRRRREEEEEEEEEEEEEEEEEEEEEEEEH",
    "HERRRRRRRRRRRRRRPPTTRRRRRRRRPPRRRREEEEEEEEEEEEEEEEEEEEEEEEEEH",
    "HEEERRRRRRRRRRRRRRPPTTTTTRPPRRRREEEEEEEEEEEEEEEEEEEEEEEEEEEMH",
    "HEEEERRRRRRRRRRRRRRRPPPPPPRRRREREEEEEEEEEEEEEEEEEEEEEEEEEMMMH",
    "HEEEERRRRRRRRRRRRRRRRRRRRRRRERREEMEEEREEEEEEEEEEEEEEEEEMMMMH.",
    "HEEEERRRRRRPRRPRRRRRRRRRRRERREEEEOEEEEEEEEEEEEEEEEEEEMMMMHHH.",
    "HEEEEERRRRRRRERRRRRRRRRPEEREEEEEEEEMEEEEEEEEEEEEEMMMMMMHHHH..",
    "HMEEEERRRRRROORORRRRRRRPEEEEEEEEEEEEEEEEEEEEEEEEEMMMMHHHH....",
    "HMMMEERRRRRRRRRRRRRRRRRPEEEEEEEEEEEEEEEEEEEEEEEEMMMHHHH......",
    "HMMMMERRRRRRRRRRRRRRRRRPEEEEEEEEEEEEEEEEEEEEEEMMMHHHH........",
    "HMMMMEEERRRRRRRRRRRRRRRPEEEEEEEEEEEEEEEEOOOOMMMHHHH..........",
    "..MMMMEEEERRRRRRRRRRRRRPEEEEEEEEEEEEEEOOEEMMMHHHH............",
    "..MMMMEEEEERRRRRRRRRRRRPEEEEEEEEEEEEOOMMMMMHHHH..............",
    "..HHMMMOOORRRRRRRRRRRRRPEEEEEEEEEEEMMMMMMHHHH................",
    "..HHHHHMMOORRRRRRRRRRRRPEEEEEEEEEEMMMMMHHHH..................",
    "....HHHHHMMOORRRRRRRRRRPEEEEEEEEEMMMMHHHHH...................",
    "......HHHHHHMORRORRRRRRPEEEEEEEMMMMHHHHH.....................",
    "........HHHHHHMOOOORRRRPEEEEEMMMMHHHHH.......................",
    "..........HHHHHHMOOOORRPEEEMMMMHHHHH.........................",
    "............HHHHHHHOOOOPEMMMMHHHHH...........................",
    "..............HHHHHHHOOOOMMHHHHH.............................",
    "................HHHHHHHOOHHHHH...............................",
    "..................HHHHHHHHHH.................................",
    "....................HHHHHH..................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 17, 1, 1);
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
    const t = frame % 48;
    const lift=Math.max(0,1-((t-11)/8)**2);
    const knock=pulse(t,13,19,20,24)-.6*pulse(t,24,26,27,30);
    const dy=Math.round(lift*4);
    for(const edge of [true,false])each(clay,(x,y,c)=>{
      const tip=Math.max(0,knock>0?Math.ceil(x/2)*2-16:16-Math.floor(x/2)*2);
      const v=y-dy-Math.round(Math.abs(knock)*tip*.1);
      if(edge)disc("K",x,v,1);
      else dot(x,v,c);
    });
    return canvas;
  };
})();
return brick_iso;
},
function(){
const chain_iso = (() => {
  // 鎖　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", B: "#515778", S: "#778bb2", A: "#abc2df",
    C: "#daefff", W: "#fffef9"
  };
  const link0 = { x: -4, y: 31, rows: [
    ".............KKKKKKKK......",
    "...........KKAAAAAAAAK.....",
    "..........KCCCCAAAAAAAKK...",
    ".........KWWCCAAAAAAAAASK..",
    "........KWWWCAASSSAAAAAAK..",
    ".......KWWWCASSBBBBSAAAASK.",
    "......KWWWCAABBBBBBBSAAAABK",
    ".....KCWWCAABBBKKKKBBAAAASK",
    "....KCCCCASBBKK....KBBAAASK",
    "...KCCCAASBBK.......KBAAASK",
    "..KCCCAASBBK.........KAASSK",
    ".KCCCAASBBK..........KAASBK",
    ".KWWAASBBK..........KAAASBK",
    "KWWCASBBK...........KCAASBK",
    "KWWCASBK...........KCCASBBK",
    "KWWCABK...........KCCCASBBK",
    "KWWCABK..........KCCCASBBK.",
    "KCWCAK..........KCCAASBBBK.",
    "KACCAK.........KAAAASBBBK..",
    "KACCCAK.......KAAAASBBBK...",
    "KSACCAAK....KKAAASSBBBK....",
    "KBAAACCAKKKKAAAASSBBBK.....",
    "KBBAAACCCCCCCAASSBBBK......",
    ".KBBSAAACCCCAAASBBBK.......",
    "..KBBSSAAAAAASSBBBK........",
    "..KBBBBSSSSSSBBBBK.........",
    "...KKBBBBBBBBBBBK..........",
    ".....KBBBBBBBBKK...........",
    "......KKKKKKKK............."
  ] };
  const link1 = { x: 13, y: 14, rows: [
    ".............KKKKKKKK......",
    "...........KKAAAAAAAAK.....",
    "..........KCCCCAAAAAAAKK...",
    ".........KWWCCAAAAAAAAASK..",
    "........KWWWCAASSSAAAAAAK..",
    ".......KWWWCASSBBBBSAAAASK.",
    "......KWWWCAABBBBBBBSAAAABK",
    ".....KCWWCAABBBKKKKBBAAAASK",
    "....KCCCCASBBKK....KBBAAASK",
    "...KCCCAASBBK.......KBAAASK",
    "..KCCCAASBBK.........KAASSK",
    ".KCCCAASBBK..........KAASBK",
    ".KWWAASBBK..........KAAASBK",
    "KWWCASBBK...........KCAASBK",
    "KWWCASBK...........KCCASBBK",
    "KWWCABK...........KCCCASBBK",
    "KWWCABK..........KCCCASBBK.",
    "KCWCAK..........KCCAASBBBK.",
    "KACCAK.........KAAAASBBBK..",
    "KACCCAK.......KAAAASBBBK...",
    "KSACCAAK....KKAAASSBBBK....",
    "KBAAACCAKKKKAAAASSBBBK.....",
    "KBBAAACCCCCCCAASSBBBK......",
    ".KBBSAAACCCCAAASBBBK.......",
    "..KBBSSAAAAAASSBBBK........",
    "..KBBBBSSSSSSBBBBK.........",
    "...KKBBBBBBBBBBBK..........",
    ".....KBBBBBBBBKK...........",
    "......KKKKKKKK............."
  ] };
  const link2 = { x: 30, y: -3, rows: [
    ".............KKKKKKKK......",
    "...........KKAAAAAAAAK.....",
    "..........KCCCCAAAAAAAKK...",
    ".........KWWCCAAAAAAAAASK..",
    "........KWWWCAASSSAAAAAAK..",
    ".......KWWWCASSBBBBSAAAASK.",
    "......KWWWCAABBBBBBBSAAAABK",
    ".....KCWWCAABBBKKKKBBAAAASK",
    "....KCCCCASBBKK....KBBAAASK",
    "...KCCCAASBBK.......KBAAASK",
    "..KCCCAASBBK.........KAASSK",
    ".KCCCAASBBK..........KAASBK",
    ".KWWAASBBK..........KAAASBK",
    "KWWCASBBK...........KCAASBK",
    "KWWCASBK...........KCCASBBK",
    "KWWCABK...........KCCCASBBK",
    "KWWCABK..........KCCCASBBK.",
    "KCWCAK..........KCCAASBBBK.",
    "KACCAK.........KAAAASBBBK..",
    "KACCCAK.......KAAAASBBBK...",
    "KSACCAAK....KKAAASSBBBK....",
    "KBAAACCAKKKKAAAASSBBBK.....",
    "KBBAAACCCCCCCAASSBBBK......",
    ".KBBSAAACCCCAAASBBBK.......",
    "..KBBSSAAAAAASSBBBK........",
    "..KBBBBSSSSSSBBBBK.........",
    "...KKBBBBBBBBBBBK..........",
    ".....KBBBBBBBBKK...........",
    "......KKKKKKKK............."
  ] };
  const bridge0 = { x: 10, y: 26, rows: [
    ".............K...",
    "...........KKSKK.",
    "..........KBCSSBK",
    ".........KBCAASSK",
    "........KBCAASSBK",
    ".......KBCAASSBBK",
    "......KBCAASSABBK",
    ".....KBCWASSABBBK",
    "....KBCWASSABBBK.",
    "...KBCWASSABBBK..",
    "..KBCWASSABBBK...",
    ".KBCWASSASBBK....",
    "KBCAASSASBBK.....",
    "KAAASSASBBK......",
    "KBASSASBBK.......",
    "KBBSBSBBK........",
    "KBBSSBBK.........",
    "KBBBBBK..........",
    ".KKKKK..........."
  ] };
  const bridge1 = { x: 27, y: 9, rows: [
    ".............K...",
    "...........KKSKK.",
    "..........KBCSSBK",
    ".........KBCAASSK",
    "........KBCAASSBK",
    ".......KBCAASSBBK",
    "......KBCAASSABBK",
    ".....KBCWASSABBBK",
    "....KBCWASSABBBK.",
    "...KBCWASSABBBK..",
    "..KBCWASSABBBK...",
    ".KBCWASSASBBK....",
    "KBCAASSASBBK.....",
    "KAAASSASBBK......",
    "KBASSASBBK.......",
    "KBBSBSBBK........",
    "KBBSSBBK.........",
    "KBBBBBK..........",
    ".KKKKK..........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 12, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
  }
  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const left = part.x + Math.round(shift(j,part.y+j));
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(left+i, part.y+j+dy, row[i]);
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
    const wave=Math.sin(t*Math.PI/30);
    const shift=y=>Math.round(Math.max(0,y-12)*wave*.095);
    [link0,link1,link2,bridge0,bridge1].forEach(part=>bend(part,(j,y)=>shift(y)));
    for(let i=0;i<3;i++){
      const light=pulse(t,i*11,i*11+6,i*11+7,i*11+13);
      if(!light)continue;
      const y=39-i*17,x=4+i*17+shift(y),r=Math.round(2.5*light);
      line("W",x-r,y,x+r,y);
      line("W",x,y-r,x,y+r);
    }
    return canvas;
  };
})();
return chain_iso;
}
]);
