window.pixelBatch("1701-iso",[
function(){
const dressshirt_iso = (() => {
  // ワイシャツ　52コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#383657", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb"
  };
  const shirt = { x: -28, y: -30, rows: [
    ".......................BBBBBBBBB.........................",
    "....................BBBWWWWWWWWWBBB......................",
    "...................BWWWWWWWWWWWWWWWB.....................",
    ".................BBWWWBBBBBBBBBBBWWWBB...................",
    "................BWWWBBBBBBBBBBBBBBBWWWB..................",
    "................BWWBBBBSSSSSSSSSSSBBWAB..................",
    "................BWWBBBSSSSDDDDDDDSSBWAABDDDDD............",
    "................BWWBBSSSDDDDDDDDDDDSAWABBBBBBD...........",
    "................BWWWBBSDDDDDDDDDDDDDWWWABABBBBD..........",
    "................BWWWWWBSDDDDDDDDDDDWWWWABCCBBCSD.........",
    "................BACWWWWWWWDDDDDDDWAWWWWWABCBBACSD........",
    "..............BBBAWCWWWWWWWWWWWWSAWWWWWWABCBBBACSD.......",
    ".............BBBBAWWCWWWWWWWWACSAWWWWWWWWABABBACABD......",
    "............BBBBBAWWWCWWWWWWWWWAWWWWWWWWWABABBAACSD......",
    "..........BBBBBWBAWWWWCWWWWWWWASAWWWWWWWABCAABAACSD......",
    ".........BBBBWWWBAAWWWWCWWCWWAASSAAWWWWWABCAABAACABD.....",
    "........BBBCWWWWBAAAAWWWCCWWWASSBBAAWWWABCCAASAACASD.....",
    "........BBACWWWWWBAAAAWWWWWWABBBWWBBAAWABCCAASAAACSD.....",
    ".......BBBCWWWWWWWBAAAAWWWWAABWWWAWWBAABCCCABSAAACSD.....",
    ".......BBACWWWWWWWWBBAAAAWAABWWWWAWWWBABCCCABSAAACABD....",
    "......BBBAWWWWWWWWWBBBAAAAABCWWWWAWWWWBCCCCABSAAACABD....",
    "......BBBCWWWWWWWWABBWBAAAABCWWWWAWWWWCCCCSSBSSAAAASD....",
    "......BBAWWWWWWWWWABBWWBBABWCWWWWAWWWWCCSSWSBSSAAAASD....",
    ".....BBBCWWWWWWWWAABBBWWWBWWCWWWWAWWWSSSWWCSSSSAAAASD....",
    ".....BBBCWWWWWWWWAABBBWWWWWWCWBAWAWSSSWWCCCSSSSAAAAABD...",
    ".....BBAWWWWWWWWAAABBBWWWWWWCBCBWAWSWWCCAACSSSSSAAAABD...",
    ".....BBCWWWWWWWWAABBBWWWWWWWCWSBWAWSCCAACCCSSSSSAAAASD...",
    "....BBBCWWWWWWWAAABBBWWWWWWWCWWWWAWSAACCCCCSSSSSAAAASD...",
    "....BBACWWWCCWWAAABBBWWWWWWWCWWWWAWSCCCCCCCSSSSSAAAASBD..",
    "....BBAWWCCCCWCAAABBWWWWWWWWCWWWWAWSCCCCCCCSBSSSSSAAABD..",
    "....BBCWCCCCCCSAAABBWWWWWWWWCWWWWAWSCCCCCCCSBSSSSASAABD..",
    "...BBBCCCCCCCSSAAABWWWWWWWWWCWBAWAWSCCCCCCSCBSSSSASSABD..",
    "...BBACCCCCCSSSAABBWWWWWWWWWCBCBWAWSSSCCCSSCBSSSSSASASBD.",
    "...BBACCCCCCSSSAABBAWWWWWWWWCWSBWAWWWSSSSSWCASSSSSASAABD.",
    "...BBCCCCCCSSSSAABBAWWWWWWWWCWWWWAWWWCCSSWWCASSSSSSASABD.",
    "..BBBCCCCCSSSSAAABAAAWWWWWWWCWWWWAWWWWCWWWCCABSSSSSSSABD.",
    "..BBAWCCCCSSSAAAABAWAAWWWWWWCWWWWAWWWWWWWWCCABSSSSSSSSBBD",
    "..BBCWCCCSSSAAAABBACWWAWWWWWCWWWWAWWWWWWWCCCABSSSSSSSSSBD",
    "..BBWCCCCSSSAAAABBACWWWWWWWWCWBAWAWWWWWWWCCCABSSSSSSSSSBD",
    ".BBAWCCCSSSAAAABBBACWWWWWWWWCBCBWAWWWWWWWCCCAASSSSSSSCCBD",
    ".BBAWCCCSSAAAAABBAAAWWWWWWWWCWSBWAWWWWWWCCCCAABSSSSCCAABD",
    ".BBWCCCSSAAAAABBBAAAWWWWWWWWCWWWWAWWWWWWCCCCAABSCCCAAAABD",
    ".BBWWCCSAAAAAABBBAACCWWWWCWWCWWWWAWWWWWCCCCCCABCAAABSAAD.",
    "BSSACWWWAAAAABBBBAACCWWCCWWWCWWWWAWWWWWWCCCCCABAAAABAAAD.",
    "BBASSACAAAAAABBBAAACCWCCWWWWCWWWWAWWWWWWCCCCCABAAAAAAAAD.",
    "BBWWASSAAAAABBBBAAAACCCCWWWWCWBAWAWWWWWWCCCCCAAAAAAAABBD.",
    "BBWWWWASSAAABBBAAAACCCCCWWWWCBCBWAWWWWWWCCCCCAABABBBDDD..",
    "BBWWWWWWCSSBBBBAAACCCCCWWWWWCWSBWAWWWWWWWCCCCAABDDDD.....",
    "BCWWWWWWCCCBBBBACCCCCCWWWWWWCWWWWAWWWWWWWCCCCABB.........",
    "BCWWWWWBSCCBBBACCCACCWWWWWWWCWWWWAWWWWWWWCCCSBB..........",
    "BCCWWWWSBCCBBBAAAACCCWWWWWWWCWWWWAWWWWWCCCSSBB...........",
    "BBBCCWWCCCBBBAAAAACCWWWWWWWWCWWWWAWWWCCCSSABB............",
    ".BBBBCCCCCBBBAAAAACWWWWWWWWWCWBAWAWWCCSSAABB.............",
    "...BBBBBCCBBBBAAACCCWWWWWWWWCBCBWWCCSSAABBB..............",
    "......BBBBBBBBBBSSCWWWWWWCCCCWSBCSSSAABBB................",
    ".........BB..BBBBASSSCWWWWWWWSSSSAABBBB..................",
    "...............BBBBAASSSSSSSSAAABBBBB....................",
    ".................BBBBBBBAAAAAABBBB.......................",
    "...................BBBBBBBBBBBBB.........................",
    "........................BBBBBB..........................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 39, 1, 1);
  }
  function drape(part, project) {
    const body=[], columns=[];
    function add(x,y,c){
      dot(x-1,y,"K"); dot(x+1,y,"K");
      dot(x,y-1,"K"); dot(x,y+1,"K");
      body.push([x,y,c]);
    }
    for(let j=0;j<part.rows.length;j++){
      const row=part.rows[j];
      let left;
      for(let i=0;i<row.length;i++){
        const c=row[i];
        if(c==="."){left=columns[i]=null;continue;}
        const [u,v]=project(part.x+i,part.y+j);
        const x=Math.round(u), y=Math.round(v);
        if(left&&left[0]+2===x)add(x-1,y,c);
        if(columns[i]&&columns[i][1]+2===y)add(x,y-1,c);
        add(x,y,c);
        left=columns[i]=[x,y];
      }
    }
    for(const [x,y,c] of body)dot(x,y,c);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 52;
    const puff=pulse(t,2,15,18,40);
    drape(shirt,(x,y)=>{
      const column=x<=-17?-22:x>18?23:x>=1&&x<=3?2:x;
      const wave=Math.sin(column/5-t/6)*(Math.abs(x)<17?2:1.5);
      return [x,y-puff*wave*Math.min(1,Math.max(0,(y-2)/10))];
    });
    return canvas;
  };
})();
return dressshirt_iso;
},
function(){
const hoodie_iso = (() => {
  // パーカー　54コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2a1429", D: "#502743", G: "#ffbf24", Y: "#fff18b",
    a: "#1b2b61", Z: "#117c84", X: "#1dc8af", T: "#139f9a",
    F: "#fff4d0", z: "#95ffe0", Q: "#123957"
  };
  const jersey = { x: -31, y: -22, rows: [
    ".........................................KKKKKKKK...............",
    "........................................KZXXXXZZZKKK............",
    ".....................................KKKXXXQQQXXXZZZKK..........",
    "...............................KKKKKKQQQQQQQQQXXXXXZZZK.........",
    ".................KKKKK...KKKKKKQQQQQQQQQQQQQQQQXXXXXXZZK........",
    "...............KKQQQQQKKKQQQQQQQQQQQQQQQQZZQQQQXXXXXXXZZK.......",
    ".............KKQQZXZZZQQQQQQQQQQQQQQQZZZZZZZQQQQXXXXXXTZZK......",
    "...........KKQQXXXXXXXZZQQQQQQQQQQZZZZZZZZZZZQQQXXXXXXXZZK......",
    "..........KQQXXXXXXXXXXZZQQQQQQZZZZZZZZTTTZZZZZQQXXXXXXTZZK.....",
    ".........KQXXXXXXXXXXXXZZQQZZZZZZTTTTTTTTTZZZZZZQXXXXXXXZZK.....",
    "........KQXXXXXXXzzXXXXTZZQTTTTTTTTTTTTTTTTZZZZZZQXXXXXXZZQK....",
    ".......KQXXXXXzzzzXXXXXXZZQQTTTTTTTTTTTTTTTZZZZZZQXXXXXXTZZK....",
    "......KQQXXXzzzzzXXXXXXTZZQQXXXXXXXXXTTTTTTTZZZZZQQXXXXXXZZK....",
    "......KQXXXXzzzzXXXXXXXTZZQQXXXXXXXXXXTTTTTTZZZZZQQXXXXXXZZQK...",
    ".....KQQXXXzzzzXXXXXXXXTZZQQXXXXXXXXXXXTTTTTTZZZZQQXXXXXXTZZK...",
    ".....KQTXXXzzzXXXXXXXXTZZQQQXXXXXXXXXXXXXTTTTZZZZQXXXXXXXXZZK...",
    "....KQQXXXzzzXXXXXXXXTTZZQQXXXXXXXXXXXXXXXTTTTZZZQXXXXXXXXZZQK..",
    "....KQQXXXzzXXXXXXXTTTZZQQQXXXXXXXXXXXXXXXXTTTZZZQXXXXXXXXTZZK..",
    "....KQTXXzzXXXXXXXTTZZZQQQXXXXXXXXXXXXXXXXXTTTZZQQXXXXXXXXXZZK..",
    "...KQQXXXzXXXXXXXXZZZQQQQXXXXXXXXXXXXXXXXXXTTTZZQXXXXXXXXXXZZQK.",
    "...KQQXXXXXXXXXXXXZZQQQQXXXXXXXXXXXXXXXXXXXTTTZZQXXXXXXXXXXTZQK.",
    "...KQTXXXXXXXXXXXTZZQQQXXXXXXXXXXXXXXXXXXXXTTTZZQXXXXXXXXXXTZQK.",
    "..KQQXXXXXXXXXXXXZZQQQXXXXXXXXXXXXXXXXXXXXXXTTZZQQXXXXXXXXXTZZK.",
    "..KQQXXXXXXXXXXXTZZQQXXXXXXXXXXXXXXXXXXXXXXXTTZZQQXXXXXXXXXXZZK.",
    "..KQTXXXXXXXXXXXTZZQQXXXXXXXXXXXXXXXXXXXQQQXTTZZQQXXXXXXXXXXZZQK",
    ".KQQXXXzXXXXXXXTZZQQQXXXXXXXXXXXXXXXQQQQXXQQTTZZQQXXXXXXXXZZZZQK",
    ".KQQXXXzXXXXXXXTZZQQTXXXXXXXXXXXQQQQXXzzXZQQTZZZZQQXZZZZZZZQQZQK",
    ".KQQXXzXXXXXXXXTZZQQTXXXXXXXXQQQXXzzzzXXXZXQQZZZZQQZZZZZZQQZZZQK",
    ".KQQXXzXXXXXXXXZZQQQTTXXXXXXQQXzzzXXXXXXXZXQQQZZZZQZZZQQQZTTZZQK",
    ".KQTXXzXXXXXXXXZZQQTTTXXXXXXQXzXXXXXXXXXXXZXQQQZZZQZQQZZTTZZZZQK",
    "KQQXXzXXXXXXXXTZZQQTTTXXXXXQQXzXXXXXXXXXXXZXQQQZZZZQZZTTZZZZZZQK",
    "KQQXXzXXXXXXXXTZZQQTTTXXXXXQXzXXXXXXXXXXXXZXXXQQZZZQTTZZZZZZZZQK",
    "KQQXXzXXXXXXXXTZZQQTTTXXXXQQzXXXXXXXXXXXXXXZZXXQZZZZZZZZZZZZZQK.",
    "KQQXXXzXXXXXXXZZQQQTTTXXQQQzXXXXXXXXXXXXXXXXXZXQZZZZZZZZZZZZQQK.",
    "KQQZZXzXXXXXXTZZQQTTTTTQQzzXXXXXXXXXXXXXXXXXXXQQZZZZQZZZZZZQQK..",
    "KQQZZZZXXXXXZZZZQQTTTTTQzXXXXXXXXXXXXXXXXXTTXXQQZZZQQZQQQQQQK...",
    "KQQQQZZZZZZZZZZZQQTTTTTQXXXXXXXXXXXXXXXTTTXXQQQQZQZQQQQQQQKK....",
    "KQQZZQQZZZZZQQQQQQTTTTTQQXXXXXXXXXXXTTTXXXQQQQZQQZZQKKKKKK......",
    ".KQZXZZQQQQQZZZQQTTTTTTTQXXTTTTTTTTTXXXXQQQQZQQXZZQQK...........",
    ".KQZZTXZZZZZXXXQQTTTTTTTQXXXXXXXXXXXXXQQQQZQQXXZZZQK............",
    ".KQZZTZTXXXXZZZQZTQQTTTTQQQQQQQQQQQQQQQTQQQXXZZZZQQK............",
    ".KQZZTZTZZZZZZZQZZTTQQTTQQQQQQQQQQQQQQQQZXXZZZZQQQK.............",
    ".KQZZTZTZZZZZZZQZZZZTTQQTTTTTTTTTTQQQTXXXZZZZQQQQQK.............",
    ".KQZZZZTZZZZZZZQZZZXXZTTQQQQQQQQQQTXXXZZZZZQQQQQKK..............",
    "..KQQZZZZZZZZZQKQZZZZXXZTTTTZZZZXXXZZZZZZQQQQQKK................",
    "...KKQQQQZZZQQKKQQQZZZZXXXXXXXXXZZZZZZQQQQQQKK..................",
    ".....KKKKQQQKK..KQQQQZZZZZZZZZZZZQQQQQQQQQKK....................",
    ".........KKK.....KKQQQQZZZZQQQQQQQQQQQQQKK......................",
    "...................KKKQQQQQQQQQQQQQQKKKK........................",
    "......................KKKQQQQQKKKKKK............................",
    ".........................KKKKK.................................."
  ] };
  const hood = { x: -22, y: -30, rows: [
    "..............KKKKKKKKKKK..................",
    "..........KKKKXXXXXXXXXXXKKKK..............",
    "........KKXXXXXXXXXXXXXXXXXXTKK............",
    ".......KXXXzzzzzzzzzzzzzXXXXXTTK...........",
    ".....KKXXzzzzzzzXXXXXXXXXXXXXXTTKK.........",
    "....KXXzzzzXzzXXXXXXXXXXXXXXXXXTTZK........",
    "...KXXzzzXzzXXXXXzzzzzzzzzzzXXXXTZZK.......",
    "..KXXXzXXzXXXXXzzXXXXXXXXXXXXXXXXXZZK......",
    "..KXXXXXzXXXXzzXXXXXXQQQQQQQQQQQQQXXK......",
    ".KXXXXXXzXXXXXXXXXQQQQQQQQQQQQQQQQQQXK.....",
    "KXXXXXXzXXXXXXXXQQQQQQQQQQQQQQQQQQQQQQK....",
    "KXXXXXzXXXXXXXQQQQQQQQQaaaaaaaaaaaQQQQQK...",
    "KXXXXzXXXXXXXQQQQQQQaaaaaaaaaaaaaaaaQQQZK..",
    "KXXXXXXXXXXXQQQQQQaaaaaaaaaaaaaaaaaaaQQZK..",
    "KXXXXXXXXXXQQQQQaaaaaaaaaaaaaaaaaaaaaaQXTK.",
    "KXXXXXXXXXQQQQQaaaaaaaaaaaaaaaaaaaaaaaXZTK.",
    "KTXXXzXXXXQQQQaaaaaaaaaaaaaaaaaaaaaaaQXTTQK",
    "KTZXXXzzXXQQQaaaaaaaaaaaaaaaaaaaaaaaQXZTTQK",
    "KZZXZZXXzzXQQaaaaaaaaaaaaaaaaaaQQQaQXXTTZQK",
    ".KTZXZXXXXzzXXaaaaaaaaaaaaaaaaQGGGQXTTTTQQK",
    "..KZZZZXXXXXzzzzXXXXaaaaaaaaaaQGGGQTTTTTQQK",
    "..KZZZZXXXXXXXXXzzzQQQXaaaaaQQQGGGQTTTTTQK.",
    "...KQQZZXXXXXXXXXXQGGGQXQQQQXXXQQQTTTTTQQK.",
    "....KQQZZZXXXXXXXXQGGGQXXXXXXTTTTTTTTQQQK..",
    ".....KKQZZZZZXXXXXQGGGQXXXXTTTTTTTTTQQKK...",
    ".......KQQZZZZZZXXXQQQXXXXTTTTTTTTQQQK.....",
    "........KKQQZZZZZZZZXXXXXXXTTTTTQQQKK......",
    "..........KKKQQZZZZZZZZXXXXZTTZQKKK........",
    ".............KKKKKZZZZZZZZZZZZZZK..........",
    "..................KKZZZZZZZZZZKK...........",
    "....................KKKZZZKKKK.............",
    ".......................KKK................."
  ] };
  const cord = { x: -1, y: 0, rows: [
    "QFFQ",
    "QFFQ",
    "QFFQ",
    "QFFQ",
    "QFFQ",
    "QFFQ",
    "QFFQ",
    "DYYD",
    "DGGD",
    "DDDD"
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
    const t = frame % 54;
    const breathe=pulse(t,2,17,23,41);
    const up=-Math.round(2*breathe);
    paint(jersey);
    stretch(hood,2,-4,1+.06*breathe,1+.08*breathe);
    for(const side of [-1,1]){
      const sway=Math.sin((t-side*3)*Math.PI/18);
      bend(cord,j=>3.5+side*6+sway*j*.24,(side<0?-7:-10)+Math.round(up/2));
    }
    return canvas;
  };
})();
return hoodie_iso;
},
function(){
const dress_iso = (() => {
  // ワンピース　58コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2a1429", G: "#ffbf24", Y: "#fff18b", O: "#e67926",
    H: "#773520", m: "#961f45", p: "#ff80a2", u: "#ffccd5",
    F: "#fff4d0", I: "#ffe1a0", r: "#d03c6a"
  };
  const frock = { x: -27, y: -30, rows: [
    "........................FFFFFFFFF...mmmmmmm............",
    ".....................FFrrrrrrrrrFFFFpppppppmm..........",
    "...................FFrrrmmmmmmmmmrFFFFuppppppm.........",
    ".................mFFrrmmmmmmmmmmmmmFFFFuppppppm........",
    ".................FFrrmmmmmmmmmmmmmmmFFFFpppppprm.......",
    "................mFFFrrmmmmmmmmmmmmmFFFFFmpppppprm......",
    "..........mmmmmmmFFFFrrrmmmmmmmmmrFFFFFFmmppppprm......",
    "........mmppppppmIFFFFFrrrrrrrrrFFFFFFFIrmpppprrm......",
    ".......mpuuuuppppmIFFFFFFFFFFFFFFFFFFFIrrmpppprrmm.....",
    "......mpuuuuuupppmmIIFFFFFFFFFFFFFFFFIprrmpppprrmm.....",
    ".....mpuuuuuuupppppmIIIFFFFFFFFFFFFFIppprmmpprrrmm.....",
    "....mppuuuuuuppppppppmmFFFFFFFFFFFFFpppprmmprrrmm......",
    "....mppuuuuuupppppppprmpFFFFFFFFFFFppppprmmrrrrmm......",
    "....mppuuuuppppppppprrmpppFFFFFFFFppppprrmmrrrmmm......",
    "...mpppppppppppppppprrmmppppuuFFppppppprrmmrrmmm.......",
    "...mpppppppppppppppprrmmuuuuuuppppppppprrmrmmmFm.......",
    "...mppppppppppppppprrrmmuuuuppppppppppprrmmmmFFm.......",
    "....mppprppppppppprrrmmuuupppppppppppprrmmmFFFmm.......",
    "....mppprpppppppprrrrmmppppppppppppppprrmmFFFmmm.......",
    "....mrppprppppprrrrrmmmpppppppppppppprrrmIprmmmm.......",
    ".....mrpprppprrrrrrmmmppppppppppppppprrrmprrmmm........",
    ".....mFrrrrrrrrrrmmmFmpppppppppppppprrHHmprmm..........",
    ".....mFFrrrrrrrmmmmFFmppppppppppppprHHOHmmm............",
    ".....mpFFFmmmmmHHFFFmmpppppppHHHHHHHOOYH...............",
    ".....mrpFFFFFFFHOOHHmmppppppHYYYYGHOYYOH...............",
    ".....mrpppIIIIIHYYOOOHHHHHHHYYrrrGHYOOOH...............",
    "......mmpppppppHOOYYOOOOOOOHYrmprGHOOGOH...............",
    "........mmpppprHOGGOYYYYYYYHYrprrGHGGOHHI..............",
    "..........mmmmpHOOOGGOOOOOOHYrrrYGHOHHHrr..............",
    ".............rpHOOOOOGGGGGGGHGYGGHHHHppppr.............",
    "............rppHHHOOOOOOOOOOOHHHHHHpppppprr............",
    "...........rpppppHHHOOOOOOOHHHHHHupppppppprr...........",
    "...........pppppuuppHHHHHHHppppppuuupppppprr...........",
    "..........ppppuuuppprppuuuuuppppppuuupppppprr..........",
    ".........ppppuuuppprrpuuuuuuupppppuuupppppprrr.........",
    "........rpppuuupppprrpuuuuuuuppppppuuppppppprrr........",
    "........pppuuuuppprrrpuuuuuuuppppppuuupppppprrrr.......",
    ".......pppuuuupppprrppuuuuuuupppppppuuppppppprrr.......",
    "......pppuuuupppprrrppuuuuuuupppppppuupmppppprrrr......",
    ".....pppuuuuupppprrrpuuuuuuuuppppppppupmpppppprrrr.....",
    "....ppppuuuupppprrrrpuuuuuuuuppppppppuummpppppprrrr....",
    "....pppuuuuppppprrrppuuuuuuuupppppppppummpppppprrrrr...",
    "...pppuuuuppppprrrrppuuuuuuuppppppppppummmpppppprrrr...",
    "..pppuuuuuppppprrrrppuuuuuuupppppppppppmmmpppppprrrrr..",
    "..rpuuuuuppppprrrrrpuuuuuuuupppppppppppmmmmpppppprrrrr.",
    ".rrrpppppppppprrmrppuuuuuuuupppppppppppmmmmpppppprrrrr.",
    ".IrrrpppppppprrmmrppuuuuuuuuppppppppppprmmmmpppppprrrIm",
    "mmFrrrppppppprrmmrpppuuuuuuupppppppppprrmmmmppprrrrrrIm",
    "mmIFrrrrpppprrmmmrppppuuuuuupppppppppprrmmmmmrrrrrrIImm",
    ".mmFFFrrrrpprrmmmmppppppuuuupppppppppprrmmmmmrrrrIIIIm.",
    ".mmFFFFFrrrrrmmmmmrrpppppuupppppppppprrrmmmmmmrIIIIIIm.",
    "..mmIFFFFFrrrrmmmmrrrrppppppppppppprrrrrmmmmmmIIIIIIm..",
    "...mmIIFFFFFFFFFmmFFrrrrrrrpppppprrrrFIFmmmmFIIIIIm....",
    ".....mmIIFFFFIIFFFFIFFrrrrrrrrrrrrrFFFFIIIIIIIIImm.....",
    "......mmmIIFFFFIIIIFFFFFFFFrrrrrrFFFFFFIIIIIIImm.......",
    ".......mmmmIIIIIIIIIIFFFFFFFFFFFFFFFFIIIIIIImmm........",
    ".........mmmmmmmmmmmIIIFFFFFFFFFFFFIImmmmmmmm..........",
    "............mmmmmmmmmmIIIIIIIIIIIIImmmmmmm.............",
    "................mmmmmmmmmmmmmmmmmmmmmm.................",
    ".........................mmmmmmmmm....................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 39, 1, 1);
  }
  function drape(part, project) {
    const body=[], columns=[];
    function add(x,y,c){
      dot(x-1,y,"K"); dot(x+1,y,"K");
      dot(x,y-1,"K"); dot(x,y+1,"K");
      body.push([x,y,c]);
    }
    for(let j=0;j<part.rows.length;j++){
      const row=part.rows[j];
      let left;
      for(let i=0;i<row.length;i++){
        const c=row[i];
        if(c==="."){left=columns[i]=null;continue;}
        const [u,v]=project(part.x+i,part.y+j);
        const x=Math.round(u), y=Math.round(v);
        if(left&&left[0]+2===x)add(x-1,y,c);
        if(columns[i]&&columns[i][1]+2===y)add(x,y-1,c);
        add(x,y,c);
        left=columns[i]=[x,y];
      }
    }
    for(const [x,y,c] of body)dot(x,y,c);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 58;
    const lift=pulse(t,1,16,20,40)-.25*pulse(t,37,43,45,54);
    drape(frock,(x,y)=>{
      const flare=Math.max(0,y+3)*lift/30;
      return [x*(1+.11*flare),y-2*flare];
    });
    return canvas;
  };
})();
return dress_iso;
},
function(){
const shorts_iso = (() => {
  // 半ズボン　42コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 77;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", Y: "#fff393", O: "#cf7834", H: "#7e3823",
    T: "#eea651", I: "#ffdf93", J: "#ab4e27"
  };
  const pants = { x: -26, y: -30, rows: [
    "....................HHHHHHHHHHH.......................",
    "..............HHHHHHIIIIIIIIIIIHHHHHH.................",
    "...........HHHIIIIIIIIIIIIIIIIIIIIIIIHHH..............",
    "........HHHIIIIIIHHHHHHHHHHHHHHHHHIIIIIIHHH...........",
    "......HHIIIIIHHJJJJJJJJJJJJJJJJJHHHHHHIIIIIHH.........",
    ".....HTIIIHJJJJJJJJJJJJJJJJJJJJJJJJJHHHHHIIITH........",
    "....HIIIJJJJJJJJJOOOOOOOOOOOJJJJJJJJJJJHHHHIIIH.......",
    "...HTIIJJJJJJJOOOJJJJJJJJJJJJJJJJJJJJJJJHHHHIITH......",
    "...HIIHJJJOOOOJJJJJJJJJJJJJJJJJJJJJJJJJJHHHHHIIH......",
    "...HIIHJOOJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHHHIIH......",
    "...HIIHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHHHHIIH......",
    "...HIIIHHHHJJJJJJJJJJJJJJJJJJJJJJJJJHHHHHHHHHHHHH.....",
    "...HOIIIHHHHHHHJJJJJJJJJJJJJJJJJHHHHHHHHHHHHIIIIHH....",
    "...HOOIIHIIIIHHHHHHHHHHHHHHHHHHHHHHHHHHHHIIHOOTJHH....",
    "...HOOOIHOOTJHHHHHHHHHHHHHHHHHHHHHHHHHIIIIIHOTTJHH....",
    "...HOOOIHOTTJHIIIHHHHHHHHHHHHHHHHHIIIIIIJIIHOTTJHH....",
    "...HOOOIHOTTJHIIIIIIIIIIIIIIIIIIIIIIIOHHHHJHOTTJHH....",
    "...HOOOIHOTTJHIIIIIHHHHIIIIIIIIIOOOIIHIIIIHHOOOJHH....",
    "...HJOOIHOOOJHIIIIHIIIIHIIIIIHHHIIIOOHOOTJHHJJJJHH....",
    "...HJJOIHJJJJHIIIIHOOTJHIIIIHYYIHOOOOHOTTJHJHHHHHJH...",
    "....HJJJJHHHHIIIIIHOTTJHIIIIHYITHOOOOHOTTJHHHHHHJJH...",
    "....OHJOOJJJIIIIIIHOTTJHIIIIHTTOHOOOOHOTTJHHHHHJJJH...",
    "...HOOHHOOOOJJJIIIHOTTJHIIIIIHHHOOOJJHOOOJHHHTOHJJH...",
    "...HOOOTHHHOOOOJJJHOOOJHIIIIIJJJJJJJJHJJJJHHITOOHJH...",
    "...HOOOTTTTHHHOOOOHJJJJHJJJJJOOOJJJJJHHHHHHTTIIOJHJ...",
    "..HOOOOTTTITTJHHHHHHHHHOOOOOOOOHHHHHHTHHHHTTTTTIJJJH..",
    "..HOOOTTTITTJIIHIIIHHHHHHHHHHHHIOTJTTTTTTTTTTTTOJJJH..",
    "..HOOOTTITTJTIHIIIIIIIITTTTTTTHIOOJTTTTTTTTTTTTTJJJH..",
    "..HOOOTTITTJIIHIIIIIIITTTTTTTOHIOOJTTTTTTTTTTTTTOJJH..",
    ".HHOOOTITTJTIHIIIIIIIITTTTTTTOHIOOJTTTTTTTTTTTTTOJJH..",
    ".HHOOOTTTJTTHIIIIIIIITTTTTTTTOHIOJTJJJTTTTTTTTTTOJJJ..",
    ".HHOOOTJJTHHIIIIIIIIITTTTTTTTOHIOJOTJJJJJJJJTTTTOJJJ..",
    ".HHOOJJTTHTIIIIIIIIITTTTTTTTTOHOJOOTTTJJJJJJJJJTOJJJH.",
    ".HOOOOTHHTTIIIIIIIIITTTTTTTTTOHOOOOOOTTTJJJJJJJJOOJJH.",
    ".HOOOOHTTTTIIIIIIIITTTTTTTTTTOHOOOOOOOOOOTJJJJJJJOJJH.",
    ".HOOOOTTTTTIIIIIIIITJJTTTTTTOOOOOOOOOOOOOOOOJJJJJOJHH.",
    ".HOOOOTTTTTIIIIIIJJJJTTTTTTTOOOOOOOOOOOOOOOOOOOOJHHHH.",
    ".HOOOOOTTTIIIJJJJJJTTTTTTTTOOOJOOOOOOOOOOOOOOOOHHHIIT.",
    ".HOOOOOTTTIJJJJJJJJJTTTTTTTOOOJJJOOOOOOOOOOOHHHHIITTTH",
    ".HOOOOOTTTJJJJJJJJJTTTTTTTOOOOJJJJOOOOOOOOHHHIIITTTTTH",
    ".HOOOOOTTTJJJJJJJJTTTTTTTTOOO.JJJJJOOOOHHHHIITTTTTTTTH",
    ".HOOOOOTTJJJJJJJTTTTTTTTTTOOO.JJJJJJHHHHIIITTTTTTTTTTH",
    "HHOOOOOTTJJJJJJTTTTTTTTTTOOOO.HJHHHHHTIITTTTTTTTTTOOTH",
    "HHOOOOOTJJJJJJTTTTTTTTTTTOOOO.HHHHTIIITTTTTTTTTOOOTHHH",
    "HHOOOOOTJJJJTTTTTTTTTTTTOOOO..HHTIITTTTTTTTTTOOTTHHHH.",
    "HHOOOOOJJJJTTTTTTTTTTTTTOOOO..HHTTTTTTTTTTOOOTTHHHH...",
    "IIHHHOOTTTTTTTTTTTTTTTTOOOOO...HHTTTTOOOOOTTHHHHH.....",
    "IIIIIHHHHOTTTTTTTTTTTTTOOOOH...HHOOOOTTTTTHHHHH.......",
    "IIIIIIIIIHHHHHHHHHHHHHHHHHHH...HHTTTTHHHHHHHH.........",
    "TTIIIIIIIIIIIIIIIIIIIIIIITH....HHHHHHHHHHHH...........",
    "TTTTTIIIIIIIIIIIIIIIIIIITTH.....HHHHHHHH..............",
    "TTTTTTTTTIIIIIIIIIIIITTTTTH...........................",
    "TTOOTTTTTTTTIIIITTTTTTTTTTH...........................",
    "HHTTOOOOTTTTTTTTTTTTTTTTTTH...........................",
    "..HHHTTTOOOOTTTTTTTOOOOOTTH...........................",
    "....HHHHHTTTOOOOOOOTTTTHHHH...........................",
    ".......HHHHHTTTTTHHHHHHHHH............................",
    "..........HHHHHHHHHH..................................",
    "............HHHH......................................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 38, y + 39, 1, 1);
  }
  function drape(part, project) {
    const body=[], columns=[];
    function add(x,y,c){
      dot(x-1,y,"K"); dot(x+1,y,"K");
      dot(x,y-1,"K"); dot(x,y+1,"K");
      body.push([x,y,c]);
    }
    for(let j=0;j<part.rows.length;j++){
      const row=part.rows[j];
      let left;
      for(let i=0;i<row.length;i++){
        const c=row[i];
        if(c==="."){left=columns[i]=null;continue;}
        const [u,v]=project(part.x+i,part.y+j);
        const x=Math.round(u), y=Math.round(v);
        if(left&&left[0]+2===x)add(x-1,y,c);
        if(columns[i]&&columns[i][1]+2===y)add(x,y-1,c);
        add(x,y,c);
        left=columns[i]=[x,y];
      }
    }
    for(const [x,y,c] of body)dot(x,y,c);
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 42;
    const kick=pulse(t,2,12,15,30);
    drape(pants,(x,y)=>{
      const spread=kick*Math.max(0,y-2)/11;
      return [x+(x<3?-spread:spread),y];
    });
    if(kick>.6){
      stroke(-16,11,-10,7,2,"T");
      stroke(10,2,16,4,2,"O");
    }
    return canvas;
  };
})();
return shorts_iso;
},
function(){
const apron_iso = (() => {
  // エプロン　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2a1429", R: "#fa3a48", E: "#bb1531", M: "#781935",
    P: "#ff827e", F: "#fff4d0", I: "#ffe1a0"
  };
  const band = { x: 0, y: -4, rows: [
    ".............RRPPPM",
    ".....RRRRPPPPPPRRRM",
    "RRRRRRPPPRRRRRRRRRM",
    "RRRRRRRRRRRRRRRRRRM",
    "RRRRRRRRRRRRRRRRRRM",
    "RRRRRRRRRRRRRRRMMMM",
    "RRRRRRRRRMMMMMMMMMM",
    "MMMMMMMMMMMMMMMM..."
  ] };
  const cloth = { x: -23, y: -32, rows: [
    ".................KKKKKKKKK....................",
    "...............KKEEEEEEEEEKK..................",
    ".............KKERPPPPPPPREEEKK................",
    "...........KKERPPPPRRRRRPPREEEK...............",
    "..........KERPPPPRRRRRRRRRPPREEK..............",
    ".........KRPPPPRRREEEEERRRRRPREEK.............",
    "........KMRPPRRREEEMMMMMERRRRPREEK............",
    "........KRPRRREEEMMMMMMMMMERRPREEMK...........",
    ".......KMRPRREEMMMMKKKKKMMMMRRPREEK...........",
    ".......KMPPREEMMMKK.....KKMMRRPREEMK..........",
    ".......KPPRREEMKK.........KMMRRPREEK..........",
    "......KMPPRREEMK...........KMRRPREEMK.........",
    "......KMPPREEMMK...........KMMRRFFMEK.........",
    "......KMPPREEMK.........KKKKFFFFFFMEMK........",
    "......KMPPREEMK.....KKKKFFFFFFFFFFMEMK........",
    "......KMPPREEMK.KKKKFFFFFFFFFFFFIIMEMK........",
    "......KMPPREEMKKFFFFFFFFFFFFIIIIMMMMMK........",
    "......KMRPREFFFFFFFFFFFFIIIIMMMMMEMMK.........",
    "......KMRMFFFFFFFFFFFIIIMMMMMRRREEEMK.........",
    "......KMRMFFFFFFFIIIIMMMMRRRRRRREEEMK.........",
    "......KMRPFFFIIIIMMMMRRRRRRRRRRREEEMK.........",
    "......KMRRFIIMMMMRRRRRRRRRRRRRRREEEMK.........",
    "......KMRRMMMPPPPRRRRRRRRRRRRRRRREEMK.........",
    "......KMMEERPPPPPRRRRRRRRRRRRRRRREEMMK........",
    ".......KMMERPPPPPRRRRRRRRRRRRRRRREEEMK........",
    "........KMERPPPPPRRRRRRRRRRRRRRRRREEMMK.......",
    ".........KERPPPPRRRRRRRRRRRRRRRRRREEEMK.......",
    ".........KEEPPPPRRRRRRRRRRRRRRRRRREEMMK.......",
    ".........KEEPPPPRRRRRRRRRRRRRRRRRMMMIIMK......",
    ".........KEEPPPPRRRRRRRRRRRRRRMMMIFFIIMK......",
    "........KEEEPPPRRRRRRRRRRRRMMMIFFFIIIIIMK.....",
    "........KEEEPPRRRRRRRRRRMMMIFFFIIIIIIIIMK.....",
    ".......KMMMMMMRRRRRRRMMMFFFFIIIIIIIIIMMMK.....",
    ".......KFFFFFFMMMMMMMFFFIIIIIIIIIIMMMMEMK.....",
    ".......KIIIIIIFFFFFFFIIIIIIIIIIMMMMREEEEMK....",
    "......KIIIIIIIIIIIIIIIIIIIIIMMMMRRRRREEEMK....",
    "......KMMMMIIIIIIIIIIIIIIMMMRRRRRRRRREEEMK....",
    "......KMEERMMMMMMIIIIIMMMRRRRRRRRRRRREEEMK....",
    ".....KMMEERPPRRRRMMMMMRRRRRRRRRRRFFMREEEEMK...",
    ".....KMEERPPPRRRRRRRRRRRRRRRRFFFFIIMRREEEMK...",
    ".....KMEERPPRRRRRRRRRRRRRRFFFIIIIREMRREEEMK...",
    "....KMMEEPPPRRRRRRRRRRRFFFIIIRRRRREMRREEEMK...",
    "....KMEERPPPRRRRRRRFFFFIIIRRRRRRRREMRREEEEMK..",
    "....KMEERPPRRRRRRFFIIIIRRRRRRRRRRRREMREEEEMK..",
    "...KMMERPPPRRRRRRIIRRRRRRRRRRRRRRRREMRREEEMK..",
    "...KMEERPPRRRRRRRMRPRRRRRRRRRRRRRRREMRREEEMK..",
    "...KMERPPPERRRRRRMRPRRRRRRRRRRRRRRREMRREEEEMK.",
    "..KMMERPPPRRRRRRRMMRPRRRRRRRRRRRRREEMRREEEEMK.",
    "..KMMEEPPRRRRRRRRRMRPRRRRRRRRRRRRREMMRRREEEMK.",
    "..KMEEPPPRRRRRRRRRMRPPRRRRRRRRRRREMMRRRREEEMK.",
    ".KMMEEPPRRRRRRRRRRMRRRPPRRRRRREEEMMMRRRREEEEMK",
    ".KMMEPPPRRRRRRRRRRMEERRRRREEEEEMMMMRRRREEEEEMK",
    ".KMEEPPERRRRRRRRRRMMEEEEEEEEMMMMMRRRREEEEEEMMK",
    "KMMEEEEERRRRRRRRRRRRMMEEEMMMMMRRRRRREEEEEMMMK.",
    "KMMMEEERRRRPPRRRRRRRRRRMMMRRRRRRRRREEEEMMMKK..",
    ".KMMEEERRRRRRPPRRRRRRRRRRRRRRRRRREEEEMMMMK....",
    "..KMMEEEERRRRRRPPPPPPRRRRRRRRREEEEEMMMMKK.....",
    "..KMMMMEEEEERRRRRRRRRRRRREEEEEEEEMMMMMK.......",
    "...KMMMMMMEEEEEERRRREEEEEEEEEMMMMMMMKK........",
    "....KKMMMMMMMMEEEEEEEEEEEMMMMMMMMMKK..........",
    "......KKKKMMMMMMMEEEEMMMMMMMMMKKKK............",
    "..........KKKKMMMMMMMMMMMMKKKK................",
    "..............KKKKMMMMKKKK....................",
    "..................KKKK........................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 40, 1, 1);
  }
  function drape(part, project) {
    const body=[], columns=[];
    function add(x,y,c){
      dot(x-1,y,"K"); dot(x+1,y,"K");
      dot(x,y-1,"K"); dot(x,y+1,"K");
      body.push([x,y,c]);
    }
    for(let j=0;j<part.rows.length;j++){
      const row=part.rows[j];
      let left;
      for(let i=0;i<row.length;i++){
        const c=row[i];
        if(c==="."){left=columns[i]=null;continue;}
        const [u,v]=project(part.x+i,part.y+j);
        const x=Math.round(u), y=Math.round(v);
        if(left&&left[0]+2===x)add(x-1,y,c);
        if(columns[i]&&columns[i][1]+2===y)add(x,y-1,c);
        add(x,y,c);
        left=columns[i]=[x,y];
      }
    }
    for(const [x,y,c] of body)dot(x,y,c);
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
    const wave=Math.sin(t*Math.PI/24);
    for(const side of [-1,1]){
      drape(band,(x,y)=>{
        const flap=.32*x*Math.sin(t*Math.PI/24-x/11+side);
        return [side*(x+11),y+Math.round(flap)+Math.round(wave)+(side>0?-3:2)];
      });
    }
    paint(cloth);
    return canvas;
  };
})();
return apron_iso;
},
function(){
const thongsandal_iso = (() => {
  // ビーチサンダル　46コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", G: "#ffbf24", Y: "#fff18b", O: "#e67926",
    H: "#773520", c: "#149be9", Z: "#1582b2", X: "#31e0dc",
    d: "#4dcfff", I: "#ffe1a0", z: "#9effe4", n: "#a6f2ff",
    Q: "#104a64"
  };
  const sole = { x: -29, y: -22, rows: [
    "....................................XXXXX...................",
    "...............................XXzzzzzzzzzzXXX..............",
    "............................XzzzzXXXXXXXXXXzzzzXX...........",
    "..........................XXXXXHHHHHHHdddddXXXXzzXX.........",
    "........................XXHHHHHOOOOOOOHHddddddXXXXXXX.......",
    ".......................XHHOOOOGIIIYYGOOOHHddddddXXXXXX......",
    "......................XHOGYIIIIGGGGGYYYOOOHdddddddXXXXX.....",
    ".....................XHGYIIGGGGGGGGGYYOYOOOHdddddddXXXXX....",
    "....................HHGYIGGGGGGGOOOGHYOYYOOHddddddddXXXX....",
    "...................HOGYIGGGOOOOOOHHHHGOYYOOHHddddddddXXXX...",
    "..................HGYIIGGOOOHHHHHHHHHOGYYYOOHddddddddXXXXX..",
    ".................HGYIGGGOOHHHHHHHHHHHOHGYYYOOHddddddddXXXXX.",
    ".................HGYIGGOOHHHHHHHZZZZHHOGYYYOOHHdddddddXXXXX.",
    "................HGYIGOOOHHHddZZZZZZZQHHHGYYYOOHddddddddXXXX.",
    "................HGYIGOOHHHdZZZZZZZZZQOHHGYYYOOHHdddddddXXXX.",
    "..............XHGYIGOOHHHcZZZZZZZZZZQQHHHYYYOOHHdddddddXXXXX",
    ".............XzHGYIGOOHHZZZZZZZZZZccZZQHHYYYOOHHdddddddXXXXX",
    "...........XXzHGYIGOOHHZZZZZZcccccccZZZHHGYYYOOHddddddXXXXXZ",
    "..........XXXXHGYGGOOHHZZZZcccccccccZZZHHGYYYOOHHdddddXXXXXZ",
    "........XXXXXHHGGGOOHHZZZccccccccccccZZHHHYYYOOHHddddXXXXXXZ",
    ".......XXXXXXHHGGGOOHHcccccccccccccccZZZHHYYYOOHHdddXXXXXXZZ",
    ".....XXXXXXXzzHHOOOHHccccccccccccccccZZZHYYYGOOHHddXXXXXXZZZ",
    "....XXXXzzzzccHHHHHHHcccccccccccccccdZZHHYYYGOOHHXXXXXXXZZZQ",
    "....XXzzXXXccccHHHHHccccccccccccccccdZZHYGYGOOHHHXXXXXXZZZZQ",
    "...XXzXXXXcccccccHcccccccccccccccccXXZHYGYGGOOHHXXXXZZZZZZZ.",
    "..XzzXXXcnccccccccccccccccccccccccXXXHYYYGGOOHHHZZZZQQZZZZQ.",
    ".XzXXXccnccccccccccccccccccccccccXXXHHYGYGOOHHHZQQQQZZZZZQQ.",
    "XXXXXcnnccccccccccccccccccccccccXXXXHYGYGOOHHHQQZZZZZZZZQQ..",
    "XXXXcncccccccccccccccccccccccccXXXXHYGYGGOOHHZZZZZZZZZZQQ...",
    "XXXXcncccccccccccccccccccccccXXXXXHHGYGGOOHHHZZZZZZZQQQQ....",
    "XXXXcnccccccccccccccccccccccXXXXXXHHGGGOOHHHZZQQQQQQQQQ.....",
    "XXXXcnccccccccccccccccccccXXXXXXXXHHHOOOHHHQQQQQQQQQ........",
    "XXXXcccccccccccccccccccccXXXXXXXXccHHHHHHHQQQQ..............",
    "XXnXccccccccccccccccccccXXXXXXXXcccQHHHHH...................",
    "cXXncccccccccccccccccccXXXXXXXXcccQZZHHH....................",
    "ccXXXccccccccccccccccXXXXXXXXXccQQZQQQ......................",
    "cccXXXcccccccccccccnnXXXXXXXcccQcZQQQ.......................",
    "ccccXXXXXXXnnnnnnnXXXXXXXXcccQQcZQQ.........................",
    "ZccccXXXXXXXXXXXXXXXXXXXcccQQccZQQ..........................",
    "QZccXXZXXXXXXXXXXXXXXXccccQcccZQQ...........................",
    "QQZcccXXZZZXXXXXXXZcccccccccZZQQ............................",
    ".QQZccZZXXXXXZZZZZZXXXccccZZQQQ.............................",
    "..QQZcZZZZZZZXXXXXXcccccZZQQQQ..............................",
    "...QQZZZZdddZZZZZZdddcZZQQQQ................................",
    "....QQQZZZZZddddddZZZZQQQQ..................................",
    ".....QQQQQQZZZZZZZQQQQQQ....................................",
    ".......QQQQQQQQQQQQQQQ......................................",
    "...........QQQQQQQ.........................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 38, y + 37, 1, 1);
  }
  function drape(part, project) {
    const body=[], columns=[];
    function add(x,y,c){
      dot(x-1,y,"K"); dot(x+1,y,"K");
      dot(x,y-1,"K"); dot(x,y+1,"K");
      body.push([x,y,c]);
    }
    for(let j=0;j<part.rows.length;j++){
      const row=part.rows[j];
      let left;
      for(let i=0;i<row.length;i++){
        const c=row[i];
        if(c==="."){left=columns[i]=null;continue;}
        const [u,v]=project(part.x+i,part.y+j);
        const x=Math.round(u), y=Math.round(v);
        if(left&&left[0]+2===x)add(x-1,y,c);
        if(columns[i]&&columns[i][1]+2===y)add(x,y-1,c);
        add(x,y,c);
        left=columns[i]=[x,y];
      }
    }
    for(const [x,y,c] of body)dot(x,y,c);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 46;
    const bendUp=pulse(t,2,12,15,30);
    drape(sole,(x,y)=>[x,y-Math.max(0,6-x)**2*.004*bendUp]);
    return canvas;
  };
})();
return thongsandal_iso;
},
function(){
const slipper_iso = (() => {
  // スリッパ　44コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", W: "#fffefa", O: "#d9711a", H: "#8e3920",
    s: "#ff9462", t: "#ffdab7", T: "#f59330", F: "#fff2c8",
    I: "#ffcf78", J: "#b2501e", j: "#5e2223"
  };
  const insole = { x: -30, y: -18, rows: [
    ".........KKKKKKKKKKK..........................................",
    "......KKKFFFFFFFFFFFKKK.......................................",
    ".....KFFFFFWWWWWWWWWFFFKK.....................................",
    "....KFFFFWWFFFFFFFFFWWFFFKK...................................",
    "...KFFFFFFFFFFFFFFFFFFWWFFFKKK................................",
    "..KFFFFWWWWFFFFFFFFFFFFFFFFFFFKKK.............................",
    ".KFFFFWWWWWWWWWFFFFFFFIFFFFFFFFFFKK...........................",
    "KFFFWFWWWWWWWWWWWFFFFFFFIFFFFFFFFFFKKK........................",
    "KFFWFFWWWWWWWWWWWWWFFFFFFIIFFFFFFFFFFFKKK.....................",
    "KFFFFFFFWWWWWWWWWWWFFFFFFFFIIFFFFFFFFFFFFKK...................",
    "KFFFFFFFFFWWWWWWWWWFFFFFFFFFIIFFFFFFFFFFFFFKKK................",
    "KFFFFFFFFFFFFFWWWWFFFFFFFFFFFIIFFFFFFFFFFFFFFFKKK.............",
    "KFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIIIFFFFFFFFFFFFFFFFKK...........",
    "KFTFFFFFFFFFFFFFFFFFFFFFFFFFFFFIIFFFFFFFFFFFFFFFFFFKK.........",
    "KOFTFFFFIFFFFFFFFFFFFFFFFFFFFFFIIIFFFFFFFFFFFFFFFFFFFK........",
    "KOOFTTFFFFFFFFFFFFFFFFFFFFFFFFFFIIIFFFFFFFFFFFFFFFFFFKK.......",
    "KOOOFFTFFFFFFFFFFFFFFFFFFFFFFFFFIIIFFFFFFFFFFFFFFFFFFFFK......",
    "KJOOOIFTFFFFFFFFFFFFFFFFFFFFFFFFIIIIFFFFFFFFFFFFFFFFFFFFKK....",
    "KHJOOOIITTFFFFIFFFFFFFFFFFFFFFFFIIIIFFFFFFFFFFFFFFFFFFFFFFK...",
    ".KHJOOOOIITTFFFFIFFFFFFFFFFFFFFIIIIIFFFFFFFFFFFFFFFFFFFFFFK...",
    "..KHJOOOOOIITTFFFFIFFFFFFFFFFFIIIIIFFFFFFFFFFFFFFFFFFFFFFFFK..",
    "...KHJOOOOOOIITTTFFFFFFIIIIIIIIIIIFFFFFFFFFFFFFFFFFFFFFFFFFFK.",
    "....KHJJJOOOOFIIFTTFFFFFFIIIIIIIFFFFFFFFFFFFFFFFFFFFFFFFFFFFK.",
    ".....KHHHJJOOOOFIIFTTFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFK.",
    "......KKKHHJOOOOFFIIFTTFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFK",
    ".........KKHJOOOOOFFIIFTTFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFK",
    "...........KHJJOOOOFFFFFFTFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFK",
    "............KHHJOOOOTIFFFFTFFFFFFFFFFFFFFFFFFFFFFOOOOOOOFFFFJK",
    ".............KKHJJOOTTIIFFFTTFFFFFFFFFFFFFOOOOOOOOOOOOOOOOOOJK",
    "...............KHHJOTTTFIFFFFTFFFFFOOOOOOOOOOOOOOOOOOOOOOOOFJK",
    "................KKHJJTTTTIFFFFTOOOOOOOOOOOOOOOOOOOOOOOOOOOFJJK",
    "..................KHHJTTTTIIFFFFOOOOOOOOOOOOOOOOOOOOOOOOOOJJHK",
    "...................KKHJTTTTFIIFFFOOOOOOOOOOOOOOOOOOOOOOOOFJJK.",
    ".....................KHJJTTTTFIIIFOOOOOOOOOOOOOOOOOOOOOOJJJJK.",
    "......................KHHJTTTTFFFIIOOOOOOOOOOOOOOOOOOOOJJJJHK.",
    ".......................KKHJTTTTTFFFFOOOOOOOOOOOOOOOTTJJJJJHK..",
    ".........................KHJJTTTTJFFFOOOOOOOOOOOTTTJJJJJJJK...",
    "..........................KHHJTTTJJJJTTTTTTTTTTTOJJJJJJJHHK...",
    "...........................KKHJJTJJJJJJJJJJJJJJJJJJJJJJHKK....",
    ".............................KHHJJJJJJJJJJJJJJJJJJJJJHHK......",
    "..............................KKHHJJJJJJJJJJJJJJJJJHHKK.......",
    "................................KKHHHHJJJJJJJJJHHHHKK.........",
    "..................................KKKKHHHHHHHHHKKKK...........",
    "......................................KKKKKKKKK..............."
  ] };
  const upper = { x: -18, y: -18, rows: [
    "...............HHHHHHHHHHH.......................",
    ".............HHHJJJOOOJJJHHH.....................",
    "...........IIHJTTTsssTTOOJJHHH...................",
    "......WWWWWWWFFFIHsFFssssOOOOHHH.................",
    "....WWWWWWWWWWWFFFIHFFFFtsssOOOHHH...............",
    "...WWWWWFWWWWWWWFFFIIHFFFFtsssTOOHHH.............",
    "..WWWWWWWWWWWWWWWFFFIIHFFFFttssTTOJHHH...........",
    ".WWWWWWWWWWWWWWWWWFFFIIHFFtttttssTTOJHH..........",
    ".WWFWWWWWWWWWWWWWWWFFFIIHtttttttsssTOOHH.........",
    ".WFWWWWWWWWWWWWWWWFFFFFIIHtttttttsssTTOJH........",
    "WWFWWWHHHHWWWWWWWFFFFFFFIIHttttttsssssTOOHH......",
    "WFWWHHHjjjjjjjjWFFFFFFFFIIHHssttsssssssTOOHH.....",
    "WFWHHjjjjjjjjjjjFFFFFFFFFIIHssssssssssssTTOJH....",
    "WWWHjjjjjjjjjjjjFFFFFFFFFIIHHsssssssssssTTTJJH...",
    "FWHHjjjjjjjjjjjjjFFFFFFFFFIIHssssssssssssTTTJJ...",
    "FWHjjjjjjjjjjjjjjjFFFFFFFFIIHssssssssssssTTTOJH..",
    "FHHjjjjjjjjjjjjjjjjjWFFFFFIIHHssssssssssssTTOJJ..",
    "IHjjjjjjjjjjjjjjjjjjFFFFFFFIHHsssssssssssTTTTOJH.",
    "IHjjjjjjjjjjjjjjjjjjFFFFFFFIIHssssssssssTTTTTOJH.",
    ".HjjjjjjjjjjjjjjjjjjFFFFFFFIIHssssssssTTTTTTTOOHH",
    "...jjjjjjjjjjjjjjjjjFFFFFFFIIHsssssssTTTTTTTTOOJH",
    "....jjjjjjjjjjjjjjjjFFFFFFFIIHHTTTTTTTTTTTTTOOJJH",
    "......jjjjjjjjjjjjjjjFFFFFIIIHHTTTTTTTTTTTTOOTJJH",
    "........jjjjjjjjjjjjjHFFFFIIIHTTTTTTTTTTTTOOOTJJH",
    ".........jjjjjjjjjjjHHFFIIIIHHTTTTTTTTTTTOOOTOJHH",
    "...........jjjjjjjjjHHFIIIIIHHTTTTTTTTTTOOOOTJJH.",
    "............jjjjjjjHHHIIIIIIIHTTTTTTTTTOOOOTOJJH.",
    "..............jjjjjHHFIIIIIIIHOOOOOOOOOOOTTOJJHH.",
    "...............jjjHHHFIIIIIIIOOOOOOOOOOOTOJJJJHH.",
    ".................HHHFFFIIIIIHOOOOOOOOOOOJJJJJHH..",
    "...................HFFIIIIIHOOOOOOOOOOJJJJJHHH...",
    "....................IIIIIHHOOOOOOJJJJJJJJHHHH....",
    "......................IHHHHJJJJJJJJJJJJHHHHH.....",
    "......................HHHJJJJJJJJJJJHHHHHHH......",
    "......................HHHHHJJJJHHHHHHHHHH........",
    "........................HHHHHHHHHHHHHH...........",
    "..............................HHHH..............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 38, y + 37, 1, 1);
  }
  function drape(part, project) {
    const body=[], columns=[];
    function add(x,y,c){
      dot(x-1,y,"K"); dot(x+1,y,"K");
      dot(x,y-1,"K"); dot(x,y+1,"K");
      body.push([x,y,c]);
    }
    for(let j=0;j<part.rows.length;j++){
      const row=part.rows[j];
      let left;
      for(let i=0;i<row.length;i++){
        const c=row[i];
        if(c==="."){left=columns[i]=null;continue;}
        const [u,v]=project(part.x+i,part.y+j);
        const x=Math.round(u), y=Math.round(v);
        if(left&&left[0]+2===x)add(x-1,y,c);
        if(columns[i]&&columns[i][1]+2===y)add(x,y-1,c);
        add(x,y,c);
        left=columns[i]=[x,y];
      }
    }
    for(const [x,y,c] of body)dot(x,y,c);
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
    paint(insole);
    const press=pulse(t,5,15,17,28)-.18*pulse(t,26,30,32,39);
    drape(upper,(x,y)=>{
      const softness=Math.min(1,Math.max(0,(9-y)/8));
      return [x+.03*(x-6)*softness*press,y+Math.max(0,9-y)*.18*press];
    });
    return canvas;
  };
})();
return slipper_iso;
},
function(){
const strawhat_iso = (() => {
  // 麦わら帽子　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", G: "#ffbf46", Y: "#ffe37b", O: "#cd702f",
    H: "#7e3823", T: "#df9337", F: "#fff1c0", J: "#ab4e27",
    j: "#541f25"
  };
  const brim = { x: -31, y: -12, rows: [
    ".......................GGGGGGGGGGGGGGGGG.......................",
    "..................GGGGYYYYYYYYYYYYYYYYYYYGGGG..................",
    "..............GGGGYYYYYYYGGGYYYGGYYYYGGYYYYYYGGGG..............",
    "............GGGYYYYYGGYYYYYYYYYTYYYYYYYYYYGGYYYYGGG............",
    "..........GGYYYGGYYYYYTTTTTGGGGGGGGGTTTTTYYYYYYYYYYGG..........",
    "........GGYYYFFYYYTTTGGGGGGGGGGGGGGGGGGGGGTTTYYGGTYYYGG........",
    "......GGGYFFFYYYTTGGGGGGGGGGGGGGGGGGGGGGGGTTTTTYYTTTYYGGG......",
    ".....GGYFFYYYYTTGGGGGGGGGGGGGGGGGGGGGGGGTTTTTTTTTTTGGTYYGG.....",
    "....GGYFYYYYTTGGGGGGGGGGGGGGGGGGGGGGGGTTTTTTTTTTTTTTTTTYYGG....",
    "...GGFFGGYYTTGGGGGGGGGGGGGGGGGGGGGGGGTTTTTTTTTTTTTTTTTTGYYGG...",
    "..GGFYYYYYTGGGGGGGGGGGGGGGGGGGGGGGGTTTTTTTTTTTTTTTTTTTTGTYYGG..",
    "..GYYYYYYTGGGGGGGGGGGGGGGGGGGGGGGTTTTTTTTTTTTTTTTTTTTTTTTTYYG..",
    ".GGYYGGYTTGGGGGGGGGGGGGGGGGGGGGTTTTTTTTTTTTTTTTTTTTTTTTTTGYYGG.",
    ".GYYYYYYTGGGGGGGGGGGGGGGGGGGGTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTYYG.",
    "GGYYYYYTTGGGGGGGGGGGGGGGGGGTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTYYGG",
    "GGYYGYYTGGGGGGGGGGGGGGGGGTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTGYYGG",
    "TTYYOYYOGGGGGGGGGGGGGGGTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOTTTGGOO",
    "TTYYYYYOGGGGGGGGGGGGGTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOTTTGGOO",
    "TTYYYOYOOGGGGGGGGGGGTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOTOOGGOO",
    "OTYYOOYYOGGGGGGGGGTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOTTTTGGOH",
    "JTTYYYYYOOGGGGGGTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOTTTGGOOH",
    "JOTYYYYYYOGGGGTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOTTOOGGOHH",
    ".JTYYYOGGGOGTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOTTTTGGOOH.",
    ".JOTYYYGGGGOOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOTTTTGGOOHH.",
    "..JOTTYYGOGGOOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOTTOOGGOOHH..",
    "..JJOTTYYOGGGGOOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOTTTTTGGOOJHH..",
    "...JJTTTTYYGGGGGOOTTTTTTTTTTTTTTTTTTTTTTTTTTTOOGGTOTGGOOOJHH...",
    "....JOTTTTYYYYGGGGOOOTTTTTTTTTTTTTTTTTTTTTOOOGGGGTGGGOOJJHH....",
    ".....OOOTTTTYYYGGOOGGGOOOOOTTTTTTTTTOOOOOGGGOOGGGGGOOJJHHH.....",
    "......OOOOTTTTTYYYOGGGOGGGGGGGGOGGGGGGGGOGGGGGGGOOOJJHHHH......",
    "........OOOOTOOTTTYYYYOOGGGGOOGGGOOGGGGGOGGGGTOOOOOHHHH........",
    "..........OOOOTTTOOTTTGGGGGGGGGGGGGGGGGGGTTTTOOOOJJHH..........",
    "............OOOOOTTTOOOOTTTTTTTTTTTTTTTTTOOOOJJJJJJ............",
    "..............OOOOOOTTTTOOOOOOOOOOOOTTTTJJJJJJJJJ..............",
    "..................OOOOOOTTTTTTTTTTOOOOOOJJJJJ..................",
    ".......................OOOOOOOOOOOOOOOOO......................."
  ] };
  const crown = { x: -21, y: -21, rows: [
    "..............HHHHHHHHHHHHH................",
    "...........HHHYYYYYYYYYYYYYHHH.............",
    ".........HHYYYYYGGGFFGGGGYYYYYHH...........",
    ".......HHYYYYFFFFFFFFFYYYGGGYYYYHH.........",
    "......HYYYYFFFFFFFFFYYYYYYYYGGYYYYH........",
    ".....HYYYFFFFFFFFFYYYYYYYYYYYGGGYYYHH......",
    "....HYYYFYFFYYYYYYYYYYYYYYYYYYGGTYYYGH.....",
    "....HYYFGYYYYYYYYYYYYYYYYYYYYYGGGYYYGGH....",
    "...HYYYYGYYYYYYYYYYYYYYYYYYYYYGGGTYYYGH....",
    "...HYYYYGGYYYYYYYYYYYYYYYYYYYGGGGTYYYGGH...",
    "...HYYYYYGGYYYYYYYYYYYYYYYYYGGGGTTYYYGGH...",
    "...HGYYYYGGGGGYYYYYYYYYYYGGGGGGGTYYYGGGH...",
    "..HTGYYYYYTGGGGGGGGGGGGGGGGGGGTTTYYYGGGJH..",
    "..HTGGYYYYYYTGGGGGGGGGGGGGGGTTTYYYYGGGGJH..",
    "..HTTGGYYYYYYTTTGGGGGGGGGTTTTTYYYYGGGGJJH..",
    "..HTTOGTYYYYYYYYTTTTTTTTTTTYYYYYGGGGGGJOGH.",
    "..HTTTOOGGGYYYYYYYYYYYYYYYYYYYGGGGOOGOOGH..",
    ".HTTTTTTOOGGGGYYYYYYYYYYYYYGGGGGOOGOOOJJJH.",
    ".HTTTTTTTGOOOOOGGGGGGGGGGGGGGOOOGGOOGOJJJH.",
    ".HTTTTYTTTTYGGGOOOOOOOOOOOOOOGGGOOOGOOGOJH.",
    ".HTTYYTTTGGGGGGTYGGTYGGGGGGOGTOOGOOOGGOJJH.",
    ".HTTTTTTTGGGGTTYGTTYGGGTYOOGTOOGOOOOOOOJJH.",
    ".HjTTTTTTGYTGGGGGGGGGTTYTTTTTTOOOOGOOOOJjH.",
    "HOHjTTTTYYTGGGYTGGGGGGGGTTTTTTGOGGOOOOOjjJH",
    "HHHjHTTTGGGGYYTGGGYTGGYTTTGTGGOOOOOOOOjjjjH",
    "HHHHjHTTGGGGGGGGYYTGYYTGGGTTTTOOOOOOOjjjjjH",
    "HHHHHjjHGGGGGGGGGGGGGGGGTTTTTTOOOOOjjjjjjjH",
    "HjHHHHHjjJGGGGGGGGGGGGGGTTTTTTTOOjjjjjjjjjH",
    "HOjHHOHHHjjJJJGGGGGGGGGGTTTTTHjjjjjjjjjjjJH",
    ".HHjHHOOHJJjjjjHHHHHHHHHHHHHjjjjjjjjjjjjjH.",
    ".HOHjHHHOOJJJJJjjjjjjjjjjjjjHHjjjjjjjjjjJH.",
    "..HOHjHHHJOOOOOHHHHHHHHHHHHHHHjjjjjjjjjJH..",
    "...HHHjjJJJJJJJHHHHHHHHHHHHHHHjjjjjjjjHH...",
    ".....HHHjjJJJJJHHHHHHHHHHHHHHHHjjjjjjH.....",
    "......HHJJjjJJJHHHHHHHHHHHHHHHHjjjjHH......",
    "........HHjjjjjjjjjjjjjjjjjjjjjjjHH........",
    "..........HHHHjjjjjjjjjjjjjjjHHHH..........",
    "..............HHHHHHHHHHHHHHH.............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 39, 1, 1);
  }
  function drape(part, project) {
    const body=[], columns=[];
    function add(x,y,c){
      dot(x-1,y,"K"); dot(x+1,y,"K");
      dot(x,y-1,"K"); dot(x,y+1,"K");
      body.push([x,y,c]);
    }
    for(let j=0;j<part.rows.length;j++){
      const row=part.rows[j];
      let left;
      for(let i=0;i<row.length;i++){
        const c=row[i];
        if(c==="."){left=columns[i]=null;continue;}
        const [u,v]=project(part.x+i,part.y+j);
        const x=Math.round(u), y=Math.round(v);
        if(left&&left[0]+2===x)add(x-1,y,c);
        if(columns[i]&&columns[i][1]+2===y)add(x,y-1,c);
        add(x,y,c);
        left=columns[i]=[x,y];
      }
    }
    for(const [x,y,c] of body)dot(x,y,c);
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
    const flick=pulse(t,3,17,20,36)-.34*pulse(t,32,39,41,51);
    drape(brim,(x,y)=>[x,y-6*(Math.max(0,x-7)/24)**2*flick]);
    paint(crown);
    return canvas;
  };
})();
return strawhat_iso;
},
function(){
const scarf_iso = (() => {
  // マフラー　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2a1429", R: "#fa3a48", E: "#bb1531", M: "#781935",
    P: "#ff827e", F: "#fff4d0"
  };
  const tail = { x: -8, y: -9, rows: [
    "............MMMM..",
    "....MMRRRRRMMMMM..",
    "MRRRRRRRRRRMMMMM..",
    "MRRRRRRRRRREEEMM..",
    "ERRRRRRRRRREEEMM..",
    "ERRRRRRRRRREEEMM..",
    "ERPRRRRRRRREEEMM..",
    "ERPRRRRRRRREEEMM..",
    "ERPRRRRRRRRREEMM..",
    "ERPRRRRRRRRREEMM..",
    "ERPRPRRRRRRREEMM..",
    "ERPRPRRRRRRREEMM..",
    "ERPRPRRRRRRREEMM..",
    "ERPRPRRRRRRREEMM..",
    "ERPRPRRRRRRREEMMM.",
    "ERPRPRRRRRRREEEMM.",
    "ERPRPRRRRRRREEEMM.",
    "ERPRRRRRRRRREEEMM.",
    "ERPRRRRRRRRREEEMM.",
    "ERPRRRRRRRRREEEMM.",
    "ERPRRRRRRRRRREEMM.",
    "FFFPRRRRRRRRREFFM.",
    "ERRFFFFRRRRFFFEMM.",
    "PPPPRRRFFFFRREPPM.",
    "ERRPPPPRRRRPPPEMM.",
    "ERRRRRRPPPPRREEMM.",
    "MMERMMRRMMRRMMEMMM",
    "RMMERMERRMREEMMMEM",
    "RM.MRMMERMEMEMM.EM",
    "RM..RM..RMMMEM..EM",
    "RM..RM..RM..EM..EM",
    "RM..RM..RM..EM..EM",
    "RM..RM..RM..EM..MM",
    "MM..RM..RM..EM....",
    "....MM..RM..MM....",
    "........RM........",
    "........MM........"
  ] };
  const wrap = { x: -26, y: -30, rows: [
    "...................KKKKKKKKKKKKKKK...................",
    "...............KKKKRRRRRRRRRRRRRRRKKKK...............",
    "............KKKRRPPPPPPPPPPPPPPRRRRRRRKKK............",
    ".........KKKRPPPPPPPPPPPPPPPPPPPPPPRRRRREKKK.........",
    "........KRPPPPPPPPPPPPPPPPPPPPPPPPPPPPRRRREEK........",
    "......KKPPPPPPPPPPPMMMMMMMMMMMMMMMMPPPPPRRRREKK......",
    ".....KRPPPPPPPPPPMMMMMMMMMMMMMMMMMMMMMMPPPRRREEK.....",
    "....KPPPPPPPPPMMMMMMMMMMMMMMMMMMMMMMMMMMMPPPRREEK....",
    "...KPPPPPPPPMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMPPPRRREK...",
    "..KPPPPPPPPPMMMMMKKKKKKKKKKKKKKKKKKKMMMMMMMMPPRREEK..",
    ".KRPPPPPPPPPMMKKK...................KKKMMMMMMMPRREEK.",
    ".KPPPPPPPPPPKK.........................KKMMMMMMPRREK.",
    "KRPPPPPPPRKK.............................KKMMMMPRREEK",
    "KRPPPPPPRK.................................KMMMPPREEK",
    "KPPPPPPPK...................................KMMPPRREK",
    "KPPPPPPRK...................................KMRPPRREK",
    "KRPPPPPPK...................................KMRPRREEK",
    "KRPPPPPPRK.................................KEMRPRREMK",
    "KRPPPPPPPRKK.............................KKERRRRREEMK",
    "KRRPPPPPPPRPK...........................KRERRRRRREMMK",
    "KRRRPPPPPPPPRKKKK...................KKKKEERRRRRREEMMK",
    "KERRRPPPPPPPPPRREKKKKKK.......KKKKKKMEERRRRRRRREEMMMK",
    "KRERRRRPPPPPPPPPPRRREEEKKKKKKKEEEEERRRRRRRRRREEEMMMMK",
    "KRRERERRRPPPPPPPPPPPPRRRRRRRRRRRRRRRRRRRRRRREEMMMMMMK",
    "KRRERRERRPPPPPPPPPPPPPPPPPPPPPPPPPPRRRRRREEEEMMMMMMMK",
    "KRRRERRREERPPRRRPPPPPPPPPPPPPPRRRRRRRRREEEEMMMMMMMMMK",
    "KERRREERREEEEPPRRRRRRRRRRRRRRRRRRRREEEEEMMMMMMMMMMMMK",
    "KEERRRREERRREEEEEEERRRRRRRRRREEEEEEEEMMMMEEEMMMMMMMMK",
    "KEEERRRRREEERRREEEEEEEEEEEEEEEEEEMMMMMEEEEEEMMMMMMMMK",
    ".KEMERRRRRRREEERRRRMMMMMMMMMMMMMMMEEEEEEEEEEMMMMMMMK.",
    ".KEEMEERRRRRRRREEEERRRRRRRRRREEEEEEEEEEEEEEEMMMMMMMK.",
    "..KEEMMEERRRRRRRRRREEEERRRRRREEEEEEEEEEEEEEEMMMMMMK..",
    "...KEEEMEEEERRRRRRRRRRREEEEEEEEEEEEEEEEEEEEEMMMMMK...",
    "....KEEEMMEEEEEERRRRRRRRRRRRREEEEEEEEEEEEEEEMMMMK....",
    ".....KEEEEMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMMK.....",
    "......KKEEEEMMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMKK......",
    "........KEEEEEEMMMMEEEEEEEEEEEEEEEEEEEEEEEEEK........",
    ".........KKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKK.........",
    "............KKKMMMMMMMMMMMMMMMMMMMMMMMKKK............",
    "...............KKKKMMMMMMMMMMMMMMMKKKK...............",
    "...................KKKKKKKKKKKKKKK..................."
  ] };
  const fold = { x: -6, y: -22, rows: [
    ".........................K........",
    "........................KMKK......",
    "........................KMMMK.....",
    "........................KMMMMKK...",
    ".......................KMMMEMMMK..",
    ".......................KMMREEEMMK.",
    ".......................KMRPRREEMK.",
    "......................KMMPRRREEMK.",
    ".....................KMMRPRRREEMK.",
    "....................KMMRPRRRREEMMK",
    "...................KMMRPRRRRREEMMK",
    "..................KMEERPRRRRREEMMK",
    ".................KMEERPRRRRREEEMMK",
    "...............KKMERPPRRRRREEEEMMK",
    ".............KKMEERPRRRRRREEEEMMK.",
    "..........KKKMEERRPRRRRRREEEEMMMK.",
    ".......KKKMMEERRPPRRRRRREEEEEMMK..",
    ".....KKMMEEERRPPRRRRRRREEEEEMMMK..",
    "....KMMEERRRPPRRRRRRREEEEEEMMMK...",
    "....KEERRRPPRRRRRRREEEEEEEMMMK....",
    "...KMERRPPRRRRRRREEEREEEMMMMK.....",
    "...KERRRRRRRRRREEERREEMMMMMK......",
    "..KMRRRRRRRRREERRREEMMMMMMK.......",
    "..KRRRRRRRREERREEEMMMMMMMK........",
    ".KMEERRRREERREEEMMMMMMMKK.........",
    ".KEEEEEEERREEEMMMMMMMKK...........",
    "KMMMEEERREEMMMMMMMMKK.............",
    ".KMMMMEEEMMMMMMMKKK...............",
    "..KMMMMMMMMMMMKK..................",
    "...KMMMMMKKKKK....................",
    "....KKKKK........................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 38, 1, 1);
  }
  function drape(part, project) {
    const body=[], columns=[];
    function add(x,y,c){
      dot(x-1,y,"K"); dot(x+1,y,"K");
      dot(x,y-1,"K"); dot(x,y+1,"K");
      body.push([x,y,c]);
    }
    for(let j=0;j<part.rows.length;j++){
      const row=part.rows[j];
      let left;
      for(let i=0;i<row.length;i++){
        const c=row[i];
        if(c==="."){left=columns[i]=null;continue;}
        const [u,v]=project(part.x+i,part.y+j);
        const x=Math.round(u), y=Math.round(v);
        if(left&&left[0]+2===x)add(x-1,y,c);
        if(columns[i]&&columns[i][1]+2===y)add(x,y-1,c);
        add(x,y,c);
        left=columns[i]=[x,y];
      }
    }
    for(const [x,y,c] of body)dot(x,y,c);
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
    const breeze=t*Math.PI/28;
    drape(tail,(x,y)=>[x+11+.21*y*Math.sin(breeze-y/14),y-3]);
    drape(tail,(x,y)=>[x-8-.18*y*Math.sin(breeze-y/15+2),y+4]);
    paint(wrap);
    paint(fold);
    return canvas;
  };
})();
return scarf_iso;
},
function(){
const sunglasses_iso = (() => {
  // サングラス　58コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", b: "#223271",
    a: "#141938", i: "#ab95fe", h: "#6851c0", g: "#43368b"
  };
  const rim = { x: -33, y: -19, rows: [
    ".........................................................KKK.....",
    "...............................................KKKKKKKKKKBBBK....",
    "..........................................KKKKKBBBBBBSBBBBSSSK...",
    "......................................KKKKBBBBBBSSSSSSBSSSSBBBK..",
    ".....................................KBBBBBSSSSSSASSSSSSBBBDDDBK.",
    "................................KKKKKBBSSSSSAAAAABBBBBBBSSBACABBK",
    "......................KKKKKKKKKKBBBBBBSSBSAABBBBBBBBBBBBBBBBABBDK",
    ".................KKKKKBBBBBBBBBBBSSSSSSSSBBBBBBBBBBBBBBBBBBBBBDDK",
    "............KKKKKBBBBBBSSSBBSSSSSSBBBBBBBBBBBBBBBBBBBBBBBBBBDDDK.",
    "..........KKBBBBBBSSSSSSSSBSSBBBBBBBBSSBBBBBBBBBBBBBBBBBBBBBDDK..",
    ".......KKKBBBSSSSSSAAASSBBSSBSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKK...",
    "...KKKKBBBBSSSAAAAABBBBBBBBBSBBBBBDDBBBBBBBBBBBBBBBBBBBBBBBBK....",
    "..KBBBBBSSSSBSBBBBBBBBBBBBBBBBBDDDSBBBBBBBBBBBBBBBBBBBBBBBBBK....",
    ".KBBSSSSSBBSSBBBBBBBBBBBBBBBBBBBSSDBBBBBBBBBBBBBBBBBBBBBBBBBK....",
    ".KDSSBBBBSSBBBBBBBBBBBBBBBBBBBBBDDDBBBBBBBBBBBBBBBBBBBBBBBBBK....",
    "KDDDBDDDABBBBBBBBBBBBBBBBBBBBBBBDDDBBBBBBBBBBBBBBBBBBBBBBBBDK....",
    "KDDDBACABBBBBBBBBBBBBBBBBBBBBBBBDDDBBBBBBBBBBBBBBBBBBBBBBBBDK....",
    "KDDBBBABBBBBBBBBBBBBBBBBBBBBBBBBDDDBBBBBBBBBBBBBBBBBBBBBBBBDK....",
    ".KDDDBBBBBBBBBBBBBBBBBBBBBBBBBBBKDDBBBBBBBBBBBBBBBBBBBBBBBDDK....",
    "..KDDDDBBBBBBBBBBBBBBBBBBBBBBBBBKDDBBBBBBBBBBBBBBBBBBBBBBDDDK....",
    "...KKDDBBBBBBBBBBBBBBBBBBBBBBBBBKDDDBBBBBBBBBBBBBBBBBBBDDDDK.....",
    "....KDDBBBBBBBBBBBBBBBBBBBBBBBBDKDDDBBBBBBBBBBBBBBBBBBDDDDDK.....",
    "....KDDBBBBBBBBBBBBBBBBBBBBBBBBDKDDDDBBBBBBBBBBBBDDDDDDDDDDK.....",
    "....KDDBBBBBBBBBBBBBBBBBBBBBBBDDKKDDDDBDBBBBDDDDDDDDDDDBDDDK.....",
    "....KDDBBBBBBBBBBBBBBBBBBBBBBDDDKKDDDDDDDDDDDDDDDDDDDDBDDDK......",
    "....KDDBBBBBBBBBBBBBBBBBBBBBBDDDKKDDDDDDDDDDDDDDDDDDDBDDDK.......",
    "....KDDDBBBBBBBBBBBBBBBBBBBDDDDK..KDDDDBDDDDDDDDDBBBBDDDK........",
    "....KDDDBBBBBBBBBBBBBBBBDDDDDDDK...KDDDDBBDDBBBBBDDDDDKK.........",
    "....KDDDDDBBBBBBBBBDDDDDDDDDDDDK....KDDDDDBBDDDDDDDDDK...........",
    ".....KDDDDDDBBDDDDDDDDDDDDDBDDK......KDDDDDDDDDDDKKKK............",
    ".....KDDDDDDDDDDDDDDDDDDDBBDDK........KKKKDDKKKKK................",
    ".....KDDDDDDDDDDDDDDDDDDBDDDDK............KK.....................",
    "......KDDDDBDDDDDDDBBBBBDDDDK....................................",
    ".......KDDDDBBBBBBBDDDDDDKKK.....................................",
    "........KKDDDDDDDDDDDDDDK........................................",
    "..........KDDDDDDDDKKKKK.........................................",
    "...........KKKKKKKK.............................................."
  ] };
  const lenses = { x: -23, y: -12, rows: [
    ".......................................aaa.....",
    "..................................aaaaaaaaaaa..",
    ".................................aCCCCCaaaaaaa.",
    "...............................aaCaaaaaaaaaaaa.",
    "..............................aCCaBaaaaaaaaaaaa",
    ".............................aaBBBaaaaaaaaaaaaa",
    ".........aaaaaaa.............aBBBBaaababbbbbbbb",
    ".....aaaaCCaaaaaa............BBBBabbbbbbbbbbbbb",
    "....aCCCCaaaaaaaaa..........aBBBbbbbbbbbbbbbbbb",
    "...aCaaaaaaaaaaaaa..........aBBbbbbbbgbgggggggg",
    "..aCBBBaaaaaaaaaaaa.........bBBbbbggggggggggggg",
    ".aaBBBaaabaaaabbaaa.........bBbgggggghghhhhhhhh",
    ".aBBBaaaabbbbbbbbbb.........bggggghhhhhhhhhhhhh",
    "aBBBbbbbbbbbbbbbbbb.........ggghhhhhhhhhhhhihh.",
    "aBBBbbbbbgbbbbggbbb.........ghhhhhhhhhhhhhihhh.",
    "bBBbbbbbbgggggggggg.........hhhhhhhhhhhiiihhh..",
    "bBBbggggghgggghhggg.........hhhhhhhhhgiggggg...",
    "bBbgggggghhhhhhhhhh..........hhhhhgggggggggg...",
    "gggghhhhhhhhhhhihhh...........hggggggagaaa.....",
    "ggghhhhhhhhhhhihhh.............gggaaaaa........",
    "hhhhhhhhhhhhhhhhhh...............a.............",
    "hhhhhhhhhgiiiiggh..............................",
    ".hhhhhhhhggggggg...............................",
    ".hhhgggggagggg.................................",
    "..hggggggaaaaa.................................",
    "...g.aaaa......................................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 41, y + 41, 1, 1);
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
    const t = frame % 58;
    paint(rim);
    each(lenses,(x,y,c)=>{
      const d=x+Math.round(y/2)-(t*2-31);
      dot(x,y,t<32&&d>=0&&d<=2?(d===2?"C":"W"):c);
    });
    return canvas;
  };
})();
return sunglasses_iso;
}
]);
