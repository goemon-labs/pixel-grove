window.pixelBatch("1741-iso",[
function(){
const iceberg_iso = (() => {
  // 氷山　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", W: "#ffffff", b: "#215ac2", a: "#1e307d",
    c: "#278ced", X: "#1adac3", d: "#5bcbfd", n: "#b2f8ff"
  };
  const ice = { x: -31, y: -30, rows: [
    "......................KKKKKK...................................",
    ".....................KWWWWWWKK.................................",
    "....................KWWnnWWWWWKK...............................",
    "...................KWWWWWnnnWWWWKK.............................",
    ".................KKWWWWWWWWnnnnWWWKK...........................",
    "................KWWWWWWWWWWWWnnnnWWWK..........................",
    "...............KWWWWWWWWWWWWWWnnnnnWK..........................",
    "..............KWWWWWWWWWWWWWWnnnnnWWK..........................",
    ".............KWWWWWWWWWWWWWWWnnnWWWWbK.........................",
    ".............KWWWWWWWWWWWWWWnnnWWWWbbK.........................",
    ".............KWWWWWWWWWWWWWWnWWWWWcbbK.........................",
    ".............KWWWWWWWWWWWWWWWWWWWccbbbK........................",
    ".............KWWWWWWWWWWWWWWWWWWccbbbbK........................",
    ".............KWWWWWWWWWWWWWWWWWdccbbbbbK.......................",
    "............KdWWWWWWWWWWWWWWWWddccbbbbbK.....KKKKK.............",
    "............KnWWWnnWWWWWWWWWWWddccbbbbbK....KWWWWWK............",
    "............KnnnnnnnWWWWWWWWWWddcbbbbbbbK..KWWWnWWWK...........",
    "............KnnnnnnnnnWWWWWWWWddcbbbbbbbK.KWWWWnnnWWKK.........",
    "............KnnnWnnnnnnnccWWWWddcbbbbbbbbKWWWWnnnnnWWWK........",
    "...........KcnnnWnnnnnnnccWWWdddcbbbbbbbbWWWWWnnnnnnnWWK.......",
    "...........KnnnWnnnnnnnnccWWWdddcbbbbbbbbWWWWWnnnnnnnnWWK......",
    "...........KnnnWnnnnnnnnccWWWdddcbbbbbbbWWWWWnnnnnnWWWWWK......",
    "..........KWnnnWnnnnnnnnccWWWdddcbbbbbbWWWWWWnnWWWWWWWWWK......",
    ".........KWnWWWnnnnnnnncccWWWdddcbbbbbWWWWWWnnWWWdWWWWWaK......",
    "........KWWnnnWWnnnnnnncccdWWdndcbbbbWWWWWWWnWWWddbbWWWbK......",
    "......KKWWnnnnnnWWnnnnncccdWddnddcbbbWWWWWWWWWddddbbbbWbaK.....",
    ".....KWWWWnnnnnnnWnnnnncccdWddnddcbbbbWWWWWWWndddbbbbbbbaK.....",
    "....KWWWWWnnnnnnWWWnnndcccdWddnddcbbbbWWWWWWnndddbbbbbbbcaK....",
    "...KWWWWWnnnnnnWWWWnnndccdddddnddcbbbbcWWWnnnndddbbbbbbbcaK....",
    "..KWWWWWWnnnnnnWWWWnnndccdddddnddcbbbbdWnnnnnddddbbbbbbbcbaK...",
    "..KWWWWWWnnnnnWWWWndnddccdddddndddbbbbdnnnnnnddddbbbbbbccnaK...",
    ".KWWWWWWnnnnnWWWWcddnddccdddddndddbbbcdnnnnnndddbbbbbccnWWnK...",
    ".KWWWWWWnnnWWWWWccddnddccdddddndddbbbcdnnnnnndddbbbbcWWWnnnaK..",
    ".KWWWWWWWdWWWWcccddddddccdddddndddbbbddnnnnnddddbbbnWnnnnnnnK..",
    "KWWWWWWWddddWccccdddddcccddddddnddcbcddnnnnnddddbbbnWnnnnnnnaK.",
    "KWWWWWWdddddcccccdddddcccddddddnddcccddnnnnnddddbbnWnnnnncccbK.",
    "KWWWWdddddddcccccdddddcccddddddnddcccddnnnnnddddbbWnnncccccccK.",
    "KdWWddddddddcccccdddddcccddddddndcccdddnnnnddddbbcnnnccccccccK.",
    "KcWddddddddccccccdddddcccddddddddcccdddnnnnddddbbnnncccccccccK.",
    "KadddddddddccccccdddddcccddddddddcccdddnnndddddbbnnncccccccccK.",
    "KadddddddddcccccccddddcccddddddddcccdddnnndddddbcnnccccccccccaK",
    ".KcdddddddccccccccddddcccddddddddccddddnnddddddbnncccccccccccaK",
    ".KcdddddddccccccccdddddcccdddddddccddddnddddddbbnccccccccccccaK",
    ".KbbddddddccccccccdddddcccdddddddcccddddddddddbccccccccncccbbaK",
    ".KbXXbdddcccccccccddddddccdddddddcccccddddddddbccccccnnbbbbaaaK",
    ".KaabXXbdcccccccccddddddccdddddddccccccddddddccccccnnbbbaaaaKK.",
    ".KaaaabXXbccccccccdcdddddcddddddbccccccccddcccccnnnbbaaaaaKK...",
    "..KaaaaaaXXbcccccddddddddcddddddbcccccccccccnnnnbbaaaaaaKK.....",
    "...KKaaaaaaXXXcccccdddddddddddddbcccccccccnncbbaaaaaaKKK.......",
    ".....KKaaaaaabXXXccccdddddcdddddbbcccbcccbbbbaaaaaaKK..........",
    ".......KKaaaaaaacXXXXccdddddddddbbccbbbbbbbaaaaaaKK............",
    ".........KKaaaaaaabbcXXXcddddddbbbcbbbbbbaaaaaKKK..............",
    "...........KKaaaaaaaabbbXXcddcbbbbbbbddaaaaaKK.................",
    ".............KKaaaaaaaaabbXXccbbbbbddaaaaKKK...................",
    "...............KKKaaaaaaaaaddbbbbddaaaaKK......................",
    "..................KKKaaaaaaaaddddaaaKKK........................",
    ".....................KKKKaaaaaaaaKKK...........................",
    ".........................KKKaaaKK..............................",
    "............................KKK................................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 40, 1, 1);
  }
  function span(x,y,len,c) {
    for(let i=0;i<len;i++)dot(x+i,y,c);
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
    const bob=Math.round(1.4*Math.sin(t*Math.PI/30));
    paint(ice,0,bob);
    for(let i=0;i<5;i++){
      const phase=(t*2+i*13)%30;
      const x=-28+i*11+Math.round(phase/6);
      const y=[16,20,24,22,17][i]+Math.round(bob/2);
      const w=2+Math.round(Math.sin(phase*Math.PI/30)*5);
      span(x-1,y+1,w+2,"c");
      span(x,y,w,"n");
      if(phase<20)span(x,y-1,Math.ceil(w/2),"W");
    }
    return canvas;
  };
})();
return iceberg_iso;
},
function(){
const marsh_iso = (() => {
  // 沼　66コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", H: "#644027", V: "#233328", N: "#63722d",
    U: "#89a431", L: "#c9d94a", Z: "#506637", X: "#91b86d",
    F: "#fff2cf", j: "#512535", Q: "#34432f"
  };
  const bank = { x: -31, y: -21, rows: [
    "........K......................................................",
    ".......KZK.....................................................",
    ".......KZZK......................KKK...........................",
    ".......KUZZK...................KKNNNKKKKK......................",
    ".......KLZZK.................KKNNNNNNNNNNKKK...................",
    ".......KLUZZK...K..........KKNNNNNNNUUUNNNNNK..................",
    ".K.....KLUZZK..KZK....KKKKKNNNNNNNUUUUUUUUUNNKK................",
    "KZK...KZULUZK.KZZKKKKKNNNNNNNNNNUUUUUUUUUUUUUUNKKK.............",
    "KZUK..KZULUZZKZUKNNNNNNNNNUUUUUUUUUUUUUUUUUUUUUUNNKKKK.........",
    ".KUUKKKZULUUZKUUNNNNUUUUUUUUUUUVVVVVVUUUUUUUUUUUUUNNNNK........",
    ".KULZZKUULUUZZUZNNNUUUUUUVVVVVVVVVVVVVVVVVVUUUUUUUUUNNNK.......",
    ".KUULZZUULUUZULZNNUUUVVVVVVVVVVVVQQQQQVVVVVVVVVUUUUUUNNNK......",
    "..KUULZUULUUULUNNZZZVVVVVVVVQQQQQQQQQQQQQQQVVVVVVUUUUUNNK......",
    "..KUULUUULUUULUZZUZVVVVVVQQQQQQQQQQQQQQQQQQQQQVVVVVUUUNNNK.....",
    "..KUUULUULUULUZUUZVVVVVQZZZZZZZZZZZXXXZQQQQQQQQQVVVVVUUNNNKK...",
    "..KUUUUUUUUULUUUZZVZZZZZZZNNNNNNNZZZZZXXXXZZQQQQQQVVVVVUNNNNKK.",
    "...KUUUUUUULUUUZZZZZZZZZZZZZZZZZZZZZZZZZZZXXZZZQQQQQVVVVVNNNNNK",
    "...KZZUUUUUUUUZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZXXZZZQQQQQVVVNNNNNK",
    "..KNNZZZUUUZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZQQQQQVVVNNNNK",
    ".KNNNUVZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZQQQQVVVNNNNK",
    "KNNNVVVVVVVZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZQQQQVVNNNjK",
    "KNNNVVVVVQQZZXXXXXXXXXZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZQQQQVVVNNjK",
    "KNNNVVVQQQXXXZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZQQQVVVVNNjK",
    "KNUNNVQQQQQQZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZUZZQVVVVNNNjK",
    "KHNUNVVQQQQQQZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZUZZVVVZNNNjjK",
    "KHNNUVVVVQQQQZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZUZZZZLUZZZZZNNjjK.",
    "KjNNUNVVVVQQQZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZUUQQZLUUZUUNjjjjK.",
    "KjNNNUUNVVVVQQQZZZZZZZZZZZZZZZZZZZZZZZZZZZZZQULZQULUUZUZNNjjjK.",
    "KjHNNNNUUNVVVQQQQQQQZZZZZZZZZZZZZZZZZZZQQLQQQUULZULUULUZZZZjjK.",
    ".KHHHNNNNNNVVQQQQQQQQQQQQQQQQQQQQQQQQQQLLQQQQVULUULUULUZUZNjK..",
    ".KjHHHHNNNNVVVQQQQQQQQQQQQQQQQQQQQQQLLLQQQQQVVUULULUUUZUZNNK...",
    ".KjjjHHHNNNNVVQQQQQQQQQQQQQQQQQQQLLLQQQQQQVVVVUUUUUULUUZZNNNK..",
    ".KjjjjjHNNNNVVVVVVVVVVVVVVQQQQQQQQQQQQQQVVVNNNNZUUUUUUZZNNjjK..",
    "..KjjjjNNUUNVVVVVVUUUUUVVVVVQQQQQQQQQQNNNNNNNNUZZZUUZZZNjjjjK..",
    "...KKjjNNNNUUUUUUUNNNNNUUVVVVVQQQQQQNNNNNNNNUUNNNZZZZjjjjjjjK..",
    ".....KKHNNNNNNNNNNNNNNNNNUUVVVVVQQVNNNNNNZUUNNjjjjjjjjjjjjjjK..",
    "......KHHHNNNNNNNNNNNNNNNNNUUUVVVVNNNNNZZNNNjjjjjjjjjjjjjjjjK..",
    "......KjHHHHNNNNNNNNNNNNNNNNNNUUUNNZZZZNNNNHjjjjjjjjjjjjjjKK...",
    "......KjjjHHHHHHHHHHHHHHNNNNNNNZZZZNNNNNNHHHjjjjjjjjjjjjKK.....",
    "......KjjjjjHHHHHHHHHHHjHHNNNNNNNNNNNNNHHHHjjjjjjjjjjKKK.......",
    ".......KjjjjjjjjjjjjjjjHHHHHHNNNNNNNHHHHHjjjjjKKKKKKK..........",
    "........KKjjjjjjjjjjjjjjjjHHjHHHHHHHHHHjjjjjKK.................",
    "..........KKjjjjjjKKKKKKjjjjjjjHHHHHjjjjjjjK...................",
    "............KKKKKK......KKjjjjjjjjjjjjjjjKK....................",
    "..........................KKKjjjjjjjjjjKK......................",
    ".............................KKjjjjjKKK........................",
    "...............................KKKKK..........................."
  ] };
  const bubble = { x: -8, y: -7, rows: [
    "......VVVVV......",
    "....VVXXNNNVV....",
    "...VXXFFXXXNZV...",
    "..VXXFLXXXXNZZV..",
    ".VNXFXXXXNNNZZQV.",
    ".VNXXXXXNNNNZZQV.",
    ".VNNNNNNNNNZZUVV.",
    "VVZNNNNNNNZZQUVVV",
    "VVZZNNNZZZZQUVVVV",
    "VVVQZZZZZQQQVVVVV",
    ".VVVQQQQQQVVVVVV.",
    "..VVVVVVVVVVVVV..",
    "....VVVVVVVVV...."
  ] };
  const ringlet = { x: -9, y: -4, rows: [
    ".....XXXLLXXUU.....",
    "...LLLLXUUUXXLXX...",
    ".XLLL..........UXU.",
    "UL...............XN",
    "XX...............UN",
    "UL...............UZ",
    ".ULU...........NUN.",
    "...UXXUUNNNNXXXN...",
    ".....NNUUXXXNZ....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 37, 1, 1);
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
    const t = frame % 66;
    paint(bank);
    for(const [x,y,lag,size] of [[1,0,0,1.2],[-12,4,43,.62],[12,-2,13,.66]]){
      const cycle=(t+lag)%66;
      if(cycle<22){
        const r=size*pulse(cycle,-1,15,19,22);
        stretch(bubble,0,3,r,r,x,y-3);
      }else if(cycle<35){
        const r=size*(cycle-18)/12;
        stretch(ringlet,0,0,r,r*.87,x,y);
      }
    }
    return canvas;
  };
})();
return marsh_iso;
},
function(){
const dirtpath_iso = (() => {
  // 土の道　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", O: "#ca7736", H: "#783b28", V: "#124135",
    N: "#167341", U: "#57b238", L: "#b1e44a", T: "#e6994d",
    I: "#ffbd65", J: "#a64e29"
  };
  const road = { x: -30, y: -25, rows: [
    "..................................................KK..........",
    "................................................KKJJKK........",
    "..............................................KKJJOJJJK.......",
    "...........................................KKKJJOIITOJJKK.....",
    ".........................................KKJJJOOTTJJTTOJJK....",
    ".......................................KKJJJOOTTTTTTTTTTOJKK..",
    ".....................................KKJJJOOTTTTTTTTTTTTTOOJK.",
    "............................KKKKK..KKJJJOOTTTTTIITTTTTTTOOOOJK",
    ".........................KKKNNNNNKKJJJOOTTTTTIITTTTTTTOOOOOJJK",
    "........................KNNNNNNNNNNNOOTTTTTIITTTTTTTOOOOOJJJJK",
    ".......................KNNNNNNNNNNNNNTTTTIITITTTTTOOOOOOJJJJJK",
    ".......................KNNNUUNNNNUUNNTTITTTTTJTTOOOOOOOJJJJJHK",
    ".......................KNNNNNUUUUNNNNIITTTTTTTOOOJJOOJJJJJJJHK",
    ".......................KVNNNNNNNNNNNVTTTTTTTOOJJJOOJJJJJJJJHHK",
    ".......................KJVVVNNNNNVVVTTTTTTOOJJOOOJJJJJJJJJHHK.",
    "......................KJJJOVVVVVVVITIITTOOOJOOOJJJJJJJJJHHHHK.",
    ".....................KJJJOTTTIIIITTTTJJOJOOOOJJJJJJJJJHHHHHK..",
    "....................KJJOOTTTIIIITTTTTOOJOOOJJJJJJJJJHHHHHHK...",
    "...................KJJOTTTTIIIIITTTTOOJOOJJJJJJJJJHHHHHHKK....",
    "..................KJJOTTTTIIIIITTTTTOJJTJJJJJJJJHHHHHHKK......",
    "............KKKKKKJOOTTTTIIIIITTTTTOJTTJTTJJJJHHHHHHKK........",
    ".........KKKNNNNNJOOOTTTIIIIIITTTTOJOJJJJJJJHHHHHHKK..........",
    "........KNNNNNNNNNNNTIIIIIIIITTTTOJOOJJJJJJHHHHHKK............",
    ".......KNNNNNNNNNNNNNTJJJIIIITTTTOJOOOJJJJHHHHKK..............",
    ".......KNNNUUNNNNUUNNTIIIIIITTTTOJOOOJJJJHHHKK................",
    ".......KNNNNNUUUUNNNNTIIIIIITTTTOJOOOJJJHHHK..................",
    ".......KVNNNNNNNNNNNVIIIIIITTTTTOJOOJJJJHHK...................",
    "........KVVVNNNNNVVVTIIIIIJJTTTTJOOOJJJHHK....................",
    ".......KKKKVVVVVVVTTIIIIIITTTTTTJOOOOJJHK.....................",
    ".....KKOOOKKJOOOTTTTIIIIIITTTTTOOOOOOJJHK.....................",
    "....KOOOIIIOOOOTTTTIIIIIITTTTTTOOOOOOOJKK.....................",
    "...KHOIIOOOOHOTTTTTIIIIIITTTTTTOOOOONNNNNKKK..................",
    "...KHOOOOOOOHTTTTTIIIIIITTTTTTTOONNNNNNNNNNNK.................",
    "...KHHHOOOHHHTTTTTIJJIIITTTTTTTTNNNNNNNNNNNNNK................",
    "....KHHHHHHHTTTTTIIIIIITTTTTTTTTNNNUUNNNNUUNNK................",
    ".....KJOOOOTTTTTIIIIIIITTTTTTTTTNNNNNUUUUNNNNK................",
    "....KJONNNNNTTTIIIIIIITTTTITTTTTVNNNNNNNNNNNVK................",
    "...KNNNNNNNNNNNIIIIIITTTTTTITTTTTVVVNNNNNVVVK.................",
    "..KNNNNNNNNNNNNNIJIITTTTTTTIITTTTTTVVVVVVVKK..................",
    "..KNNNUUNNNNUUNNIITTTTTTTTTTJJTTTTTOOOOOOJK...................",
    ".KJNNNNNUUUUNNNNITTTTTTTTTTTITTTTTTOOOOOOJK...................",
    ".KOVNNNNNNNNNNNVTTTTTTTTTTIITTTTTTTOOOOJJHK...................",
    "KOOOVVVNNNNNVVVTTTTTTTTTIITTTTTTTTOOOJJJJHK...................",
    "KJJOOTVVVVVVVTTTTTTTTTTIIJJTTTTTOOOJJJJHJHK...................",
    "KJJHJOOTTTTTTTTTIIIIIIITTTTTTTOTOJJJJHHJHK....................",
    "KHJJHHJOOTTTTTTTTJJJTTTTTTTTOTTJJJJHHJJJHK....................",
    "KHHHJJHHJTOTTTTTTTTTTTTTTTOTTJJJJHHJJJJHHK....................",
    "KHHHHHJJHJTTOTTTTTTTTTTTOTTJJJJHHJJJJHHHK.....................",
    ".KHHHHHJJHHJTTOTTTTTTTOTTJJJJHHJJJJHHHHHK.....................",
    "..KKHHHHHJJHHJTTTTTTTTOJJJJHHJJJJHHHHHHK......................",
    "....KKHHHHHJJHHJJJJJJJJJJHHJJJJHHHHHHKK.......................",
    "......KHHHHHJJJHHHHHHHHHHJJJJHHHHHHKK.........................",
    ".......KKHHHHHJJJJJJJJJJJJJHHHHHHKK...........................",
    ".........KKHHHHHJJJJJJJJJHHHHHHKK.............................",
    "...........KHHHHHHHHHHHHHHHHHKK...............................",
    "............KKHHHHHHHHHHHHHKK.................................",
    "..............KKHHHHHHHHHKK...................................",
    "................KKKKKKKKK....................................."
  ] };
  const grass = { x: -9, y: -12, rows: [
    "......V............",
    "......VL...........",
    "......VLVV.....V...",
    "......VULVV...VU...",
    "VV....VULVV..VUUV..",
    "VUVV...UULVV.VLUV..",
    ".UUVVV.UULVVVLUVV..",
    ".VUUVVVUULUVVLUV...",
    "..ULUUVUULUVLUUV.VV",
    "..VULUUUULUULUUVVU.",
    "..VUULLUUUULUUVUUV.",
    "...VUUULUUUUUUUUV..",
    "...VVVUUUUUUUUUVV..",
    ".....VVVUUUUVVVV...",
    "........VVVVV......"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 38, y + 35, 1, 1);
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
    paint(road);
    for(const [x,y,wait] of [[0,-14,0],[-16,-1,6],[8,9,13],[-21,14,18]]){
      const gust=pulse(t-wait,0,9,12,26)-.33*pulse(t-wait,24,28,29,35);
      drape(grass,(i,j)=>{
        const height=y<-5?.62:x<-18?.71:.88;
        const h=Math.round(j*height);
        const u=i*(y<-5?.6:.85);
        return [x+Math.round(x>=0?-u:u)+Math.round(-h*.3*gust),y+h];
      });
    }
    return canvas;
  };
})();
return dirtpath_iso;
},
function(){
const quicksand_iso = (() => {
  // 流砂　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", Y: "#ffe673", O: "#db7121", H: "#783b28",
    T: "#ffa134", I: "#ffcd64", J: "#af481c", j: "#512535"
  };
  const sand = { x: -32, y: -21, rows: [
    "...............................KKKKKK............................",
    ".........................KKKKKKJJJJJJKK..........................",
    "........................KJJTTTJJJJJJJJJKK........................",
    "...................KKKKKYYYYYYYYYYYIIJJJJKKK.....................",
    "................KKKYYYYYYYYYYYYYYYYYYYYYIIIJKKKK.................",
    "...........KKKKKYYYYYYYYYYYYYYYYYYYYYYYYYYYIIIIJKKKK.............",
    "..........KJJJYYYYYYYYYYYYYOOOOOOOOOOOYYYYYYYIIIIJJJKKK..........",
    "..........KJYYYYYYYYYYOOOOOOOOOOOOOOOOOOOOOYYYYIIIIJJJJK.........",
    ".........KYYYYYYYYYOOOOOOOOOOOOOOOOOOOOOOOOOOOOYYIIIIOJJK........",
    "........KYYYYYYYYOOOOOOOOTTTTTTTTTTTTTTTOOOOOOOOOOIIIIOJK........",
    ".......KYYYYYYYOOOOOOTTTTJJJJJJJJJJJJJJJTTTTOOOOOOOOIIIIJK.......",
    "......KYYYYYYOOOOOOTTTJJJJJJOOOOOOOOOOOJJJJTTTOOOOOOOIIIIK.......",
    ".....KYYYYYYOOOOTTTJJJJJOOOOOOOOOOOOOOOOOOOJJJTTTOOOOOIIIIKK.....",
    "....KJYYYYYOOOOTTTJJJOOOOOOTHHHHHHHHHTOOOOOOOOJTTTOOOOOIIIOJKK...",
    "...KJYJJYYOOOTTTJJJOOOOOHHHHHHHHHHHHHHHHHOOOOOOOJTTTOOOIIIIOJJK..",
    "...KOIYYYYOOTTTJJJOOOTHHHHHJJJJJJJJJJJHHHHHTOOOOOJTTTOOIIIIIOJJK.",
    "..KJYIYYYOOTTTJJJOOTTHHHJJJJJJJJJJJJJJJJJHHHTTOOOOJTTTOOIIIITOJK.",
    "..KOYIYYYOOTTJJJOOTHHHJJJJJOOOOOOOOOOOJJJJJHHHTOOOOJTTOOIIIIIOJK.",
    "..KOYIYYOOTTTJJOOTHHHJJJJOOOHHHHHHHHHOOOJJJJHHHTOOOOTTTOOIIIITJK.",
    "..KOIYYYOOTTTJOOTTHJJJJOOOHHHHHHHHHHHHHOOOJJJJHTTOOOOTTOOIIIITJK.",
    ".KJOIYYYOTTTJJOOTHHJJJOOHHHHHjjjjjjjHHHHHOOJJJHHTOOOOTTTOIIIIOOJK",
    ".KOTIYYYOTTTJJOTTHJJJOOHHHHjjjjjjjjjjjHHHHOOJJJHTTOOOTTTOIIIIOOJK",
    ".KOTIYYYOTTTJJOTTHJJJOHHHHjjjjjjjjjjjjjHHHHOJJJHHTOOOTTTOIIIIOOJK",
    ".KOOIIYYYTTTTJOTTHJJOOHHHjjjjjjKKKjjjjjjHHHOOJJHTTOOOTTTIIIIIOOJK",
    "KOOOTIIYYTTTTJOTTHJJOOHHjjjjKKKKKKKKKjjjjHHOOJHHTTOOOTTTIIIIOOOJK",
    "KOOOTIIYYYTTTJOTTTJJOOHHjjjKKKKKKKKKKKjjjHHOHHJTTTOOOTTIIIIIOOJK.",
    "KOOOOTIIYYTTTTJOTTHJJOHHjjjKKKKKKKKKKKjjjHHHJJHTTOOOTTTIIIIOOJK..",
    "KOOOOTTIIYYTTTTJTTTJJOOHHjjKKKKKKKKKKKjjHHOOJJTTTOOTTTIIIIOJKK...",
    "KJOOTOTIIIJTTTTTJTJTTJOOHHjjKKKKKKKKKjjHHOOJTTTTOOTTTTIIIIOJK....",
    "KJOOOTTTIIIJJTTTTTTJJTJOOOHjjjjKKKjjjjHOOOJTTTTOOTTTTIIIIOOJK....",
    "KJOOOOOTTIIIIJJTTTTTTJJTJOOOHjjjjjjjHOOOJTTTTTOOTTTTIIIIIOJJK....",
    "KJJJJOOOTTTIIIIJJTTTTTTJJJJOOOOOOOOOOOTTTTTTOOTTTTIIIIOOOOJJK....",
    "KJJJJJJJJOTTTIIITJJJTTTTTTTJJJJTTTTTTTTTTOOTTTTTTIIIIOOOOOJJK....",
    ".KKKKJJJJOOOTTTTIIITJJJTTTTTTTTTTTTTTTOTTTTTTTIIIIIOOOOJJJJJK....",
    ".....KKKKJOOOTTIIIIIITTJJJJJJJTTTTTTTTTTTTIIIIIIIOJJJJJJJJKK.....",
    "........KJOOOOTTIIIYYYIIIIIITTTTTTTTTIIIIIIIIIIJJJJJJJKKKK.......",
    ".........KJOOOOOTTIIIIYYYYIIIIIIIYYYYYIIIIIIOJJJJJKKKK...........",
    ".........KJJJOOOOOTTIIIIIIYYYYYYYIIIIIITTTOJJJJJKK...............",
    "..........KKJJJJJOOOOOTTTIIIIIIIIOOOOOOOOJJJJJKK.................",
    "............KKKKJJJJOOOOOOOOOOOOOOOOOOOJJJJJJK...................",
    "................KKKKJJOOOOOOOOOOOOOOOJJJJJJKK....................",
    "....................KKJJOOOOOOOOOJJJJJJKKKK......................",
    "......................KKJJOOOJJJJKKKKKK..........................",
    "........................KJJJJJJKK................................",
    ".........................KKJJKK..................................",
    "...........................KK...................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 39, 1, 1);
  }
  function span(x,y,len,c) {
    for(let i=0;i<len;i++)dot(x+i,y,c);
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
    paint(sand);
    for(let i=0;i<19;i++){
      const ft=(t+i*11)%36;
      const u=ft/36,a=i*2.4+.52*u;
      const r=24-u*19;
      const x=Math.round(Math.cos(a)*r);
      const y=1+Math.round(4*u+Math.sin(a)*r*.56);
      if(ft<26)span(x,y+1,2,"J");
      span(x,y,ft<20?3:2,ft<16?"Y":ft<30?"I":"O");
    }
    return canvas;
  };
})();
return quicksand_iso;
},
function(){
const ripple_iso = (() => {
  // 波紋　32コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefa", a: "#23335c", c: "#42aafb", n: "#c4f6ff"
  };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 36, y + 36, 1, 1);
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
    const t = frame % 32;
    for(const [width,color,lift] of [[3,"a",1],[3,"c",0],[1,"n",0]]){
      for(let k=0;k<2;k++){
        const age=(t+9+k*16)%32;
        if(!age)continue;
        const r=2+age*.923;
        let prevX=Math.round(r),prevY=lift;
        for(let i=1;i<=120;i++){
          const angle=i*Math.PI/60;
          const end=28+3*Math.cos(angle*3+.4);
          const x=Math.round(r*Math.cos(angle));
          const y=lift+Math.round(.5*r*Math.sin(angle));
          if(age<=end+1){
            const thin=age>end||age<3||Math.sin(angle)<-.35;
            const size=thin?Math.max(1,width-1):width;
            const glint=color==="n"&&i%42<15;
            stroke(prevX,prevY,x,y,size,glint?"W":color);
          }
          prevX=x;prevY=y;
        }
      }
    }
    return canvas;
  };
})();
return ripple_iso;
},
function(){
const dustpuff_iso = (() => {
  // 砂ぼこり　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#603836", O: "#da985e", H: "#ac6337", T: "#ebad72",
    F: "#ffebba", I: "#ffd494", J: "#c17941"
  };
  const dust = { x: -18, y: -10, rows: [
    "................KKKKKKKKK............",
    ".............KKKIIIIIIIITKKK.........",
    "............KIIIIFFFIIIIITTTK........",
    "..........KKIIFFFIIIIIIIIITTTKK......",
    "........KKIIIFIIIIIIIIIIIITTTTOK.....",
    ".....KKKIIIIFIIIIIIIIIIIIITTTTTK.....",
    "....KIFFFIIIIIIIIIIIIIIIIITTTTTOK....",
    "...KIFFFFIIIIIIIIIIIIIIIITIIIIIITK...",
    "..KIFFFFTIIIIIIIIIIIIIIITIIIIIIIITK..",
    ".KIIFFFFTIIIIIIIIIIIIIITIIIIIIIIITTK.",
    ".KIIIFFIIIIIIIIIIIIIITTIIIIIIIIIITTOK",
    ".KIFFFFFIIIIOIIIIITOOOTIIIIIIIIITITOK",
    ".KFFFFFFIIIITTTTTOOIITOOOIIIIIITTTTOK",
    "KIIFFFFIIIIITOIOOIIIIIIITIIIITTTTTOJK",
    "KIIIIIIIIIITIIIIIIIIIIIITTOTTTTTTOOJK",
    "KIIIIIIIIITTIIIIIIIIIIIITTOTTTTTOOJK.",
    ".KIIIIIITTOTIIIIIIIIIITTTOOJTOOOJJK..",
    ".KOTTTTTOOJJTIIIIIIITTTTOOJOOJJJJK...",
    "..KKJOOJJJJKOTTTTTTTTOOOJJJKKKKKK....",
    "....KKKKKKK.KKOOOOOOOOJJJKK..........",
    "..............KKKJJJJJKKK............",
    ".................KKKKK..............."
  ] };
  const puff = { x: -11, y: -9, rows: [
    "......KKKKKKKKK........",
    "....KKIFIIIIITTKKK.....",
    "...KFFFFFFIIIIITTTK....",
    "..KFFFFFFFIIIIITTTTK...",
    ".KIFFFFFFFIIIIIIITTTK..",
    "KIIFFFFFFIIIIIIIIITTOK.",
    "KIIIFFFIIIIIIIIIIITTOK.",
    "KIIIIIIIIIIIIIIIIITTTOK",
    "KIIIIIIIIIIIIIIIITTTOOK",
    "KTIIIIIIIIITIIIITTTTOOK",
    "KTTIIIIIIITTTTTTTTTOOJK",
    "KTTTTTTTTTTOTTTTTOOOJJK",
    ".KTIOOOOOOOOOOOOOOOJOK.",
    ".KTTIIJJJJJJJOOOOJOOJK.",
    "..KTTTIIITTTTTOIIOJJK..",
    "...KOOTTTIIIIIIJJJJK...",
    "....KJOOOOOOOJJJJJK....",
    ".....KKKJJJJJJJKKK.....",
    "........KKKKKKK........"
  ] };
  const grain = { x: -3, y: -3, rows: [
    "..KKK..",
    ".KIIJK.",
    "KIFIIJK",
    "KIIJJJK",
    ".KJJHK.",
    "..KKK.."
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    for(let i=0;i<3;i++){
      const age=(t+5+16*i)%48;
      const fraction=age/48;
      const x=Math.round(-29+57*fraction);
      const y=Math.round(12-20*fraction);
      const size=pulse(age,-1,15,23,39);
      if(age<38)stretch(dust,0,6,size,size*(1.6-fraction),x,y-6);
      if(age>7&&age<33){
        const rise=pulse(age,7,18,20,33);
        stretch(puff,0,5,rise*.85,rise*.95,x+7,y-8-Math.round(5*rise));
      }
      if(age>19){
        for(let k=0;k<4;k++){
          const dx=(age-19)*(k-1.25)*.24;
          const dy=Math.sin((age-19)*.12)*(7+3*(k%2));
          const s=pulse(age-k,19,25,32,45)*.8;
          if(s>.44)stretch(grain,0,0,s,s,Math.round(x+dx),Math.round(y-dy+1));
        }
      }
    }
    return canvas;
  };
})();
return dustpuff_iso;
},
function(){
const rainfall_iso = (() => {
  // 雨　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 77;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#17305d", B: "#3060ad", W: "#ffffff", b: "#1552af",
    c: "#148cef", d: "#4dcfff", n: "#a6f2ff"
  };
  const drop = { x: -6, y: -13, rows: [
    "KK........",
    "KBK.......",
    "KcBK......",
    ".KcBK.....",
    ".KcdK.....",
    ".KcdbK....",
    ".KBddK....",
    "..KcdbK...",
    "..KcdnbK..",
    "..KcddnK..",
    "...KcddBK.",
    "...KcdWWK.",
    "...KcdWWBK",
    "...KbcndBK",
    "....KbcdBK",
    "....KKbbK.",
    "......KK.."
  ] };
  const drizzle = { x: -3, y: -7, rows: [
    "KK.....",
    "KbK....",
    "KcbK...",
    ".KdbK..",
    ".KdbK..",
    "..KdbK.",
    "..KndK.",
    "...KnbK",
    "...KbBK",
    "....KK."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 36, y + 39, 1, 1);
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
    const tracks=[
      [-20,4,24],[-20,16,24],[-9,8,16],[-9,1,16],
      [2,2,24],[2,10,24],[2,18,24],[13,5,16],[13,13,16],
      [23,20,24],[23,8,24]
    ];
    for(const [x,start,speed] of tracks){
      const offset=(t+start)%speed/speed;
      const y=Math.round(-25+offset*54);
      const dx=Math.round((offset-.5)*14);
      const length=Math.min(1,offset*10,(1-offset)*10);
      const rain=speed===16?drop:drizzle;
      stretch(rain,0,0,Math.min(1,length*2),length,x+dx,y);
    }
    return canvas;
  };
})();
return rainfall_iso;
},
function(){
const snowfall_iso = (() => {
  // 雪　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 77;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#355382", W: "#fffefa", d: "#76bdec", n: "#ccf5ff"
  };
  const flake = { x: -5, y: -5, rows: [
    "....BBB....",
    "..BBnnnBB..",
    ".BnWWWWndB.",
    ".BnWWWWWdB.",
    "BnWWWWWWndB",
    "BnWWWWWnndB",
    "BdnWWWnnndB",
    ".BdnWnnndB.",
    ".BddnnndB..",
    "..BBdddB...",
    "....BBB...."
  ] };
  const small = { x: -3, y: -3, rows: [
    "..BBB..",
    ".BnWnB.",
    "BnWWWdB",
    "BWWWndB",
    "BnWnddB",
    ".BdddB.",
    "..BBB.."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 38, y + 37, 1, 1);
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
    const t = frame % 72;
    const lanes=[[-24,7,72],[-23,39,72],[-11,14,36],[-11,30,36],
      [0,31,72],[0,69,72],[12,3,36],[12,23,36],[24,22,72],[24,55,72]];
    lanes.forEach(([x,offset,period],i)=>{
      const age=(t+offset)%period/period;
      const sway=Math.round(Math.sin(age*Math.PI*2+i*2)*3);
      const y=Math.round(age*57)-28;
      const size=Math.min(1,age*12,(1-age)*12);
      if(size>.3)paint(period===72||size<.78?small:flake,x+sway,y);
    });
    return canvas;
  };
})();
return snowfall_iso;
},
function(){
const fog_iso = (() => {
  // 霧　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#344760", B: "#687d9c", S: "#818db3", A: "#97acc8",
    C: "#cee3f2", W: "#f8feff"
  };
  const high = { x: -25, y: -12, rows: [
    "........................KKK........................",
    "....................KKKKBBBKKKK....................",
    ".................KKKBCCWWWCCBBBKK..................",
    "...............KKCCWWWWWWWWWCCCCBKK................",
    "..............KAWWWWWWWWWWWCCCCCCABKK..............",
    "...........KKKCWWWWWWWWWCCCCCCCCCCCBBKKKK..........",
    "........KKKCCCCCCWWWCCCCCCCCCCCCCCCCCCCCAKKKK......",
    "....KKKKCCCCCCCCCCCCCCCCCCCCCCCCAAAACCCCCCCAAKK....",
    "...KBCCCWWWWWWWWWWWWCCCCCCCCCCCCCCCCAAAAACCCCAAKK..",
    "..KCCWWWWWWWWWWWWWWCCCCCCCCCCCCCCCCCCCCCCAACCCCAAK.",
    ".KCWWWWWWWWWWWWWWCCCCCCCCCCCCCCCCCCCCCCCCCCAACCAAAK",
    "KBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAK",
    "KBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAAAK",
    "KBBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAAAABK",
    ".KBBBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAAAAABBBK",
    "..KBBBBBACCCCCCCCCCCCCCCCCCCCCCCCAAAAAAAAAAAABBBBK.",
    "...KKKBBBBBBAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBBBBBKK..",
    "......KKKKBBBBBBBBBBAAAAAAAAAAAAABBBBBBBBBBBBKK....",
    "..........KKKKKKKKKKKKBBBBBBBBBBBBBBBBKKKKKKK......",
    "......................KKKKKKKKKKKKKKKK............."
  ] };
  const mid = { x: -29, y: -7, rows: [
    ".....................................KKKKKKK...............",
    "...................................KKBBBBBBBKKKKKKK........",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKBCCCCCCCCCCCCCBBKK......",
    "....KKBBBBBBBBBBCCCCCCCCCCCCCCCCCCCWWWWWWWWWWWCCCCCCCKK....",
    "..KKBBBBWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCCCCCCCCCCKK..",
    ".KBBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBBK.",
    "KBBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCABK",
    "KBBACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAAAAAAAAAAAAAK",
    "KBBBAAAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAAAABK",
    ".KKBBBAAAAAAAAAACCCCCCCCCCCCCCCCCCCCCCCCCCCAAAAAAAAAAAABKK.",
    "...KKKBBBBABBBBBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBBBBKK...",
    "......KKKKKKKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK.....",
    "..............KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........"
  ] };
  const base = { x: -24, y: -10, rows: [
    "...............KKKKK.............................",
    "..........KKKKKBBBBBKKK..........................",
    ".........KBBCCCCCCCCCBBKKK.......................",
    ".......KKCCCCWWWWWWWWCCCBBKKK....................",
    "......KCCCCWWCCCCCCCCWWWCCBBBKKKKKKK.............",
    ".....KCCCWWCCCCCCCCCCCCCWWCAAABBBBBBKKKKKKK......",
    "....KCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAABBBBBK.....",
    "..KKBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBKK...",
    ".KBAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBK..",
    "KAAAAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBK.",
    "KAAAAAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCABBK",
    "KAACCAAAAAAAAAAAACCCCCCCCCCCCCCCCCCCCCCCCCCAAABBK",
    ".KBAACCCCAAACCCCCAAACAACCCCCCCCCCCCCAAAAAAAABBBK.",
    "..KBBAAAACCCCCCCCCCAAAAAAAAAAAAAAACCCCCCCABBBBBK.",
    "...KBBBBBAAAAAAAAAACCCCCCCCCCCCCCCAAAABBBBBBBKK..",
    "....KKKBBBBBBBBBBAAAAAAAAAAAAABBBBBBBBBBBBKKK....",
    ".......KKKKKBBBBBBBBBBBBBBBBKKKKKKKKKKKKKK.......",
    "............KKKKKKKKKKKKKKKK....................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 42, 1, 1);
  }
  function span(x,y,len,c) {
    for(let i=0;i<len;i++)dot(x+i,y,c);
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
    const t = frame % 72;
    const a=Math.PI*t/36;
    for(const [mist,shift,level,wind] of [[high,4.5,-19,5],[mid,2.8,0,3],[base,4.6,19,6]]){
      const phase=a+shift;
      const dx=Math.round(wind*Math.sin(phase));
      const dy=level+Math.round(Math.sin(phase)*.8);
      paint(mist,dx,dy);
      const edge=(t+level+72)%36;
      const x=dx-20+Math.round(edge*1.15);
      span(x-1,dy,4,"C");
      if(edge>5&&edge<30)span(x,dy-1,4,"W");
      if(edge>12&&edge<31){
        const tail=Math.round(Math.sin((edge-12)/19*Math.PI)*4);
        span(x-6,dy+8,tail*2,"S");
        span(x-5,dy+8,tail+1,"C");
      }
    }
    return canvas;
  };
})();
return fog_iso;
},
function(){
const breeze_iso = (() => {
  // 風　40コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#ffffff", Z: "#0686ad", X: "#21cec8", z: "#95feed",
    Q: "#15466c"
  };
  const wind = { x: -31, y: -33, rows: [
    "....................QQQQ.......................................",
    "..................QQzzXXQQ.....................................",
    "................QQzzzzzzXXQQQQ.................................",
    "...............QzzzzzzzzzzzzXXQ................................",
    "..............QzzzzzXXzzzzzzzXXQ...............................",
    ".............QzzzzXXXXXXzzzzzzXXQ..............................",
    "............QzzzXXXXXXXXXXXXzzzXXQ.............................",
    "...........QzzzXXXXXZZZZXXXXzzzXXZQ............................",
    "..........QZXzXXXXZZZZZZZZZZXzzzXXQ............................",
    "..........QZXXXXXZZZQQQQZZZZXzzzXXZQ...........................",
    "..........QZZXXXZZQQ....QQQZZXzzzXXQ...........................",
    "...........QZZZZZQ.........QZXzzzXXZQ..........................",
    "............QZZZQ..........QZZzzzXXZQ..........................",
    ".............QQQ............QZzzzXXZQ..........................",
    "............................QZzzzXXZQ..........................",
    "............................QZzzzXXZQ.......QQQQQQQQ...........",
    "...QQQQQQQ..................QzzzXXXZQ.....QQzzzzzzXXQQQQ.......",
    "..QzzzzzXXQQQQQQQQQQ.......QzzzzXXXZQ....QzzzzzzzzzzzzXXQ......",
    ".QzzzzWWWWWzzzzzzzXXQQQQQ.QzzzzzXXZZQ...QzzzzzzzzzzzzzzXXQ.....",
    "QZXzzzzzzzzWWWWWzzzzzzzXXQzzzzzXXXZQ...QzzzzXXXXXXzzzzzzXXQ....",
    "QZXXXXXXzzzzzzzzzzzzzzzzzzzzXXXXXXZQ..QZzzzXXXXXXXXXXzzzXXZQ...",
    "QZZXXXXXXXXXXXXXXXzzzzzzzzzXXXXXXZZQ..QzzzXXXXZZZZXXXXzzzXXQ...",
    ".QZZZZZZXXXXXXXXXXXXXXXzzzXXXXZZZZQ..QzzzXXXXZZZZZZZZXzzzXXZQ..",
    "..QZZZZZZZZZZZZZZZXXXXXXXXXXXZZZZQ..QZXzXXXXZZQQQQZZZZXzzzXXQ..",
    "...QQQQQZZZZZZZZZZZZZZZXXXXXZZQQQ...QZXXXXXZZQ....QQQZXXzzzXXQ.",
    "........QQQQQQQQQQZZZZZZZZZZZQ......QZZXXXZZQ.......QZZXzzzXXZQ",
    "..................QQQQQZZZZZQ........QZZZZZQ.........QZZzzzXXZQ",
    ".......................QQQQQ..........QZZZQ...........QZzzzXXZQ",
    "............QQQQQQ.....................QQQ............QZzzzXXZQ",
    "...........QzzzzXXQQQQQQQ.............................QZzzzXXZQ",
    "..........QzzzzWWWWWzzzXXQQQQQQQ......................QzzzXXXZQ",
    ".........QZXzzzzzzzzWWWWWzzzzzXXQQQQQQQQ.............QZzzzXXXZQ",
    ".........QZXXXXXzzzzzzzzzzzzzzzzzzzzzzXXQQQQQQQ.....QzzzzzXXZZQ",
    ".........QZZXXXXXXXXXXXzzzzzzzzzzzzzzzzzzzzzzXXQQQQQzzzzzXXXZQ.",
    "..........QZZZZZXXXXXXXXXXXXXXzzzzzzzzzzzzzzzzzzzzzzzzzzXXXXZQ.",
    "...........QZZZZZZZZZZZXXXXXXXXXXXXXXXzzzzzzzzzzzzzzzXXXXXXZZQ.",
    "............QQQQZZZZZZZZZZZZZZXXXXXXXXXXXXXXXzzzzzzzXXXXXXZZQ..",
    "................QQQQQQQZZZZZZZZZZZZZZZXXXXXXXXXXXXXXXXXZZZZQ...",
    "...QQQQQQQ.............QQQQQQQZZZZZZZZZZZZZZZXXXXXXXXXZZZZQ....",
    "..QzzzzzXXQQQQQQQQ............QQQQQQQQZZZZZZZZZZZZZZZZZQQQ.....",
    ".QzzzzWWWWWzzzzzXXQQQQQQQQ............QQQQQQQZZZZZZZZZQ........",
    "QZXzzzzzzzzWWWWWzzzzzzzzXXQQQQQQ.............QQQQQQQQQ.........",
    "QZXXXXXXzzzzzzzzzzzzzzzzzzzzzzXXQ..............................",
    "QZZXXXXXXXXXXXXXzzzzzzzzzzzzzzzXXQQ............................",
    ".QZZZZZZXXXXXXXXXXXXXXXXzzzzzzzzzXXQ...........................",
    "..QZZZZZZZZZZZZZXXXXXXXXXXXXXXzzzzXXQ..........................",
    "...QQQQQZZZZZZZZZZZZZZZZXXXXXXXzzzzXXQ.........................",
    "........QQQQQQQQZZZZZZZZZZZZZZXXXzzzXXQ........................",
    "................QQQQQQQQZZZZZZZXXXzzzXXQ.......................",
    ".....................QQQQQQQQQZZZXzzzXXZQ......................",
    "....................QzXXQ.....QZZZzzzXXZQ......................",
    "...................QzzzXXQ.....QQZzzzXXZQ......................",
    "..................QZXzzzXXQ.....QZzzzXXZQ......................",
    "..................QZXzzzXXZQ....QZzzzXXZQ......................",
    "..................QZZXzzzXXQ....QzzzXXXZQ......................",
    "...................QZXzzzzXXQQQQZzzzXXXZQ......................",
    "...................QZZXzzzzzzzXXzzzXXXZZQ......................",
    "....................QZXXzzzzzzzzzzXXXXZQ.......................",
    "....................QZZXXXzzzzzzzXXXXZZQ.......................",
    ".....................QZZXXXXXXzzXXXXZZQ........................",
    "......................QZZZXXXXXXXXXZZQ.........................",
    ".......................QZZZZZZXXXXZZQ..........................",
    "........................QQZZZZZZZZZQ...........................",
    "..........................QQQQZZZZQ............................",
    "..............................QQQQ............................."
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
    paint(wind);
    for(const [x,y,end,radius,side,delay] of [[-27,-9,-8,9,-1,0],[-18,2,18,9,-1,7],[-27,13,-2,7,1,13]]){
      const step=(t+40-delay)%40;
      for(let k=0;k<10;k++){
        const d=Math.round((step*2-k)*1.19);
        if(d<0)continue;
        const a=Math.max(0,d-end+x)/radius;
        if(a>4.4)continue;
        const px=a?Math.round(end+radius*Math.sin(a)):x+d;
        const py=y+Math.round(side*radius*(1-Math.cos(a)))+Math.floor(px*.13)-1;
        disc(k<4?"W":"z",px,py,1);
      }
    }
    return canvas;
  };
})();
return breeze_iso;
}
]);
