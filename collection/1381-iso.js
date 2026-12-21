window.pixelBatch("1381-iso",[
function(){
const frenchfries_iso = (() => {
  // フライドポテト　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2e1525", W: "#fffefb", R: "#f93637", E: "#cf1531",
    M: "#94122f", P: "#ff7470", G: "#ffbb32", Y: "#ffeb72",
    T: "#ff9836", F: "#fff3bc", I: "#ffd18b", J: "#ae4621",
    j: "#4d1e29"
  };
  const boxBack = { x: 0, y: 10, rows: [
    "...........KKKKKKKKKKKKKKKKKKKKKKKKKKKKK..............",
    ".........KKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKKKK.........",
    "......KKKMMMRRRRRRRRRRRRRRRRRRRRRRRRRRRRMMMMMKKK......",
    "....KKMMRRRREEEEEEEEEEEEEEEEEEEEEEEEEEEERRRRMMMMK.....",
    "...KMRRREEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEERRRMMK....",
    "...KMMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMK....",
    "..KMMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMK...",
    "..KMMMEEEEEEEEEEEEEEMMMMMMMMMMMMMMMMMMMMEEEEEEEEMMMK..",
    ".KMMMEEEEEEEEEMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMEEEEEMMMK.",
    ".KMMEEEEMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMEEMMK.",
    "KMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK",
    ".KMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK",
    ".KMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK.",
    "..KMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK.",
    "..KMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK.",
    "...KMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK.",
    "...KMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK..",
    "....KMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK..",
    ".....KMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK..",
    ".....KMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK..",
    "......KMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK...",
    "......KMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK...",
    ".......KMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK...",
    ".......KMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK...",
    "........KMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK....",
    "........KMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK....",
    ".........KMMMMMMMMMMMMMMMMMMMMKKKKKKKKKKKKKKKKKKK.....",
    "..........KKKKKKKKKKKKKKKKKKKK........................"
  ] };
  const fry0 = { x: -1, y: 6, rows: [
    "....jjj...............",
    "..jjFFJjj.............",
    ".jFFFFFFFjj...........",
    "jFFFFFFFFFIj..........",
    "jIIFFFFFFITj..........",
    "jYYIIIFFITTTj.........",
    ".jFYYGIIJTTTj.........",
    ".jYFYYGTJTTTj.........",
    ".jJFYYGTGJTTTj........",
    "..jYFYYGTJTTTj........",
    "..jYFYYGTGJTTTj.......",
    "...jYFYYGTJTTTj.......",
    "...jYFYYGTGJTTj.......",
    "...jYYFYGGTJTTTj......",
    "....jYFYYGTJTTTj......",
    "....jYYFYGTGJTTj......",
    "....jJYFYYGTJTTTj.....",
    ".....jYYYYGTGJTTj.....",
    ".....jYYYYGGTJTTTj....",
    "......jYYYYGTJTTTj....",
    "......jYYYYGGTJTTj....",
    "......jJYYYYGTJTTTj...",
    ".......jYYYYGGTJTTj...",
    ".......jYYYYYGTJTTj...",
    ".......jJYYYYGTGJTTj..",
    "........jYYYYGGTJTTj..",
    "........jYYYYYGTJTTTj.",
    ".........jYYYYGGTJTTj.",
    ".........jYYYYYGTJTTj.",
    ".........jJYYYYGGTJTTj",
    "..........jYYGGGGTJTTj",
    "..........jJJJJJjjjjj.",
    "...........jjjjj......"
  ] };
  const fry1 = { x: 9, y: 0, rows: [
    "....jjj...........",
    "..jjFFJjj.........",
    ".jFFFFFFFjj.......",
    "jFFFFFFFFFIj......",
    "jIIFFFFFFITj......",
    "jYYIIIFFITTj......",
    "jYYYYGIIJTTTj.....",
    ".jYYYGGTJTTTj.....",
    ".jYYYYGTJTTTj.....",
    ".jYYYYGTGJTTj.....",
    ".jYYYYGGTJTTj.....",
    ".jYYYYGGTJTTj.....",
    ".jJYYYGGTJTTTj....",
    "..jYYYYGTJTTTj....",
    "..jYYYYGTGJTTj....",
    "..jYYYYGGTJTTj....",
    "..jYYYYGGTJTTj....",
    "..jYYYYGGTJTTTj...",
    "...jYYYYGTJTTTj...",
    "...jYYYYGTGJTTj...",
    "...jYYYYGGTJTTj...",
    "...jYYYYGGTJTTj...",
    "...jYYYYGGTJTTj...",
    "...jJYYYYGTJTTTj..",
    "....jYYYYGGTJTTj..",
    "....jYYYYGGTJTTj..",
    "....jYYYYGGTJTTj..",
    "....jYYYYGGTJTTj..",
    "....jJYYYYGTJTTTj.",
    ".....jYYYYGGTJTTj.",
    ".....jYYYYGGTJTTj.",
    ".....jYYYYGGTJTTj.",
    ".....jYYYYGGTJTTj.",
    ".....jYYYYYGTJTTj.",
    ".....jJYYYYGGTJTTj",
    "......jYYYYGGTJTTj",
    "......jYYGGGGTJTTj",
    "......jJJJJJjjjjj.",
    ".......jjjjj......"
  ] };
  const fry2 = { x: 18, y: 3, rows: [
    "....jj.........",
    "..jjFFjj.......",
    ".jFFFFFFjj.....",
    "jFFFFFFFFIj....",
    "jIIFFFFFITj....",
    "jYYIIFFITTj....",
    "jYYYYIIJTTj....",
    "jYYYYGTJTTTj...",
    ".jYYYGTJTTTj...",
    ".jYYYYTJTTTj...",
    ".jYYYYTGJTTj...",
    ".jYYYYGTJTTj...",
    ".jYYYYGTJTTj...",
    ".jYYYYGTJTTj...",
    ".jYYYYGTJTTj...",
    ".jJYYYGTJTTTj..",
    "..jYYYYTJTTTj..",
    "..jYYYYGTJTTj..",
    "..jYYYYGTJTTj..",
    "..jYYYYGTJTTj..",
    "..jYYYYGTJTTj..",
    "..jYYYYGTJTTj..",
    "..jYYYYYTJTTTj.",
    "...jYYYYTGJTTj.",
    "...jYYYYGTJTTj.",
    "...jYYYYGTJTTj.",
    "...jYYYYGTJTTj.",
    "...jYYYYGTJTTj.",
    "...jYYYYGTJTTj.",
    "...jYYYYYTJTTj.",
    "...jJYYYYGTJTTj",
    "....jYYYYGTJTTj",
    "....jYYYYGTJTTj",
    "....jYYGGGTJTTj",
    "....jJJJJJjjjj.",
    ".....jjjjj....."
  ] };
  const fry3 = { x: 28, y: -1, rows: [
    ".....jj.....",
    "...jjFFjj...",
    "..jFFFFFFjj.",
    ".jFFFFFFFFIj",
    ".jIIFFFFFITj",
    ".jYYIIFFITTj",
    ".jYFYYIIJTTj",
    ".jYFYYGTJTTj",
    ".jYFYYGTJTTj",
    ".jYFYYGTJTTj",
    ".jYFYYGTJTTj",
    ".jYFYYGTJTTj",
    ".jYFYYGTJTTj",
    ".jYFYYGTJTTj",
    ".jYFYYGTJTTj",
    ".jYFYYGTJTTj",
    ".jYFYYGTJTTj",
    ".jYFYYGTJTTj",
    ".jYFYYGTJTTj",
    ".jYFYYGTJTTj",
    ".jYFYYGTJTTj",
    "jYYYYGGTJTj.",
    "jYYYYGGJTTj.",
    "jYYYYGTJTTj.",
    "jYYYYGTJTTj.",
    "jYYYYGTJTTj.",
    "jYYYYGTJTTj.",
    "jYYYYGTJTTj.",
    "jYYYYGTJTTj.",
    "jYYYYGTJTTj.",
    "jYYYYGTJTTj.",
    "jYYYYGTJTTj.",
    "jYYYYGTJTTj.",
    "jYYYYGTJTTj.",
    "jYYYYGTJTTj.",
    "jYYYYGTJTTj.",
    "jYYYYGTJTTj.",
    "jYYGGGTJTTj.",
    "jJJJJJjjjj..",
    ".jjjjj......"
  ] };
  const fry4 = { x: 34, y: 4, rows: [
    ".............jj.....",
    "...........jjFFjj...",
    "..........jFFFFFFjj.",
    ".........jFFFFFFFFIj",
    ".........jIIFFFFFITj",
    ".........jYYIIFFITj.",
    "........jYYYYYIIJTj.",
    "........jYYYYGGTJTj.",
    "........jYYYYGGJTj..",
    ".......jYYYYYGTJTj..",
    ".......jYYYYGGTJTj..",
    ".......jYYYYGGJTTj..",
    "......jYYYYYGTJTj...",
    "......jYYYYGGTJTj...",
    "......jYYYYGTJTTj...",
    ".....jYYYYYGTJTj....",
    ".....jYYYYGGTJTj....",
    ".....jYYYYGTJTTj....",
    ".....jYYYYGTJTj.....",
    "....jYYYYGGTJTj.....",
    "....jYYYYGTJTTj.....",
    "....jYYYGGTJTj......",
    "...jYYYYGGJTTj......",
    "...jYYYYGTJTTj......",
    "...jYYYGGTJTj.......",
    "..jYYYYGGJTTj.......",
    "..jYYYYGTJTTj.......",
    "..jYYYGGTJTTj.......",
    ".jYYYYGTJTTj........",
    ".jYYYYGTJTTj........",
    ".jYYYGGTJTTj........",
    "jYYYYGTJTTj.........",
    "jYYGGGTJTTj.........",
    "jJJJJJjjjj..........",
    ".jjjjj.............."
  ] };
  const fry5 = { x: 5, y: 11, rows: [
    "....jjj...........",
    "..jjFFJjj.........",
    ".jFFFFFFFjj.......",
    "jFFFFFFFFFIj......",
    "jIIFFFFFFITj......",
    "jYYIIIFFITTTj.....",
    ".jYYYGIIJTTTj.....",
    ".jYYYYGTJTTTj.....",
    ".jYYYYGTGJTTj.....",
    ".jYYYYGGTJTTTj....",
    "..jYYYYGTJTTTj....",
    "..jYYYYGTGJTTj....",
    "..jYYYYGGTJTTj....",
    "..jJYYYYGTJTTTj...",
    "...jYYYYGTGJTTj...",
    "...jYYYYGGTJTTj...",
    "...jYYYYGGTJTTTj..",
    "....jYYYYGTJTTTj..",
    "....jYYYYGGTJTTj..",
    "....jYYYYGGTJTTj..",
    "....jJYYYYGTJTTTj.",
    ".....jYYYYGGTJTTj.",
    ".....jYYYYGGTJTTj.",
    ".....jYYYYYGTJTTj.",
    ".....jJYYYYGGTJTTj",
    "......jYYGGGGTJTTj",
    "......jJJJJJjjjjj.",
    ".......jjjjj......"
  ] };
  const fry6 = { x: 16, y: 9, rows: [
    "....jjj.....",
    "..jjFFJjj...",
    ".jFFFFFFFjj.",
    "jFFFFFFFFFIj",
    "jIIFFFFFFITj",
    "jYYIIIFFITTj",
    "jYFYYGIIJTTj",
    "jYFYYGGTJTTj",
    "jYFYYGGTJTTj",
    "jYFYYGGTJTTj",
    "jYFYYGGTJTTj",
    "jYFYYGGTJTTj",
    "jYFYYGGTJTTj",
    "jYFYYGGTJTTj",
    "jYFYYGGTJTTj",
    "jYFYYGGTJTTj",
    "jYYYYGGTJTTj",
    "jYYYYGGTJTTj",
    "jYYYYGGTJTTj",
    "jYYYYGGTJTTj",
    "jYYYYGGTJTTj",
    "jYYYYGGTJTTj",
    "jYYYYGGTJTTj",
    "jYYYYGGTJTTj",
    "jYYYYGGTJTTj",
    "jYYYYGGTJTTj",
    "jYYYYGGTJTTj",
    "jYYGGGGTJTTj",
    "jJJJJJjjjjj.",
    ".jjjjj......"
  ] };
  const fry7 = { x: 25, y: 12, rows: [
    "....jj.......",
    "..jjFFjj.....",
    ".jFFFFFFjj...",
    "jFFFFFFFFIj..",
    "jIIFFFFFITj..",
    "jYYIIFFITTj..",
    "jYYYYIIJTTj..",
    "jYYYYGTJTTj..",
    "jYYYYGTJTTj..",
    "jJYYYGTJTTTj.",
    ".jYYYYTJTTTj.",
    ".jYYYYTGJTTj.",
    ".jYYYYGTJTTj.",
    ".jYYYYGTJTTj.",
    ".jYYYYGTJTTj.",
    ".jYYYYGTJTTj.",
    ".jYYYYGTJTTj.",
    ".jYYYYGTJTTj.",
    ".jYYYYGTJTTj.",
    ".jJYYYYTJTTTj",
    "..jYYYYGTJTTj",
    "..jYYYYGTJTTj",
    "..jYYYYGTJTTj",
    "..jYYYYGTJTTj",
    "..jYYGGGTJTTj",
    "..jJJJJJjjjj.",
    "...jjjjj....."
  ] };
  const fry8 = { x: 33, y: 10, rows: [
    "........jj.....",
    "......jjFFjj...",
    ".....jFFFFFFjj.",
    "....jFFFFFFFFIj",
    "....jIIFFFFFITj",
    "....jYYIIFFITTj",
    "....jYYYYIIJTj.",
    "...jYYYYYGTJTj.",
    "...jYYYYGGTJTj.",
    "...jYYYYGGJTTj.",
    "...jYYYYGTJTTj.",
    "...jYYYYGTJTTj.",
    "...jYYYYGTJTj..",
    "..jYYYYGGTJTj..",
    "..jYYYYGGJTTj..",
    "..jYYYYGTJTTj..",
    "..jYYYYGTJTTj..",
    "..jYYYYGTJTTj..",
    ".jYYYYGGTJTj...",
    ".jYYYYGTJTTj...",
    ".jYYYYGTJTTj...",
    ".jYYYYGTJTTj...",
    ".jYYYYGTJTTj...",
    ".jYYYGGTJTTj...",
    "jYYYYGTJTTj....",
    "jYYYYGTJTTj....",
    "jYYGGGTJTTj....",
    "jJJJJJjjjj.....",
    ".jjjjj........."
  ] };
  const packet = { x: -1, y: 17, rows: [
    ".KKK.................................................KK.",
    "KMMMKKKK..........................................KKKMMK",
    "KMEEEMMMK.......................................KKMEEEMK",
    "KMEREEEEMK.....................................KMMEEEEMK",
    "KMERPREEEMK...................................KMMEEEEEMK",
    ".KMRPIPREEMK.................................KMMEEEEEMK.",
    ".KMEPPIPRREK................................KMMEEEEEEMK.",
    ".KMERPPIPPREK..............................KMMEREEMEEMK.",
    ".KMERPPPIPPREKK..........................KKMMEEREEMEEMK.",
    ".KMERPPPPIPPRRMKK.....................KKKMMEEREREEMEEMK.",
    ".KMERPPPPPIIPRREMKKK...............KKKMMMEERRREREEMEEMK.",
    "..KMEPPPIPPPIIRRREMMKKKKKKKKKKKKKKKMMMMEERRRRRREEMEEMK..",
    "..KMEPPPWPPPPPIPRRRREMMMMMMMMMMMMMMMMEERRRRRRRREEMEEMK..",
    "..KMERPPWPPPPPPRPPRPPPPPPPEEEEERRRRRRRRRRRPPREREEMEEMK..",
    "..KMERPPWIPPPPPRRRPPPPRRRRPPPPPPPPRRRRPPPPRRREREEMEEMK..",
    "..KMERPPPWPPPPPRRRRRRRPPPPPPPPPPPPPPPPRRRRRRREREEMEEMK..",
    "..KMEEPPPWPPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRREREEMEEMK..",
    "...KMEPPPWPPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEMEEMMK..",
    "...KMEPPPIPPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEMEEMK...",
    "...KMERPPIPPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRREREEMEEMK...",
    "...KMEEPPPIPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRREREEMEEMK...",
    "...KMEEPPPIPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRREREEMEEMK...",
    "...KMEEPPPIPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRREREEMEEMK...",
    "...KMMEPPPPPPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRREEMEEMMK...",
    "....KMEPPPPPPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRREEMEEMK....",
    "....KMEEPPPPPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRREREEMEEMK....",
    "....KMEEPPPPPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRREEEEMEEMK....",
    "....KMEEPPPPPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRREEEEMEEMK....",
    "....KMEEPPPPPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRREEEEMEEMK....",
    "....KMMERPPPPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRREEEMEEMMK....",
    ".....KMEERPPPPPPPPRRRRRRRRRRRRRRRRRRRRRRRRREEEMEEMK.....",
    ".....KMEERPPPPPPPPRRRRRRRRRRRRRRRRRRRRRRRREEEEMEEMK.....",
    ".....KMEERRPPPPPPPRRRRRRRRRRRRRRRRRRRRRRRREEEEEEMMK.....",
    ".....KMMEEEERRPPPPRRRRRRRRRRRRRRRRRRRRRRRREEEEMMMMK.....",
    "......KMMMEEEEERRRRRRRRRRRRRRRRRRRRRRRRREEEEMMMMMK......",
    ".......KMMMMEEEEEERRRRRRRRRRRRRRRRRREEEEEEMMMMMMK.......",
    "........KMMMMMEEEEEEEEEEEEEEEEEEEEEEEEEEMMMMMMMK........",
    ".........KMMMMMMEEEEEEEEEEEEEMMMMMMMMMMMMMMMMMK.........",
    "..........KKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKK..........",
    ".............KKKKMMMMMMMMMMMMMMMMMMMMMKKKKK.............",
    ".................KKKKKKKKKKKKKKKKKKKKK.................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 12, 1, 1);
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
    const t = frame % 60;
    paint(boxBack);
    const fries=[fry0,fry1,fry2,fry3,fry4,fry5,fry6,fry7,fry8];
    fries.forEach((piece,i)=>{
      const delay=[2,10,18,25,34,6,14,22,30][i];
      const hop=pulse(t,delay,delay+4,delay+5,delay+11);
      paint(piece,0,-Math.round((i%2?3:5)*hop));
    });
    paint(packet);
    return canvas;
  };
})();
return frenchfries_iso;
},
function(){
const onionring_iso = (() => {
  // オニオンリング　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2e1525", G: "#ffbf39", Y: "#ffeb72", O: "#cb6517",
    H: "#792e22", T: "#ef9224", F: "#fff3bc", I: "#ffd18b",
    J: "#9d4116"
  };
  const ring = { x: -31, y: -20, rows: [
    "........................KKKKKKKKKKKK..KKK......................",
    ".....................KKKYYYYYYYYYIIIKKGGGKK....................",
    "................KKKKKYYYYGGYYYYYYYYYTGGGGYYKK..................",
    "..............KKYYYYYYTYGGGGGGYYYYTTTGGGGYYYGKKK...............",
    ".............KYYYYYYTTTGGGGGGGGGTTTTTGGGGGGGGGGGKK.............",
    "...........KKYYGGGGYTJJGGGTYYYITTTTTTTGGGGGGGGGGGGKKK..........",
    ".........KKYYIIGGGGTTTGGGTTTTYYTTTTTTTTTTTGTTTTGGOGGGKK........",
    "........KYIIIYYGGGTTTTGGTTTTTTTTTTOOOTTYYTTYYYTOOOGGGGTK.......",
    ".......KIIYYYYYGGTYYTTTTTTOOTTTTTOOOOOTTTTTOTTTOOOGGGGTK.......",
    ".....KKIIYYTYYGGGTTTTTTTTOOOOTTTOOOOOOTTTTTOOTTTTTTGGOTTK......",
    "....KGGIGTTTGGGGGTTTTTOOOOOFFFFFJJJFFOOTTTOOOTTTTTTOOOTTTKK....",
    "...KGGIGGTTTGGGGGTTTTOFFFJFFFFFFFFFFFFJJJJOOOOTTOOOOOOTTTTTK...",
    "...KYIYGGTTTGGTTTTTTOOFFFFFFFFFFFFFFFFFFFJOOOOOOGGOOTTTTTTTTK..",
    "...KYYYYYGGGTTTTTTTOFFFFFFFFFFFFFFFFFFFFFFFFOOOOOOOOTTTTTTTTK..",
    "..KGGYYYYGGTYYTTTOOFFFFFFFFFFFFFFFFFFFFFFFFFJOOOOJJOTTTGGOTTK..",
    "..KGGGGGGGGTTTTTTFFFFFFFFFFFFFFFFFFFFFFFFFFFFFOOOOOTTTTOOOTTOK.",
    ".KGGGGGGGGGTTJJTTFFFFFFFFFFOOJJJJJJJFFFFFFFFFFFOOOOOTTTOOOOOOK.",
    "KTGIIIGGGGGGTTTTTFFFFFFOOOOOKKKKKKKJHJJJFFFFFFFOOOOOOOOOGGOOOK.",
    "KGGGYYTGGGGGGTTIFFFFOOOOKKKK.......KKKKHJJJFFFFOOOIIIOOTOOOOOK.",
    "KGGGTTTTGGGGGGGIFFFOOOKK...............KKHHHFFFOOOOGGOOTOOOTTK.",
    "KGGGTTTTGIIITGGIFOOOKK...................KKHHHFITTOOOOOTTTTTTOK",
    "KGGGGTJJGTYYTTGGOOOK.......................KJJJIOTOOOOOTTTTOOOK",
    "KTTGGGGGGTTTTTGGOOK.........................KHHOOOOOOOOTTTOOOOK",
    ".KTTTGGGGTTTYYTGOK...........................KGGOTTOOOOTTTOOOOK",
    ".KTTTTGGGGTTTTTYKK...........................KOOOTTTTTOTTTOOOK.",
    ".KTTTGGGGGGYTTTYGGK..........................KOOOTTTIIITOJJOK..",
    ".KTTTGGGGGGGGGGTTTGK.......................KKTTTTTTTTGGOOOOOK..",
    ".KOTTGGGYYTGGGTYYIIIK....................KKTTTTTTTTTTOOOOOOOK..",
    "..KOTTTTTTTGGGTTTTYYTKKK...............KKYTYYTTTTTOOOOOOOOOJK..",
    "...KOTTTTTTTGGYYTTTTTYYYKKKK..KK.KKKKKKGTTTTTTTTTTOOOOOOOOJJK..",
    "...KOOOOTTTTGGYYTTTTTGYTTTYYKKYYKIIITYYGTTTTTTTTTTOOOOOOJJHHK..",
    "...KOOOOOTYYTGGGGGGGGGTYYTTYYTYYYTYYTTGGGGTTTTTTTGGOOOOJJHHHK..",
    "...KOOOOOTTTTGGGGIIIGGTTTTTTTTYYYTTTTTGGGTTTTTTTTOOOOOOHHHHK...",
    "....KOOOJOTJJTTTTTYYTGTTTTTTJJGGGTTJJTGGGTTTYYTOOOOOOJHHHHK....",
    "....KOJJJJOOOOOOTTTTTGGTTTTTGGGGGGTTTTTTTTTOTTTOOOOOJJJJHK.....",
    ".....KJJJJJOOOOOOOTTTIIITTTTTTGGYYYTTTTTTTOOTJJOJJJHJJJJK......",
    "......KJJJJOOOOOOOOOTTGGOOOTTTTOYYYOOGGOOOOOOOJJJHHJJJJJK......",
    "......KJJJOOOOOJOJOOOOOOOOOOOOTOOOOOOOOOOOOOOJJHHJJHHHHK.......",
    ".......KJOOOOOJJOJJOOOOOOOOOOOOOOOOOOOOOJJJJJJJJJHHHHHHK.......",
    "........KKOOOJJJJOJJJOOJJJJJJOOOOJJJJTTTHJJJJJJJHHHHHKK........",
    "..........KKKJJJJJOOJJJOOOOOOOOJJJJJJJOOOOJJJJJJJHHKK..........",
    ".............KJJJJJJOOJJJJJJJJJJJJJJJJOOOOHJJJJJJJK............",
    "..............KJJJJJJJOOJJJJJJJJJJJJJJJHHHHHJJJJKK.............",
    "...............KKJJJJJJJJJJJJJJJJJJJJJJHHHHHKKKK...............",
    ".................KKKKKJJJJJJJJJJJJJJJJJHHKKK...................",
    "......................KKKKKKKKKKKKKKKKKKK......................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 38, 1, 1);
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
    const t = frame % 56;
    const sy=1-.1*Math.sin(t*Math.PI/28);
    stretch(ring,0,23,1,sy);
    for(const [x,y,lag] of [[-23,-11,3],[-15,-17,7],[-4,-15,12],[12,-13,18],[24,2,24],[1,15,32],[-17,9,38]]){
      const age=t-lag;
      if(age>=0&&age<6){
        const py=23+Math.round((y-23)*sy);
        line("F",x,py,x+(age===2?2:1),py);
      }
    }
    return canvas;
  };
})();
return onionring_iso;
},
function(){
const steak_iso = (() => {
  // ステーキ　54コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2e1525", R: "#e95c49", E: "#c3313a", M: "#911931",
    Y: "#ffeb72", O: "#c75229", H: "#6c231f", T: "#ef8944",
    F: "#fff3bc", I: "#ffd18b", J: "#943222", j: "#461827"
  };
  const meat = { x: -1, y: -1, rows: [
    ".......................................KKKK.....................",
    ".....................................KKJJJJKKKKK................",
    "...................................KKJJTTIIJJJJJKK..............",
    ".................................KKJJTTIIFJJJJJJJJKKK...........",
    "...............................KKJTTTJJJJJJJJJJJJIJJJKK.........",
    ".............................KKJTTTJJJJOOOOTJJJJJJJIJJJK........",
    "............................KJJTTJJJJOOTTTTTTTJJJJJJJIJJKK......",
    "...........................KJJTTJJJOOTTTTTTTTTTTJHJJJJITJJK.....",
    ".........................KKJTTJJJJHHTTTTTTTTTTTHHHHJJJJITJJK....",
    "......................KKKJJTJJJJJJHHHHTTTTTTOHHHHJJOJJJJIIJJK...",
    "..................KKKKJJJJJJJJOOTTJJHHHHOOOHHHHJJOOOOOJJJIITJK..",
    "..............KKKKJJJJJTJJJJOOTTIITTJJHHHHHHHJJOOOOOOOOOJJITTK..",
    "...........KKKJJJJJTTJJJJJOOOTIITTTTOOIIIHHJJOOOOOOOOOOOOJIITJK.",
    ".........KKJJJJTTTJJJJJJHHOTIITTTTOOOHHHHJJHHHOOOOOOOOOOOJIITJK.",
    ".......KKJJTTTTIJJJJJOJJHHHHTTTTTTTHHHHJJOJJHHHHOOOOOOOHHJJITTJK",
    ".....KKJJTTIIIJJJJJTTTTTJJHHHTTOOHHHHJJOOOOOJJHHHHOOOHHHHJJIITJK",
    "....KJJTTIIFJHHJJTIIITTTTTJTTHHHHHHJJOOOOOOOOOJJHHHHHHHJJJJIITJK",
    "...KJTTIIFJHHJJIIIITTTTTTTTTJHHHHJJOOOOOOOOOOOOOJHHHHJJOJJIITTMK",
    "...KJIIIJJHJJHHHTTTTTTTTTTOHHHHJJHHHOOOOOOOOOOOHHHHJJHHHJJIITJMK",
    "..KJTIFJJJJTJJHHHHOOOOOOOHHHHJJOJJHHHHOOTTTTOHHHHJJOJJHJJIITTJMK",
    "..KJIFJJJOIITTJJHHHHOOOHHHHJJOOOOOJJHHHHOOOHHHHJJOOOOOJJIITTJJMK",
    ".KJTFIJJTITTTTOOJJHHHHHHHJJOOOOOOOOOJJHHHHHHHJJOOOOOOJJIIITTJMMK",
    ".KJTIJJTTTTTTOOOOOJHHHHJJOOOOOOOOOOOOOJHHHHJJOOOOOOOJJJIITTJJMMK",
    "KJTIJJOOOOOOOOOOOHHHHJJHHHOOOOOOOOOOOHHHHJJHHHOOOOOJJJIITTTJMMMK",
    "KJTIJJHHOOOOOOOHHHHJJOJJHHHHOOOOOOOHHHHJJOJJHHHHOOJJJIITTTJMMMMK",
    "KEIIJJHHHHOOOHHHHJJOOOOOJJHHHHOOTHHHHJJOOOOOJJHHJJJIIITTTJMMMMHK",
    "KEIIIJJJHHHHHHHJJOOOOOOOOOJJHHHHHHHJJOOOOOOOOOJJJJIIITTTJMMMMMjK",
    "KEJIFJJOJHHHHJJOOOOOOOOOOOOTJHHHHJJOOOOOOOOOJJJJIIIITTTJMMMMMMK.",
    "KEJIIJJHHHHJJHHHOOOOOOOTTTTHHHHJJHHHOOOOOOJJJJIIIIITTJJMMMMMMMK.",
    "KEETIIJJHJJOJJHHHHOOTTTTTHHHHJJOJJHHHHJJJJJIIIIIITTTJJMMMMMMMHK.",
    "KEETIIFJJJOOOOJJHHHHOOOHHHHJJOOOOOJJJJJJJIIIIITTTTJJMJMMMMMMMjK.",
    "KMEJTIIFIJJJOOOOJJHHHHHHHJJOOOOJJJJJJJIIIIITTTTTJJMMJMMMMMMMHK..",
    "KMEEJTIIFFIJJJJOOOJHHHHJJOOJJJJJJJJFIIIITTTTTJJJTTJJMMMMMMMHjK..",
    "KHEEEJTTIIFFIJJJJJJHHJJJJJJJJJJFFIIIITTTTTJJJJTTJJMMMMMMMMHjK...",
    "KjEEEEJTTIIIFFIJJJJJJJJJJJJFIIIIIITTTTTTJJJTTTJJRRMMMMMMMHjK....",
    ".KMEEEEJTTTIIIFFFIIIIIFFFIIIIIITTTTTTJJJTTTJJJRREEMMMMMMHjK.....",
    ".KMEEEEHJJTTTIIIIFFFFFIIIIITTTTTTTTJJTTTRJJRRREEEEMMMMMHjK......",
    ".KHEEEEEHEJJTTTTTIIIIIITTTTTTTTTJJTTTRRRRRREEEEEEEMMMMHjK.......",
    ".KjMEEEEHETTJJTTTTTTTTTTTTTTTJJTTTRRRRRREEEEEEEEMMMMHHjK........",
    "..KMMEEEEHRRTTJJJJJJTTTTTTTJTTTRRRRRRMEEEEEEEEMMMMHHjjK.........",
    "..KHMMEEEHRRRRTTTTTJJJJJJTTTRRRRRREEEMEEEEEMMMMMHHjjKK..........",
    "..KjHMMEEEHERRRRRRRTMTTTTRRRRRREEEEEEEMEMMMMMMHHjjKK............",
    "...KjHMMEEEEEERRRRRRMRRRRRRREEEEEEEEEMMMMMMHHHjjKK..............",
    "....KjHMMMEEEEEEEEERMRRRREEEEEEEEEMMMMMMHHHjjjKK................",
    ".....KjHMMMMEEEEEEEEMEEEEEEEEEEMMMMMMHHHjjjKKK..................",
    "......KjHHMMMMEEEEEEMEEEEEEEMMMMMMHHHjjjKKK.....................",
    ".......KjjHHMMMMMMMEMEEEEMMMMMMHHHjjjKKK........................",
    "........KKjjHHMMMMMMMMMMMMMMHHHjjjKKK...........................",
    "..........KKjjHHHHHMMMMMMHHHjjjKKK..............................",
    "............KKjjjjjHHHHHHjjjKKK.................................",
    "..............KKKKKjjjjjjKKK....................................",
    "...................KKKKKK......................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 15, 1, 1);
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
    const t = frame % 54;
    const sizzle=pulse(t,4,8,10,16)+.55*pulse(t,23,27,28,32)+pulse(t,33,36,37,44);
    const scale=1-.055*sizzle;
    stretch(meat,30,36,scale,1-.035*sizzle);
    for(const [x,y,n] of [[12,23,2],[23,20,10],[34,13,18],[43,15,24],[38,24,33],[22,28,39]]){
      const a=pulse(t,n,n+4,n+5,n+10);
      if(a){
        const px=30+Math.round((x-30)*scale);
        line(a>.65?"F":"I",px,y,px+Math.round(2*a),y);
        if(a===1)dot(px+2,y-1,"Y");
      }
    }
    return canvas;
  };
})();
return steak_iso;
},
function(){
const muffin_iso = (() => {
  // マフィン　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2e1525", G: "#ffaf3d", O: "#cb601e", H: "#672521",
    T: "#ef8c29", F: "#fff3bc", I: "#ffd18b", J: "#9e4120"
  };
  const paper = { x: -24, y: 21, rows: [
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK",
    "KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK",
    "KJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJK",
    "KJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHK",
    "KJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHK",
    ".KJJJHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHK",
    ".KIIIHIIIJIIIIIJIIIIIJIIIIIJIIIIIJTTTTTJOOJJOOHK.",
    ".KTIIJFIIHFIIIIJFIIIIJFIIIIJIIIIIJOTTTTJOOJJOOHK.",
    ".KTIIJFIIHFIIIIJFIIIIJFIIIIJIIIIIJOTTTHJOOJJOOHK.",
    ".KHTIIFIIJFIIIIHFIIIIJFIIIIJIIIIIJOTTTJJOOJOOOHK.",
    "..KTIIJFIJFIIIIHFIIIIJFIIIIJIIIIHJOTTTJOOOJOOHK..",
    "..KTIIHFIIFIIIIHFIIIIJFIIIIJIIIIHJOTTTJOOOJOOHK..",
    "..KTIIHFIIFIIIIHFIIIIJFIIIIJIIIIHTOTTTJOOHJOOHK..",
    "..KHTIHFIIJFIIIHFIIIIJFIIIIJIIIIHOTTTTJOOHOOOHK..",
    "..KHTIJFIIJFIIIHFIIIIJFIIIIJIIIIHOTTTTJOOJOOHHK..",
    "..KHTIIFIIJFIIIHFIIIIJFIIIIJIIIIHOTTTTJOOJOOHHK..",
    "..KHTIIJFIHFIIIJFIIIIJFIIIIJIIIIJOTTTTJOOJOOHK...",
    "...KITIHFIHFIIIIFIIIIHFIIIIJIIIIJOTTTHOOOJOOHK...",
    "...KHTIHFIHFIIIIJFIIIHFIIIHJIIIIJOTTTHOOHOOHHK...",
    "...KHTIHFIHFIIIIJFIIIHFIIIHIIIIIJOTTTHOOHOOHHK...",
    "...KHTIHFIHFIIIIJFIIIHFIIIHIIIIIJOTTTHOOHOOHHK...",
    "...KHITIFIIFIIIIJFIIIHFIIIHIIIIIJOTTTJOOJOOHHK...",
    "...KHHTIIFIFIIIIJFIIIHFIIIHIIIIIJOTTTJOOOOHHK....",
    "....KHTIHFIIFIIIHFIIIHFIIIHIIIIIOTTTTOOJOOHHK....",
    "....KHOJHFIJFIIIHFIIIHFIIIHIIIIHOTTTTOOHOJHHK....",
    "....KHHOHFIHFIIIHFIIIHFIIIHIIIIHOTTTHOOHHOHHK....",
    "....KHHHHOJHFIIIHFIIIHFIIIHIIIIHOTTTHOJHHHHHK....",
    ".....KHHHHOHFIIIHFIIIHFIIIHIIIIHOTTTHHOHHHHK.....",
    ".....KHHHHHHFIIIHFIIIHFIIIHIIIIHOTTTHHHHHHHK.....",
    "......KHHHHHOIJJHFIIIHFIIIHIIIIHOTJJHHHHHHK......",
    ".......KHHHHHOOJHOIJJHFIIIHOIJJHHOOJHHHHHK.......",
    "........KKHHHHHHHHOOJHOIJJHHOOJHHHHHHHHKK........",
    "..........KKHHHHHHHHHHHOOJHHHHHHHHHHHKK..........",
    "............KKHHHHHHHHHHHHHHHHHHHHHKK............",
    "..............KKKKKKHHHHHHHHHHKKKKK..............",
    "....................KKKKKKKKKK..................."
  ] };
  const cap = { x: -28, y: -1, rows: [
    "......................KKK.......KKKKK.....................",
    "...................KKKHHHKK...KKHHHHHKKKK.................",
    ".................KKHHHJJHHHKKKHHHJJJJHHHHKK...............",
    "................KHHHOOJJJJJHHHJJJJJJOOJJJHHK..............",
    "...............KHHJJJJOOOJJJJJJJJJOOTTOOJJHHK.............",
    "..............KHHJOTJJOJJOOOJJJOOOTTTTTOOJJHHKK...........",
    ".............KHHOOTTGJOJJJTTOOOTTTTTGGTTTOOJJHHK..........",
    "............KHJOOTGGGGJOJJGTTTTTJJGGGGGGTTOOOJHHK.........",
    "..........KKHJOOTGGGIIIOJJJGGTJJGGGJJJTTTGTOOOJHK.........",
    ".........KHHJOTTGGIIIIIJOJJGGGJGGGJJJJTTTGGGTOOJHK........",
    "........KHHJOTTGGIIIFFIIOJJJGGJGJJJJJJGGGGGGGTOJJK........",
    "......KKHHOOTTGGIFFFFIIIIOJJJJJJJJJIIIIIIIGGGTOOJHK.......",
    ".....KHHHOTTTGGIFFFFFIIIIFOJJJJJJIIGGGGGGGGGGGTOOJK.......",
    "....KHHHOTTTGIIFFFFFGIIIIFIOJJJIIGGGGGGGGGGGGGTOOJHK......",
    "....KHHHOTTTIIFFFFFIIIIIFIIJOJJJGGGGGGGGGGGGGGTTOOJHK.....",
    "...KHHHOTTTIIFFFFIIIIFFFFIIJOJJJJGGTGGGGGGGGGGTTOOJJHK....",
    "...KHHJOTTIIFFFIIIIIIIIIIIJJOJJJJJJTTTGGGGGOGGOOTOOJHK....",
    "..KHHJOTTGGFFIIIIIIIIIIIIJOOJJJJJJOOOTTTGOOGGGOOTOOJJHK...",
    "..KHHJOTGGGGIIIIJJJJOOOOOOJJJGGJJIIITOOOOGGGGGTTTTOOJHHK..",
    "..KHJOTGGGGGGIIIIIIIJJJJJJJJGGGGGIIIJTTTTTGGGTTTTTOOJJHK..",
    ".KHHJOTTTGGGGGIIIGJJTJJJJJGGGTGGGGJJJTTTTTGGTTTTTTOOOJHHK.",
    ".KHJOTGGGTTTGGGGGJJJGTGGGGGGGGTTGGGGJJTTTTTTTTTTTTOOOJJHK.",
    "KHHJOTGGGTTTTTGGJJJGGGTGGTTGGGGGTTGGTJTTTTTTTTTTTOOOOOJHK.",
    "KHJOTTTTTTTTTTTTTGGGGGGTTTTTTGGGGGGTTTTTTTTTTTTTTTOOOOJJHK",
    "KHJJOTTTTTTTTTTTTGGGGTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOJJHK",
    "KHJJOOTTTTTTTTTTTTGTTTTTTTTTTTTTTTTTTTTTOOOTTTTTOOOOOJJJHK",
    "KHHJJOOTTTTTTTTTTTTTTTGGGGTTTTTTTTTTTTTTOOOTTTOOOOOOOJJHK.",
    "KHHJJOOOOTTJJJTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOOOOJJJHK.",
    "KHHJJJJOOOTJJJTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOOOOJJJJHHK.",
    ".KHHJJJJJOOOOOOOOOOOOOTTTTTTTTTTTTTTTTOOOOOOOJJOJJJJJJHK..",
    "..KHJJJJJJJOOOOOOOOOOOOOOOOTTTTTOOOOOOOOOOOOOJJJJJJJJHHK..",
    "..KHHHJJJJJJJJJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJJJJHHHK...",
    "...KHHHHJJJJJJJJJJJOOOOOOOOOOOOOOOOOOOOOOJJJJJJJJHHHKK....",
    "....KKHHHHJJJJJJJJJJJJJJJJJJOOOOOOOOOJJJJJJJJJHHHHHK......",
    "......KKKHHHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHHHHHKK.......",
    ".........KKKHHHHHJJJJJJJJJJJJJJJJJJJJJHHHHHHHHHKK.........",
    "............KKHHHHHHHHHHHJJJJJJJJJHHHHHHHHHKKKK...........",
    "..............KKKHHHHHHHHHHHHHHHHHKKKKKKKKK...............",
    ".................KKKKKKKHHHHHHHKKK........................",
    "........................KKKKKKK..........................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 14, 1, 1);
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
    const rise=pulse(t,4,21,25,47);
    paint(paper);
    stretch(cap,0,33,1+.05*rise,1+.14*rise);
    if(rise>.16){
      const d=Math.round(3*rise);
      stroke(-1,14-d,0,11-2*d,2,"I");
      stroke(0,11-2*d,4,10-2*d,1,"J");
      line("F",-6,15-d,-4,15-d);
    }
    return canvas;
  };
})();
return muffin_iso;
},
function(){
const marshmallow_iso = (() => {
  // マシュマロ　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#322035", S: "#966684", A: "#d99cae", C: "#ffd9dc",
    W: "#fffffb", F: "#fff1ed"
  };
  const mallow = { x: -26, y: -14, rows: [
    "................KKKKKKKKKKKKKKKKK....................",
    ".............KKKWWWWWWWWWWWWWWWWWKKKKK...............",
    "..........KKKWWWWWWWWWWWWWWWWWWWWWWWFCKK.............",
    "........KKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFKKK..........",
    ".......KWWWWWWWWWWWWWWWFFFFFWWWWWWWWWWWWWFFKK........",
    ".....KKWWWWWWWWWWFFFFFFFFFFFFFFFFFWWWWWWWWFFFK.......",
    "....KWWWWWWWWWFFFFFFFFFFFFFFFFFFFFFFFFWWWWWWFFK......",
    "...KWWWWWWWWWFFFFFFFFFFFFFFFFFFFFFFFFFFFWWWWWFFK.....",
    "...KWWWWWWWWFFFFFFFFFFWWWWWWWWWWWWWWWFFFFWWWWFFFK....",
    "..KWWWWWWWFFFFFFFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFK...",
    ".KWWWWWWWFFFFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFK..",
    ".KWWWWWWFFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFCK.",
    ".KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFWWWWWWWWFFFFK.",
    ".KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFWWWWWWWWWFFFFK.",
    "KCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFCK",
    "KCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFCK",
    "KCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFCK",
    "KFCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFCAK",
    "KFCFWWWWWWWWWWWFFWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFFCAK",
    "KFCCWWWWWWWWWWWFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFCCAK",
    "KFFCCWWWWWWWWWWWWFFWWWWWWWWWWWWWWWWWWWWWWWWWFFFFCCAAK",
    "KFFFCCFWWWWWWWWWWFWWWWWWWWWWWWWWWWWWWWWWWWFFFFFCCAAAK",
    "KFFFFCCFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFFCCAAAAK",
    "KFFFFFCCFFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFFFCCAAAAAK",
    "KFFFFFFCCCFFFWWWWWWWWWWWWWWWWWWWWWWWFFFFFFFCCCAAAAAAK",
    "KFFFFFFFFCCCCFFFWWWWWWWWWWWWWWWWWFFFFFFFCCCCCCCAAAAAK",
    "KCFFFFFCCFFCCCCCFFFFFFFFFFFFFFFFFFFFFCCCCCCCCCCAAAAAK",
    "KCFFFFFCFFFFFFCCCCCCCFFFFFFFFFFFCCCCCCCCCCCCCCCAAAAAK",
    "KCFFFFFFFFFFFFFFFFCCCCCCCCCCCCCCCCCCCCCCWWCCCCCAAAAAK",
    "KCCFFFFFFFFFFFFFFFFFFFFFFFFFFFFFCCCCCCCCWCCCCCCAAAAAK",
    "KCCFFFFFFWWFFFFFFFFFFWWFFFFFFFFFCCCCCCCCCCCCCCAAAAAAK",
    "KCCCFFFFWWWFFFFFFFFFFWFFFFFFFFFFCCCCCCCCCCCCCCAAAAAAK",
    "KCCCFFFFWWWWFFFFFFFFFFFFFFFFFFFFCCCCCCCCCCFFCCAAAAAAK",
    "KCCCCFFFWWWWFFFFFFFFFFFFFFFFFFWWCCCCCCCCCCFCCCAAAAAAK",
    "KCCCCFFFWWWWFFFFFFFFFFFFFFFFFFWFCCCCCCCCCCCCCCAAAAASK",
    "KCCCFCFFWWWWWFFFFFFFFFFFFFFFFFFCCCCCCCCCCCCCCAAAAAASK",
    "KCCCFCCFFWWWWFFFFFFFFFFFFFFFWWFCCCCCCCCCCCCCCAAAAAASK",
    "KCCCFCCFFWWWWFFFFFFFFFFFFFFFWFFCCCCCCCCCCCCCFFAAAAASK",
    "KCCCFCCCFWWWWFFFFFFFFFFFFFFFFFCCCCCCCCCCCCCCFAAAAASSK",
    "KCCCCFCCCFWWWFFFFFFFFFFFFFFFFFCCCCCCCCCCCCCCAAAAAASSK",
    "KCCCCFCCCCWWFFFFFFFFFFFFFFFFFCCCCCCCCCCCCCCCAAAAAASSK",
    ".KCCCFCCCCCCFFFFFFFFFFFFFFFFCCCCCCCCCCCCCFFAAAAAASSK.",
    ".KCCCCFCCCCCCFFFFFFFFFFFFFFCCCCCCCCCCCCCCFAAAAAAASSK.",
    ".KCCCCFCCCCCCCWWFFFFFFFFFCCCCCCCCCCFFCCCCCAAAAASSSSK.",
    "..KCCCCCCCCCCCWCCCCFFCCCCCCCCCCCCCCFCCCCCAAAAAASSSK..",
    "...KCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAAAASSSK...",
    "...KACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAAAASSSSK...",
    "....KACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAAASSSSK....",
    ".....KACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAAAASSSK.....",
    "......KACCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAAAASSSSK......",
    ".......KAACCCCCCCCCCCCCCCCCCCCCCCCCAAAAAASSSSK.......",
    "........KAACCCCCCCCCCCCCCCCCCCCCCCAAAAAASSSSK........",
    ".........KKACCCCCCCCCCCCCCCCCCCCAAAAAAASSSKK.........",
    "...........KKAACCCCCCCCCCCCCCAAAAAAAAASSKK...........",
    ".............KKKAAAACCCCCAAAAAAAAAAASKKK.............",
    "................KKKKAAAAAAAAAAAAAKKKK................",
    "....................KKKKKKKKKKKKK...................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 27, 1, 1);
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
    const t = frame % 48;
    const prep=pulse(t,4,10,11,15),hop=pulse(t,11,19,19,27);
    const squash=prep+.83*pulse(t,25,28,29,34)-.28*pulse(t,32,36,37,43);
    const air=1-(1-hop)**2;
    const sy=1-.22*squash+.025*hop,sx=1+.15*squash-.05*hop;
    stretch(mallow,0,41,sx,sy,0,-Math.round(4*air));
    return canvas;
  };
})();
return marshmallow_iso;
},
function(){
const wrappedcandy_iso = (() => {
  // 包みキャンディー　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#29172d", B: "#875177", S: "#ab84ad", C: "#ffbfd2",
    W: "#fffffb", R: "#fa3745", E: "#cd1737", M: "#9b1136",
    P: "#ff7371", u: "#ffbed9a0", I: "#ffada0"
  };
  const left = { x: -32, y: -21, rows: [
    "....KK............",
    "..KKBBK...........",
    ".KBBBBBK..........",
    ".KBuuuBBK.........",
    ".KBuuuuBK.........",
    ".KBuCuuuBK........",
    "..KuCWuuuBK.......",
    "..KBCCWuuBBK......",
    "..KBuCWCuuBBK.....",
    "..KBuCCWCuuBK.....",
    ".KBBuCCCWCuuBK....",
    ".KBuuCCCWCCuuBK...",
    "KBuuuuCCCWCCuuBK..",
    "KBuuWWuCCCWCCuBK..",
    ".KBuuWWWCCCWWCuBK.",
    ".KBuuWWWWWWCCWCuBK",
    ".KBBuuWWWWWWWCWCuK",
    "..KBuuuWWWWWWWWuuK",
    "..KBPPPPPPWWWuuuuK",
    "..KBuPPPPPPPPPPPuK",
    "..KBuPPPPPPPPBBBuK",
    ".KBuuuPPPPBBBuuuuK",
    ".KBuuuuuBBuuuuuBBK",
    ".KBuuuBBuCCuuBBBK.",
    ".KBBBBuCCuuBBBKK..",
    "..KBuCCuuBBBKK....",
    "..KBBuuBBBKK......",
    "...KBBBBKK........",
    "...KBBKK..........",
    "....KK............"
  ] };
  const right = { x: 15, y: -8, rows: [
    "..............K...",
    "............KKBK..",
    "..........KKBBBK..",
    "........KKBBBuBK..",
    "......KKBBBuuuBK..",
    "....KKBBBuuuuuK...",
    "..KKBBBuuuuCCuK...",
    ".KBBBuuuuCCCCBK...",
    "KBBuuuCCCCCCuBK...",
    "KuuuCCCCCCCCuBBK..",
    "KuCCCCCCCCWWWuBK..",
    "KuuCCCWWWWWWWuuBK.",
    "KuuWWWWWWWWWWWuBK.",
    "KuuPPWWWWWWWWWuuBK",
    "KuuBPPPPWWWWWuuuBK",
    "KBuuBBPPPPPuuuuBK.",
    ".KBuuPBPPPPPPuuBK.",
    "..KBuCPBBPPPPuBK..",
    "..KBBuCuPBBPuuBK..",
    "...KBuuCuuPBuuBK..",
    "....KBuuWCuuuuBK..",
    ".....KBuuWCuuuuBK.",
    ".....KBBuuWCuuuBK.",
    "......KBBuuWCuuBK.",
    ".......KBBuuWuuBK.",
    "........KBBBuuBK..",
    ".........KKBBBBK..",
    "...........KKBK...",
    ".............K...."
  ] };
  const sweet = { x: -17, y: -17, rows: [
    ".............KKKKKKKKK.............",
    "..........KKKRPPRRRRRRKKK..........",
    "........KKRPPPPPPPPRRRRRRKK........",
    ".......KRPPPPPPPPPPPRRRRRRRK.......",
    "......KPPPPPPIIIIPPPPRRRRRRRK......",
    ".....KPPPPIIIIPPPPPPPRRRRRRREK.....",
    "....KPPPPWWWIIPPPPPPPRRRRRRRREK....",
    "...KRPPWWWWWIIPPPPPPPRRRRRRPREEK...",
    "...KPPWWWWWWIIPPPPPPPRRRRRRRPREK...",
    "..KRPPWWWWWIIPPPPPPPRRRRRRRRRPEEK..",
    "..KPPWWWWWWIPPPPPPPRRRRRRRRRRPEEK..",
    ".KRPPWWWWWIIPPPPPPRRRRRRRRRRRRPEEK.",
    ".KRPPWWWIIPPPPPPPRRRRRRRRRRRRRPREK.",
    "KRRPPIIIIPPPPPPPRRRRRRRRRRRRRRRPEMK",
    "KRRPWWPPPPPPPPRRRRRRRRRRRRRRRRRPEMK",
    "KRRRWWPPPPPPRRRRRRRRRRRRRRRRRRRREMK",
    "KRRRWWRRRRRRRRRRRRRRRRRRRRRRRRRRMMK",
    "KRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMMK",
    "KRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMMK",
    "KRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMMK",
    "KRRRRRRRRRRRRRRRRRRRRRRRRRRRRIRRMMK",
    "KERRRRRRRRRRRRRRRRRRRRRRRRRRRIRRMMK",
    ".KRRRRPRRRRRRRRRRRRRRRRRRRRRIRRMMK.",
    ".KRRRRRPRRRRRRRRRRRRRRRRRRRRIRRMMK.",
    "..KRRRRRPPRRRRRRRRRRRRPPRRWWRRMMK..",
    "..KERERRRRPPPPRRRRRPPPRRRRWWRMMMK..",
    "...KEEEERRRRRRPPPPPRRRRRIIRERMMK...",
    "...KEEEEERRRRRRRRRRRRRRIREERMMMK...",
    "....KEEEEEERRRRRRRRRRRREERMMMMK....",
    ".....KEEEEEEEEERRRRRREERMMMMMK.....",
    "......KMEEEEEEEEEEEEERMMMMMMK......",
    ".......KMMMMMMMMMMMMMMMMMMMK.......",
    "........KKMMMMMMMMMMMMMMMKK........",
    "..........KKKMMMMMMMMMKKK..........",
    ".............KKKKKKKKK............."
  ] };
  const ties = { x: -21, y: -10, rows: [
    "....KKK....................................",
    "...KBSBK...................................",
    "..KBWWSBK..................................",
    "..KCWWCBK..................................",
    ".KBCWWCBK..................................",
    ".KCCCCCBK..................................",
    "KBCCCCSBK.............................KKK..",
    "KBCPCCSBK............................KBSBK.",
    "KBSPCSBBK...........................KBWWSBK",
    "KBPSSSBK............................KCWWCBK",
    "KBPSSBBK...........................KBCWWCBK",
    "KBBSBBK............................KCCCCCBK",
    "KBBBBBK...........................KBCCCCSBK",
    ".KBBBK............................KBCPCCSBK",
    "..KKK.............................KBSPCSBBK",
    "..................................KBPSSSBK.",
    "..................................KBPSSBBK.",
    "..................................KBBSBBK..",
    "..................................KBBBBBK..",
    "...................................KBBBK...",
    "....................................KKK...."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 41, 1, 1);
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
    const angle=Math.sin(t*Math.PI/24),flutter=Math.sin(t*Math.PI/24-.7);
    for(const part of [left,right]){
      each(part,(x,y,c)=>{
        const side=x<0?-17:17;
        dot(x,y-Math.round((x-side)*flutter*.27),c);
      });
    }
    bend(sweet,(j,y)=>-y*.135*angle);
    paint(ties);
    return canvas;
  };
})();
return wrappedcandy_iso;
},
function(){
const ricecracker_iso = (() => {
  // せんべい　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2e1525", G: "#ffbb32", O: "#c76520", H: "#722720",
    T: "#e68b38", F: "#ffe1a1", I: "#feb554", J: "#99421a"
  };
  const cracker = { x: -31, y: -21, rows: [
    ".............................KKKKKK............................",
    "......................KK...KKOOOOOOKK..........................",
    "...................KKKOOKKKOTTTTOOOOOKKKKKKKKK.................",
    "...............KKKKOTTTOOOOOTTTTTOOOOTTTTOOOOOK................",
    "..............KOOOOTTJTTIIOTJTTTTTIIIIGTTTOOOOOKK..............",
    "............KKOOOOOTTTTTTTIIIITTIIIIIIIGTTTTTOOOOKK............",
    "...........KOOOTTTTIIGTTTIIIOOTTIIIIIIIGTOTTTTOOOOOK...........",
    "..........KOOOTIJIIIIIGGTIIIIGTOIIJIIIGTTOTTTTOOOOOTK..........",
    ".........KOOOIIIIIIIIIGGTTGGGTOOTGGGGGTTOOTTTTTTIIIOOKK........",
    ".....KKKKOOIIIIITTIIIIGGTOOOOOOTTTTTTTOOOTTTTTTIIIGOOOOK.......",
    "....KOOOOOITTIIIIIIIIGGTTOTTOOOTTTOTTOOTTTIIIIGTJJJJOOOTKK.....",
    "...KOOOOOITTTGGIIIGGGJTTOOTTOOOTTTTTTIIJJJJIIIIGGTTOOOOOOOK....",
    "...KOOOIITTTTTJGGGGGTJOIIIIIIGIITTTTTTTJJJJIIIIGGTTTTOOOOOOK...",
    "...KOOIIIIIGTTTTTTTTJIIIIIIIIIGTIITITTIIIIIIIIIGGTOTTTOOOOOK...",
    "...KOIIIIIIIGTTTTTJJIIIIIIIIIIGGTIIITTIIIIIITTGGTTOTTTOOOOOK...",
    "...KIIIIIOOIGTOTTTOIIIIIIIOOIGGTTOIIIIGGTIIGGGJTTOOTTTOOOOOK...",
    "...KIIIIIIIGTTTTJTOGIIIIIIIIGGGTOOIIIIITGGGGGTJOOOTTTTTTTOOK...",
    "..KOGGGGGGGTTOTTTTOGGIIIIGGGJTTOOTTTTTIITTTTTJOOOTOOTTTTTOOKK..",
    ".KOOOTTTTTTOOOOOOOOOIIGGGGGTJTOOTTITTOOOTTOJJJOTIIIIGTITTOOOOK.",
    "KOOIIGOOOOOOTOOOOOOOOOTTTTTJOOOTTTTTOOOOTTTTTTIIIIIIIGTOIIOOOK.",
    "KOOIIIOOTTTTTTOOOOOOJIJOTIJJOOOTTTTOOOOOOIITTIIIIIIIIGTOOOTTOOK",
    "KOIIIGTOOTTTTTTJJJJTTIIIIIIIIIOOOOOOOOOOJIITTIIIIIIIGTTOOJTTOOK",
    "KOIIIGOOOOOTTTTTTTTTTTIIIIITTIOOOOOOOOOOJIITTGGGGGGGJTOOOOOOOOK",
    "KJGGGTOTOOOOIIIIGTTTTTOTTTOOOTIOOOOOOOOJITTTTTTTTTTTJOIITOOOOJK",
    "KHOTTOTOOOIIITIIIGTTTTTTTTTOOOOOOOOOOJJJTTTTTTIIIIGJOIIOTTOOJJK",
    ".KOOOOJOOIIIIIIIIGTOJJJTTTTOOOOOTTJJJOTTOOTTIIIIIIIGGIJIGOOJJJK",
    ".KOOOOOJTIIIIIIIGTTOJJJTTTOOOOOOJTTIOIITOOOIIIIIIIIGGTGGTJOOJHK",
    ".KJOOOOOJJJJGIIGJTOOOOOOOOOOOOOOJTTTOOOOOOOIIIIIIIIGGTJJJOOOHK.",
    ".KHOOOOOOTTTTTTTJOOOOOOOOOOOOOOOJTTTOOTTOJJIIIIIJIGGTTOOOOOJK..",
    "..KJOOOOOTTIOJJJOOOOOOOOOOOOOOJJTIIIIJOOJJGGIIIGGGGTTOOOOOJJK..",
    "..KHJOOOTTIIOOTTOOOOOOOOOOOOJJJIITTIIIGTTTTTGGGGGTTOOOOOOOJJK..",
    "...KHOOOOOOOOTTTOOOOTTJJJJJJJTJIIIIIIIGTTTTTTTTTTOOOOOOOOOJHK..",
    "....KOOOOOOOOJOIIIIGOOTTTTTTTTIIIIIOOOOOOOTTTTOOOOOOOOOOOJHK...",
    "....KOOOJOOJJTIIIIIGGOOOTTTTTOIIIIIIIOOOOOOTTTOOOOOOOOOJJJK....",
    "....KJOOOOOOJITTIIGGTOOOOTTTIIGGIIIGGJTOOOOJJJJOOOOOOOJJJJK....",
    "....KHJOOOOOOJJGGGTJOTTOOOTTIIIGGGGGTJOOOOOJJJJOOOOJJJJJJHK....",
    ".....KHJJJJOOOOJJJJTOOOOOOIOOOTTTTTTJOOOOOOOOOOOOJJJJJJHHK.....",
    "......KHHHHJOOOOOJJJOOOOOOOOOOTTTTJJJOOTOOGGOOOOOJJJJJHKK......",
    ".......KKKKHJOOOJJOOJJJOOOOOOOOOOOOOOOOGGGOOOOOOJJJHHHK........",
    "...........KHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJHHKKK.........",
    "............KJOOOOOOOOOOOOOOOOOOOOOOOOJJJJJJJJJJJKK............",
    "............KHJJJJOOOOOOOOOOOOOJOOOJJJJJJJJJJJJJHK.............",
    ".............KHHHHJJJJJJOOOOOOOJJJJJJJJJJJJJJJJHK..............",
    "..............KKKKHHHHHHJJJJJJJJJJJJJJHHHHHHHHHK...............",
    "..................KKKKKKHHHHHHHJJJJHHHKKKKKKKKK................",
    "........................KKKKKKKHHHHKKK.........................",
    "...............................KKKK............................"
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
    const t = frame % 64;
    const sy=1+.085*Math.sin(t*Math.PI/32);
    stretch(cracker,0,23,1,sy);
    for(const [x,y,lag] of [[-22,-6,7],[-13,-12,14],[-6,-7,20],[4,-15,29],[12,-8,36],[-8,5,18],[15,6,33],[18,-1,38]]){
      const a=pulse(t,lag-4,lag+1,lag+2,lag+8);
      const length=Math.round(3*a);
      if(length>0){
        const v=23+Math.round((y-23)*sy);
        line(a>.6?"F":"I",x,v,x+length-1,v);
      }
    }
    return canvas;
  };
})();
return ricecracker_iso;
},
function(){
const dorayaki_iso = (() => {
  // どら焼き　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2e1525", G: "#ef9531", O: "#c75e23", H: "#672037",
    T: "#db7623", F: "#fff3bc", I: "#ffd18b", J: "#92382b",
    j: "#431527"
  };
  const base = { x: -31, y: -7, rows: [
    "......................KKKKKKKKKKKKKKKKK.......................",
    ".................KKKKKFFFFFFFFFFFFFFFFFKKKKK..................",
    "..............KKKFFFFFFFFFFFFFFFFFFFFFFFFFFFKKK...............",
    "...........KKKFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFKKK............",
    ".........KKFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFKK..........",
    "........KFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFK.........",
    "......KKFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFKK.......",
    ".....KFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFK......",
    "....KFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFK.....",
    "...KFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFK....",
    "..KFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFK...",
    ".KFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFK..",
    ".KFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFK..",
    "KIFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIK.",
    "KFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFK.",
    "KFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFOK",
    "KFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFOK",
    "KIFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIOK",
    "KIFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIOK",
    "KIFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIOK",
    "KTIFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFITOK",
    ".KTIFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFITOOK",
    ".KTIIFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIITOJK",
    ".KHTIIFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIITOOHK",
    ".KHJTTIIFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIITTOOJHK",
    ".KHJJTTIIFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIITTOOJJHK",
    "..KHJJTTTIIFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIITTTOOJJHK.",
    "..KHHJJOGTTIIIFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIIITTTOOOJJHHK.",
    "...KHJJJOGGTTIIIIFFFFFFFFFFFFFFFFFFFFFFFFFFFIIIITTTTOOOJJJHK..",
    "....KHJJJOOGGTTTIIIIIIFFFFFFFFFFFFFFFFFIIIIIITTTTTOOOOJJJHK...",
    ".....KHHJJJOOGGTTTTTTIIIIIIIIIIIIIIIIIIITTTTTTTOOOOOJJJHHK....",
    "......KHHJJJJOOGGTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOOJJJJHHK.....",
    ".......KHHHJJJJOOGGGOTTTTTTTTTTTTTTTTTTTOOOOOOOOJJJJHHHK......",
    "........KKHHJJJJJJJOGGGGOOOOOOOOOOOOOOOOOOOOJJJJJJJHHKK.......",
    "..........KHHHHJJJJJJJJOGGGGOOOOOOOOOOOOJJJJJJJJHHHHK.........",
    "...........KKHHHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHHKK..........",
    ".............KKKHHHHHJJJJJJJJJJJJJJJJJJJJJHHHHHKKK............",
    "................KKKHHHHHHHHHJJJJJJJHHHHHHHHHKKK...............",
    "...................KKKKKHHHHHHHHHHHHHHHKKKKK..................",
    "........................KKKKKKKKKKKKKKK......................."
  ] };
  const paste = { x: -30, y: -10, rows: [
    "......................KKKKKKKKKKKKKKKKK.......................",
    ".................KKKKKjjjjjjjjjjjjjjjjjKKKKK..................",
    "..............KKKjjjjjjjjjjjjjjjjjjjjjjjjjjjKKK...............",
    "...........KKKjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjKKK............",
    ".........KKjjjjjjjjjjHHHHHHHHHHHHHHHjjjjjjjjjjjjjjKK..........",
    "........KjjjjjjjHHHHHHHHHHHHHHHHHHHHHHHHHjjjjjjjjjjjK.........",
    "......KKjjjjjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjjjjjjjjjKK.......",
    ".....KjjjjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjjjjjjjjK......",
    "....KjjjjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjjjjjjjjK.....",
    "...KjjjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjjjjjjjK....",
    "..KjjjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjjjjjjjK...",
    ".KjjjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjjjjjjjK..",
    ".KjjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjjjjjjK..",
    "KjjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjjjjjjK.",
    "KjjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjjjjjjK.",
    "KjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjJJHjK.",
    "KjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJJJHHK.",
    "KjHJJJJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJJJJHHjK",
    "KjJJJJJJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjK",
    "KJJJJJJJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJJHHHHHjjK",
    "KJJJJJOOJJJJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJJJJHHHHjjK.",
    "KHJJJJJJJJJJJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJHJJJJHHjjjK..",
    ".KHHJJJJJJJJJJJJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJJJHHHHHHHHjK...",
    "..KjJJJJJJJJJJJOOOJJJHHHHHHHHHHHHHHHHHHHHHJJJHJJJHHHHHHHjjK...",
    "...KHJJJJHJJJOOJJJJJJJHHHHHHHHHHHHJJJJJJHJJJJHHHHHHHHHjjjK....",
    "....KHHHHHJJJJJJJJJJJJHJJJHHJJJJJJJJJJOOOJJJJHHHHHHjjjjjK.....",
    ".....KKjjjHJJJHJJJJJJHJJJJJJJJJjJJJJJJJJJJJJJJHHHHjjjKKK......",
    ".......KKjHHHHHHJJJHHJjJJJJJJJJJjjJJJJJJHJJJHHHjjjjjK.........",
    ".........KKjjjjjHHHHHJJjJJJJJJJHJJjjjjjHJJJHHHHjjjKK..........",
    "...........KKKjjHjjjjHJJjjjjJJHJJJHHHHHHHjjjjjjKKK............",
    "..............KKKjjjjHHHHHHHHHHHHjjjjjjjjjjjKKK...............",
    ".................KKKKKjjjjjjjjjjjjjjjjjKKKKK..................",
    "......................KKKKKKKKKKKKKKKKK......................."
  ] };
  const top = { x: -31, y: -21, rows: [
    "......................KKKKKKKKKKKKKKK..........................",
    ".................KKKKKTTTGGGGGGGGGTTTKKKKK.....................",
    "..............KKKTTGGGGGGGGGGGGGGGGGGGGGTTKKK..................",
    "............KKTTGGGGGGGGGGGGGGGGGGGGGGGGGGGTTKK................",
    "..........KKTTGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGTTKK..............",
    "........KKTTGGGGGGGGIIIIGGGGGGGGGGGGGGGGGGGGGGGTTKK............",
    ".......KTTGGGGGGGIIIIIIIGGGGGGGGGGGGGGGGGGGGGGGGGTTKK..........",
    "......KTTGGGGGGIIIIIIIIGGGGGTTTTTTTTTTTTTGGGGGGGGGTTOK.........",
    ".....KTTTGGGGGIIFFIIIIGGTTTTTTTTTTTTTTTTTTTTTGGGGGTTTOKK.......",
    "....KTTTGGGGIFFFIIIIITTTTTTTTTTTTTTTTTTTTTTTTTTTGGGTTTOJK......",
    "...KTTTTGGGIFIIIIIIGTTTTTTTTTTTTTTTTTTTTTTTTTTTTTGGTTTTOOK.....",
    "..KTTTTTGGIFIIIIIITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOJK....",
    "..KTTTTTGIFIIIIIGTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOJK...",
    ".KOTTTTTGIIIIGGGTTTTTTGGGTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOJK..",
    ".KTTTTTTGGGGGGGGTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOJK..",
    "KOTTTTIIGGGGGGGTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOTTTTOOOJK.",
    "KOTTTTIITTGGGGGTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOTTTTOOOJK.",
    "KOOTTTTGTTTTGGGTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOJTK",
    "KOOTTTTTTTTTTTGTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOJTK",
    "KOOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOJTK",
    "KTOOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOJJTK",
    "KTOOOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOOJJTK",
    "KTTOOOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOOJJTTK",
    "KTTJOOOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOOOJJJTTK",
    "KFTTOOOOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOTOOOOOOJJTTHK",
    "KHFTTJOOOOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOTOOOOOOJJJTTIHK",
    ".KFTTTJOOOOOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOTTTOOOOOOOJJJTTTHK.",
    ".KHFFTTJOOOOOOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOOOOJJJTTIIHK.",
    "..KHFFTTTJOOOOOOOTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOOOOOJJJTTTIIHK..",
    "...KHFFTTTJJOOOOOOOOOOTTTTTTTTTTTTTTTOOOOOOOOOOOOJJJJTTTIIHK...",
    "....KHIFFTTTJJJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJJTTTIIIHK....",
    ".....KHHFFFTTTTJJJJOOOOOOOOOOOOOOOOOOOOOOOJJJJJJTTTTFIIHHK.....",
    "......KHHIFFFFTTTTJJJJJJJOOOOOOOOOOOJJJJJJJJJTTTTFFIIIHHK......",
    ".......KKHHIIFFFFFTTTTTJJJJJJJJJJJJJJJJJTTTTTFFFIIIIHHKK.......",
    ".........KKHHHIIFFFFFFFFTTTTTTTTTTTTTTTFFFFFFIIIIHHHKK.........",
    "...........KKHHHIIIIFFFFFFFFFFFFFFFFFFFFFIIIIIIHHHKK...........",
    ".............KKHHHHHIIIIIIIIIIIIIIIIIIIIIIIHHHHHKK.............",
    "...............KKKKHHHHHHHHHIIIIIIIHHHHHHHHHKKKK...............",
    "...................KKKKKKHHHHHHHHHHHHHKKKKKK...................",
    ".........................KKKKKKKKKKKKK........................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 36, 1, 1);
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
    const t = frame % 56;
    const bounce=pulse(t,5,14,18,27)+.5*pulse(t,27,31,32,38);
    paint(base);
    stretch(paste,0,19,1,1+.22*bounce);
    paint(top,0,-Math.round(4*bounce));
    return canvas;
  };
})();
return dorayaki_iso;
},
function(){
const castella_iso = (() => {
  // カステラ　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2e1525", G: "#ffb82d", Y: "#ffdf59", O: "#ae4913",
    H: "#60211d", T: "#df781a", F: "#fff3bc", I: "#ffe77d",
    J: "#8c3214"
  };
  const sponge = { x: -1, y: -1, rows: [
    ".......................................K.....................",
    ".....................................KKOKK...................",
    "...................................KKOOOOOKK.................",
    ".................................KKOOOOJJOOOKK...............",
    "...............................KKOOOOJJJJJJOOOKK.............",
    ".............................KKOOOOJJJJJJJJJJOOOKK...........",
    "...........................KKOOOOJJJJJJJJJJJJJJOOOKK.........",
    ".........................KKOOOOJJJJJJJJJJJJJJJJJJOOOKK.......",
    ".......................KKOOOOJJJJJJJJJJJJJJJJJJJJJJOOOKK.....",
    ".....................KKOOOOJJJJJJJJJJJJJJJJJJJJJJJJJJOOOKK...",
    "...................KKOOOOTJJJJJJJJJJJJJJJJJJJJJJJJJJJJJOOOKK.",
    ".................KKOOOOTTJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJOOOK",
    "...............KKOOOOTTJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJOOOOHK",
    ".............KKOOOOTTJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJOOOOHHJK",
    "...........KKOOTTJTJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJOOOOHHJJHK",
    ".........KKOOTTTJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJOOOOHHJJHHTK",
    ".......KKOOITTTJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJOOOOHHJJHHGTTK",
    ".....KKOTIITTTJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJOOOOHHJJHHYGGTTK",
    "...KKOTIITTTTJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJOOOOHHJJHHYYYGGTTK",
    ".KKOTIITTTTTTTTJJJJJJJJJJJJJJJJJJOJJJJJJJOOOOHHJJHHYIYYYGGTTK",
    "KOTTTTTTTTTTTTTOOJJJJJJJJJJJJJJOOJJJJJJOOOOHHJJHHYIIYYYYGGTTK",
    "KJOOTTTTTTTTTTTTTOOJJJJJJJJJJOOJJJJJJOOOOHHJJHHYIIIYYYYGGGTTK",
    "KJJOOOTTTTTTTTTTTTTOOJJJJJJOOJJJJJJOOOOHHJJHHYIIIIYYYYYGGGTTK",
    "KJJJJOOOTTTTTTTTTTTTTOOJJOOJJJJJJOOOOHHJJHHYIIIIIYYYYTTGGGTTK",
    "KGJJJJJOOOOTTTTTTTTTTTTOOJJJJJJOOOOHHJJHHYIIIIIYYYYYYTTGGGTTK",
    "KGIFJJJJJOOOOTTTTTTTTTTTTJJJJOOOOHHJJHHGIIIIIIYYYYYYYIIGGGTTK",
    "KGIFFFJJJJJOOOOOTTTTTTTTJJJOOOOHHJJHHGIIIIIIIYYYTYYYYYYGGGTTK",
    "KGIFFFFFJJJJJOOOOOTTTTTJJOOOOHHJJHHGIIIIIIIIYYYYIYYYYYYGGGTTK",
    "KGIFFFFFFYJJJJJOOOOOTTJOOOOHHJJHHGIIIIIIIIIYYYYYYYYYYYGGGGTTK",
    "KGIFFFFFFFYYJJJJJOOOOOOOOHHJJHHGIIIIIIIIIYTTYYYYYYYYYYGGGGTTK",
    "KGIFFFFFFGFYYYJJJJJOOOOHHJJHHGIIIIIIIIITYYTTYYYYYYYYYYGGGGTTK",
    "KGIFFFFFFFFYYYYYJJJJJHHJJHHGIIIIIIFIIIYIYYIIYYYYYYYYYYGGGGTTK",
    "KGIFFGGFFFFFYYYYYYJJJJJHHGIIIIIIFFIIIYYYYYYYYYYYYYYTYGGGGGTTK",
    "KGIFFGGFFFFFFYYGYYYYJHHGIIIIIIFFIITYYYYYYYYYYYYYYYYIGGGGGGTTK",
    "KGIFFFFFFFFFFFYFYYYYFTGYIIIIFFIIIIIYYYYYYYYYYYYYYGGGGGGGGTTTK",
    "KGIFFFFFFFFFFFFYYYYYFTGYIIFFIIIIIYYYYYYYYYYYYTYGGGGGGGGTTTTTK",
    "KGIFFFFFFFFFFFFYYYYYFTGYFFIITTIYYYYYYYYYYYYYYIGGGGGGGTTTTTTOK",
    "KGIFFFFFFFFFFFFYYYYYFTGYIIIITTYYYYYYYYYYYYYGGGGGGGGTTTTTTOOJK",
    "KGIFFFFFFFFFGGFYYYYYFTGYIIIIIIYYYYYYYTTYYGGGGGGGGTTTTTTOOJJHK",
    "KGIFFFFFFFFFGGYYYYYYFTGYIIIYYYYYYYYYYTTGGGGGGGGTTTTTTOOJJHHHK",
    "KGIFFFFGFFFFFFYYYYYYFTGYIYYYYYYYYYYYYIIGGGGGGTTTTTTOOJJHHHHHK",
    "KGIFFFFFFFFFFFYYYYYYFTGYYYYYYYYTYYYYGGGGGGGTTTTTTOOJJHHHHHHK.",
    "KGIFFFFFFFFFFFYYYYYYFTGYYYYYYYYIYYGGGGGGGTTTTTTOOJJHHHHHHKK..",
    "KGIIFFFFFFFFFFYYYYYYFTGYYYYYYYYYGGGGGGGTTTTTTOOJJHHHHHHKK....",
    "KGIIIIFFFFFFFFYYYYYYFTGYYYYYYYGGGGGGGTTTTTTOOJJHHHHHHKK......",
    "KOGIIIIIFFIIIYYYYYYYFTGYYTTYGGGGGGGTTTTTTOOJJHHHHHHKK........",
    "KJOOGIIIIIIIIYYYGGYYFTGYYTTGGGGGGTTTTTTOOJJHHHHHHKK..........",
    "KJJJOOGIIIIIIYYYGGYYFTGYGIIGGGGTTTTTTOOJJHHHHHHKK............",
    "KHJJJJOOGIIIIYYYFFYYFTGGGGGGGTTTTTTOOJJHHHHHHKK..............",
    "KHHHJJJJOOGIIIIYYYYYFTGGGGGTTTTTTOOJJHHHHHHKK................",
    ".KHHHHJJJJOOGIIIIIYYFTGGGTTTTTTOOJJHHHHHHKK..................",
    "..KKHHHHJJJJOOGIIIIIFTGTTTTTTOOJJHHHHHHKK....................",
    "....KKHHHHJJJJOOGIIIFTTTTTTOOJJHHHHHHKK......................",
    "......KKHHHHJJJJOOGIFTTTTOOJJHHHHHHKK........................",
    "........KKHHHHJJJJOOGTTOOJJHHHHHHKK..........................",
    "..........KKHHHHJJJJOOOJJHHHHHHKK............................",
    "............KKHHHHJJJOJHHHHHHKK..............................",
    "..............KKHHHHJHHHHHHKK................................",
    "................KKHHHHHHHKK..................................",
    "..................KKHHHKK....................................",
    "....................KKK......................................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 12, 1, 1);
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
    const t = frame % 56;
    const squash=pulse(t,6,14,16,23)-.4*pulse(t,22,26,27,34)+.2*pulse(t,32,37,38,44);
    stretch(sponge,20,53,1+.057*squash,1-.135*squash);
    return canvas;
  };
})();
return castella_iso;
},
function(){
const baumkuchen_iso = (() => {
  // バウムクーヘン　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 77;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2e1525", G: "#ffbd52", Y: "#ffeb72", O: "#cb6019",
    H: "#732620", T: "#eb8427", F: "#fff3bc", I: "#ffe391",
    J: "#9d391a"
  };
  const loaf = { x: -30, y: -1, rows: [
    ".KKKKKKKKKKKKKKKKKK.......................KKKKKKKKKKKKKKKKKK.",
    "KOOOOOOOOOOOOOOOOOOK.....................KOOOJJJJJJJJJJJHHHHK",
    "KOOOOOOOOOOOOOOOOOOK.....................KOOOJJJJJJJJJJJHHHHK",
    "KOOOOOOOOOOOOOOOOOOK.....................KOOOJJJJJJJJJJJHHHHK",
    "KOOOOOOOOOOOOOOOOOOK.....................KOOOJJJJJJJJJJJHHHHK",
    "KOOOOOOOOOOOOOOOOOOK.....................KOOOJJJJJJJJJJJHHHHK",
    "KOOOOOOOOOOOOOOOOOOK.....................KOOOJJJJJJJJJJJHHHHK",
    "KOOOOOOOOOOOOOOOOOOOK...................KOOOOJJJJJJJJJJJHHHHK",
    "KOOOOTOOOOOOOOOOOOOOK...................KOOOOJJJJJJJJJJJHHHHK",
    "KOOOOTTOOOOOOOOOOOOOOK.................KOOOOOJJJJJJJJJJJHHHHK",
    "KOOOOTTTOOOOOOOOOOOOOOK...............KOOOOOOJJJJJJJJJJJHHHHK",
    "KOOOOTTTTOOOOOOOOOOOOOOKK...........KKOOOOOOOJJJJJJJJJJJHHHHK",
    "KOOOOOTITTOOOOOOOOOOOOOOOKKK.....KKKOOOOOOOOOJJJJJJJJJJJHHHHK",
    "KOOOOOTITTTOOOOOOOOOOOOOOOOOKKKKKOOOOOOOOOOOOJJJJJJJJJJJHHHHK",
    "KOOOOOTITTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJJJJJJJJHHHHK",
    "KOOOOOTITTTOOOGOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJJJJJJJJHHHHK",
    "KOOOOOTTITTOOOGOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJJJJJJJJHHHHK",
    "KOOOOOTTITTOOOGOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJJJJJJJJHHHHK",
    "KJOOOOOTITTTOOGOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJJJJJJJJHHHHK",
    "KJOOOOOTITTTOOGOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJJJJJJJJHHHHK",
    "KJOOOOOTITTTOOGOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJJJJJJJJHHHHK",
    "KJOOOOOTITTTOOGOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJJJJJJJJHHHHK",
    ".KJOOOOTITTTOOGOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJJJJJJHHHHHK.",
    ".KJJOOOTTITTOOGOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJJJJJJHHHHHK.",
    ".KJJOOOOTITTOOGOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJJJJHHHHHHK.",
    "..KJJOOOTITTOOGOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJJJJJHHHHHHK..",
    "...KJJOOTITTTOGOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJJJJJHHHHHK...",
    "....KJOOTTTTTOOGOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJJJJJHHHHHK....",
    ".....KJOOTTTTOOGOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJJJJHHHHHHK.....",
    "......KJJOTTTOOGOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJJJHHHHHHK......",
    ".......KKJJJTOOOGOOOOOOOOOOOOOOOOOOOOJJJJJJJJJJHHHHHKK.......",
    ".........KKJJJOOGOOOOOOOOOOOOOOOOOOOJJJJJJJJJJHHHHKK.........",
    "...........KKJJOOOOOOOOOOOOOOOOOOOOJJJJJJJJJJHHHKK...........",
    ".............KKJJJOOOOOJJOOOOOOOOJJJJJJJJJJJHHKK.............",
    "...............KKKKJJJJJJJJJOOOJJJJJJJJJJJKKKK...............",
    "...................KKKKKKJJJJJJJJJJJKKKKKK...................",
    ".........................KKKKKKKKKKK........................."
  ] };
  const rings = { x: -30, y: -17, rows: [
    "......................KKKKKKKKKKKKKKKKK......................",
    "..................KKKKJJJJJJJJJJJJJJJJJKKKK..................",
    "...............KKKJJJJJJIIIIIIIIIIIIIJJJJJJKKK...............",
    "............KKKJJJJIIIIIIOOOOOOOOOOOIIIIIIJJJJKKK............",
    "..........KKJJJIIIIOOOOOGGGGGGGGGGGGGOOOOOIIIIJJJKK..........",
    "........KKJJJIIIOOOGGGGYYYYYYYYYYYYYYYGGGGOOOIIIJJJKK........",
    ".......KJJJIIIOOGGGYYYYJJJJJJIIIJJJJJJYYYYGGGOOIIIJJJK.......",
    "......KJJIIIFOGGYYYJJJIIIIIIOOOOOIIIIIIJJJYYYGGOOIIIJJK......",
    ".....KJJIIFFGGYYJJJIIIOOOOOOGGGGGOOOOOOIIIJJJYYGGOOIIJJK.....",
    "....KJJIFFOGYYJJIIIOOOGGGGIIIIIIIIIGGGGOOOIIIJJYYGOOIIJJK....",
    "...KJJIFOGGYYJJIIOOOGGIIIIJJJJJJJJJIIIIGGOOOIIJJYYGGOOIJJK...",
    "..KJJIFOGGYJJIIIOOGGIIIJJJJJJJOJJJJJJJIIIGGOOIIIJJYGGOIIJJK..",
    ".KJJIIOGGYJJIIOOOGIIIJJJOOOOOOOOOOOOOJJJIIIGOOOIIJJYGGOIIJJK.",
    ".KJJIOOGYYJIIIOOGIIJJJTTTOOOOOOOOOOOOOOJJJIIGOOIIIJYYGOOIJJK.",
    ".KJIIOGGYJJIIOOGIIJJTTTTTOOOOOOOOOOOOOOOOJJIIGOOIIJJYGGOIIJK.",
    "KJJIOOGGYJIIOOGGIIJTTTTTTOOHHHHHHHOOOOOOOOJIIGGOOIIJYGGOOIJJK",
    "KJJIOOGYJJIIOOGGIJJTTTTTHHKKKKKKKKKHHOOOOOJJIGGOOIIJJYGOOIJJK",
    "KJJIOOGYJJIIOOGIIJOTTTHKKK.........KKKHOOOOJIIGOOIIJJYGOOIJJK",
    "KJJIOOGYJJIIOOGGIJOOTHK...............KHOOOJIGGOOIIJJYGOOIJJK",
    "KJJIOOGGYJIIOOGGIIOOHK.................KHOOIIGGOOIIJYGGOOIJJK",
    "KHJIIOGGYJJIIOOGIIJOHK.................KHOJIIGOOIIJJYGGOIIJHK",
    "KHJJIOOGYYJIIIOOGIIOHK.................KHOIIGOOIIIJYYGOOIJJHK",
    ".KJJIIOGGYJJFIOOOGIIOHK...............KHOIIGOOOIIJJYGGOIIJJK.",
    ".KHJJIIOGGYJJFFIOOGGIIHKKK.........KKKHIIGGOOIIIJJYGGOIIJJHK.",
    "..KHJJIOOGGYYJJFFOOOGGIIHHKKKKKKKKKHHIIGGOOOIIJJYYYGOOIJJHK..",
    "...KHJJIIOOGYYJJIFFFOOGGGGIHHHHHHHIGGGGOOOIIIJJYYYOOIIJJHK...",
    "....KHJJIIOOGGYYJJJIFFFOOOOOGGGGGOOOOOOIIIJJJYYYYOOIIJJHK....",
    ".....KHJJIIIOOGGYYYJJJIIIIIIOOOOOIIIIIIJJJYYYYYOOIIIJJHK.....",
    "......KHJJJIIIOOGGGYYYYJJJJJJIIIJJJJJJYYYYYYGOOIIIJJJHK......",
    ".......KHHJJJIIIOOOGGGGYYYYYYYYYYYYYYYGGGGOOOIIIJJJHHK.......",
    "........KKHHJJJIIIIOOOOOGGGGGGGGGGGGGOOOOOIIIIJJJHHKK........",
    "..........KKHHHJJJJIIIIIIOOOOOOOOOOOIIIIIIJJJJHHHKK..........",
    "............KKHHHHJJJJJJIIIIIIIIIIIIIJJJJJJHHHHKK............",
    "..............KKKHHHHHJJJJJJJJJJJJJJJJJHHHHHKKK..............",
    ".................KKKKKHHHHHHHHHHHHHHHHHKKKKK.................",
    "......................KKKKKKKKKKKKKKKKK......................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 38, y + 30, 1, 1);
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
    const tilt=Math.sin(t*Math.PI/30),sy=1+tilt*.115;
    paint(loaf);
    stretch(rings,0,6,1,sy);
    const x=-18+Math.round(3*tilt),y=6+Math.round(-16*sy);
    line("F",x,y,x+3,y);
    line("Y",x+1,y-1,x+3,y-1);
    return canvas;
  };
})();
return baumkuchen_iso;
}
]);
