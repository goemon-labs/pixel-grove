window.pixelBatch("1901-iso",[
function(){
const pressureplate_iso = (() => {
  // 感圧スイッチ　42コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", R: "#f33743",
    E: "#bd1734", M: "#7a1536", P: "#ff7f7d", U: "#43b746",
    L: "#b1ed58", Z: "#098d9d", Q: "#104967"
  };
  const rim = { x: -32, y: -20, rows: [
    "...................KKKKKKKKKKKKKKKKKKKKKKKKKKK...................",
    ".................KKCCCCCCCCCCCCCCCCCCAAAAAAAAAKK.................",
    "...............KKCCSSSSSSSSDDDDDDDDDDDSSSSSSSSAAKK...............",
    ".............KKCCSSSSDDDDDDDDDDDDDDDDDDDDDDDSSSSAAKK.............",
    "...........KKWCSSSDDDDDDDDDDDDDDKDDDDDDDDDDDDDDSSSAAKK...........",
    ".........KKWDSSDDDDDDDDKKKKKKKKKKKKKKKKKKKDDDDDDDDBSAAKK.........",
    ".......KKWWSSDDDDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDDDDSSAAKK.......",
    ".....KKWWSSSDDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDDSSSAAKK.....",
    "...KKWWSSSSDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDSSSSAAKK...",
    ".KKWWSSSSDDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDDSSSSAAKK.",
    "KCWSSSSSSDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDSSSSSSABK",
    "KSSSSSSSDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDSSSSSSBK",
    "KSSSSSSDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDSSSSSBK",
    "KSSSSSSDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDSSSSSBK",
    "KSSSSSSDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDSSSSSBK",
    "KBSSSSSDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDSSSSSBK",
    "KBSSSDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDSSSSSBK",
    "KBDDDSSDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDSSSSSBK",
    "KBSSSSSDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDSSSSSBK",
    "KBSSSSSSDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDSSSSSABK",
    "KBAASSSSSKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKSSSSAABBK",
    "KBBBAWWSSDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDSSAABBBBK",
    "KSBBBBAWWSSKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKSSBABBBBBDK",
    "KSSSBBBBAWWSDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDSAABBBBBDDDK",
    "KSSSSDBBBBAWWDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDAABBBBBBBDDDK",
    "KSSSSDASBBBBAASDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDAABBBBBDDKDDDDK",
    "KSSSSDASSSBBBBAASSDKKKKKKKKKKKKKKKKKKKKKKKKKKKDSAABBBBBDDDDKDDDDK",
    "KSSSSDASSSSSBBBBAASSSDDKKKKKKKKKKKKKKKKKKKDDSSAABBBBBDDDDDDKDDDDK",
    "KSSSSDASSSSSSSBBBBAAAAAAAAADDDDDKDDDDDAAAAAAAABBBBBDDDDDDDDKDDDDK",
    "KBBSSDASSSSSSSSSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDBDDDDDDDDKDDDDK",
    "KDBBBDSSSSSSSSSSSSBBBBBBBBKKKKKKKKKKKKKBBBBBBBBDDDBDDDDDDDDKDDDDK",
    "KDDDBDBSSSSSSSSSSSSDSBBBBKKKKKKKKKKKKKKKBBBBBBDDDDBDDDDDDDDKDDDDK",
    ".KDDDDBBBSSSSSSSSSSDSBBBKKQQQQQQQQQQQQQKKSBBBBDDDDBDDDDDDDDKDDDK.",
    "..KKDDDDBBBBSSSSSSSDSBBDKKQZZZZZZZZZQQQKKSBBBBDDDDBDDDDDDDDDDKK..",
    "....KKDDDDBBBBSSSSSDSBBDKKQQQQQQQQQQQQQKKSBBBBDDDDBDDDDDDDDKK....",
    "......KKDDDDBBBBSSSDSBBDKKQQQQQQQQQQQQQKKSBBBBDDDDBDDDDDDKK......",
    "........KKDDDDBBBBSDSBBDBKKKKKKKKKKKKKKKBBSSBBDDDDDDDDDKK........",
    "..........KKDDDDBBBDSBBDBBKKKKKKKKKKKKKBBBBBBBDDDDDDDKK..........",
    "............KKDDDDBDBBBDBSSSSSSSSSSSSSSSBBBBBBDDDDDKK............",
    "..............KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK..............",
    "................KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK................",
    "..................KKKKKKKKKKKKKKKKKKKKKKKKKKKKK.................."
  ] };
  const pad = { x: -23, y: -24, rows: [
    "..................KKKKKKKKKKK..................",
    ".............KKKKKRRRRRRRRRRRKKKKK.............",
    "..........KKKRRRPPPPPPPPPPPRRRRRRRKKK..........",
    "........KKRRRPPPRRRRRRRRRRRPPPPRRRRRRKK........",
    "......KKRRPPPPPWWWPPRRRRRRRRRRRPPPRRRRRKK......",
    ".....KRRPPPWWWWWPPPPRRRRRRRRRRRRRRRRRRRRRK.....",
    "....KRRPPWWWWWWPPPPPRRRRRRRRRRRRRRRRRRRRRRK....",
    "...KRRPWWWWWWWPPPPRRRRRRRRRRRRRRRRRRRRRRRRRK...",
    "..KRRPWWWWWWPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRK..",
    "..KRPWWWWWPPPPPRRRRRPPPPRRRRRRRRRRRRRRRRRRRRK..",
    ".KRPRPPPPPPPRRRRRRPPRRRRRRRRRRRRRRRRRRRRRRRRRK.",
    ".KRRRRRRRRRRRRRRPPRRRRRRRRRRRRRRRRRRRRRRRRRRRK.",
    ".KRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRK.",
    "KMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMK",
    "KMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMK",
    "KMMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRPRMMK",
    ".KMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRPRRMK.",
    ".KMMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRPRRMMK.",
    ".KEMMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRPRRMMMK.",
    ".KEEMMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRPPRRMMMMK.",
    ".KEEEMMMRRRRRRRRRRRRRRRRRRRRRRRRRRRPPRRMMMMMMK.",
    ".KEEEEMMMMRRRRRRRRRRRRRRRRRRRRRRRPPRRMMMMMMMMK.",
    ".KMEEEEMMMMMMRRRRRRRRRRRRRRRRRRRRRMMMMMMMMMMMK.",
    ".KMEEEEERMMMMMMMMMRRRRRRRRRRRMMMMMMMMMEMMMMMMK.",
    "..KEEEREEERRMMMMMMMMMMMMMMMMMMMMMMMEEEEMMMMMK..",
    "...KEEERRREERRRRMMMMMMMMMMMMMMMEEEEEEEEMMMMK...",
    "....KEEERRRREEERRRRRRRRRRRREEEEEEEEEEEEMMMK....",
    ".....KEEERRRRRREEEEERRRRRRREEEEEEEEEEEMMMK.....",
    "......KEEEEERRRRRRRREEEEERREEEEEEEEMMMMMK......",
    ".......KKEEEEEEERRRRRRRRRRREEEEEEMMMMMKK.......",
    ".........KKKEEEEEEEEEEEEEEEEEEEEEMMKKK.........",
    "............KKKKEEEEEEEEEEEEEEEKKKK............",
    "................KKKKKKKKKKKKKKK................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 42, 1, 1);
  }
  function span(x,y,len,c) {
    for(let i=0;i<len;i++)dot(x+i,y,c);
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
    const t = frame % 42;
    const pressure=pulse(t,6,14,25,33);
    paint(rim);
    stretch(pad,0,8,1,1-pressure*.23);
    if(pressure>.8){
      span(-6,12,13,"U");
      span(-6,13,13,"L");
      span(-6,14,13,"L");
      span(-6,15,13,"U");
      span(-5,13,5,"W");
    }
    return canvas;
  };
})();
return pressureplate_iso;
},
function(){
const trapdoor_iso = (() => {
  // 床下扉　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", D: "#4c2935", B: "#575677", S: "#818db3",
    A: "#acbfdf", C: "#deeeff", W: "#fffefa", O: "#cd702f",
    H: "#7e3823", T: "#ec9345", F: "#fff1c0", I: "#ffd588",
    J: "#ab4e27", j: "#541f25"
  };
  const well = { x: -32, y: -16, rows: [
    "...............................KKK...............................",
    ".............................KKOOOKK.............................",
    "...........................KKOOODOOOKK...........................",
    ".........................KKOOODDKDDOOOKK.........................",
    ".......................KKOOODDHHKKKDDOOOKK.......................",
    ".....................KKOOODDHHKKjjKKKDDOOOKK.....................",
    "...................KKOOODDHHKKjjKKjjKKKDDOOOKK...................",
    ".................KKOOODDHHKKjjKKKKKKjjKKKDDOOOKK.................",
    "...............KKOOODDHHKKjjKKKKKKKKKKjjKKKDDOOOKK...............",
    ".............KKOOODDHHKKjjKKKKKKKKKKKKKKjjKKKDDOOOKK.............",
    "...........KKOOODDHHKKjjKKKKKKKKKKKKKKKKKKjjKKKDDOOOKK...........",
    ".........KKOOODDHHKKjjKKKKKKKKKKKKKKKKKKKKKKjjKKKDDOOOKK.........",
    ".......KKOOODDHHKKjjKKKKKKKKKKKKKKKKKKKKKKKKKKjjKKKDDOOOKK.......",
    ".....KKOOODDHHKKjjKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKjjKKKDDOOOKK.....",
    "...KKOOODDHHKKjjKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKjjKKKDDOOOKK...",
    ".KKOOODDHHKKjjKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKjjKKKDDOOOKK.",
    "KIIODDHHKKjjKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKjjKKKDDOTTK",
    "KJJIIDDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKHHDDTTHHK",
    "KJJJJIIDDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDTTHHHHK",
    "KJJJJJJIIDDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDTTHHHHHHK",
    "KJJJJJJJJIIDDDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDDDTTHHHHHHHHK",
    "KjjJJJJJJJJIIDDDDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDDDDTTHHOHHHHHjjK",
    "KjjjjJJJHJJJJIIDDDDDDDKKKKKKKKKKKKKKKKKKKKKDDDKDDDTTHHOOHHHHjjjjK",
    ".KKjjjjJJHHJJJJIIDDDDKDDDKKKKKKKKKKKKKKKDDDKDDDDTTHHOOHHHHjjjjKK.",
    "...KKjjjjJJHHJJJJIIDDDDKKDDDKKKKKKKKKDDDKKDDDDTTHHOOHHHHjjjjKK...",
    ".....KKjjjjJJHHJJJJIIDDDDKKKDDDKKKDDDKKKDDDDTTHHOOHHHHjjjjKK.....",
    ".......KKjjjjJJHHJJJJIIDDDDKKKKDDDKKKKDDDDTTHHOOHHHHjjjjKK.......",
    ".........KKjjjjJJHHJJJJIIDDDDKKKKKKKDDDDTTHHOOHHHHjjjjKK.........",
    "...........KKjjjjJJHHJJJJIIDDDDKKKDDDDTTHHOOHHHHjjjjKK...........",
    ".............KKjjjjJJHHJJJJIIDDDDDDDTTHHOOHHHHjjjjKK.............",
    "...............KKjjjjJJHHJJJJIIDDDTTHHOOHHHHjjjjKK...............",
    ".................KKjjjjJJHHJJJJITTHHOOHHHHjjjjKK.................",
    "...................KKjjjjJJHHJJJHHOOHHHHjjjjKK...................",
    ".....................KKjjjjJJHHJHHHHHHjjjjKK.....................",
    ".......................KKjjjjJJJHHHHjjjjKK.......................",
    ".........................KKjjjjJHHjjjjKK.........................",
    "...........................KKjjjHjjjKK...........................",
    ".............................KKjHjKK.............................",
    "...............................KKK..............................."
  ] };
  const lid = { x: -26, y: -16, rows: [
    "..........................H..........................",
    ".......................IIHTTO........................",
    "......................TIIIIOOOO......................",
    "....................HJJTTIIIIJJHH....................",
    "..................HHTHHJJTTIIIITOOO..................",
    "................HHTTOOOHHJJTTIIIIOOOJ................",
    "..............HHTTOOJJOJJHHJJTTIIIIHHTT..............",
    "............HHTTOOJJOJJHHTOHHJJTTIIIIOOOO............",
    "..........HHTTOOJJOJJHHTOOOOOHHJJTTIIIIOJJH..........",
    ".......FFHTTOOOOOJJHHTOOOJOOJHHHHJJTTIIIITTOO........",
    "......TIIFFOOOOJJHHTOOOJOOJHHTTOOHHJJTTIIIIOOOO......",
    "....HJJTTIIFFJJHHTOOOJOOJHHTTOOOOOJHHJJTTIIIIJHHT....",
    "..HHTHHJJTTIIFFTOOOOOOJHHTTOOJOOJJHTTHHJJTTIIIITOOO..",
    "HHTTOOOHHJJTTIIFFOOOJHHTTOOJJOJJHTTOOOOHHJJTTIIIIOOJH",
    "JHHOOOOJJHHJJTTIIFFHHTTOOJJOJJHTTOOOOOOJHHHJJTTIIJHHH",
    "jJJHHJJHHTOHHJJTTIIFFOOOOOJJHTTOOJOOOJHHTTOHHJJTHHHHj",
    ".jjJJHHTOOOOOHHJJTTIIFOOJJHTTOOJJOOJHHTTOOOOOHHHHHjj.",
    "...jjJJHHOOOJHHHHJJTTIFFHTTOOJJOOJHHTTOOOOOJHHHHjj...",
    ".....jjJJHHHHTTOOHHJJTTIFFOOOOOJHHTTOOOOOJHHHHjj.....",
    ".......jjJJHHOOOOOJHHJJTTIFOOJHHTTOOJOOJHHHHjj.......",
    ".........jjJJHHOJJHTTHHJJTTIIHTTOOJOOJHHHHjj.........",
    "...........jjJJHHTTOOOOHHJJTTIIOOOOJHHHHjj...........",
    ".............jjJJHHOOOOJHHHJJTTIIJHHHHjj.............",
    "...............jjJJHHJHHTTOHHJJTHHHHjj...............",
    ".................jjJJHHTOOOOOHHHHHjj.................",
    "...................jjJJHHOOJHHHHjj...................",
    ".....................jjJJHHHHHjj.....................",
    ".......................jjJHHjj.......................",
    ".........................jjj........................."
  ] };
  const studs = { x: -18, y: -13, rows: [
    ".................W.....................",
    "................AWA....................",
    ".................D.....................",
    ".......................................",
    ".......................................",
    ".......................................",
    ".......................................",
    ".......................................",
    ".W.....................................",
    "AWA....................................",
    ".D...................................W.",
    "....................................AWA",
    ".....................................D.",
    ".......................................",
    ".......................................",
    ".......................................",
    ".......................................",
    ".......................................",
    ".....................W.................",
    "....................AWA................",
    ".....................D................."
  ] };
  const straps = { x: -3, y: -17, rows: [
    "......K........................",
    ".....KDKK......................",
    "...KKWWSDKK....................",
    "..KDDSAWWSDKK..................",
    ".KDSKASAASSSDK.................",
    "KDAASKKSSAADK..................",
    "KDSSDSSKKSDK...................",
    ".KDDSSSSSDK....................",
    ".KDDDDSSDK.............K.......",
    "..KKKDDDK.............KDKK.....",
    ".....KKK............KKWWSDKK...",
    "...................KDDSAWWSDKK.",
    "..................KDSKASAASSSDK",
    ".................KDAASKKSSAADK.",
    ".................KDSSDSSKKSDK..",
    "..................KDDSSSSSDK...",
    "..................KDDDDSSDK....",
    "...................KKKDDDK.....",
    "......................KKK......"
  ] };
  const pull = { x: -15, y: -5, rows: [
    ".........KKK....",
    ".......KKAAAKK..",
    ".....KKBAWWWABK.",
    "...KKAAAAAAAAABK",
    "..KACWWWCCAAABBK",
    ".KCWWWAAAACAABBK",
    "KAWCBBBBDDDAABK.",
    "KWWAKKKKKKKBASK.",
    "KACCKKKKKKKAABK.",
    "KSACCAASSAAABDK.",
    ".KBSAAAAAAAADK..",
    "..KBBBBAAADDK...",
    "...KKBBBDDKK....",
    ".....KKKKK......"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 38, 1, 1);
  }
  function warp(part, pad, source) {
    const pixels=[];
    for(let j=-pad;j<part.rows.length+pad;j++){
      for(let i=-pad;i<part.rows[0].length+pad;i++){
        const x=part.x+i,y=part.y+j;
        const [u,v]=source(x,y);
        const c=part.rows[Math.round(v)-part.y]?.[Math.round(u)-part.x];
        if(!c || c===".")continue;
        dot(x-1,y,"K"); dot(x+1,y,"K");
        dot(x,y-1,"K"); dot(x,y+1,"K");
        pixels.push([x,y,c]);
      }
    }
    for(const [x,y,c] of pixels)dot(x,y,c);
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
    const open=pulse(t,5,19,24,39);
    paint(well);
    // 奥の蝶番を通る直線を固定し、手前の板ほど高く持ち上げます。
    warp(lid,12,(x,y)=>{
      const depth=(2*(y+16)-x)/(2-.98*open);
      return [x-.14*depth*open,y+.42*depth*open];
    });
    each(studs,(x,y,c)=>{
      const depth=y+16-x*.5;
      dot(x+Math.round(.14*depth*open),y-Math.round(.42*depth*open),c);
    });
    paint(straps);
    const swing=.24*Math.sin(open*3+t*Math.PI/12)*pulse(t,4,12,36,46);
    turn(pull,-5,-1,swing*180/Math.PI,Math.round(2*open),-Math.round(8*open),true);
    return canvas;
  };
})();
return trapdoor_iso;
},
function(){
const conveyor_iso = (() => {
  // ベルトコンベア　32コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", G: "#ffc523",
    Y: "#ffed76", O: "#d97a12", H: "#883b20", J: "#ad531d"
  };
  const track = { x: -32, y: -23, rows: [
    ".......................KKK.......................................",
    "....................KKKKBSKKK....................................",
    "..................KKKDBBBBSSKK...................................",
    "................KKDBBBBBBBBBSSKK.................................",
    "..............KKBBBBBBBBBBBBBBSSKK...............................",
    "............KKBBBBBBBBBBBBBBBBBBSSKK.............................",
    "..........KKBBBBBBBBBBBBBBBBBBBBBBSSKK...........................",
    "........KKBBBBBBBBBBBBBBBBBBBBBBBBBBSSKK.........................",
    "......KKBKBBBBBBBBBBBBBBBBBBBBBBBBBBBBSSKK.......................",
    ".....KKKKKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSSKK.....................",
    "....KKKKKKKKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSSKK...................",
    "...KKKKKKBKKKKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSSKK.................",
    "..KKKKKKKKBBKKKKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSSKK...............",
    ".KKKKKKKKKKKBBKKKKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSSKK.............",
    ".KKKKKKKKKKKKKBBKKKKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSSKK...........",
    "KKKKKKKKKKKKKKKKBBKKKKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSSK..........",
    "KKKKKKKKKKKKKKKKKKBBKKKKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSKK........",
    "KKKKKKKKKKKKKKKKKKKKBBKKKKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDKKK.....",
    "KKKKKKKKKKKKKKKKKKKKKKBBKKKKKBBBBBBBBBBBBBBBBBBBBBBBBDDDDDDKK....",
    "KKKKKKKKKKKKKKKKKKKKKKKKBBKKKKKBBBBBBBBBBBBBBBBBBBBDDDDDDDDDDK...",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKBBKKKKKBBBBBBBBBBBBBBBBDDDDDDDDDDDDDK..",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKBBKKKKKBBBBBBBBBBBBDDDDDDDDDDDDDDDKK.",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKBBKKKKKBBBBBBBBDDDDDDDDDDDDDDDDDDK.",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBBKKKKKBBBBDDDDDDDDDDDDDDDDDDDDKK",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBBKKKKKDDDDDDDDDDDDDDDDDDDDDDKK",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBBKKKDDDDDDDDDDDDDDDDDDDDDDKK",
    "....KKKKKKBKKKKKKKKKKKKKKKKKKKKKKKKKKKBBKDDDDDDDDDDDDDDDDDDDDDDDK",
    ".....KKKKKKBBKKKKKKKKKKKKKKKKKKKKKKKKKKKBBDDDDDDDDDDDDDDDDDDDDDDK",
    "......KKKKKKKBBKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDDDDDDDDDDDDDDDDDDDDK",
    ".........KKKKKKBBKKKKKKKKKKKKKKKKKKKKKKKKKDDDDDDDDDDDDDDDDDDDDDDK",
    "...........KKKKKKBBKKKKKKKKKKKKKKKKKKKKKKKDDDDDDDDDDDDDDDDDDDDDDK",
    ".............KKKKKKBBKKKKKKKKKKKKKKKKKKKKKDDDDDDDDDDDDDDDDDDDDDDK",
    "...............KKKKKKBBKKKKKKKKKKKKKKKKKKKKDDDDDDDDDDDDDDDDDDDDK.",
    ".................KKKKKKBBKKKKKKKKKKKKKKKKKKDDDDDDDDDDDDDDDDDDDDK.",
    "...................KKKKKKBBKKKKKKKKKKKKKKKKDDDDDDDDDDDDDDDDDDDK..",
    ".....................KKKKKKBBKKKKKKKKKKKKKKDDDDDDDDDDDDDDDDDDK...",
    ".......................KKKKKKBBKKKKKKKKKKKKDDDDDDDDDDDDDDDDDK....",
    ".........................KKKKKKBBKKKKKKKKKKKDDDDDDDDDDDDDDDK.....",
    "...........................KKKKKKBBKKKKKKKKKDDDDDDDDDDDDDKK......",
    ".............................KKKKKKBBKKKKKKKDDDDDDDDDDDDK........",
    "...............................KKKKKKBBKKKKKDDDDDDDDDDKK.........",
    ".................................KKKKKKBBKKKDDDDDDDDKK...........",
    "...................................KKKKKKBKKKDDDDDKK.............",
    "....................................KKKKKKKKKDDDKK...............",
    ".....................................KKKKKKBKDKK.................",
    "........................................KKKK.K..................."
  ] };
  const chassis = { x: -31, y: -15, rows: [
    ".......KKKKK......................................",
    ".....KKAAASSKK....................................",
    "....KACCCCCCSBK...................................",
    "...KACCCDDDASSBK..................................",
    "..KACCDBBBBBDSBBK.................................",
    ".KACCDBSSSBBBDSBBK................................",
    ".KACDSSSDDDSBBDBBK................................",
    ".KACSSSDAASDSBDDBKKK..............................",
    "KSCDSSWWWCASDBBDBDKHKK............................",
    "KSADSSDCCAASDBBDBDKYHHKK..........................",
    "KSADBSDAAAASDBBDBDKGYYHHKK........................",
    "KSSDBBDAAASBDBBDDDKHHGYYHHKK......................",
    "KBSDBBDBSSBBDBBDDDKHHGGGYYHHKK....................",
    ".KBDDBBDBBBDBBDDDKHHGGGGHGYYHHKK..................",
    ".KBADBBBDDDBBBDDDKHHGGGGHHHGYYHHKK................",
    ".KBBADBBBBBBBDDDDKHGGGGHHHHGGGYYHHKK..............",
    "..KBBADBBBBBDDDDKHHGGGGHHHGGGGHGYYHHKKKKKKK.......",
    "...KDBAADDDDDDDKOOGGGGHHHHGGGGHHHGYYKKAAASSKK.....",
    "....KDDDDDDDDDKHHJOOGGHHHGGGGHHHHGGKACCCCCCSBK....",
    ".....KKDDDDDKKHHJHHJOOHHHGGGGHHHGGKACCCDDDASSBK...",
    ".......KKKKKKKHHHHJHHJOOGGGGHHHHGKACCDBBBBBDSBBK..",
    "..............KKHHHHJHHJOOGGHHHGKACCDBSSSBBBDSBBK.",
    "................KKHHHHJHHJOOHHHGKACDSSSDDDSBBDBBK.",
    "..................KKHHHHJHHJOOGGKACSSSDAASDSBDDBK.",
    "....................KKHHHHJHHJOKSCDSSWWWCASDBBDBDK",
    "......................KKHHHHJHHKSADSSDCCAASDBBDBDK",
    "........................KKHHHHJKSADBSDAAAASDBBDBDK",
    "..........................KKHHHKSSDBBDAAASBDBBDDDK",
    "............................KKHKBSDBBDBSSBBDBBDDDK",
    "..............................KKKBDDBBDBBBDBBDDDK.",
    "................................KBADBBBDDDBBBDDDK.",
    "................................KBBADBBBBBBBDDDDK.",
    ".................................KBBADBBBBBDDDDK..",
    "..................................KDBAADDDDDDDK...",
    "...................................KDDDDDDDDDK....",
    "....................................KKDDDDDKK.....",
    "......................................KKKKK......."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 41, 1, 1);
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
    const t = frame % 32;
    const offset=t%8;
    paint(track);
    for(let x=offset;x<=31;x+=8){
      const y=Math.floor(x/2);
      line("D",x-22,y-15,x-9,y-21,2);
      line("A",x-21,y-15,x-9,y-21);
      line("K",x-22,y-14,x-20,y-13);
    }
    for(let k=offset;k<21;k+=8){
      const theta=k*Math.PI/22;
      const x=9+Math.round(8*Math.sin(theta));
      const y=11-Math.round(10*Math.cos(theta));
      line("K",x,y,x+13,y-6);
      line("B",x,y+1,x+12,y-5);
    }
    paint(chassis);
    const angle=t*Math.PI/8;
    for(const [x,y] of [[-22,-5],[9,11]]){
      const dx=Math.round(4*Math.cos(angle)),dy=Math.round(5*Math.sin(angle));
      disc("W",x+dx,y+dy,1);
      disc("S",x-dx,y-dy,1);
    }
    return canvas;
  };
})();
return conveyor_iso;
},
function(){
const farmgate_iso = (() => {
  // 牧場の門　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", D: "#4c2935", B: "#575677", S: "#818db3",
    A: "#acbfdf", C: "#deeeff", W: "#fffefa", G: "#ffbf55",
    Y: "#fff393", O: "#cd702f", H: "#7e3823", T: "#ec9345",
    I: "#ffd588", J: "#ab4e27", j: "#541f25"
  };
  const posts = { x: -32, y: -34, rows: [
    "........................................................K........",
    "......................................................KKDKK......",
    "....................................................KKDDADDKK....",
    "..................................................KKDDAWWAADDKK..",
    ".................................................KDDAWWAAWWAADDK.",
    "................................................KDCWWAAAAAAWWACDK",
    "................................................KDBCCAAAAAAACCSDK",
    "................................................KDBCBCCAAACCSSSDK",
    "................................................KDBBCCBCCCSSSSSDK",
    "................................................KDDBBBCCASSSSSDDK",
    "................................................KDDDDBBBASSSDDDDK",
    ".................................................KDDDDDBASDDDDDK.",
    "..................................................KDDDDDDDDDDDK..",
    "..................................................KOTKKKKKKDHHK..",
    "..................................................KOKDDDDDDKHHK..",
    "..................................................KKDBSSBBDKHHK..",
    "..................................................KDSWWWABDKHHK..",
    "..................................................KDAAAASBDKHHK..",
    "..................................................KDBBSBBDDKHHK..",
    "........K.........................................KDBBBDDDKHHHK..",
    "......KKDKK.......................................KKDDDKKKJHHHK..",
    "....KKDDADDKK.....................................KOKKKOjHJHHHK..",
    "..KKDDAWWAADDKK...................................KOTOOOjHJHHHK..",
    ".KDDAWWAAWWAADDK..................................KOTOOOjHJHHHK..",
    "KDCWWAAAAAAWWACDK.................................KOTOOOjHJHHHK..",
    "KDBCCAAAAAAACCSDK.................................KOTOOOjHHJHHK..",
    "KDBCBCCAAACCSSSDK.................................KOTOOOjHHJHHK..",
    "KDBBCCBCCCSSSSSDK.................................KOTHOOjHHJHHK..",
    "KDDBBBCCASSSSSDDK.................................KOTOHOjHHJHHK..",
    "KDDDDBBBASSSDDDDK.................................KOTOHOjHHJHHK..",
    ".KDDDDDBASDDDDDK..................................KOTOHOjHHJHHK..",
    "..KDDDDDDDDDDDK...................................KOTOHOjHHJHHK..",
    "..KOTDDDDDDDHHK...................................KOTOHOjHHHHHK..",
    "..KOTOODDDJHHHK...................................KOTOHOjHHHHHK..",
    "..KOTOOOjHJHHHK...................................KOTOHOjHHHHHK..",
    "..KOTOOOjHJHHHK...................................KOTOOOjHHHHHK..",
    "..KOTOOOjHJHHHK...................................KOTOOOjHHHHHK..",
    "..KOTOOOjHJHHHK...................................KOOOOOjHHHHHK..",
    "..KOTOOOjHJHHHK...................................KOOOOOjHHHHHK..",
    "..KOTOOOjHJHHHK...................................KOOOOOjHHHHHK..",
    "..KOTOOOjHJHHHK...................................KJOOOOjHHHHHK..",
    "..KOTOOOjHJHHHK...................................KjjJOOjHHHjjK..",
    "..KOTOOOjHJHHHK...................................KjjjjJjHjjjjK..",
    "..KOTOOOjHJHHHK....................................KKjjjjjjjKK...",
    "..KOTOOOjHHJHHK......................................KKjjjKK.....",
    "..KOTOOOjHHJHHK........................................KKK.......",
    "..KOTHOOjHHJHHK..................................................",
    "..KOTOHOjHHJHHK..................................................",
    "..KOTOHOjHHJHHK..................................................",
    "..KOTOHOjHHJHHK..................................................",
    "..KOTOHOjHHJHHK..................................................",
    "..KOTOHOjHHHHHK..................................................",
    "..KOTOHOjHHHHHK..................................................",
    "..KOTOHOjHHHHHK..................................................",
    "..KOTOOOjHHHHHK..................................................",
    "..KOTOOOjHHHHHK..................................................",
    "..KOOOOOjHHHHHK..................................................",
    "..KOOOOOjHHHHHK..................................................",
    "..KOOOOOjHHHHHK..................................................",
    "..KJOOOOjHHHHHK..................................................",
    "..KjjJOOjHHHjjK..................................................",
    "..KjjjjJjHjjjjK..................................................",
    "...KKjjjjjjjKK...................................................",
    ".....KKjjjKK.....................................................",
    ".......KKK......................................................."
  ] };
  const gate = { x: 0, y: 0, rows: [
    "IIIIIIIIIIIIIIIIIIIIIITTTTTTTTTTTTTTTTTTT",
    "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
    "OOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOADOOj",
    "OOOOOOOOOOOOOOOOOOOOOOOHHHHOOOOOOOOODDOOj",
    "OOOOOOOOOOOOOOHHHHHHHHHOOOOOOOOOOOOOOOOOj",
    "OJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJOj",
    "jJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJjj",
    "jjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjj",
    "jOOOJj................IITTTTTTTjHHjjjjOjj",
    "jOOOJj..............jITTTTTTTTjHjjjjjOOjj",
    "jOOOJj.............IITTTTTTTjHHjjjjjTOOjj",
    "jOOOJj............ITTTTTTTTjHjjjjj.jTOOjj",
    "jOOOJj..........TITTTTTTTjjHjjjj...jTOOjj",
    "jOOOJj.........IITTTTTTTjHHjjjj....jTOOjj",
    "jOOOJj.......TITTTTTTTTjHjjjj......jTOOjj",
    "jOOOJj......IITTTTTTTjHHjjjj.......jTOOjj",
    "jOOOJj....TITTTTTTTTjHjjjj.........jTOOjj",
    "jOOOJj...IITTTTTTTjHHjjjj..........jTOOjj",
    "jOOOJj..ITTTTTTTTjHjjjj............jTOOjj",
    "jOOOJjIITTTTTTTjHHjjjj.............jTOOjj",
    "jOOOJITTTTTTTTjHjjjj...............jTOOjj",
    "IIIIIIIIIIIIIIIIIIIIIITTTTTTTTTTTTTTTTTTT",
    "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
    "OOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOADOOj",
    "OOOOOOOOOOOOOOOOOOOOOOOHHHHOOOOOOOOODDOOj",
    "OOOOOOOOOOOOOOHHHHHHHHHOOOOOOOOOOOOOOOOOj",
    "OJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJOj",
    "jJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJjj",
    "jjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjj",
    "jOOOjj.............................jOOOjj",
    "jjjjjj.............................jjjjjj"
  ] };
  const joints = { x: -28, y: -9, rows: [
    "...........KK...",
    ".......KKKKDDK..",
    "...KKKKABDDSSSKK",
    "..KDDDBABSSSSSDK",
    "..CCCCBABSSWSSDK",
    ".KSSSSBABSSSSSD.",
    "KDSDSSBABSSDDDK.",
    "KDSSSSBBBDDDDK..",
    "KDDDDDBDDDDKK...",
    ".KKDDDDKKKK.....",
    "...KKKK.........",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    "...........KK...",
    ".......KKKKDDK..",
    "...KKKKABDDSSSKK",
    "..KDDDBABSSSSSDK",
    "..CCCCBABSSWSSDK",
    ".KSSSSBABSSSSSD.",
    "KDSDSSBABSSDDDK.",
    "KDSSSSBBBDDDDK..",
    "KDDDDDBDDDDKK...",
    ".KKDDDDKKKK.....",
    "...KKKK........."
  ] };
  const bar = { x: -3, y: -3, rows: [
    "..YYG...........",
    ".YYYGGDDDDDDDDD.",
    "GWWYGGOWWWWWWWWD",
    "GGGGGGOSSSSSSSSD",
    "GGGGGOHSSSSSSSSD",
    ".GGGOHDDDDDDDDD.",
    "..HHH..........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 42, 1, 1);
  }
  function warp(part, pad, source) {
    const pixels=[];
    for(let j=-pad;j<part.rows.length+pad;j++){
      for(let i=-pad;i<part.rows[0].length+pad;i++){
        const x=part.x+i,y=part.y+j;
        const [u,v]=source(x,y);
        const c=part.rows[Math.round(v)-part.y]?.[Math.round(u)-part.x];
        if(!c || c===".")continue;
        dot(x-1,y,"K"); dot(x+1,y,"K");
        dot(x,y-1,"K"); dot(x,y+1,"K");
        pixels.push([x,y,c]);
      }
    }
    for(const [x,y,c] of pixels)dot(x,y,c);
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
    const open=pulse(t,9,23,31,45);
    const unlatch=pulse(t,1,8,46,53);
    const width=1-.64*open;
    paint(posts);
    const length=Math.round(40*width);
    const rise=17+Math.round(5*open);
    warp(gate,31,(x,y)=>{
      const u=(x+20)/length;
      return [u*40,y+6+u*rise];
    });
    const x=-20+Math.round(length*.815);
    const y=-3-Math.round(rise*.815);
    turn(bar,0,0,-23-.88*unlatch*180/Math.PI,x,y,true);
    paint(joints);
    return canvas;
  };
})();
return farmgate_iso;
},
function(){
const scarecrow_iso = (() => {
  // かかし　52コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", D: "#453049", W: "#fffefa", R: "#f33743",
    E: "#bd1734", M: "#7a1536", P: "#ff7f7d", G: "#ffbf55",
    Y: "#fff393", O: "#cd702f", H: "#7e3823", q: "#363047",
    b: "#1a54b2", a: "#1b2b61", c: "#198be8", m: "#571e33",
    p: "#ff635d", h: "#512531", T: "#ec9345", d: "#55cdff",
    F: "#fff1c0", I: "#ffd588", J: "#ab4e27"
  };
  const post = { x: -4, y: 3, rows: [
    "...KKK...",
    ".KKTTTKK.",
    "KIITTTIIK",
    "KJJIIIOOK",
    "KJJJTOOOK",
    "KJJJTOOOK",
    "KJJJTOOOK",
    "KJJJTOOOK",
    "KJJJTOOOK",
    "KJJJTOOOK",
    "KJJJTOOOK",
    "KJTJTOOOK",
    "KJTJTOOOK",
    "KJTJTOOOK",
    "KJTJTOOOK",
    "KJTJTOOOK",
    "KJTJTOOOK",
    "KJTJTHOOK",
    "KJTJTHOOK",
    "KJTJTHOOK",
    "KJTJTHOOK",
    "KJJJTHOOK",
    "KJJJTHOOK",
    "KJJJTHOOK",
    "KJJJTHOOK",
    "KhhJTHhhK",
    "KhhhhhhhK",
    ".KKhhhKK.",
    "...KKK..."
  ] };
  const body = { x: -31, y: -19, rows: [
    "...........................................................K...",
    "..........................................................KKK..",
    ".........................................................KKOKK.",
    "......................................................KKKKOOKK.",
    "...................................................KKKKKKGGKK..",
    ".............................................KKKKKKKKKOOOYOKKK.",
    "........................................K..KKKKKKKKaaKOGYGOGOKK",
    ".....................................KKKKKKKKddbdddaaOYYGOGOKK.",
    "....................................KKKKdKKddddddddaaGGGGIGKK..",
    "...................................KKddddddddddddddaaYGGGOOKK..",
    "..................................KKccddddddddddccaaaGGIIKKK...",
    "..........................KKKKKKKKaaaaaddddbdcccccaaaGIOOOKKK..",
    ".....................KKKKKaaaaaaaaaaaaadcccbccccccaaaIGGOOOOKK.",
    "....................KabbbbbbbbbbbbbbbbbccccbccccccaaaGGGGOOKK..",
    "....................KabbbbbbbbbMMMMMMMMMMcccbcccccaaaGOOOKKK...",
    "..................KKKMMMMMMMMMMMMMMMMMMMMcbbbcccbcaaaOKKKKK....",
    "...............KKKKKdMEEEmEEEEEEEEEEEEEEEcbbcccbbaaaaKKKK......",
    "..............KKKKdddMMEmMmmEEEEEEEEEEEEEMbbcbbbaaaaaKK........",
    "............KKKbdddddaMmRMMMmmEEEEEEEEEEMMbbbbbaaaaKKK.........",
    "..........KKKKKdddddccmRPRMMMMmEEEEEEEEpMMbbbaaaKKKKK..........",
    "....K..KKKKKdddddddbccmPRRRRMMMmEEEEEppMMMbaaKKKKKK............",
    "...KKKKKKKaaddddddcbcmPRRRRRRMmppppppEEMMaaaaKKK...............",
    "..KKOKKOOOaadddccccbmRPRRRRRMmEEEEEEMMMMbaaKKK.................",
    ".KKOGGOGOGaaacccccbmRPRRRRRMMmMMMMMMMMccbaKKK..................",
    ".KKOOYYYYYaaacccccmMPRRRRRMMmccccadcYGccbaK....................",
    "..KKOGGGGGaaacccccmRRRRRRMMmcccccacdGGccbaK....................",
    ".KKKGOGGGGaaaccccmRRRMRRMMmcccccccadccccbbK....................",
    "KKOGGIGIGIaaaccbmMMMmmRMMMmcccccccadccccbbK....................",
    ".KKOOOIOIGaaacbbbmmmabmMMmccccccccadYGcbbbaK...................",
    "..KKKKOGGGaaaababbaaaamMmbbbbbbcccadGGbbbaaK...................",
    "...KKOOGGOaaaaaaaaaaaaamaabbbbbbbbadbbbaaaaK...................",
    "..KKOOGOOKaaaaaKKKKKKOaaaaaaaaabbbabbaaaaaK....................",
    "..KKOOOKKKaaKKKKKKKKKOOOYOaaaaaaaaaaaaaaOOK....................",
    ".KKOKKKKKKKKKKK.....KOOYOOOOGOOGaaaaaaOOOOK....................",
    "..KKKKK...KK.......KOOYOOOOGOOOGOOOOIOOOOOK....................",
    "...K...............KOOOKOOOGOOOGOOOOOIKOOOOK...................",
    "....................KKKKOOOOKOOGOOKOOIOKKOOK...................",
    ".......................KOOOK.KOGOOKKOOOK.KK....................",
    ".......................KOKK..KOOOK..KKOK.......................",
    "........................K.....KOK.....K........................",
    "...............................K..............................."
  ] };
  const head = { x: -12, y: -21, rows: [
    ".........FFFFFFF.........",
    "......FFFFFFFFFFFFI......",
    ".....FFFFFFFFFFFFFFI.....",
    "....FFFFFFFFFFFFFFFIG....",
    "...FFFFFFFFFFFFFFFFFIG...",
    "..FFFFFFFFFFFFFFFFFFIGT..",
    ".FFFFFFFFFFFFFFFFFFFIGTO.",
    ".TTTTTTTTIIIIIIIIITTTTTO.",
    "FTTTTTTIIFFFFFFFIIIITTTOO",
    "FTTTTTIFFFFFFFFFFFIIITTOO",
    "FTTTTIFFFFFFFFFFFFFqqITOO",
    "FTTTIFFFqqFFFFFFFFqqWqITO",
    "IFTTFFFqqWqFFFFFFFqqqqITH",
    "IFTTFFFqqqqFFFFOFFqDDqIOH",
    "GITIFFFqDDqFFFOTOFFqqIIIH",
    ".GTTFFFFqqFFFFOOJFFFPPPH.",
    ".GTIPPPPFFFFFFFFFFFFPPPH.",
    "..TGPPPPFHFHFFFFFHFHIII..",
    "...TGIFFFFHHFFHFFHHIII...",
    "....OTIFFFHFHHHHHFHII....",
    ".....OOIIFFFFFHFIIII.....",
    "......HOOIIIIIIIIIH......",
    ".........HHHHHHH........."
  ] };
  const hat = { x: -18, y: -28, rows: [
    "..............GGGGGGGGG..............",
    "...........GIIFFFFIIIGGGGG...........",
    "..........GIFFIIIIIIIIGGGGG..........",
    "..........GGIIIIIIIIIGGGGGG..........",
    "..........GGGGGGGGGGGGGGGGG..........",
    ".........TTGGGGGGGGGGGGGGGJH.........",
    ".........TTGGGGGGGGGGGOOOOOJ.........",
    ".......GTTTYGGGGGGGGOOTOOOJJHG.......",
    "....GGGTOTTGYYGGGGGGGTTOOOJJHTTGG....",
    "..GGGTIROOGGGGGGGGGGGTTOOOOHHRTTTGG..",
    ".GGGTITEROOGGGGGGGGGGTTOOOHHRhTTTTTG.",
    "GGGIITTMERRPPPTTGGGGGOOOJJRRhhTTTTTTG",
    "TTITTTTMMRRRRRTTTTOOOOORRRMMhhTTTTTTT",
    "TTTTTTTTMERRRRRRRRRRRREEEEhhhTTTTTTTT",
    "JTTTTTTTTEEEEERRRRRRRRMMMhhhTTTTTTTTH",
    "JJTTTIYYTTTEEEEEEEEEEEMMMhTTTTTTTTTHH",
    ".JJOTTTIYYYTTTTEEEEEEETTTTTTTTTTTHHH.",
    "..JOOOOTTIIIIIIITTTTTTTTTTTTTTHHHHH..",
    "....OOOOOOOTTTTTIIIIIIITTTJJJJHHH....",
    ".......OOOOOOOOOOOOOOOOOJJJJJJ.......",
    "...........OOOOOOOOOOOOOJJ..........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 41, 1, 1);
  }
  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const left = part.x + Math.round(shift(j,part.y+j));
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(left+i, part.y+j+dy, row[i]);
      }
    });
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
    const t = frame % 52;
    const wind=Math.sin(t*Math.PI/26);
    paint(post);
    bend(body,(_,y)=>(14-y)*wind/12);
    turn(head,0,-3,.06*wind*180/Math.PI,Math.round(1.5*wind),0,true);
    const angle=.12*wind+.04*Math.sin(t*Math.PI/13);
    turn(hat,0,-15,angle*180/Math.PI,Math.round(2.4*wind),-4,true);
    return canvas;
  };
})();
return scarecrow_iso;
},
function(){
const barbedwire_iso = (() => {
  // 有刺鉄線　44コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb"
  };
  const wire = { x: -30, y: -28, rows: [
    "....KK.........KKKKKKK.......................................",
    "...KBCKK....KKKBBBBBBBK......................................",
    "...KBCSBK..KKBBKCBBBCBBK.....................................",
    ".....KBCSBKKDAKKKBBCBBBBK....................................",
    ".....KBCSSSAWAADKDDBDBBCBK...................................",
    ".....KBSCSWWAAKDKKKKDDCBBBK..................................",
    ".....KKBWWAAABKK....KKKKBBK..................................",
    "......KWAAADSBKK......KBKBBK.................................",
    "......AAAADSSSBK......KBCKKK...KKKKKKK.......................",
    ".....KDADBSCSSBK......KKCSBKKKKKBBBBBBK......................",
    ".....KKDKBBSCSBK......KBCSBKKDAKCBBBCBBK.....................",
    "....KBBKDKKBBCSBK.....KBCSSSAWAAKBBCBBBBK....................",
    "...KBBBDDK..KBBSBK.....BSCSWWAAKKDDBDBBCBK...................",
    "...KBWBDK....KBBBK.....KBWWAAABKKKKKDDCKBBK..................",
    "..KBWBBK......KKK.....KKWAAADSBK....KKKBKBK..................",
    "..KBBBDK..............KAAAADSSSB......KBCKKK.................",
    "..KBBBDK..............KDADBSCSSBK.....KKCSBK..KKKKKKKK.......",
    ".KBBBBK..............KBKDKBBSCSBK......KBCSBKKDAKBBBBBK......",
    ".KBBBDK..............KBBKDKKBBCSK......KBCSSSAWAAKBBCBBK.....",
    ".KBWBDK.............KBBBDKBKBBSBK......KBSCSWWAAKBBCBBBBK....",
    ".KWBBK.............KBBBDDKBKKBBBK......KKBWWAAABKDDBDBBCBK...",
    ".KBBBK.............KBWBDKBBK.KKBK.......KWAAADSBKKKKDDCBBBK..",
    ".KBBBK............KBWBBKBBDK...KK......KAAAADSSSBK..KKBBBBK..",
    "KBBBDK............KBBBDKBBDK...........KDADBSCSSBK....KDBBBK.",
    "KBBBDK............KBBBDKBBK...........KBKDKBBSCSBK....KDBCBK.",
    "KBWBK............KBBBBKCBDK..........KBWBKDKKBBCSK.....KCBBK.",
    "KWBBK............KBBBDKBBDK..........KBBBDKK.KBBSBK....KBBBK.",
    "KBBBK...........KKBWBDKBDK..........KBBBDKBK..KBBBK....KDBBBK",
    "KDBBBK.........KBKWBBKBDDK.........KBBBDDKBK...KKBK....KDBBBK",
    "KDBBBK.........KBKBBBKBDK..........KBWBDKBBK.....K......KBCBK",
    ".KBWBK..........KCKKBKDK..........KBWBBKBBDK............KCBBK",
    ".KWBBK..........KCSBKKDKK.........KBBBDKBBDK............KBBBK",
    ".KBBBBK........KBCSBKKKDA.........KBBBDKBBK............KBBBDK",
    ".KDBBBKK......KKBCSSSAWAA........KBBBBKCBDK............KBBBDK",
    "..KDBWBBKKKKKKKBKSCSWWAAKK.......KBBBDKBBDK............KBBBK.",
    "..KDWBBBBBBBBBBKKBWWAAABK........KBWBDKBDK.............KBCBK.",
    "...KBDBBWBBBWBBKKWAAADSBK........KWBBKBDDK.............KCBBK.",
    "....KDDWBBBWBBBKAAAADSSSB........KBBBKBDK.............KBBBBK.",
    ".....KDBDDDBDDDDDADBSCSSBK.......KBBBKDK..............KBBBDK.",
    "......KKKKKKKKKKKDKBBSCSBK......KBBBDKDK..............KBBBDK.",
    "................KKKKKBBCBK......KBBBDKK..............KBBBBK..",
    ".................KDBKBBSK......KKBWBKK...............KBCBDK..",
    "..................KDBKBBBKKKKKKBKWBBKK...............KCBBDK..",
    "..................KDWBKKBKBBBBBKKBBBK...............KBBBDK...",
    "...................KBDBBBKBBWBBBKDBBBK.............KBBBDDK...",
    "....................KDDWKBBWBBBDKDBBBK.............KBBBDK....",
    ".....................KDBDDDBDDDDKKKKBK............KBCBDK.....",
    "......................KKKKKKKKKK.KBCKK...........KBCBDDK.....",
    ".................................KBCSBK..KK.....KBBBBDK......",
    ".................................KDKBCSBKKDAKK.KBBBBDK.......",
    "..................................KKBCSSSAWAAKKBCBBDDK.......",
    "..................................KKBSCSWWAAKBBKBBDDK........",
    "...................................KKBWWAAABKBBBKDDK.........",
    "....................................KWAAADSBKKBDKDK..........",
    "....................................AAAADSSSBKDDKK...........",
    "...................................KDADBSCSSBKKK.............",
    "...................................KKDKBBSCSBK...............",
    ".....................................K.KKBBCSBK..............",
    "..........................................KBBSBK.............",
    "...........................................KBBBK.............",
    "............................................KKK.............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 38, 1, 1);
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 44;
    const tension=pulse(t,2,15,20,35);
    const sx=1+.05*tension,sy=1-.13*tension;
    stretch(wire,0,0,sx,sy);
    for(const [x,y,at] of [[-24,-27,5],[-7,-20,13],[10,-13,21],[14,31,29],[-6,14,36]]){
      const glint=Math.round(2*pulse(t,at-4,at,at+1,at+5));
      if(glint)shine(Math.round(x*sx),Math.round(y*sy),glint);
    }
    return canvas;
  };
})();
return barbedwire_iso;
},
function(){
const steeldrum_iso = (() => {
  // ドラム缶　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#acbfe0", W: "#ffffff", b: "#1552af", a: "#15295e",
    c: "#148cef", d: "#4dcfff", n: "#a6f2ff"
  };
  const drum = { x: -25, y: -31, rows: [
    "..................KKKKKKKKKKKKKKK..................",
    ".............KKKKKnnnnnnnnnnnnnndKKKKK.............",
    "..........KKKnnnWWWWWWWWWWWWWWWWWnnnddKKK..........",
    "........KKnnWWWWWnndaaaaaaaaaaaddnnnnnnddKK........",
    ".......KnWWWWnaaaabbbbbbbbbbbbbbbaaaadnnnndK.......",
    ".....KKnWWnaaabbbbbbbbbbbbbbbbbbbbbbbaaadnndKK.....",
    "....KnWWnaabbbbbbbcccccccccccccccbbbbbbbaadnndK....",
    "...KnWWaabbbbbcccccccccccccccccccccccbbbbbaanndK...",
    "...KWWaabbbcccccccccccccccccccccccccccccbbbaannK...",
    "..KnWaabbcccccccccccccccccccccccccccccccccbbaandK..",
    "..KWnabbcccccccdddddddddddddcccccccccccccccbbaddK..",
    "..KWnabccccccddcccccccccccccccccccccccccccccbaddK..",
    "..KWnbcccccddccccccccccccccccccccccccccccccccbddK..",
    "..KnWacccddccccccccccccccccccccccccccccccccccaddK..",
    "..KcnncddccccccccccccccccccccccccccccccccccccddaK..",
    "..KbdnncccccccccccccccccccccccccccccccccccccddcaK..",
    "..KbcdnndccccccccccccccccccccccccccccccccccddbaaK..",
    "...KbccnnndccccccccccccccccccccccccccccccdddaaaK...",
    "...KbbbcdnnnndccccccccccccccccccccccccddddbbaaaK...",
    "...KabbbccddnnnndddccccccccccccbcddddddcbbbaaaaK...",
    "...KaaabbbccccddnnnnnnnnnnndddddddddcbbbbaaaaaaK...",
    ".KKKcaacbbbbbccccccdddddddddddccbccccbaaaaabaaaKKK.",
    "KanbcaaccbbbbccccccccccccccccccccbbbbbaaabbbaaabnaK",
    "KadbccaccbdbbcccccccccccccbbbbbbbbbbbbbbbbbbaaabdaK",
    "KadbcccccbdbbbbbbbccccccccbbbbbbbbbbbbbbbbbbaaabdaK",
    "KacabccccbdbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaabaaaK",
    "KacdabccccdbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbabadaaK",
    "KabcdabbccdccdbbbbbbbbbbbbbbbbbbbbbbbccbbbbbbadaaaK",
    "KabccWaabbdccddddddbbbbbbbbbbbbbcccccccbbbbaddaaaaK",
    ".KabccWWaabbbdddddddddddddccccccccccccbbbadddaaaaK.",
    ".KabbcccWWWabbbbbdddddddddccccccccbbbbbadddbbaaaaK.",
    "..KabbccccdWnnnabbbbbbbbbbbbbbbbbbbaaddddbbbbaaaK..",
    "...KabbbccccdddnnnnnnaaaaaaaaaaaaaaddddbbbbaaaaK...",
    "...KcabbccccccccdddddnnndddddddddddccccbbaaaaaaK...",
    "...KccaacccccccccccccccccccccccccccccccaaaaaaaaK...",
    ".KKKccccaacccccccccccccccccccccccccbbbbaaaabaaaKKK.",
    "KanbccccccaaccccccccccccccccccbbbbbbbbbaabbbaaabnaK",
    "KadbccccccdcaaaaccccccccccccccbbbbbaaaabbbbbaaabdaK",
    "KadbccccccdccdddaaaaaaaaaaaaaaaaaaaccccbbbbbaaabdaK",
    "KacabcccccdccdddddddddddddcccccccccccccbbbbbaabaaaK",
    "KacdabccccdccdddddddddddddcccccccccccccbbbbbabadaaK",
    "KabcdabbccdccdddddddddddddcccccccccccccbbbbbbadaaaK",
    "KabccWaabbdccdddddddddddddcccccccccccccbbbbaddaaaaK",
    ".KabccWWaabbbdddddddddddddccccccccccccbbbadddaaaaK.",
    ".KabbcccWWWabbbbbdddddddddccccccccbbbbbadddbbaaaaK.",
    "..KabbccccdWnnnabbbbbbbbbbbbbbbbbbbaaddddbbbbaaaK..",
    ".KKKabbbccccdddnnnnnnaaaaaaaaaaaaaaddddbbbbaaaaKKK.",
    "KanbcabbccccccccdddddnnndddddddddddccccbbaaaaaabnaK",
    "KadbacaacccccccccccccccccccccccccccccccaaaaaaaabdaK",
    "KadbacccaacccccccccccccccccccccccccbbbbaaaabaaabdaK",
    "KacabaccccaaccccccccccccccccccbbbbbbbbbaabbbaabaaaK",
    "KacdabacccdcaaaaccccccccccccccbbbbbaaaabbbbaabadaaK",
    "KabcdabbccdccdddaaaaaaaaaaaaaaaaaaaccccbbbbbbadaaaK",
    "KabccWaabbdccdddddddddddddcccccccccccccbabbaddaaaaK",
    ".KabccWWaabbbaddddddddddddcccccccccccabbbadddaaaaK.",
    ".KabbcccWWWabbbbbaadddddddccccccaabbbbbadddbbaaaaK.",
    "..KabbccccdWnnnabbbbbbbbbbbbbbbbbbbaaddddbbbbaaaK..",
    "...KabbbccccdddnnnnnnaaaaaaaaaaaaaaddddbbbbaaaaK...",
    "....KabbccccccccdddddnnndddddddddddccccbbaaaaaK....",
    ".....KaacccccccccccccccccccccccccccccccaaaaaaK.....",
    "......KKaacccccccccccccccccccccccccbbbbaaaaKK......",
    "........KKaaccccccccccccccccccbbbbbbbbbaaKK........",
    "..........KKaaaaccccccccccccccbbbbbaaaaKK..........",
    "............KKKKaaaaaaaaaaaaaaaaaaaKKKK............",
    "................KKKKKKKKKKKKKKKKKKK................"
  ] };
  const bung = { x: -5, y: -3, rows: [
    "..KKKKKK...",
    ".KWWWWAWK..",
    ".KADDDDDAK.",
    "KAADBBBDAAK",
    "KBADDDDDADK",
    ".KSAAAAADK.",
    "..KSSSSBK..",
    "...KKKKK..."
  ] };
  const gloss = { x: 0, y: -6, rows: [
    "nnnd",
    "nddd",
    "ddd.",
    "....",
    "....",
    "....",
    "....",
    "....",
    "....",
    "....",
    "....",
    ".ddd",
    "dnnd",
    "dnnd",
    "dnnd",
    "dndd",
    "dddd",
    "....",
    "....",
    "....",
    "....",
    "....",
    "....",
    "....",
    "....",
    "....",
    ".dd.",
    ".dd.",
    ".dd."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 39, 1, 1);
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
    const angle=Math.PI*t/24;
    paint(drum);
    paint(bung,Math.round(11*Math.cos(angle)),-20+Math.round(4*Math.sin(angle)));
    paint(gloss,-11+Math.round(3*Math.sin(angle)));
    return canvas;
  };
})();
return steeldrum_iso;
},
function(){
const mooringpost_iso = (() => {
  // 船の係留柱　42コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", G: "#ffc523",
    Y: "#ffed76", O: "#d97a12", H: "#883b20", q: "#363047",
    T: "#f79f2a", I: "#ffe1ab", J: "#ad531d"
  };
  const foot = { x: -31, y: -5, rows: [
    "...........................KKKKK...........................",
    ".........................KKSKKKSKK.........................",
    ".......................KKSSKCCCKSSKK.......................",
    ".....................KKSSSKWWWAAKSSSKK.....................",
    "...................KKSSSBKAAAASSAKBSSSKK...................",
    ".................KKSSSBBBKBAAAAADKBBBSSSKK.................",
    "...............KKSSSBBBBBKBSAAABDKBBBBBSSSKK...............",
    ".............KKSSSBBBBBBDDKSSSBBKDDBBBBBBSSSKK.............",
    "...........KKSSSBBBBBBDDDDDKSSBKDDDDDBBBBBBSSSKK...........",
    ".........KKSSSBBBBBBDDDDDDDDKKKDDDDDDDDBBBBBBSSSKK.........",
    ".......KKSSSBBBBBDDDDDDDDDDDDDDDDDDDDDDDDDBBBBBSSSKK.......",
    ".....KKSSSBBBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBBBBSSSKK.....",
    "...KKSSSBBBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBBBBSSSKK...",
    ".KKSSSBBBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBBBBSSSKK.",
    "KSSSBBBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBBBBSSSK",
    "KSBBBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBBBBSK",
    "KASSBBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBBBSSAK",
    "KBAACSBBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBBBSSAADK",
    "KBBBACCSBBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBBBSSASDDDK",
    "KBBBBBACCSBBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBBBSSASSDDDDK",
    "KBBBBBBBACCSBBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDBBBBSSASSDDDDDDK",
    "KDBBBBBBBBACCSBBBBDDDDDDDDDDDDDDDDDDDDDDDBBBBSSASSDDDDDDDDK",
    "KDDDBBBBBBBBACCSBBBBDDDDDDDDDDDDDDDDDDDBBBBSSASSDDDDDDDDDDK",
    ".KDDDDBBBBBBBBACCSBBBBDDDDDDDDDDDDDDDBBBBSSASSDDDDDDDDDDDK.",
    "..KKDDDDBBBBBBBBACCSBBBBDDDDDDDDDDDBBBBSSASSDDDDDDDDDDDKK..",
    "....KKDDDDBBBBBBBBACCSBBBBDDDDDDDBBBBSSASSDDDDDDDDDDDKK....",
    "......KKDDDDBBBBBBBBACCSBBBBDDDBBBBSSASSDDDDDDDDDDDKK......",
    "........KKDDDDBBBBBBBBACCSBBBBBBBSSASSDDDDDDDDDDDKK........",
    "..........KKDDDDBBBBBBBBACCSBBBSSASSDDDDDDDDDDDKK..........",
    "............KKDDDDBBBBBBBBAASSSASSDDDDDDDDDDDKK............",
    "..............KKDDDDBBBBBBBBAAADDDDDDDDDDDDKK..............",
    "................KKDDDDBBBBBBBSDDDDDDDDDDDKK................",
    "..................KKDDDDBBBBBSDDDDDDDDDKK..................",
    "....................KKDDDDBBBSDDDDDDDKK....................",
    "......................KKDDDDBSDDDDDKK......................",
    "........................KKKKKKKKKKK........................"
  ] };
  const casting = { x: -21, y: -30, rows: [
    "...........................KKKKKKKKKKK............",
    "........................KKKYYYYYYYGGGGKKK.........",
    "......................KKYYYYYYYYYYYYGGGGGKK.......",
    "....................KKYYYYYYYGGGYYYYYGGGGGGKK.....",
    "...................KYYYYYYYYYYYYYGGGYGGGGGGGGK....",
    "..................KYYYYYWWWWWWWYYYYYGGGGGGGGGGK...",
    ".................KGYYWWWYYYYYYYYYYYYYYGGGGGGGGTK..",
    ".................KGYYIYYYYYYYYYYYYYYYYGGGGGGGGTK..",
    "................KGGYIYYYYYYYYYYYYYYYYYGGGGGGGGTOK.",
    "................KGGIGYYYYYYYYYYYYYYYGGGGGGGGGGTOK.",
    "................KGGGGGGGYYYYYYYYYGGGGGGGGGGGGTTOK.",
    "...............KTTGGGGGGGGGGGGGGGGGGGGGGGGGGGGOHHK",
    "..............KBTTGGGGGGGGGGGGGGGGGGGGGGGGGGGOOHHK",
    "............KKBBTTTGGGGGGGGGGGGGGGGGGGGGGGGGOOJJHK",
    ".........K.KBBBBOTTTGGGGGGGGGGGGGGGGGGGGGGGOOJOJHK",
    "........KBKBSBBBOTTTGGGGGGGGGGGGGGGGGGGGOOOOOOJJHK",
    ".......KBKBSSSSBHTTTGGGGTTTTTGGGGGTTOOOOOTOOOOJHHK",
    ".......KBBSSSSSBHHTGGGGGGGGOOOOOOOOOOOOOOOTOOOHHHK",
    "......KBBSSSSSBqDHHTTGGGGGGGGGGGGGGGOOTTTTTOJHHHqK",
    ".....KBBSSSSSSBBDBHHTTTGGGGGGGGGGGGGTTTTTTJJJHHqqK",
    ".....KBBSSSSSSBBqDBBHHTTTTGGGGGGGGGGTTTOOOJHHDDqK.",
    "....KBBBSSASSSBBqDBBBHHHHTTTTTTTTTTTTTOOHHHHDqqqK.",
    "....KBBBSSASSBBBBqBBBBBBHHHHHHHHHHHHHHHHHBBqqqqK..",
    "...KBBBBSCSSSBBBBBqqBBBBBBBBBHHHHHHHBBBBBDDqqKK...",
    "...KBBBSSCSSSBBBBBBBqqBBBBBBBBBBBBBBBDDDDDDKK.....",
    "...KBBBSCSSSBBBBBBBBBBqqBBBBBBBBBBBBBDDDDKK.......",
    "...KBBBSCSSSBBBBBBBBBBBBBqqqqBBBBBBBqqKKK.........",
    "...KBBBSASSSBBBBBBBBBBBBBDDDDKKKKKKKKK............",
    "..KBBBBSASSSBBBBBBBBBBBBDDDDDK....................",
    "..KBBBBASSSSBBBBBBBBBBBBDDDDqK....................",
    "..KBBBBASSSSBBBBBBBBBBBDDDDDqK....................",
    "..KBBBBASSSSBBBBBBBBBBBDDDDDqKK...................",
    ".KBBBBSSSSSBBBBBBBBBBBBDDDDqqSSK..................",
    ".KBBBBSSSSSBBBBBBBBBBBDDDDDqqBSSK.................",
    ".KBBBBSSSSSBBBBBBBBBBBDDDDDqqBSSSK................",
    ".KDBBBSSSSSBBBBBBBBBBBDDDDDDqBBSSK................",
    "KDDDBBBBSSSBBBBBBBBBBBDDDDDqqqBBBK................",
    "KDDDDBBBBBBBBBBBBBBBBBDDDDqqqqBBBK................",
    "KDDDDDDBBBBBBBBBBBBBBBDDDqqqqqBBBK................",
    ".KDDDDDBBBBBBBBBBBBBDDDDDqqqqBBBqK................",
    ".KDDDDDBBBBBBBBBBDDDDDDDDqqqBBBqqK................",
    ".KDDDDBBBBBBBBBBBDDDDDDDDDqBBDDqqK................",
    "..KDBBBBBBBBBBBBBDDDDDDDDBBDDqqqK.................",
    "...KBBBBBBBBBBBBBDDDDBBBBBDqqqqK..................",
    "....KKBBBBBBBBBBBBBBBBDDDDDqqKK...................",
    "......KKKBBBBBBBBBBBBBDDDDKKK.....................",
    ".........KKKKBBBBBBBBBKKKK........................",
    ".............KKKKKKKKK............................"
  ] };
  const frontstuds = { x: -27, y: 6, rows: [
    "...KKK.......................................KKK...",
    "..KCCCK.....................................KCCCK..",
    ".KWWWAAK...................................KWWWAAK.",
    "KAAAASSAK.................................KAAAASSAK",
    "KBAAAAADK.................................KBAAAAADK",
    "KBSAAABDK.................................KBSAAABDK",
    ".KSSSBBK...................................KSSSBBK.",
    "..KSSBK.....................................KSSBK..",
    "...KKK.......................................KKK...",
    "...................................................",
    "...................................................",
    "........................KKK........................",
    ".......................KCCCK.......................",
    "......................KWWWAAK......................",
    ".....................KAAAASSAK.....................",
    ".....................KBAAAAADK.....................",
    ".....................KBSAAABDK.....................",
    "......................KSSSBBK......................",
    ".......................KSSBK.......................",
    "........................KKK........................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 38, 1, 1);
  }
  function span(x,y,len,c) {
    for(let i=0;i<len;i++)dot(x+i,y,c);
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
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 42;
    const pull=pulse(t,4,14,17,34);
    paint(foot);
    bend(casting,(_,y)=>Math.max(0,9-y)*.085*pull);
    paint(frontstuds);
    if(t>=8&&t<21){
      const x=1+Math.round((t-8)*1.6);
      span(x,-19,3,"Y");
      span(x+1,-20,2,"W");
    }
    return canvas;
  };
})();
return mooringpost_iso;
},
function(){
const pier_iso = (() => {
  // 桟橋　44コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", D: "#4c2935", S: "#818db3", O: "#cd702f",
    H: "#7e3823", T: "#ec9345", I: "#ffd588", J: "#ab4e27",
    j: "#541f25"
  };
  const beam = { x: -28, y: -16, rows: [
    "...................................KK....................",
    ".................................KKHHKK..................",
    "...............................KKHHHHHHKK................",
    ".............................KKHHHHHHHHHJK...............",
    "...........................KKHHHHHHHHHJJHK...............",
    ".........................KKHHHHHHHHHJJHHHK...............",
    ".......................KKHHHHHHHHHJJHHHHHK...............",
    ".....................KKHHHHHHHHHJJHHHHHHHK...............",
    "...................KKHHHHHHHHHJJHHHHHHHHjK........KK.....",
    ".................KKHHHHHHHHHJJHHHHHHHHjjjK......KKHHKK...",
    "...............KKHHHHHHHHHJJHHHHHHHHjjjjK.....KKHHHHHHKK.",
    ".............KKHHHHHHHHHJJHHHHHHHHjjjjKK....KKHHHHHHHHHJK",
    "...........KKHHHHHHHHHJJHHHHHHHHjjjjKK....KKHHHHJHHHHJJHK",
    ".........KKHHHHHHHHHJJHHHHHHHHjjjjKK....KKHHHHJJHHHJJHHHK",
    ".......KKHHHHHHHHHJJHHHHHHHHjjjjKK....KKHHHHJJHHHJJHHHHHK",
    ".....KKHHHHHHHHHJJHHHHHHHHjjjjKK....KKHHHHJJHHHJJHHHHHHHK",
    "...KKHHHHHHHHHJJHHHHHHHHjjjjKK....KKHHHHJJHHHJJHHHHHHHHjK",
    ".KKHHHHHHHHHJJHHHHHHHHjjjjKK....KKHHHHJJHHHJJHHHHHHHHjjjK",
    "KJJHHHHHHHJJHHHHHHHHjjjjKK....KKHHHHJJHHHJJHHHHHHHHjjjjK.",
    "KjjJJHHHJJHHHHHHHHjjjjKK....KKHHHHJJHHHJJHHHHHHHHjjjjKK..",
    "KjjjjJJJHHHHHHHHjjjjKK....KKHHHHJJHHHJJHHHHHHHHjjjjKK....",
    "KjjjjjHHHHHHHHjjjjKK....KKHHHHJJHHHJJHHHHHHHHjjjjKK......",
    "KjjjjjHHHHHHjjjjKK....KKHHHHJJHHHJJHHHHHHHHjjjjKK........",
    "KjjjjjHHHHjjjjKK....KKHHHHJJHHHJJHHHHHHHHjjjjKK..........",
    "KjjjjjHHjjjjKK....KKHHHHJJHHHJJHHHHHHHHjjjjKK............",
    ".KKjjjjjjjKK....KKHHHHJJHHHJJHHHHHHHHjjjjKK..............",
    "...KKjjjKK.....KJJHHJJHHHJJHHHHHHHHjjjjKK................",
    ".....KKK.......KjjJJHHHJJHHHHHHHHjjjjKK..................",
    "...............KjjjjJJJHHHHHHHHjjjjKK....................",
    "...............KjjjjjHHHHHHHHjjjjKK......................",
    "...............KjjjjjHHHHHHjjjjKK........................",
    "...............KjjjjjHHHHjjjjKK..........................",
    "...............KjjjjjHHjjjjKK............................",
    "................KKjjjjjjjKK..............................",
    "..................KKjjjKK................................",
    "....................KKK.................................."
  ] };
  const plank0 = { x: 0, y: -21, rows: [
    ".....KK.......................",
    "...KKOOKK.....................",
    ".KKOOTTOOKK...................",
    "KIIIOOOjDOOKK.................",
    "KHIIIIOIOTTOOKK...............",
    "KHHHIIIIOOOTTOOKK.............",
    "KjHHHHIIIITTOTTOOKK...........",
    "KjjjHHHHIIIITTOTTOOKK.........",
    ".KjjjjHHHHIIIITTOTTOOKK.......",
    "..KKjjjjHHHHIIIITTOTTOOKK.....",
    "....KKjjjjHHHHIIIITTOTTOOKK...",
    "......KKjjjjHHHHIIOOODjTTOOKK.",
    "........KKjjjjHHHHIIOIOOOTTIIK",
    "..........KKjjjjHHHHIIOOOIIJJK",
    "............KKjjjjHHHHIIIJJJJK",
    "..............KKjjjjHHHOJJJjjK",
    "................KKjjjjHOJjjjjK",
    "..................KKjjjjjjjKK.",
    "....................KKjjjKK...",
    "......................KKK....."
  ] };
  const plank1 = { x: -5, y: -19, rows: [
    ".....KKK.......................",
    "...KKOOOKK.....................",
    ".KKOOTTOOOKK...................",
    "KIIIOOOjDOOOKK.................",
    "KHHIIIOIOTTOOOKK...............",
    "KHHHHIIIOOOTTOOOKK.............",
    "KjjHHHHIIIOJJTTOOOKK...........",
    "KjjjjHHHHIIIOJJTTTOOKK.........",
    ".KKjjjHHHHHIIIOJJOTTOOKK.......",
    "...KKjjjHHHHHIIIOOOOTTOOKK.....",
    ".....KKjjjHHHHHIIIOOOOTTOOKK...",
    ".......KKjjjHHHHHIIOOODjTTOOKK.",
    ".........KKjjjjHHHHIIOIOOOTTIIK",
    "...........KKjjjjHHHHIIOOOIIJJK",
    ".............KKjjjjHHHHIIIJJJJK",
    "...............KKjjjjHHHOJJJjjK",
    ".................KKjjjjHOJjjjjK",
    "...................KKjjjjjjjKK.",
    ".....................KKjjjKK...",
    ".......................KKK....."
  ] };
  const plank2 = { x: -9, y: -16, rows: [
    ".....KK.....................",
    "...KKOOKK...................",
    ".KKOTTOOOKK.................",
    "KIIIOOjDOOOKK...............",
    "KHHIIIIOTTOOOKK.............",
    "KHHHHIIIOOTTOOOKK...........",
    "KjjHHHHIIITTTTOOOKK.........",
    "KjjjjHHHHIIJTTTTTOOKK.......",
    ".KKjjjHHHHHIIJTTOTTOOKK.....",
    "...KKjjjHHHHHIIJTTOTTOOKK...",
    ".....KKjjjHHHHHIIITTjTTOOKK.",
    ".......KKjjjHHHHHIIIOOOTTOIK",
    ".........KKjjjjHHHHIIOOOIIJK",
    "...........KKjjjjHHHHIIIJJJK",
    ".............KKjjjjHHHOJJJjK",
    "...............KKjjjjHOJjjjK",
    ".................KKjjjjjjjK.",
    "...................KKjjjKK..",
    ".....................KKK...."
  ] };
  const plank3 = { x: -15, y: -14, rows: [
    ".......K.......................",
    ".....KKOKK.....................",
    "...KKOTTOOKK...................",
    ".KKOOOOOjDOOKK.................",
    "KIIIOOOOIOTTOOKK...............",
    "KHIIIIOOOOOOTTOOKK.............",
    "KHHHIIIIOOOOOOTTOOKK...........",
    "KjHHHHIIIIOOOOJJTTOOKK.........",
    "KjjjHHHHIIIIOOOOJJTTOOKK.......",
    ".KjjjjHHHHIIIIOOOOJJTTOOKK.....",
    "..KKjjjjHHHHIIIIOOOOOOTTOOKK...",
    "....KKjjjjHHHHIIIIOOOODjTTOOKK.",
    "......KKjjjjHHHHIIOOOOIOOOTTOIK",
    "........KKjjjjHHHHIIOOOOOOOIIJK",
    "..........KKjjjjHHHHIIOOOIIJJJK",
    "............KKjjjjHHHHIIIJJJJjK",
    "..............KKjjjjHHHOJJJjjjK",
    "................KKjjjjHOJjjjjK.",
    "..................KKjjjjjjjKK..",
    "....................KKjjjKK....",
    "......................KKK......"
  ] };
  const plank4 = { x: -20, y: -11, rows: [
    ".....KK.......................",
    "...KKOOKK.....................",
    ".KKOOTTOOKK...................",
    "KIIIOOOjDOOKK.................",
    "KHIIIIOIOTTOOKK...............",
    "KHHHIIIIOOOTTOOKK.............",
    "KjHHHHIIIITTOTTOOKK...........",
    "KjjjHHHHIIIITTOTTOOKK.........",
    ".KjjjjHHHHIIIITTOTTOOKK.......",
    "..KKjjjjHHHHIIIITTOTTOOKK.....",
    "....KKjjjjHHHHIIIITTOTTOOKK...",
    "......KKjjjjHHHHIIOOODjTTOOKK.",
    "........KKjjjjHHHHIIOIOOOTTIIK",
    "..........KKjjjjHHHHIIOOOIIJJK",
    "............KKjjjjHHHHIIIJJJJK",
    "..............KKjjjjHHHOJJJjjK",
    "................KKjjjjHOJjjjjK",
    "..................KKjjjjjjjKK.",
    "....................KKjjjKK...",
    "......................KKK....."
  ] };
  const plank5 = { x: -24, y: -9, rows: [
    ".....KK.....................",
    "...KKOOKK...................",
    ".KKOTTOOOKK.................",
    "KIIIOOjDOOOKK...............",
    "KHHIIIIOTTOOOKK.............",
    "KHHHHIIIOOTTOOOKK...........",
    "KjjHHHHIIIOOTTOOOKK.........",
    "KjjjjHHHHIIIOOTTTOOKK.......",
    ".KKjjjHHHHHIIIJJOTTOOKK.....",
    "...KKjjjHHHHHIIIJJOTTOOKK...",
    ".....KKjjjHHHHHIIIJDjTTOOKK.",
    ".......KKjjjHHHHHIIIOOOTTOIK",
    ".........KKjjjjHHHHIIOOOIIJK",
    "...........KKjjjjHHHHIIIJJJK",
    ".............KKjjjjHHHOJJJjK",
    "...............KKjjjjHOJjjjK",
    ".................KKjjjjjjjK.",
    "...................KKjjjKK..",
    ".....................KKK...."
  ] };
  const plank6 = { x: -29, y: -7, rows: [
    ".....KKK.......................",
    "...KKOOOKK.....................",
    ".KKOOTTOOOKK...................",
    "KIIIOOOjDOOOKK.................",
    "KHHIIIOIOTTOOOKK...............",
    "KHHHHIIIOOOTTOOOKK.............",
    "KjjHHHHIIITTOTTOOOKK...........",
    "KjjjjHHHHIIITTOTTTOOKK.........",
    ".KKjjjHHHHHIIITTOOTTOOKK.......",
    "...KKjjjHHHHHIIITTOOTTOOKK.....",
    ".....KKjjjHHHHHIIITTOOTTOOKK...",
    ".......KKjjjHHHHHIIOJJDjTTOOKK.",
    ".........KKjjjjHHHHIIOIOOOTTIIK",
    "...........KKjjjjHHHHIIOOOIIJJK",
    ".............KKjjjjHHHHIIIJJJJK",
    "...............KKjjjjHHHOJJJjjK",
    ".................KKjjjjHOJjjjjK",
    "...................KKjjjjjjjKK.",
    ".....................KKjjjKK...",
    ".......................KKK....."
  ] };
  const pile = { x: -5, y: -13, rows: [
    "....KKK....",
    "..KKTTTKK..",
    ".KTTIIITTK.",
    "KTIIOOOIITK",
    "KTIOHHOOITK",
    "KTIIOOTTITK",
    "KHTTIIITTHK",
    "KOHHTTTHHHK",
    "KOOHHHHHJHK",
    "KOTOOOOOJHK",
    "KOTOOOJOJHK",
    "KOTOOOJOJHK",
    "KOTOOOJOJHK",
    "KOTOOOJOJHK",
    "KOTOOOJOJHK",
    "KOTOOOJOJHK",
    "KOTOOOJOJHK",
    "KOTOOOJOJHK",
    "KOTOOOJOJHK",
    "KOTOOOOOJHK",
    "KOTOOOOOJHK",
    "KOOOOOOOJHK",
    "KOOOOOOOJHK",
    "KOOOjjjOJHK",
    "KOjjjjjjjHK",
    "KjjjjjjjjjK",
    "KjjjjjjjjjK",
    "KjjjjjjjjjK",
    ".KjjjjjjjK.",
    "..KKjjjKK..",
    "....KKK...."
  ] };
  const wet = { x: -4, y: 8, rows: [
    "D......DD",
    "DSDDDDDDj",
    "jDDSSSDDj",
    ".jjDDjjj."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 38, y + 44, 1, 1);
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
    const t = frame % 44;
    const positions=[[1,-20],[-12,-13],[-25,-7]];
    function post(i,front) {
      const [x,y]=positions[i];
      const rise=Math.round(2*pulse(t,9*i,10+9*i,14+9*i,22+9*i));
      paint(pile,x+26*front,y+13*front);
      paint(wet,x+26*front,y+13*front-rise);
    }
    for(let i=0;i<3;i++)post(i,0);
    paint(beam);
    const boards=[plank0,plank1,plank2,plank3,plank4,plank5,plank6];
    boards.forEach((board,i)=>{
      paint(board,0,-Math.round(pulse(t,i*4,6+i*4,8+i*4,16+i*4)));
    });
    for(let i=0;i<3;i++)post(i,1);
    return canvas;
  };
})();
return pier_iso;
},
function(){
const buoy_iso = (() => {
  // 航路ブイ　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", R: "#f33743",
    E: "#bd1734", M: "#7a1536", P: "#ff7f7d", Y: "#ffed76",
    O: "#d97a12", q: "#363047", m: "#571e33", t: "#de2d3e"
  };
  const hull = { x: -21, y: -29, rows: [
    "...................PPPRR...................",
    "..................PPPPPRR..................",
    ".................PPPPPPRRR.................",
    "................RPWWPPRRRRE................",
    "................RPWPPRRRRRE................",
    "................RPPRRRRRREE................",
    "................RRRRRRRRREM................",
    "..............CCRRRRRRRREEMCC..............",
    ".............CCDRRRRRREEEMMDCC.............",
    ".............AADEREEEEEMEEMDAA.............",
    ".............AADERRMEEEEEMMDAA.............",
    ".............SAADRRRRRREEMDAAD.............",
    ".............BAAAAADDRDDAAABBD.............",
    ".............BSSAAAAAAAASSSDDD.............",
    "..............SSSSSSSSSSBBBDD..............",
    "................SSSSSSSSBBB................",
    ".................RWPRRRREE.................",
    ".................RWPRRRREE.................",
    "..............AAARWPRRRREEAAA..............",
    ".............AAAARPPRRRREEAAAA.............",
    "...........AAAADDRPPRRRREEDDAAAA...........",
    "...........AAADDDRPPRRRREEDDDAAA...........",
    "...........AAADDDERRRRRRMMDDDAAA...........",
    "...........AAADDDERRRRREMMDDDAAA...........",
    "..........RACCADDDDRRRREDDDDAAAAM..........",
    "..........RSAACCADDDDDDDDDAAAABDM..........",
    ".........RRBSAAAAAAAAAAAAAAAABDDMM.........",
    "........ERRBSSAAAAAAAAAAAASSBDDDMMM........",
    "........ERRRRSSSSAAAAAAAASBBDDEEMMM........",
    ".......CEERRRPSSSSSSSSSSSBBBDEEEEMMB.......",
    "......CCEEERRRPRRSSSSSSSSBRREEEEMMMBB......",
    "......CCEEERRRRPPRRRRRRRRRRRREEMMMMBB......",
    ".....CCCCEERRRRRRPPRRRRRRRRRREEMMMSSBB.....",
    ".....CCCCCERRRRRRRRRRRRRREEEEEEMMSSSBB.....",
    "....ACCCCWWWRRRRRRRRRRRREEEEEEEAAASSBBB....",
    "...tAACCCWWWWWWRRRRRRRRRREEEAAAAAASSSBBM...",
    "...tAACCCWWWWWWWWWWWWWWWWCCCAAAAAASSSBBM...",
    "..ttRAACWWWWWWWWWWWWWWWWWCCCCAAAAAASBBMMM..",
    "..ttRAAAAWWWWWWWWWWWWWWWWCCCCAAAAABBBBMMM..",
    ".ttttRAAAAPWWWWWWWWWWWWWWCCCCAAASSBBBEMMMM.",
    "PtttttRAAAPPCWWWWWWWWWWWWCCCCAASSSBBEMMMMMP",
    "tttttttRRPPWPPCCCCCWWWWWAAAAAAASSStEMMMMMMM",
    "tttttttRRPPPWWPCCCCCCAAAAAAAAAAStttMMMMMMMM",
    "ttttttRRPPPPPWPPCCCCCAAAAAAAARRRtEMMMMMMMMM",
    "RtttttRRPPPPPWPPRRRRRRRRRRRRRttEEEEMMMMMMMR",
    "MttttPRRRPPPPPPPRRRRRRRRRRtttttEEEEMMMMMMMm",
    "MMtttRPPRRRPPPPRRRRRRRRRRRtttttEEEEEMMMMMmm",
    ".MMttRRRPPRRPPPRRRRRRRRRRRtttttEEEEEMMMMmm.",
    "..MMRRRRRRPPRRPRRRRRRRRRRRttttttEEEEMMMmm..",
    "..DMERRRRRRRPPPRRRRRRRRRRRttttttEEEEMMmmq..",
    "...DEEERRRRRRRRPPRRRRRRRRRttttttEEEEmmmq...",
    "....DEEEEERRRRRRRRRRRRRRRRttttttEMMmmmq....",
    ".....DDEEEEEEERRRRRRRRRRRRtttMMMMMMmqq.....",
    "......DDDDEEEEEEEEEEEEEEEEEEMMMMMqqqq......",
    "........DDDBBBEEEEEEEEEEEEEEMDDDqqq........",
    "...........BBBBBBBBBBBDDDDDDDDDD...........",
    "...............BBBBBBBDDDDDD..............."
  ] };
  const signal = { x: -5, y: -29, rows: [
    "....WWY....",
    "..WWWWWWY..",
    ".WWWWWWWYY.",
    "YWWWWWWWYYO",
    "WWWWWWWWYYO",
    "WWWWWWWWYYO",
    "YWWWWWWWYOO",
    "YYYYWWWWOOO",
    ".YYYWWWOOO.",
    "..OOOOOOO..",
    "....OOO...."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 40, 1, 1);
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
    const phase=t*Math.PI/24;
    const rock=Math.sin(phase)*.145*180/Math.PI;
    const bob=-Math.round(1.5*Math.sin(phase*2));
    turn(hull,0,10,rock,0,bob,true);
    if((t>=9&&t<14)||(t>=17&&t<21))turn(signal,0,10,rock,0,bob);
    return canvas;
  };
})();
return buoy_iso;
}
]);
