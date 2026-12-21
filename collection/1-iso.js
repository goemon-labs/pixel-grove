window.pixelBatch("1-iso",[
function(){
const knight_iso = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", q: "#363047",
    b: "#455173", s: "#7182a5", a: "#9eb2d2", c: "#c5d8ee",
    w: "#f1f9ff", m: "#571e33", e: "#9d2037", t: "#de2d3e",
    p: "#ff635d", i: "#ffb198", h: "#512531", v: "#984229",
    o: "#ee9627", y: "#fff8bb"
  };

  const cape = { x: 8, y: 35, rows: [
    ".........................mmm.......",
    ".....................mmmmMMMm......",
    ".................mmmmMMMMMMMMm.....",
    "..............mmmMMMMRRRttMMMMmm...",
    "............mmMMRRRRRRRtteMMMMMMm..",
    "..........mmMRRRppRRRtttteMMMMMMMm.",
    "........mmMRPpppRRRttttteeMMMMMMMMm",
    ".......mMRPPRRRRRttttttteMMMMMMMMMm",
    "......mRPPRRRRRtttttttteeMMMMMMMMMm",
    ".....mRppRRRRttttttMMeeeeMMMMMMMMMm",
    "....mepRpttttttttMMMeeeeeMMMMMMMMm.",
    "....mtpptttttttMMMMetemeeMMMMMMMMm.",
    "...meptttttttMMMMMttemmeeMMMMMMMMm.",
    "..mMpttttttMMMMMtteemmmmeMMMMMMMMm.",
    "..mMptttteMMMMMteeeemmmmeMMMMMMMMm.",
    ".mMpttteMMMMMMteeeemmmmmMMMMMMMMMm.",
    ".mMpteeMMMMMMteeeemmmmmmMMMMMMMMMm.",
    ".mpteeRRRRMMMteeemmmmmmmmMMMMMMMMm.",
    ".mttRRMMMMMMteeeemmmmmmmmMMMMMMMm..",
    "mtRRMMmmMMMteeeemmmmmmmmmMMMMMMMm..",
    "mtMmmm..mMMMMeeemmmmmmmmMMMMMMMMm..",
    ".mm......mmMEeeMmmmmmmmMMMMMMMMMm..",
    "...........mMEEmmmmmmmmMMMMMMMmm...",
    "............mmMEEmmmmmMMMMMmmm.....",
    "..............mmMEEmmMMMmmm........",
    "................mmMMMmmm...........",
    "..................mmm.............."
  ] };

  const armor = { x: 23, y: 38, rows: [
    ".....KKKKKKKKK.........................",
    "....KMMMMMMMMMKKKKKKKKKK...............",
    "....KMMMMMMMMMMMMMMMMMMMKK.............",
    "....KMMMMMMMMMMMMMMMMMMMMMKK...........",
    "...KKKMMhhhhEEMMMMMMMMMMMMMMKK.........",
    "..KsAKMhYYGGhEEEEEEEEEEEMMMMMMK........",
    ".KsACKhYWYGGhEEEEEEEEEEEEEEEEMK........",
    "KbSCCKhYYGGOHEEEEEEEEEEEEEEEEMK........",
    "KbAAAShGGGOOHppEEEEEEEEEEEEEMK.........",
    "KqSssbbhOOOHEERppEEEEEEEERREMK.........",
    "KhYYGGoohhhMMEEEEppEEERRREMMKK.........",
    "KhOOGGooOvvKKMMMEEERRREEMMKKBK.........",
    ".KqhhhhhhqKKKKKKMMMEEEMMKKHHBK.........",
    ".KbAAASsbqKHKKKKKKKKMMKKHHvvKK.........",
    ".KsCccASbqKHvvHKKhOOKKHvvvHHKBK........",
    ".KbASSSbbqKHHHvvhYYGGhvHHHHKKBKKKK.....",
    "..KqbbbBqKKHHHHhYGhhOhHHHKKKBBKKKKK....",
    "..KsACASsbKKKHHhGhvhohHKKKBqBBBBBqKK...",
    "..KsCwwASbKbKKKhGGGGOhKKsqqBSSSSbBKK...",
    "..KbASSSbBKqbbsKhOOOhKCqqssssssbBBKK...",
    "...KqbbbqKAbqqsssKKKCqqsssDSSSSsBqKK...",
    "....KKKKKBBAAbqqssCqqCsAKKqBBBBBBqKK...",
    ".......KKqSBBAAsqqqCsAAKKBBAaaAAssBKK..",
    ".......KKDAAABBAAssAAKKKBsACCAaaAASBKK.",
    ".......KKqbbbbbBBAAKK.KKBSAASSSSsssbBKK",
    "......KKBBCwwCCSSBKK..KKBsSSSssssbbbBKK",
    ".....KKbSCWWCwwCCAbKK.KKqBBBbbbbBBBBqKK",
    ".....KKbACCAAAASSSsbKKKKDqqBBBBBBBqqKK.",
    ".....KKBSAAASSSSsssBKK.KKKDDqqqqqqKKK..",
    ".....KKqbbbssssbbbBqKK..KKKKKKKKKKKK...",
    ".....KKDqqBBBBBBBqqKK.....KKKKKKKK.....",
    "......KKKDDqqqqqqKKK...................",
    ".......KKKKKKKKKKKK....................",
    ".........KKKKKKKK......................"
  ] };

  const plume = { x: 8, y: 8, rows: [
    ".................mmmm.............",
    "..............mmmttttmmmm.........",
    "...........mmmMRRRRRRRRRtmm.......",
    ".........mmMMRRRppPPPpppRRtmm.....",
    "........mMMRppPiWWWRRRRRppRRtmm...",
    ".......mMRppiiiRRRRRtttttRppRtMm..",
    "......mMRpPPRRRRRREEEEEEEEtttttMm.",
    ".....mtRpRRRRRRtRREEEEEEEEEttttMm.",
    "....mtRpRRRRtERREEEEEEEEEEEEEtttMm",
    "...mMtppRRtERREEEEEMMMMMMEEEEEMMMm",
    "...mtRpRtERREEEEMMmmmmmmmmMMMEMMm.",
    "..mMRpttEEEEEMEEMm........mmMMmm..",
    "..mtpttEEEEEMMEMm...........mm....",
    ".mMttEEEMEEMmMMm..................",
    ".mttEEMMEMMmmMm...................",
    "mMtEMMmMMmm..m....................",
    "mMMMMmmMm.........................",
    ".mMmm..m..........................",
    "..m..............................."
  ] };

  const helm = { x: 22, y: 17, rows: [
    "..............hhhhhh................",
    "............qhYyyGGOHqq.............",
    ".........qqqhGYYYYGoHccqqq..........",
    "........qCCChYGooOOvHccccAq.........",
    "......qqCCCCChOGGGvHccccaAAqq.......",
    ".....qCCCCCCCCbsssbCcccccaAAAq......",
    "....qCCCCCCCCCCCCCCccccccACaASq.....",
    "...qCCCCCCWWWWWCCCcccccccAACaSSq....",
    "..qCCCCCWWWWCCCCCcccccccAAAACaSSq...",
    "..qCCCWWWWCCCCCccccccccAAAAASSaSq...",
    ".qcCCWWCCCCCCcccccccccAAAAAASSaSsq..",
    ".qcCCWwwwCCcccccccccAAAAAAASSSSasq..",
    "qcccWWcccccccccccccAAAAAAASSSSSssqq.",
    "qcsscccqqqqccccccAAAAAAAASSSSSqqqbbq",
    "qcccssqhhOHqqqcAAAAAAAASSSqqqqbccSbq",
    "qbcccqHYGGGOqcccqqqqqqqqqqbccccSSbKq",
    "qbSAqhYWWYGOHqWWcccccccccccWWWbbKKKq",
    "qbSAqhYYGOvoHqbbbWWWWWWWWWbbbbKKKKKq",
    "qbSSqhGGoHhoHqKKbbbbbbbbbbbKKKKKKKKq",
    "qbSSqhOGGoovHqqqqKKKKKKKKKKKKKKKKKqq",
    "qbSSAqvOGGOHqKKKKqqqqqqqqKKKKKKKKKqq",
    ".qbSSAqvOOHqsKKKKKKKKKKKKKKKKKKKwSq.",
    ".qbbSSAqqqqqsssAKKKKKKKKKKKKKKbSSqq.",
    "..qbSSSSSSqqssssswwwwwwwwwwbwSbSSqq.",
    "..qbbSSSSSqqqssKssbCCbCCbCSbSSSbqq..",
    "...qbssSSSSqqsbKssbCCbCCbCSbSSbqq...",
    "....qbbssSSqqssbbsbCCbCCbCSSbbqqq...",
    ".....qqbbssSqqAssbbbCCCCCbbbSqqq....",
    ".......qqbbsqqqqAssCbbbbbSSAqqq.....",
    ".........qqbbbqqqqqAAAAAAqqqqq......",
    "...........qqqqqqqqqqqqqqqqq........",
    "................qqqqqqqqq..........."
  ] };

  const sword = { x: 47, y: 37, rows: [
    "......................KK.",
    "....................KKAwK",
    "..................KKAwwsK",
    "................KKAwwwCsK",
    "...............KAwwwwsCK.",
    "..............KAwwwwsCsK.",
    ".............KAwwwwssCsK.",
    "............KAwwwWssCsK..",
    "...........KAwwwWssCsbK..",
    "..........KAwwwWssCsbK...",
    ".........KAwwwWssCsbK....",
    "........KAwwwWssCsbK.....",
    ".......KAwwwWssCsbK......",
    "......KAwwwWssCsbK.......",
    ".....KAwwwWssCsbK........",
    "....KAwwwWssCsbK.........",
    "...KAwwwWssCsbK..........",
    "..KAwwwWssCsbK...........",
    ".KAwwwWssCsbK............",
    "KAwwwWssCsbK.............",
    ".KAwsssCsbK..............",
    "..KAAsCsbK...............",
    "...KKssbK................",
    ".....KbK.................",
    "......K.................."
  ] };

  const grip = { x: 39, y: 49, rows: [
    "........KKK........",
    ".......KhhhK.......",
    "......KhYYGhK......",
    "......KhYWGOhK.....",
    ".......KhGGOHKK....",
    "........KhOGGhhK...",
    "........KhYGYYGhK..",
    "......KKqhGYYGOhK..",
    ".....KqqqqhGGOHhhK.",
    "....KqACCcqhOHYGGhK",
    "...KqACwwCAqKhYYOhK",
    "...KqSCCcAsqKKhOvhK",
    "...KqbAASsbqK.KhhK.",
    "..KhhqssbbqK...KK..",
    ".KhGGhqqqqK........",
    "KhYyGOHKKK.........",
    "KhGGOHK............",
    ".KhOHK.............",
    "..KKK.............."
  ] };

  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }

  function flutter(part, phase, amplitude) {
    const width = part.rows[0].length;
    for (let i = 0; i < width; i++) {
      const flex = 1 - i / width;
      const dy = Math.round(amplitude * flex * Math.sin(phase - flex * 2.7));
      part.rows.forEach((row, j) => {
        if (row[i] !== ".") dot(part.x + i, part.y + j + dy, row[i]);
      });
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const wind = frame % 24 * Math.PI / 12;
    flutter(cape, wind, 2.4);
    paint(armor);
    flutter(plume, wind + 1.65, 1.8);
    paint(helm);
    paint(sword);
    paint(grip);

    const t = frame % 48 - 10;
    if (t >= 0 && t < 10) {
      const x = 57 + t, y = 52 - t;
      const radius = [0,1,3,5,3,2,1,3,1,0][t];
      if (radius >= 3) {
        for (const dx of [-1, 1]) for (const dy of [-1, 1]) dot(x + dx, y + dy, "W");
      }
      for (let i = -radius; i <= radius; i++) {
        dot(x + i, y, "W");
        dot(x, y + i, "W");
      }
    }
    return canvas;
  };
})();
return knight_iso;
},
function(){
const fox_iso = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", A: "#63607a",
    W: "#fffefd", G: "#ff9c32", H: "#733828", i: "#ffb198",
    h: "#512531", J: "#ffcf6a", L: "#dfac87", I: "#fff0cc",
    F: "#f47a24", T: "#bd4825", Q: "#f58962", U: "#e45c1b",
    N: "#ffb744", l: "#f7d595", Z: "#b96a46", z: "#924025",
    V: "#fff9e8", X: "#3c2930"
  };

  const tail = { x: 10, y: 22, rows: [
    "....I........................",
    "....III......................",
    "....IVIIT....................",
    "....IVVVIIT..................",
    "...LIIVWVIIT.................",
    "...LIIVVWVIIT................",
    "...LIIVVWWWVIT...............",
    "...LIVVVWWVWVL...............",
    "...LIVVWVVVVWIT..............",
    "..LLIVVWVVVVWVIT.............",
    "..LIIVWVVVVVVVIT.............",
    ".LLIVlVVIVIIVVVL.............",
    ".LLIlVIIIVIIIIVI.............",
    "LLIIlIIIIIIIIIIIT............",
    "LLIlIIIIIIILLIIIT............",
    "LIIlIIIILILLLLLLL............",
    "LIlIILIILLLLJLLLL............",
    "LIIIIIILLLLLLJGLL............",
    "LLIILILLGGNLLJGGTT...........",
    "LLILZLLLGGGGNGJGUT...........",
    "LLLZZLLGGGGGGNJGGTT..........",
    "TLLZFZLGGGGGGNGGGTT..........",
    "TLZLFZFGGGGGGGNGGGTT.........",
    "TZLUFFFFGGGGGGNGGGGTT........",
    "TTUUUFFFFFGGGGGGGGGUTTT......",
    "TTUUUFFFFFFFGFGGGGGGUTTTT....",
    ".TTUFUFFFFFFFFFFGGGGFUTTTTT..",
    ".TTUUFFFFFFFFFFFFFFGGUTTTTTTT",
    "..TTUUFFFFFFFFFFFFFFFFTTTTTTT",
    "..TTUUFUUFFUFFFFFFFFFFUTTTTTT",
    "...TTUUFUUUFUUFFFFFFFFFTTTTTT",
    "...TTTUUFFUUUUUUUUFFFFFTTTTTT",
    "....TTTUUUFFUUUUUUUUUUUTTTTTT",
    ".....TTTUUUUFFUUUUUUUUUUTTTTT",
    "......TTTTUUUUUUUUUUUUUUTTTTT",
    "........zzTTUUUUUUUUUUUUTTTTT",
    ".........TzzzTUUUUUUTTTTTTTTT",
    "...........TTzzzzzzzzzzTTTTTT",
    ".............TTTTTTTTTTTTT...",
    "................TTTT........."
  ] };

  const body = { x: 24, y: 30, rows: [
    "................hh....................",
    "...............hTThhh.................",
    "..............hTTTTTThh...............",
    ".............hTTTTTTTTThhh............",
    "............hUTTTTTTTTTTTThhh.........",
    "...........hUUUUTTTTTTTTTTTTThh.......",
    "...........hUUUUUUTTTTTTTTTTTTTh......",
    "..........hUFUUGUUUTTTTTTTTTTTTh......",
    "..........hFFGGGUUUUUTTTTTTTTTTh......",
    ".........FFFFFFFUUUUUUUTTTTTTTTTh.....",
    "........hFFFFFFFZZZZZZZZTTTTTTTThhh...",
    ".......hFFFFFFFFLLLLLLLLLLLLLLLLLLLh..",
    "......hTFFUUUUFFFLLLLLLLLLLIIIIIIIIh..",
    "......hhUUFFFFUUFLIIIIIIIIIIIIIIIIIh..",
    ".....FUUFFFFFFFFULIIIIIIIIIVVVVVVILh..",
    "....hUFFFFFFFFFFFZLIIVVVVVVVVVVVIILh..",
    "....hFFJJJFFFJJFFhLIIIVWVVVVWVVVILh...",
    "...hNFJFJNNNNNNNNhLIIIIVWVVWVVVIILh...",
    "..hGFJJJGGGGGGGGGGhLIIIVWVWVVVVILLh...",
    ".hGFJJGGGGGGGGGGGGUhIIIIVWVVIVIILLh...",
    ".hFJNGGGGGGGGGGGGGUhLIIIVVVVIILZhh....",
    "hGGNGGGGGGGGGGGGGGUUhLIIIVVIIILZhK....",
    "hGGNGGGGGGGGGGGGGGUUhLIIIVIIILZhzK....",
    "hFNFFFFFFFFFFFFFFFUUhLLIIIIILLThzK....",
    "hFFFFFFFFFFFFFFFFUUUhZLLILIILZhDDK....",
    "hFFFFFFFFFFFFFFFUFUUhZZLLLIZLThDDK....",
    "hFFFFFFFFFFFFFFUFTUUhZZLLLLZThDDDzK...",
    "hFTFFFFFFFFFUUUTTTUUhZZZLLZTThDDDDK...",
    ".hTTTTTTTUUUTTTTTTThXXZZZLZThDBBDDzKK.",
    ".hTTTTTTTTTTThhXXXThDXXZZZXThDDDBBBDzK",
    "..hTTTTTTTThXDBBBBDhDDXXDZXThDDKDDDBDK",
    "...hTTTTTThXDBAABBBXhDDDDDXThDKDDDDDzK",
    "....hzTTThhXDDDDKDDXhDDDDDXThDDDDDDKK.",
    ".....hhzTThXXXDKDDXhXDBAABXXhhKKKKKK..",
    ".......hhhhhhhhhhhhXXBBAABBBXXhKKK....",
    "...............hhTTTXDDDKDDDKDXh......",
    ".................hTXXDDKDDDKXXXh......",
    "..................hhXXXXXXXXXXh.......",
    "....................hhXXXXhhhh........",
    "......................hhhh............"
  ] };

  const head = { x: 27, y: 9, rows: [
    "............................KKK............",
    "...........................KXXXK...........",
    "..........................KXXXXK...........",
    ".....KK.................KKXXXDXK...........",
    "....KXXKK..............KXXXDDDXK...........",
    "....KXXXXK............KXXXDDDDXK...........",
    "...KXDDDDXK..........KXXXDDDDDXXK..........",
    "...KXDDDDDXKK.......KXXXDDDGTDXXK..........",
    "...KXDDDDDDXXK....hhhXXDDDGTTDXXK..........",
    "...KXDDDDDDDXXKhhhTTThhhhGTTHTXXK..........",
    "...KXDDDGGFDDXXKTTTFGGFTThhHHTXXK..........",
    "...KXDFFJJGGDDXXKNNNJJNNFTThHTXXK..........",
    "...KXDFGGGJJGGXXKNNJNNJJJNFThTTXK..........",
    "...KXDFHHHGGJGGXXKJNNNJJNJJNFhTXK..........",
    "...KXXFHHHHGGJGGXKNNNJNNJJNJNFhXK..........",
    "...KXXFHQHHHGGJGFXKNJNNNNNJJNNFhK..........",
    "...KXXFHQiHHHGGJGXKNNNNNNNNNNNFTh..........",
    "....KXFHQiQHHHGGGFXKNNNNNNNNNNNFh..........",
    "....KXFHQQiQHHHGGFXKNNNNNGNNNNNGTh.........",
    "....KXFHQQiQQHHGGGXKGNNGGGGGNNNNFh.........",
    "....KXXHHQQQQHHFGGFGGGGGGJGGGNNNFTh........",
    "....hKXXHQQQQQHHFFGKGGGJJGJJGGNGGTh........",
    "....hFFXUXQFHQHHFFGGGGGGGGGGGGNGGFTh.......",
    "....hTUUFUUFFFHHFGFFGGGGGGGGGGGNGFTh.......",
    "...hTUFFFFFUFFFGGFFFGGGGGGGGGGGNGGTTh......",
    "...hTFFFFFFFFGGFFFFFGGGGGGGGGGGGNGGTThh....",
    "..hTTFFFFFFFFFFFFGGGGGGGGGGGGGGGGGGGTTThh..",
    "..hTFFFFFFFFFFFFFFGQQQGGGGGGGGGGGGGVVKKKKh.",
    ".hTTFFTFFFTFFFFFLFQQQQQGGGGGGGGGGVVVKBAAKKh",
    "hTTTTTTFTTLLLFFFILFQQQFFFFGGGGGGVVVVKDDDKKh",
    ".hhTTTTTLLLLILLLIIILGFFFFFFFFFVVVVVVVKKKKh.",
    "...hTTLLLLIIIIIIIIIIILLLLIIIIVVVVVVVVVHLh..",
    "..hTLLLLIIIIIIIIIIIIIIIIIIIVVVVVVVVVHHLTh..",
    ".hTLLLLIIIIIIIIIIIIIIIIIIIVVVVHHHHHHLLTh...",
    "..hhhhhhhhhLLLLIIIIIIIIIIIIVVVVVVVILLhh....",
    "...........hhLLLLLIIIIIIIIIIIIIIILLhh......",
    ".............hhLLLLLLLLIIIIIILLLLhh........",
    "...............hhhhLLLLLLLLLLLLhh..........",
    "...................hhhhhhhhhhhh............"
  ] };

  const eye = { x: 50, y: 31, rows: [
    ".KKK.",
    "KKKKK",
    "KWWKK",
    "KWWKK",
    "KKKKK",
    ".KHDK",
    "..KK."
  ] };

  const closed = { x: 50, y: 34, rows: [
    "K...K",
    "KKKKK",
    ".KKK."
  ] };

  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x, y, 1, 1);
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
    const sway = Math.round(4 * Math.sin(frame % 32 * Math.PI / 16 - 0.8));
    const bends = sway < 0 ? [15, 11, 8, 5] : [16, 9, 6, 3];
    const offsets = tail.rows.map((row, j) => {
      let dx = 0;
      for (let k = 0; k < Math.abs(sway); k++) {
        if (j < bends[k]) dx += Math.sign(sway);
      }
      return dx;
    });
    // 輪郭はしっぽを曲げた後の位置でつなぎます。
    tail.rows.forEach((row, j) => {
      const x = tail.x + offsets[j], y = tail.y + j;
      for (let i = 0; i < row.length; i++) {
        if (row[i] === ".") continue;
        dot(x + i - 1, y, "h");
        dot(x + i + 1, y, "h");
        dot(x + i, y - 1, "h");
        dot(x + i, y + 1, "h");
      }
    });
    tail.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(tail.x + offsets[j] + i, tail.y + j, row[i]);
      }
    });
    paint(body);
    paint(head, 0, -2);
    const t = frame % 48;
    paint(t === 31 || t === 32 ? closed : eye, 0, -2);
    return canvas;
  };
})();
return fox_iso;
},
function(){
const mushroom_iso = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", R: "#f43c49", E: "#bf1c39", M: "#7e1933",
    P: "#ff8980", H: "#733828", m: "#571e33", e: "#9d2037",
    t: "#de2d3e", p: "#ff635d", h: "#512531", v: "#349538",
    U: "#c57848", L: "#f3bb79", I: "#ffebba", V: "#226337",
    N: "#51b543", Z: "#aae85b", u: "#995038", l: "#ffd897",
    J: "#fff5d7", z: "#dcff85", n: "#82d443", k: "#163d31",
    Q: "#ffaea1"
  };

  const stem = { x: 22, y: 35, rows: [
    ".....hhhhhhhhhhhhhhhhhhhhh.....",
    "....hHHHHHHHHHHHHHHHHHHHHHh....",
    "....hHHHHHHHHHHHHHHHHHHHHHh....",
    "....hHHHHHHHHHHHHHHHHHHHHHh....",
    "....hHHHHHHHHHHHHHHHHHHHHHh....",
    "....hHHHHHHHHHHHHHHHHHHHHHh....",
    "...hHHHHHHHHHHHHHHHHHHHHHHHh...",
    "...hHHHHHHHHHHHHHHHHHHHHHHHh...",
    "...hHHHHHHHHHHHHHHHHHHHHHHHh...",
    "...hHHHHHHHHHHHHHHHHHHHHHHHh...",
    "...hHHHHHHHHHHHHHHHHHHHHHHHh...",
    "..hHHHHHHHHHHHHHHHHHHHHHHHHHh..",
    "..hHHHHHHHHHHHHHHHHHHHHHHHHHh..",
    "..huHHHHHHHHHHHHHHHHHHHHHHHuh..",
    "..huuuuHHHHHHHHHHHHHHHHHuuuuh..",
    "..huuuuuuuuuuuuuuuuuuuuuuuuuh..",
    ".hUUuuuuuuuuuuuuuuuuuuuuuuuUUh.",
    ".hUUUUUuuuuuuuuuuuuuuuuuUUUUUh.",
    ".hLLUUUUUUUUUUUUUUUUUUUUUUUUUh.",
    ".hLLLLLUUUUUUUUUUUUUUUUULLLLUh.",
    ".hLLLLLLLLLLLLLLLLLLLLLLLLLLUh.",
    "hLLLLJJLLLLLLLLLLLLLLLLLlLLLUUh",
    "hLLLLJJJWWWWIIIIIIIIIllllLLLUUh",
    "hLLLLJJJWWWJIIIIIIIIIlllILULUUh",
    "hLLLLJJJWWJJIIIIIIIIIlllILULUUh",
    "hLLLLJJWJJJJJIIIIIIILllIlULLUUh",
    ".hLLLJJWJJJJJIIIIlIILllILULLUh.",
    "..hlLLJJJJJJJIIIIlILIlllLLLUh..",
    "...hlllJJJJJJIIIIlILlllLLLUh...",
    "....hLLllllllllIllllllLLLUh....",
    ".....hhLLLLLLLLlLLLLLLLUhh.....",
    ".......hhhhUUUUUUUUUhhhh.......",
    "...........hhhhhhhhh..........."
  ] };

  const cap = { x: 8, y: 10, rows: [
    "........................mmmmmmmmmmm........................",
    "....................mmmmtttttttttttmmmm....................",
    ".................mmmttttpppppRRRRRRttttmmm.................",
    "...............mmtttpppppppppppRRRRRRRRtttmm...............",
    ".............mmttpppppppppWWWWWpRRRRRRRRRRttmm.............",
    "............mttppppQppppWWWWWWWWWRRRRRRRRRttttm............",
    "..........mmtppppQQJpppWWWWWWWWJJJRppRRRRRtttttmm..........",
    ".........mttpppQQJWpppWWWWWWWJJJJJIRRpppRRRttttEEm.........",
    "........mtpppQQJWWppppWWWWWJJJJJIIIRRPPPppRttttEEEm........",
    ".......mtpppQpWWppppppWWWJJJJJIIIILRRRRRRRptttttEEEm.......",
    "......mtpppQJWppppppppEJJJJJIIIILLERRRRRRRRtJJttEEEEm......",
    ".....mtpppQWWWppppppppEEJJIIIILLLEERRRRRRRJJJJJtEEEEEm.....",
    ".....mRppQpppppppppppppEEEIILLLEEERRRRRRRRJJJJJJEEEEEm.....",
    "....mtRpQppWWWWpppJJpppppEEEEEEEppRRRRRRRRJJJJJJJEEEEem....",
    "...mtRRpppWWWWJpppQQQpppppppppppppRRRRRRRRJJJJJJJJEEEeem...",
    "...mRRRRpWWWWWJJpppppppppppppppppRRRRRRRRRJJJJJJJJEEEeem...",
    "..mtRRRRpWWWWJJIpppppppppppppppppRRRRRRRRRJJJJJJJJJEEeeem..",
    "..mRRRRRWWWWJJIIppppppppppppppppRRRRRRRRRRMJJJJJJJIEEeeem..",
    ".mtRRRRRWWWWJJIIppppppppppppppppRRRRRRRRRRMJJJJIIIIEEeeeMm.",
    ".mRRRRRWWWWJJIILpppppppppppppppRRRRRRRRRRttMIIIIIIIEEeeeMm.",
    ".mRRRRRWWWJJIILEpppppppppppppRRRRRRRRRRRRttMMIIIILLEEeeeMm.",
    ".mRRRRRWWWJJIILEppppppppppppRRRRRRRRRRRRttttMMLLLLLEEeeeMm.",
    "mtRRRRRWWJJIILEpppppppppppRWWWWWWRRRRRRtttttEMMLLMMEEeeeMMm",
    "mttRJRRWJJIILLERRRRpPPRRRRWWWWWWWWWRRRttttttEEMMMMEEEeeeMMm",
    "mttJJJREJJIILERRRRRRRRRRRWWWWWWWWWJRRttttttEEEEEEEEEEeeeMMm",
    "mttJJJREJIILERRRRRRRRRRRRWWWWWWWJJJJttttttEEEEEEEEEJJJJeMMm",
    "mttJJIRREEEERRRRRRRRRRRRRWWWWWWJJJJJtttttEEEEEEEEEJJJJJeMMm",
    "mEtJJItRRERRRRRRRRRRRRRRRWWWWJJJJJIIttttEEEEEEEEEEJJJJJeMMm",
    "hmtJILtttRRRRRRRRRRRRRRREWWWJJJJIIIIEttEEEEEEEEEEEJJJJIMMmh",
    ".hEMLMttttttRRRRRRRRRRRREWJJJJJIIIILEtEEEEEEEEEEEEJJJILeMh.",
    ".hmEMttttttttJJJJRRRRRRRREJJJIIIIILLEEEEEEEEEEEEEEJJIILemh.",
    "..hEEEtttttttJJJJJJttttttEJIIIIILLLEEEEEEEEEEEtEEEJIILMMh..",
    "..hmEEeEtttttMJJJJJtttttttEEIILLLLEEEEEEEEEEttEEEEMMMMMmh..",
    "...hmEEeeEEtttJIIIIItttttttEEEEEEEEEEEEEEtttEEEEEEeeMMmh...",
    "....hmmEEeeeeEEMLLLLttttttEEEEEEEEEEEttttEEEEEeeeeMMmmh....",
    ".....hhmmEEeeeeeeMMEEEEEEEEEEEEEEEEEEEEEEEeeeeeeMMmmhh.....",
    ".......hhmmEEeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeMMmmhh.......",
    ".........hhmmEEEEeeeeeeeeeeeeeeeeeeeeeeeeeMMMMmmhh.........",
    "...........hhmmmmEEEEEeeeeeeeeeeeeeeeMMMMMmmmmhh...........",
    ".............hhhhmmmmmEEEEEMMMMMMMMMMmmmmmhhhh.............",
    ".................hhhhhmmmmmmmmmmmmmmmhhhhh.................",
    "......................hhhhhhhhhhhhhhh......................"
  ] };

  const pressed = { x: 7, y: 11, rows: [
    ".........................mmmmmmmmmmm.........................",
    "....................mmmmmtttttttttttmmmmm....................",
    ".................mmmtttttpppppppRRRRtttttmmm.................",
    "...............mmtttpppppppppppppRRRRRRRRtttmm...............",
    ".............mmttppppppppppWWWWWpRRRRRRRRRRtttmm.............",
    "............mttpppppQppppWWWWWWWWWRRRRRRRRRtttttm............",
    "..........mmtpppppQQJpppWWWWWWWWJJJRppRRRRRRttttEmm..........",
    ".........mttppppQQJWpppWWWWWWWJJJJJIRRpppRRRttttEEEm.........",
    "........mtppppQQJWWppppWWWWWJJJJJIIIRRPPPppRtttttEEEm........",
    ".......mtppppQpWWppppppWWWJJJJJIIIILRRRRRRRpttJJtEEEEm.......",
    "......mtppppQJWppppppppEJJJJJIIIILLERRRRRRRRJJJJJEEEEEm......",
    ".....mtRpppQWWWppppppppEEJJIIIILLLEERRRRRRRRJJJJJJEEEEEm.....",
    "....mtRRppQWWWWpppppppppEEEIILLLEEERRRRRRRRRJJJJJJJEEEEem....",
    "....mRRRpQWWWWJppppJJpppppEEEEEEEppRRRRRRRRRJJJJJJJJEEEem....",
    "...mtRRRRWWWWWJJpppQQQppppppppppppRRRRRRRRRRJJJJJJJJEEEeem...",
    "..mtRRRRRWWWWJJIppppppppppppppppppRRRRRRRRRtJJJJJJJJJEEeeem..",
    "..mRRRRRWWWWJJIIpppppppppppppppppRRRRRRRRRRtMJJJJJJJIEEeeem..",
    "..mRRRRRWWWWJJIIpppppppppppppppppRRRRRRRRRRtMJJJJIIIIEEeeem..",
    ".mtRRRRWWWWJJIILppppppppppppppppRRRRRRRRRRtttMIIIIIIIEEeeeMm.",
    ".mRRRRRWWWJJIILEppppppppppppppRRRRRRRRRRRRtttMMIIIILLEEeeeMm.",
    ".mRRRRRWWWJJIILEpppppppppppppRRRRRRRRRRRRtttttMMLLLLLEEeeeMm.",
    "mttRRRRWWJJIILERpppppppppppRWWWWWWRRRRRRtttttEEMMLLMMEEeeeMMm",
    "mtttJRRWJJIILLERRRRRpPPRRRRWWWWWWWWWRRRttttttEEEMMMMEEEeeeMMm",
    "mttJJJREJJIILERRRRRRRRRRRRWWWWWWWWWJRRttttttEEEEEEEEEEEeeeMMm",
    "mttJJJREJIILERRRRRRRRRRRRRWWWWWWWJJJJttttttEEEEEEEEEEJJJJeMMm",
    "mttJJItREEEERRRRRRRRRRRRRRWWWWWWJJJJJtttttEEEEEEEEEEJJJJJeMMm",
    "mEtJJIttRERRRRRRRRRRRRRRRRWWWWJJJJJIIttttEEEEEEEEEEEJJJJJeMMm",
    "hmEJILttttRRRRRRRRRRRRRRREWWWJJJJIIIIEttEEEEEEEEEEEEJJJJIMMmh",
    ".hEMLMtttttttRRRRRRRRRRRREWJJJJJIIIILEtEEEEEEEEEEEEEJJJILeMh.",
    ".hmEMttttttttJJJJRRRRRRRRREJJJIIIIILLEEEEEEEEEEEEEEEJJIILemh.",
    "..hEEEEttttttJJJJJJtttttttEJIIIIILLLEEEEEEEEEEEtEEEEJIILMMh..",
    "..hmEEEEEttttMJJJJJttttttttEEIILLLLEEEEEEEEEEttEEEEEMMMMMmh..",
    "...hmmEeeEEEttJIIIIIttttttttEEEEEEEEEEEEEEtttEEEEEEEeeMmmh...",
    "....hhmEEeeEeeEMLLLLtttttttEEEEEEEEEEEttttEEEEEeeEeeMMmhh....",
    "......hmmEEeeeeeeMMEEEEEEEEEEEEEEEEEEEEEEEEEeeeeeeMMmmh......",
    ".......hhmmEEEeeeeeeeeeEEeeeeeeeeeeeEEeeeeeeeeeMMMmmhh.......",
    ".........hhmmmEEEeeeeeeeeeeeeeeeeeeeeeeeeeeeMMMmmmhh.........",
    "...........hhhmmmEEEEEEeeeeeeeeeeeeeeeMMMMMMmmmhhh...........",
    "..............hhhmmmmmmEEEEEMMMMMMMMMMmmmmmmhhh..............",
    ".................hhhhhhmmmmmmmmmmmmmmmhhhhhh.................",
    ".......................hhhhhhhhhhhhhhh......................."
  ] };

  const leaves = { x: 9, y: 49, rows: [
    "..........kk...........",
    ".........kVVkkk........",
    ".........kVnnVVkk......",
    ".........kVNZnnVVk.....",
    ".........kVVVZZnnVk....",
    ".........kVVNVnZZnVk...",
    ".....kkkkkVVNZVnnZnVk..",
    "...kkVVVVkkkkNZnnnZNVk.",
    ".kkVVNZZZZVVVkNZnnZnVk.",
    "kVNZzzzzzzzZNVkkVnnZVk.",
    ".kVNVVZZZZZzzZVVkVnnNVk",
    ".kVVnnVVVZZZZZZVVkNnNVk",
    "..kVvvnnNVVZZZZZVVkNNVk",
    "...kVvvvnnvVVNNZZVkVNVk",
    "....kVvvvvnvvVVvNNVkVk.",
    "....kVVVvvvnvvvVVvVkVk.",
    ".....kVVVVVVVVVVVVVVk..",
    "......kkVVVVVVVVVVVVk..",
    "........kkkVVVVVkkkk...",
    "...........kkkkk......."
  ] };

  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x, y, 1, 1);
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
    const t = frame % 32;
    const dy = [0,1,2,2,0,-2,-3,-3,-3,-2,-1,1,2,1,0,-1,-1,0][t] || 0;
    paint(stem);
    paint(dy > 0 ? pressed : cap, 0, dy);
    paint(leaves);
    return canvas;
  };
})();
return mushroom_iso;
},
function(){
const key_iso = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#142555", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", h: "#512531", v: "#984229",
    o: "#ee9627", g: "#ffdb56", y: "#fff8bb", N: "#2345b6",
    U: "#1487f2", T: "#4aecff", L: "#96f6ff", V: "#1162dc",
    Z: "#243078", j: "#b45720"
  };

  const key = { x: 8, y: 18, rows: [
    "......................................................hh.........",
    "....................................................hhgYh........",
    "..................................................hhgYYYghh......",
    "................................................hhgYYyygYYGhh....",
    "..............................................hhgYYyyggggGYYGhh..",
    "............................................hhgYYyygggoYGGGGYYGh.",
    "..........................................hhgWYyygggooooYYGGGYYoh",
    "........................................hhgWWyygggooooHHooYYYooOh",
    "......................................hhgWWWygggoooojjHHHHoooOOOh",
    "....................................hhgWWWWgggoooojjjjHHHHHOOOOOh",
    "..................................hhgYYWWgggoooojjjjjjhhHHHOOOOh.",
    "................................hhgYYWWgggoooYYoojjjhh..hhHOOhh..",
    "..............................hhhYYyygggoooYYooYYoohh.....hhh....",
    "........................hhhhhhYyGhhgggoooojooYYooYYooh...........",
    "....................hhhhYYYGGhhhYGGhhooojjjHHooYYYooOh...........",
    "...................hYYYWWhhhYYYGhhYGGhhjjjjHHHHoooOOOh...........",
    "..................hYYWWYYYYYhhYYGGhYGGGhhjhHHHHHOOOOOh...........",
    ".............hhhhhYWWhBNNTTTNZhHoGGhGGooHh.hhHHHOOOOh............",
    "..........hhhWWWhYWYhZULLLLTUVZhHoGGhooOHh...hhHOOhh.............",
    "........hhWWWWWYhYYhZULWWTTTUVVZhHoGhOvvHh.....hhh...............",
    "......hhWWWWWWYhYYYhNTWWTTUUUUVNhHoohvHHh........................",
    ".....hWWWWWWYYYhGYYhNTTTUUUUUVVNhHooGhhh.........................",
    "....hgYYYYYYYYOhOYYhZUUUVVVVVTNZhHooOh...........................",
    "...hgYYYYYYOOOHhHGYHhNVVVNNNUTZhHHYoHh...........................",
    "..hgYYYYYOOHHHHHhGGoHhZNNNNNNZhHHYooh............................",
    ".hgYYYYYOHHHHHHHhOGGoHhBZZZZBhHYYooOh............................",
    ".hgYYYYOHHHHHHhhhHOGGoohhhhhhHYoooOHh............................",
    "hWWWWYOOHHHhhh...hHOOGoooooooooooOHhh............................",
    "hWWWWYOjHhh.......hHHOOOGoooooOOHHhoh............................",
    "hWWWWYYjh..........hHHHOOOOOOOHHHhGoh............................",
    "hWWWWYYjh...........hhhHHHHHHHhhhGGoh............................",
    "hWWWWYYYh..............hhhhhhhYGGGooh............................",
    "hOgYYYYYh...................hYGGGGoHh............................",
    "hOgYYYggYhh...............hhYGGGGGoHh............................",
    "hOOggYgggYYhhh.........hhhYYGGyGGoHHh............................",
    ".hOOggYYgggYYYhhhhhhhhhYYYGGyyGGoHHh.............................",
    ".hOOOgggYYYYggYYYYYYYYYYyyyyGGGoHHHh.............................",
    "..hOOOooggggYYYggggYYyyyYGGGGoovHHh..............................",
    "...hOOjjoyyyyygggGGYYYYYYGGGovvvHh...............................",
    "....hOjjjjyyyyggGGGYYYYYYoovvvvvh................................",
    ".....hjjjjoooyoooooYYYYYjvvvvvvh.................................",
    "......hhjjooooOOOOOOjjjjjvvvvhh..................................",
    "........hhooooOOOOOOjjjjjvvhh....................................",
    "..........hhhoOOOOOOjjjjhhh......................................",
    ".............hhhhhhhhhhh........................................."
  ] };

  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const sweep = (t - 5) * 7 - 55;
    key.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        let color = row[i];
        if (color === ".") continue;
        const d = Math.abs(i - j - sweep);
        if (d < 5 && "OGYogy".includes(color)) color = d < 2 ? "W" : "Y";
        dot(key.x + i, key.y + j, color);
      }
    });
    const radius = [1,2,4,3,1][t - 10];
    if (radius) {
      for (let i = -radius; i <= radius; i++) {
        dot(31 + i, 38, "W");
        dot(31, 38 + i, "W");
      }
      if (radius >= 3) dot(37, 41, "W");
    }
    return canvas;
  };
})();
return key_iso;
},
function(){
const ship_iso = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 83;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", S: "#8893b6", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", R: "#f43c49", E: "#bf1c39", M: "#7e1933",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", q: "#363047", b: "#455173", s: "#7182a5",
    c: "#c5d8ee", w: "#f1f9ff", m: "#571e33", t: "#de2d3e",
    p: "#ff635d", h: "#512531", v: "#572430", o: "#ee9627",
    y: "#fff8bb", N: "#234190", U: "#399df5", T: "#1e73d6",
    L: "#89e7ff", V: "#9f4628", J: "#dd7436", F: "#ffa543",
    l: "#65caff", n: "#1c295d", u: "#267fe2", z: "#442132",
    j: "#c75524", X: "#b96429"
  };

  const hull = { x: 9, y: 34, rows: [
    ".................zz............................................",
    "...............zzGGzz..........................................",
    ".............zzGGGYYGzz........................................",
    "...........zzGGGHHHGYYGzz......................................",
    ".........zzGGGHHHHHHHGYYGzzz...................................",
    ".......zzGGGHHHHHXXXHHHGYYGOzz.................................",
    ".....zzGGGHHHHHXXXXXXXHHHHYYGGzz...............................",
    "...zzGGGHHHHHXXXXXXXXJJJXHHHYYYGzzz............................",
    ".zzGGGHHHHHXXXXXXXXJJJJJJJXHHHGYYGOzz..........................",
    "zGGGHHHHHXXXXXXXXJJJJJJJJJJJXHHHGYYGOzz........................",
    ".zGGGHHXXXXXXXXJJJJJJJJJJJJJJJXXHHHYYGGzz......................",
    ".zHGGGGHXXXXXJJJJJJJJJJJJJJJJJJJJXHHHYYGGzzz...................",
    "..zJOGGGGHXXXXJJJJJJJJJJJJJJJJJJJJJXXHHYYGGOzz.................",
    "..zjjOGGGGGHXXXXJJJJJJJJJJJJJJJJJJJJVVXHHYYGGOzz...............",
    "...zjjOGGGGGGHXXXXJJJJJJJJJJJJVJJJJJJJVVXHHYYGGOzz.............",
    "...zjjjOOGGGGGGHXXXXJJJJJJJJJJJVVJJJJJJJVVXXHYYGGOzz...........",
    "....zjjjFOOGGGGGGXXXXXJJJJJJJJJJJVVJJJJJJJVVXXHYYYGOzz.........",
    "....zHjjjjFOOGGGGGGXXXXXJJJJJJJJJJJVVJJJJJJJVVXXHHYYGOz........",
    ".....zHjjjjjFOOGGGGGGXXXXXJJJJJJJJJJJVVJJJJJJJVVXXHHYYOzz......",
    ".....zHHHjjjjjFOOGGGGGGXXXHHFFJJJJJJJJJVVJJJJJJJVVXHHGYYOzz....",
    "......zHHHHjjjjjFOOGGGGGGGXXHHFFFJJJJJJJJVVJJJJJJJVVXHHGYYOzzz.",
    "......zHHHVHHjjjjjFOOGGGGHGGGXXHHFFFFJJJJJJVVJJJHHJJJXXHHGGGGGz",
    ".......zHHHVVHHjjjjjFOOGGGGGHGGGXXHHHFFFJJJJJVVFJJJJJJXXHGGGGOz",
    "........zHHHHVJHHjjjjjjOOOGGGGGHGGGXXHHHFFFFFHJJJJJXXGGGGGGOHHz",
    ".........zzHHHHJJHHjjjjjjjOOOOGGGGGGGGGGXXXJJJJXGGGGGHGGGOHHHz.",
    "...........zzHHHHJJHHjjjjjjjFFOOOGGGGGHHGGGGGGGGHHHGGGOOHHHvHz.",
    ".............zHHHHHJJHHjjjjjjjjFFOOOOGGGGGGGGGGGGGGGOOHHHvvHz..",
    "..............zzHHHHHJJHHHjjjjjjjjFFFOOOOOOOOOOOOOOJOHHHVvvHz..",
    "................zzHHHHHJJjHHHjjjjjjjjjFFFFJJJJJvJGJOHHHVvvHz...",
    "..................zzHHHHHJJJjHHjjjjjjjjjjjFFFJvJJGHOHvVvvHz....",
    "....................zHHHHHHHJJJHHHjjjjjjjjjjjjvJGHOHvVvvvz.....",
    ".....................zzHHHHHHHHJJjHHHHHjjjjjjvJGHOHvVvvvz......",
    ".......................zzHHHHHHHHJJJjjjHHHHHvHGHOHVVvvvz.......",
    ".........................zzHHHHHHHHHJJJJjjvvVGHOHVvvvvz........",
    "...........................zzzHHHHHHHHHHvvJGGOOHVvvvHz.........",
    "..............................zzHHHHHHHvHHGHOHVVvvvHz..........",
    "................................zzzHHHHHHGHOHVHHHHzz...........",
    "...................................zzzzzzHHHHHHHzz.............",
    ".........................................zzzzzzz..............."
  ] };

  const flag = { x: 15, y: 9, rows: [
    ".mmmmmmmmmmmmmmmmmmmmmm.",
    "mppppppppppppppppppppppm",
    ".mRRRRPPPPPPPPPPPttttttm",
    "..mRRRRRRRRRRRRRRttttttm",
    "...mRRRRRRRRRRRRRttttttm",
    "....mRRRRRRRRRRRRttttttm",
    "...mRRRRRRRRRRRRRttttttm",
    "..mEEEEEEEEEEEEEEMMMMMMm",
    ".mEEEEEEEEEEEEEEEMMMMMMm",
    "..mmmmmmmmmmmmmmmmmmmmm."
  ] };

  const mast = { x: 36, y: 9, rows: [
    ".zzz..",
    "zyYGz.",
    "zYGGoz",
    "zGGoOz",
    "zoOOHz",
    "zOVHHz",
    "zOVHHz",
    "zOVHHz",
    "zOVHHz",
    "zOVHHz",
    "zOVHHz",
    "zOVHHz",
    "zOVHHz",
    "zOVHHz",
    "zOVHHz",
    "zOVHHz",
    "zOVHHz",
    "zOVHHz",
    "zOVHHz",
    "zOVHHz",
    "zOVHHz",
    "zOVHHz",
    "zOVHHz",
    "zOVHHz",
    "zOVHHz",
    "zOVHHz",
    "zOVHHz",
    "zOVHHz",
    "zOVHHz",
    "zOVHHz",
    "zOVHHz",
    "zOVHHz",
    "zOVHHz",
    "zOVHHz",
    "zOVHHz",
    "zOVHHz",
    "zOVHHz",
    "zOVHHz",
    "zOVHHz",
    "zOVHHz",
    "zOHHHz",
    "zOHHHz",
    "zHHHHz",
    ".zzzz."
  ] };

  const jib = { x: 44, y: 20, rows: [
    ".q.........................",
    "qSq........................",
    "qSSq.......................",
    ".qCSqq.....................",
    ".qSCSSq....................",
    ".qSAwSSq...................",
    "..qSAWCSq..................",
    "..qSAwWCSq.................",
    "...qSAWWCSq................",
    "...qSAwWWCSq...............",
    "...qSCAWWWCSqq.............",
    "....qCAwWWWwCSq............",
    "....qSCAwWWWwCSq...........",
    "....qSCAwwWWWwCSq..........",
    "....qSCCAWwwWWwCSq.........",
    "....qSCCAwWWwWWwCSq........",
    "....qSCCAwWWWwWWwSq........",
    "....qSSCAwWWWWwwwwSq.......",
    "....qSSCAwWWWWWWwwCSq......",
    "....qSSCAwWWWWWWWwwCSq.....",
    "....qSSCAwWWWWWWWWwCSq.....",
    "....qSCCAwWWWWWWWWWwCSq....",
    "....qSCCAwWWWWWWWWWwwCSq...",
    "....qSCCAwWWWWWWWWWWwCSq...",
    "...qSCCCAwWWWWWwwwwwwwCSq..",
    "...qSCCAwwwwwwwwwwwwwwCSq..",
    "...qCCCAwwwwwwCCCCCwwwwCSq.",
    "..qSCCAwwwCCCCCCCCCCCCCCSq.",
    "..qSCCACCCCAAAAAAAAAAAACCSq",
    ".qSCCCCAAAASSSSSSSSSSSSSSSq",
    ".qSCAAASSSSSSSSSqqqqqqqqqq.",
    ".qSSSSSSSqqqqqqq...........",
    "qSSSSSqqq..................",
    "qSSqqq.....................",
    ".qq........................"
  ] };

  const mainSail = { x: 11, y: 17, rows: [
    "..................................zz...",
    "................................zzFFz..",
    "..............................zzYYJJz..",
    "............................zzFFGGHHz..",
    "..........................zzFFJJOOzz...",
    "........................zzFFJJHHzzNn...",
    "......................zzFFJJHHzzTTNNn..",
    "....................zzFFJJHHzzTTTTTNn..",
    "..................zzFFJJHHzzTTTlTTTNn..",
    "................zzFFJJHHzzccTlllTTTNNn.",
    "..............zzFFJJHHzzcccWWlllTTTTNn.",
    "............zzFFJJHHzzcccWWWWLLllTTTNn.",
    "..........zzFFJJHHzzTTcWWWWWWLLLUTTTNNn",
    "........zzFFJJHHzzTTTllWWWwWwWUUUTTTTNn",
    "......zzFFJJHHzzTTTlLlllwwwwwwUUUUTTTNn",
    "....zzFFJJHHzzccTllLLLUUwwwwwwwUUUTTTNn",
    "..zzYFJJHHzzcccWWLLLUUUUwwwwwwwuUUTTNNn",
    ".zFYGJHHzzcWWWWWWWUUUUUUUwwwwCuuuuTTNNn",
    "zFJGOHzzTllWWWWWwwUUUUUUUwwCCCuuuTTTNn.",
    "zJHOzzTllllWWWwwwwUUUUUUUCCCCCuuuTTTNn.",
    "zHzzTllllllWWWwwwwwUUUUuCCCCCCuuuTTNNn.",
    ".z.nTllLLlllwwwwwwwuuuuuCCCCCTTTTTTNNn.",
    "...nTLLLLLUUwwwwwCuuuuuuCCCccTTTTTTNn..",
    "....nLULUUUUUwwCCCuuuTTccccccTNTTTNNn..",
    "....nLUUUUUUUCCCCCuTTTTcccccNNNNNNNNn..",
    ".....nUUUUUUCCCCCTTTTTSSSSSSNNNNNNNn...",
    ".....nUUUUuuCCCccTTTNNSSSSSSNNnNNNn....",
    "......nuuuuuCcccNTNNNNSSSSSSnn.nnn.....",
    ".....nuuuuucccSSNNNNNNnnnnnn...........",
    ".....nuuuTTccSSSNNNNnn.................",
    "......nnTTScSSSSnNnn...................",
    "........nnSSSSnn.n.....................",
    "..........nnSn.........................",
    "............n.........................."
  ] };

  const rail = { x: 9, y: 41, rows: [
    ".hh.............................................................",
    "hYGhh...........................................................",
    "hGYYGhh.........................................................",
    "hOGyYYGhh.......................................................",
    ".hGGyyYYGhh.....................................................",
    ".hOGGGyyYYGhh...................................................",
    ".hOOOGGGyyYYGhhh................................................",
    ".hHHOOOGGGyyYYGGhh..............................................",
    "..hHHHOOOGGGyyYYGGhh............................................",
    "...hhHHHOOOGGGGGYYGGhh..........................................",
    ".....hhHHHOOOGGGGGYYYGhhh.......................................",
    ".......hhhKKKhOGGGGGGYYYGhh.....................................",
    ".........hKCAKOOOGGGGGGGYYYhhh...............................hh.",
    ".........hKsbKHHOOOOGGGGGGGYYYhhh.........................hhhYYh",
    "..........HKKHhHHHHOOOGGGGGYYGYYYhhhh.................hhhhYYYGGh",
    "...........JOh.hhhHHOOOOOGGGGYYYGYYYYhhhh..........hhhGYYYGYYGh.",
    "..................hhKKKhOOOOGGGGYYYYGYYYYhhhhhhhhhhGYYYYYYYGOHh.",
    "...................hKCAKHHOOOOOGGGGGYYYGGYYYYYYYYYYYGYYGGOOHHh..",
    "...................hKsbKhhHHOOOOOOGGGGGYYGGGGGGGGGGGGOOOHHHhh...",
    "....................HKKH..hhhHHHOOOOOOGGGGGGGGGGGGOOOHHHhhh.....",
    ".....................JOh.....hhOOOHHHHOOOOOOOOOOOOHHHhhh........",
    "..............................hKKKhhhhhHHHHHHHHhhhhhh...........",
    "..............................hKCAK....hhhhhhhh.................",
    "..............................hKsbK.............................",
    "...............................HKKH.............................",
    "................................JOh............................."
  ] };

  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }

  function flutter(wind, dx, dy) {
    const width = flag.rows[0].length;
    for (let i = 0; i < width; i++) {
      const flex = Math.min(0.8, 1 - i / width);
      const lift = Math.round(Math.max(i, 3) * 0.14 + 1.7 * flex * Math.sin(wind - 4 * flex + 2));
      flag.rows.forEach((row, j) => {
        if (row[i] !== ".") dot(flag.x + dx + i, flag.y + dy + j + lift, row[i]);
      });
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const wave = frame % 36 * Math.PI / 18;
    const dy = Math.round(1.7 * Math.sin(wave));
    const dx = Math.round(0.9 * Math.sin(wave * 2));
    paint(hull, dx, dy);
    flutter(frame % 18 * Math.PI / 9, dx, dy);
    paint(mast, dx, dy);
    paint(jib, dx, dy);
    paint(mainSail, dx, dy);
    paint(rail, dx, dy);
    return canvas;
  };
})();
return ship_iso;
},
function(){
const mail_iso = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#554359", B: "#595575", S: "#868eb0", C: "#daeaff",
    W: "#fffefd", R: "#f43c49", E: "#bf1c39", M: "#7e1933",
    P: "#ff8980", w: "#f1f9ff", m: "#571e33", e: "#9d2037",
    t: "#de2d3e", p: "#ff635d", i: "#ffb198", v: "#987e85",
    T: "#accff7", V: "#c1abb5", I: "#ffeed1", J: "#fff8e9",
    L: "#edd4c2", N: "#8faedc", U: "#bcdfff"
  };

  const envelope = { x: 8, y: 8, rows: [
    "..........................................DDDD................",
    "........................................DDCCWBD...............",
    "......................................DDCCWWCCND..............",
    "....................................DDCCWWCCCUUID.............",
    "..................................DDCCWWCCCCCUTBD.............",
    "................................DDCCWWCCCCCCUUNBID............",
    "..............................DDCCWWCCCCCCCCUTNLID............",
    "............................DDCCWWCCCCCCCCCUTNBLLID...........",
    "..........................DDCCWWCCCCCCCCCCCUTNLLLID...........",
    "........................DDCCWWWCCCCCCCCCCCUTNBJLLLID..........",
    "......................DDCCWWWWCCCCCCCCCCCUUTNBJLLLID..........",
    "....................DDCCWWWWCCCCCCCCCCCUUUTSBJJJLLLID.........",
    "..................DDCCWWWWCCCCCCCCCCCUUUUTTSBJJJLLLID.........",
    "................DDCCWWWWCCCCCCCCCCCUUUUUUTSNBJJJJLLLID........",
    "..............DDCCWWWWCCCCCCCCCCCUUUUUUUTTSBJJJJJLLLID........",
    "............DDCCWWWWCCCCCCCCCCCUUUUUUUUTTSNBJJJJJJLLLID.......",
    "..........DDCCWWWWCCCCCCCCCCCUUUUUUUUTTTTSBJJJJJJJLLLID.......",
    "........DDCCWWWWCwwCCCCCCCCUUUUUUUUTTTTTSNBJJJJJJJJLLLID......",
    "......DDCCWWWWCwwCCCCCCCCUUUUUUUUTTTTTTTSBBJJJJJJJJLLLID......",
    "....DDCCWWWWCwwCCCCCCCCUUUUUUUUTTTTTTTTTSBJJJJJJJJJJLLLID.....",
    "..DDCCWWWWCwwCCCCCCCCUUUUUUUUUTTTTTTTTTSNBJJJJJJJJJJLLLID.....",
    ".DCCWWWWCwwCCCCCCCCUUUUUUUUUTTTTTTTTTTTSBBJJJJJJJJJJJLLLID....",
    "DCWWWWCwwCCCCCCCCUUUUUUUUUTTTTTTTTTTTTSNBJJJJJJJJJJJJLLLID....",
    "DBCCCwwCCCCCCCCUUUUUUUUUTTTTTTTTTTTTTTSBBJJJJJJJJJJJJJLLLID...",
    "DIBNCCCCCCUUUUUUUUUUUUTTTTTTTTTTTTTTTSNBVVJJJJJJJJJJJJLLLID...",
    "DSIBBNNTCCCCUUUUUUUTTTTTTTTTTTTTTTTTTSBBBBBBBJJJJJJJJJJLLLID..",
    "DSIWWBBBBNNUCCCCTTTTTTTTTTTTTTTTTTTTNNBIIIVVVBBJJJJJJJJLLLID..",
    "DSSIWWWBBBBBNNNTCCCCTTTTTTTTTTTTTTTTNBBJIIIIIVVBBVJJJJJJLLLID.",
    "DSSIWWWWJJJBBBBBNNNTCCCCTTTTTTTTTTTNBBWWWWWIIIIVVBBVVJJJLLLID.",
    ".DSIIWWWJJJJJJJBBBBBNNNTCCTTTTTTTTNBBJJJJJJWWJIIIIVBBBVJJLLLID",
    ".DSSIWWWWJJJJJJJJJJBBBBNNNNTTTTTNNBBBJJJJJJJJWWWJIIIIVBBVVLLID",
    "..DSIIWWWJJJJJJJJJJJJJJBBBBNNNNBBBBBJJJJJJJJJJJJWWWJIIIVBBVVID",
    "..DSSIWWWWJJJJJJJJJJJJJVBIWBBBBBBJJJJJJJJJJJJJJJJJJWWJJIIIBBID",
    "..DSSIIWWWJJJJJJJJJJJJVBVJWJJJJJJJJJJJJJJJJJJJJJJJJJJWWJJIIIID",
    "...DSSIWWWWJJJJJJJJJJJVBIWJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJIIIVLD",
    "...DSSIIWWWJJJJJJJJJJVBVJWJJJJJJJJJJJJJJJJJJJJJJJJJJJJIIIILLVD",
    "....DSIIWWWJJJJJJJJJJVBIWJJJJJJJJJJJJJJJJJJJJJJJJJJJIIIILLLVvD",
    "....DSSIIWWWJJJJJJJJVBVJWJJJJJJJJJJJJJJJJJJJJJJJJJIIIILLLLVvVD",
    ".....DSIIWWWJJJJJJJJVBIWJJJJJJJJJJJJJJJJJJJJJJJJIIIILLLLVVvVD.",
    ".....DSSIIWWWJJJJJJVBVJWJJJJJJJJJJJJJJJJJJJJJJIIIILLLLVVvvVD..",
    ".....DSSIIWWWJJJJJJVBIWJJJJJJJJJJJJJJJJJJJJJIIIILLLLVVvvVVD...",
    "......DSIIIWWWJJJJJBVJWJJJJJJJJJJJJJJJJJJJIIIILLLLVVvvVVDD....",
    "......DSSIIWWWJJJJVBIWJJJJJJJJJJJJJJJJJJIIIILLLLVVvvVVDD......",
    ".......DSIIIWWWJJJBVJWJJJJJJJJJJJJJJJJIIIILLLLVVvvVVDD........",
    ".......DSSIIWWWJJVBIWJJJJJJJJJJJJJJJIIIILLLLVVvvVVDD..........",
    ".......DSSIIIWWWJBVJWJJJJJJJJJJJJJIIIILLLLVVvvVVDD............",
    "........DSSIIWWWVBIWJJJJJJJJJJJJIIIILLLLVVvvVVDD..............",
    "........DSSIIIWWBVJWJJJJJJJJJJIIIILLLLVVvvVVDD................",
    ".........DSIIIWVBIWJJJJJJJJJIIIILLLLVVvvVVDD..................",
    ".........DSSIIIBVJWJJJJJJJIIIILLLLVVvvVVDD....................",
    "..........DSIIVBIWJJJJJJIIIILLLLVVvvVVDD......................",
    "..........DSSIBVJJJJJJIIIILLLLVVvvVVDD........................",
    "..........DSSIBIJJJJIIIILLLLVVvvVVDD..........................",
    "...........DSSIIIIIIIILLLLVVvvVVDD............................",
    "...........DSSIIIIIILLLLVVvvVVDD..............................",
    "............DSSIIILLLLVVvvVVDD................................",
    "............DSSBBBLLVVvvVVDD..................................",
    ".............DSBBBVVvvVVDD....................................",
    ".............DSBBBvvVVDD......................................",
    "..............DBBBVVDD........................................",
    "...............DDDDD.........................................."
  ] };

  const seal = { x: 30, y: 26, rows: [
    ".............mmm....",
    "...........mmRppmm..",
    "..........mRpiiipRm.",
    ".........mRpiPRRRtEm",
    "..mmmm...mRPRRRRttEm",
    ".mRpppmmmRpRRRRRtEEm",
    "mRpiiipRmRRRRRRtEEem",
    "mPWwwipRRRRRRRtEEemM",
    "mPWWipRRRRRRRtEEEemm",
    "mPWiPRRRRRRRtEEEemM.",
    "mRppRRRRRRRtEEEeemm.",
    "MmRRRRRRRttEEEeemM..",
    "mMmEtRRRttEEEeemMm..",
    ".mMmEEtttEEEEeemm...",
    "..mMMmeEEEEEEemM....",
    "...mmMMmeeeeeemm....",
    ".....mmMMmeeemM.....",
    ".......mmMMmmMm.....",
    ".........mmMMm......",
    "...........mm......."
  ] };

  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x, y, 1, 1);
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
    paint(envelope);
    const lift = [0,-1,-3,-4,-4,-3,-1,0,1,0,-1,-1,0][frame % 32] || 0;
    paint(seal, 0, lift);
    return canvas;
  };
})();
return mail_iso;
},
function(){
const bell_iso = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#401c24", W: "#fffefd", G: "#f5a826", Y: "#fff28a",
    O: "#d37c27", H: "#773125", g: "#ffdb56", T: "#ffcf36",
    V: "#99451f", u: "#ffc02e", F: "#ffe668", j: "#b85422",
    l: "#fffbbc", Z: "#ea8a1a"
  };

  const bell = { x: 13, y: 9, rows: [
    "........................GGGGG........................",
    "......................GYYTTTTG.......................",
    ".....................GWWYYTTTGO......................",
    "....................GWWYGGGOTGOO.....................",
    "...................GYWYOHH.HOGGO.....................",
    "...................TYTOH....HGGOV....................",
    "..................GTTOH......OGOV....................",
    "..................GTGOH......OGOV....................",
    "..................GTGOH......OGOV....................",
    "..................GTGOH.....OGGOV....................",
    "...................GGOOHHHHOGGOV.....................",
    "...................OGGGOGGGGGOV.YH...................",
    ".................GH.VOOGGGGOOV.OYYHG.................",
    "...............GGHGG..VVOOOVV.OYYGGHGG...............",
    "..............GTTHjGGY...DDD.YYYGGjHTTG..............",
    ".............GTTTYHjGGGGGGYGGGGGGjHTTTTG.............",
    "............GTTYYYYHjjjGGGGGGGjjjHTuuGTTG............",
    "...........GTTYYYllWHjjjjjjjjjjjHgguuGGTTG...........",
    "..........GTTFYYlWWWWHHHHHHHHHHHTTuggGGGTTG..........",
    "..........TTFYYlWWWWlFTTTTTTTTTTTuuFugGGGTT..........",
    ".........GTGYYlWWWWWFTTTTTTTTTTTTuuuFGgGGOTG.........",
    ".........TGGYlWWWWWlFTTTTTTTTTTTuuuuuFgGGOOT.........",
    ".........TGYYlWWWWlFTTTTTTTTTTTTuuuuuFGgGOOT.........",
    "........GGGYlWWWWWFFTTTTTTTTTTTuuuuuuGFGGGOOG........",
    "........TGGYlWWWWYFTTTTTTTTTTTuuuuuuuGGGGGOOT........",
    "........TGGlWWWWlYFTTTTTTTTTTTuuuuuuuGGGGOGOT........",
    "........GGYlllllYFTTTTTTTTTTTuuuuuuuuGGGGOGOO........",
    "........GGYYYllYYTTTTTTTTTTTTuuuuuuuuGGGGOGOO........",
    "........GGYYYYYYFTTTTTTTTTTTuuuuuuuuuGGGGOGOO........",
    "........GGYYYYYYTTTTTTTTTTTTuuuuuuuuuGGGGOGOO........",
    "........GGGGYYlYTTTTTTTTTTTuuuuuuuuuuGGGGOGOO........",
    "........GZGGlWWYTTTTTTTTTTuuuuuuuuuuuGGGGOGOO........",
    "........GZGGlWWYTTTTTTTTTTuuuuuuuuuuuGGGGOGOO........",
    "........GZGGYYYTTTTTTTTTTuuuuuuuuuuuuGGGGOOOO........",
    "........GZGGFTTTTTTTTTTTTuuuuuuuuuuuuGGGGOOOO........",
    "........GZGGFTTTTTTTTTTTuuuuuuuuuuuuGGGGGOOZO........",
    "........OOZGTTTTTTTTTTTuuuuuuuuuuuuuGGGGGZZOO........",
    "........YYOZOOOOOTTTTTTuuuuuuuuuuuuGOOOOOOOYY........",
    ".......OOOYYYYYYYOOOOOOOOOOOOOOOOOOOYYYYYYYjjjO......",
    "......OOOOYOOOOOOYYYYYYYYYYYYYYYYYYYOOOOOOjjOOj......",
    ".....FFFYYYYYOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOGGGG.....",
    "....GFYYYYYYWWYFFOOOOOOOOOOOOOOOOOOOuuOOOFFGGGGGG....",
    "..GGGYYYYYYWWWWWYFFTTTTTTTTTTTTTTTuuuuuFFuGGGGGGGZZ..",
    "YGGGGYYYYWWWWWWYFFFTTTTTTTTTTTTTTTuuuFFuuuGGGGGGGZZZu",
    "GYYGGYYYWWWWWWWFFFFTTTTTTTTTTTTTTTuuuuuuuuGGGGGGGZuuZ",
    "OGGYYYYYYWWWWWYFFFFTTTTTTTTTTTTTTTuuuuuuuuGGGGGGuuZZV",
    ".OOGGYYYYYWWWYFFFYYTTTTTTTTTTTTTTTuuuuuuuuGGGGuuZZVV.",
    "..OOGGGYYYYYYFFFFFFYYYYYYYYTTTTTTTuuuuuuuuuuuuZZVVV..",
    "...OGGGGGGGYYYYYYFFTTTTTTTTTTTTTTTuuYYYYYYZZZZVVVV...",
    "....GGGGGGGGGGGGGYYYYYYYYYYYYYYYYYYYZZZZZZVVVVVVV....",
    "......GGGGGGTTTTTGGGGGGGGGGGGGGGGGZZjjjjVVVVVVV......",
    ".........GGGTTTTTOOOOOOOOOOOOjjjjjjjjjjjVVVV.........",
    ".............TTTTOOOOOOOOOOOOjjjjjjjjjjj.............",
    "..................OOOOOOOOOOOjjjjjj.................."
  ] };

  const clapper = { x: 32, y: 54, rows: [
    ".....VVVVV.....",
    "...VVVVVVVVV...",
    "..VVVVVVVVVVV..",
    ".VVVVVVVVVVVVV.",
    ".VVVVVVVVVVVVV.",
    "VVVVVVVVVVVVVVV",
    "VVVVVVVVVVVVVVV",
    "OOOOOOOOOOOOOOO",
    "OOOOOOOOOOOOOOO",
    "OOOOOOOOOOOOOOO",
    ".OOYYOOOOOGOOO.",
    ".OYWWYTTTTGOOO.",
    "..TYYTTTTGTOO..",
    "...GGGGGGGGO...",
    ".....GGGGG....."
  ] };

  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x, y, 1, 1);
  }

  // 吊り輪を軸に横と縦を一度ずつずらし、画素の隙間を防ぎます。
  function swing(part, lean) {
    for (const outline of [true, false]) {
      part.rows.forEach((row, j) => {
        const y = part.y + j;
        const shift = Math.round((y - bell.y - 6) * lean);
        for (let i = 0; i < row.length; i++) {
          if (row[i] === ".") continue;
          const x = part.x + i + shift;
          const py = part === clapper ? y : y - Math.round((x - bell.x - 26) * lean);
          if (outline) {
            dot(x - 1, py, "D");
            dot(x + 1, py, "D");
            dot(x, py - 1, "D");
            dot(x, py + 1, "D");
          } else dot(x, py, row[i]);
        }
      });
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const angles = [0,2,5,7,6,3,-2,-6,-8,-6,-2,2,5,5,3,0,-3,-3,-2,0,1,1];
    swing(clapper, (angles[t - 1] || 0) * Math.PI / 240);
    swing(bell, (angles[t] || 0) * Math.PI / 180);
    return canvas;
  };
})();
return bell_iso;
},
function(){
const cart_iso = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 85;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#666685", S: "#9fa5c3",
    A: "#c5cfeb", C: "#f0f3ff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", q: "#34324e",
    b: "#515375", s: "#818cad", m: "#571e33", t: "#de2d3e",
    p: "#ff635d"
  };

  const cart = { x: 14, y: 14, rows: [
    "................qqq..........................................",
    "...............qCCCqq........................................",
    "...............qSSSCCqq......................................",
    "...............qsssSSCqqq....................................",
    "................qqqssqSAsq...................................",
    "...................qqqSAsqqq.................................",
    ".....................qSqqWWWqq...............................",
    ".....................qqWWAAqWWqq.............................",
    "...................qqWWAASSqAAWWqq...........................",
    ".qqq.............qqWWAASSqqqssAAWWqq.........................",
    "qWWWqq.........qqWWAASSqqsq.qqssAAWWqq.......................",
    "qCCCWqqq.....qqWWAASSqqSAsq...qqssAAWWqq.....................",
    "qSSSqWASq..qqWWAASSqq..qSAsq....qqssAACCqq...................",
    ".qqqqWASqqqWWAASSqq....qSAsq......qqssAACCqq.................",
    "....qqWqqWWAASSqqb.....qSAsq......sbqqssAACCqq...............",
    ".....qqqWAASSqq.sb.....qSSSS......sb..qqssAACCqq.............",
    ".....qWWqqSqq....sb....SSbbbSS....sb....qqssAACCqq...........",
    ".....qCCWWqq.....sb..SSbbSAsbbSS..sb......qqssAACCqq.........",
    ".....qssCCWWqq...sbSSbb.qSAsq.bbSSsb.....sb.qqssAACCqq.......",
    "......qqssCCWWqq.SSbb...qSAsq...bbSS.....sb...qqssAACCqq.....",
    "......qWqqssCCWWqqb.....qSAsq....sbbSS...sb.....qqssAACCqq...",
    "......qWASqqssCCWWqq....qSAsq....sb.bbSS.sb.......qqssAACqqq.",
    ".......qWASSqqssCCWWqq..qqSAsq...sb...bbSSb......sb.qqsqqCCqq",
    ".......qWSSbb.qqssCCWWqqqqSAsq...sb.....bbSS.....sb..qqCCSSqq",
    ".......qWWWq...WqqssCCWWqqSAsq...sb.....sbbbSS...sbqqCCSSssq.",
    ".......qsssWW..WsbqqssCCWWqqq....sb.....sb..bbSS.qqCCSSssqqq.",
    "........bbbssWWWsbsbqqssCCWWqq...sb.....sb....bqqCCSSssqqsq..",
    "........qWAbbssWWbsb..qqssCCWWqq.sb.....sb...qqWWSSssqqqAsq..",
    "........qWASqbbssWWb..WsqqssCCWWqqb.....sb.qqWWSSssqqS.qAsq..",
    "........qWASq..bbssWW.WsbqqqssCCWWqq....sqqWWSSssqq.bbCCsq...",
    ".........qWASq..WbbssWWsbq..qqssCCWWqqqqqWWSSssqqb..CCSSsq...",
    ".........qqqSq..WsbbbssWWq....qqssCCWWqWWSSssqqASbCCSSbbq....",
    ".........qWWqq..Wsb..bbssWW...WsqqssCqCSSssqq..ACCSSbbAsq....",
    "........qqAAWWqq.Wsb...bbssWW.Wsb.qqsqSssqq...CCSSbb.qAsq....",
    "........qqssAAWWqqsb...WsbbssWWsb...CSsqq...CCSSbb..qAsq.....",
    "........qCqqssAAWWqq...Wsb.bbssWW..qCSqq..CCSSbbb...qAsq.....",
    "........qCSsqqssAAWWqq.Wsb...bbssWWqCSsqCCSSbbSb...qqsq......",
    ".......qCSsq..qqssAAWWqqsb....WbbssqCSsqSSbb.ASb.qqCCqq......",
    ".......qCSsq....qqssAAWWqq....WsbbbqCSsqbb...ASqqCCSSq.......",
    ".......qCSsqq.....qqssAAWWqq..Wsb..qCSsq.....qqCCSSbbq.......",
    "........qqqWWqq.....qqssAAWWqqWsb..CSSsq...qqCCSSbbqq........",
    "........qssCCWWqq.....qqssAAWWqqb..CSSsq.qqCCSSbbqq..........",
    ".........qqssCCWWqq.....qqssAAWWqqqCSsqqqCCSSbbqq............",
    "...........qqssCCWWqq.....qqssAAWWqCSsqCCSSbbqq...qq.........",
    ".............qqssCCWWqq.....qqssAAqCSsqSSbbqq...qqCCq........",
    "...............qqssCCWWqq.....qqssqCSsqbbqq...qqCCAAq........",
    ".................qqssCCWWqq.....qqsqqqbqq...qqCCAAssq........",
    "...................qqssCCWWqq.....qqsqq...qqCCAAssqq.........",
    ".....................qqssCCWWqq...qAqbq.qqCCAAssqq...........",
    ".......................qqssCCWWqqqASbqqqCCAAssqq.............",
    ".........................qqssCCWWqASbqCCAAssqq...............",
    "...........................qqssCCqASbqAAssqq.................",
    ".............................qqssqASbqssqq...................",
    "...............................qqsqqqsqq.....................",
    ".................................qqsqq.......................",
    "...................................q........................."
  ] };

  const grip = { x: 10, y: 11, rows: [
    ".....................KK..",
    "...................KKmmK.",
    ".................KKmmppmK",
    "...............KKmmpPRRmK",
    ".............KKmmpPPRRRmK",
    "...........KKmmpPPRRREEmK",
    ".........KKmmpPPRRREEMMmK",
    ".......KKmmpPPRRREEMMmmK.",
    ".....KKmmpPWRRREEMMmmKK..",
    "...KKmmpPWWRREEMMmmKK....",
    "..KmmpPWWRREEMMmmKK......",
    ".KmpPPWRREEMMmmKK........",
    "KmmppRREEMMmmKK..........",
    "KmRPRtEMMmmKK............",
    "KmRRtEMmmKK..............",
    "KmttEMmKK................",
    "KmmMMmK..................",
    ".KmmmK...................",
    "..KKK...................."
  ] };

  const backWheel = { x: 38, y: 45, rows: [
    "...KKKKK...",
    "..KqqqqqK..",
    ".KqBBbqqqK.",
    "KqbssbBDqqK",
    "KqssBbsbDqK",
    "KqbBBsbbDqK",
    "KqbsBssbDqK",
    "KqbbsbbDDqK",
    ".KqbbbDDqK.",
    "..KqqqqqK..",
    "...KKKKK..."
  ] };

  const nearWheel = { x: 20, y: 53, rows: [
    "...KKKKK...",
    "..KqqqqqK..",
    ".KqBBbqqqK.",
    "KqSAsbBDqqK",
    "KqAACSsbDqK",
    "KqSCCASbDqK",
    "KqSACAsbDqK",
    "KqbSASbDDqK",
    ".KqbbbDDqK.",
    "..KqqqqqK..",
    "...KKKKK..."
  ] };

  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }

  function roll(wheel, dx, dy, angle) {
    paint(wheel, dx, dy);
    const x = wheel.x + dx + 4, y = wheel.y + dy + 5;
    const u = Math.round(2 * Math.sin(angle));
    const v = -Math.round(2 * Math.cos(angle));
    dot(x + u, y + v, "W");
    dot(x + u + 1, y + v, "W");
    dot(x - u, y - v, "B");
    dot(x - u + 1, y - v, "B");
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const phase = frame % 36 * Math.PI / 18;
    const travel = Math.round(2.45 * Math.sin(phase));
    const dy = Math.round(1.22 * Math.sin(phase));
    const angle = 0.85 * Math.sin(phase) - 0.6;
    roll(backWheel, travel - 1, dy, angle);
    roll(backWheel, travel + 22, dy + 11, angle);
    paint(cart, travel, dy);
    paint(grip, travel, dy);
    roll(nearWheel, travel, dy, angle);
    roll(nearWheel, travel + 22, dy + 11, angle);
    return canvas;
  };
})();
return cart_iso;
},
function(){
const heart_iso = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 72;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#620e2a", W: "#fffefd", R: "#ff404c", E: "#b61736",
    P: "#ff8980", T: "#d01c45", J: "#ffb3a3", L: "#ffe9db",
    U: "#ff5860", V: "#981835", N: "#801630", Z: "#5a1831",
    F: "#e62942", Q: "#f53149", X: "#ff7474"
  };

  const heart = { x: 8, y: 10, rows: [
    "............ZZZZZ.....................ZZZZZ............",
    ".........ZZZUUUUUZZZ...............ZZZUUUUUZZZ.........",
    ".......ZZXXXUUUUUUUUZZ...........ZZUUUUUUUUUUUZZ.......",
    "......ZXXXXXXXXUUUUUUTZ.........ZTUUUUUUUUUUUUUUZ......",
    ".....ZPPPPPPPXXXUUUUUQTZ.......ZTXXXXXXXUUUUUUUUUZ.....",
    "....ZPPPPPPPPPPXXXUUUQQTZ.....ZTFPPPPPXXXUUUXUUUUUZ....",
    "...ZPPPPPPJJJJJPXXUUUQQQTZ...ZTFFPPPPJJJJXUUUXUUUUUZ...",
    "..ZPPPPPJLWWWWLJPXXUUQQQQTZ.ZTFFFPPJJLLLJXXUUUPXRRRRZ..",
    ".ZPPPPPJWWWWWWLPPXXUUQQQQTTZTTFFFPJLLJJJPPXXUURPXRRRRZ.",
    ".ZPPPPJWWWWLJJPPPPXXUQQQQFTZTFFFFJLLJPPPPPXXUURRPXRRRZ.",
    ".ZPPPJLWWWLJPPPPPPXXUQQQQFTZTFFFFJJPPPPPPPXXUURRRXRRRZ.",
    "ZQPPPLWWWLPPPPPPPPXXUQQQQFTTTFFFFPPPPPPPPPXXUURRRRXRRFZ",
    "ZQPPJLWWWJPPPPPPPXXUUQQQQFTTTFFFFPPPPPPPPPXXUURRRRXRRFZ",
    "ZTQPJWWLLPPPPPPPPXXUUQQQQFFTFFFFPPPPPPPPPXXUUURRRRRRFVZ",
    "ZTQPJLLJPPPPPPPPXXUUUQQQQFFXFFXPPPPPPPPPXXUUURRRRRRRFVZ",
    "ZTFFPPPPPPPPPPPXXXUUURRQQFFXFUXXXPPPPPXXXUUUURRRRRRTTVZ",
    "ZTFFQXPPPPPPPXXXUUUURRRRRFFUUUUXXXXXXXXXUUUURRRRRRFTTVZ",
    "ZTFFQJJJXXXXXXXUUUURRRRRRRRURUUUUUUUUUUUUURRRRRRRFFTTVZ",
    "ZTFFJWWLXXXXUUUUUURRRRRRRRRURRRUUUUUUUUURRRRRRRRRFFTTVZ",
    "ZTFFJWWJUUUUUUUUURRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRFFTTVZ",
    "ZTEFQJJUUUUUUURRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRFFTEVZ",
    "ZVTFQQQRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRFFFTVVZ",
    "ZVTEFQQRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRFFTEVVZ",
    "ZVVTFQQQRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRFFFTVVVZ",
    "ZVVVTFQQQRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRFFFTVVVVZ",
    "ZVVVTTFQQRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRFFTTTVVVZ",
    "ZVVVVTTFQQRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRFFTTTVVVVZ",
    "ZNVVVVTTFQQRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRFFTTTVVVVDZ",
    ".ZVVVVVTTTQQRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRFFTTTVVVVVZ.",
    ".ZNVFVVVTTTQQRRRRRRRRRRRRRRRRRRRRRRRRRRRRRFFTTTVVVEVDZ.",
    "..ZNVFVVVTTTQQRRRRRRRRRRRRRRRRRRRRRRRRRRRFFTTTVVVEVDZ..",
    "...ZVTFVVVTTTTQRRRRRRRRRRRRRRRRRRRRRRRRRFTTTTVVVEEVZ...",
    "...ZNVTFVVETTTTQRRRRRRRRRRRRRRRRRRRRRRRFTTTTNVVEEVDZ...",
    "....ZNVTFVEEETTTTQRRRRRRRRRRRRRRRRRRRFTTTTNNNVEEVDZ....",
    ".....ZNVTFEEEETTTTQRRRRRRRRRRRRRRRRRFTTTTNNNNEEVDZ.....",
    "......ZNVTFEEEETTTTQRRRRRRRRRRRRRRRFTTTTNNNNEEVDZ......",
    ".......ZNVTFFEEETTTTTRRRRRRRRRRRRRTTTTTNNNEEEVDZ.......",
    "........ZNETTFEEEETTTTQRRRRRRRRRFTTTTNNNNEEENDZ........",
    ".........ZNEETFEEEETTTTQRRRRRRRFTTTTNNNNEENNDZ.........",
    "..........ZNNETFEEEEETTTTQRRRFTTTTNNNNNEENDDZ..........",
    "...........ZZNETFFEEEETTTTQRFTTTTNNNNEEENDZZ...........",
    ".............ZNETTFEEEETTTTQTTTTNNNNEEENDZ.............",
    "..............ZNEETFFEEEVTTTTTNNNNEEENNDZ..............",
    "...............ZNNETEFEEVVTTTNNNNENENDDZ...............",
    "................ZZNEEEFEVVVVNNNNENNNDZZ................",
    "..................ZNNEEFVVVVNNNENNDDZ..................",
    "...................ZZNEEVVVVNNNNNDZZ...................",
    ".....................ZNEVVVVNNNNDZ.....................",
    "......................ZNNVVVNNDDZ......................",
    ".......................ZZNVVNDZZ.......................",
    ".........................ZNDDZ.........................",
    "..........................ZZZ.........................."
  ] };

  const smallBeat = { x: 7, y: 9, rows: [
    "............ZZZZZZ.....................ZZZZZZ............",
    ".........ZZZUUUUUUZZZ...............ZZZUUUUUUZZZ.........",
    ".......ZZXXXUUUUUUUUUZZ...........ZZUUUUUUUUUUUUZZ.......",
    "......ZXXXXXXXXUUUUUUTTZ.........ZTTUUUUUUUUUUUUUUZ......",
    ".....ZXPPPPPPXXXXUUUUQQTZ.......ZTFXXXXXXUUUUUUUUUUZ.....",
    "....ZPPPPPPPPPPXXXUUUQQQTZ.....ZTFFPPPPPXXXUUUXUUUUUZ....",
    "...ZPPPPPPJJJJJPXXXUUQQQTTZ...ZTTFFPPPJJJJXXUUUXUUUUUZ...",
    "..ZPPPPPJLWWWWLJPXXUUQQQQTTZ.ZTTFFFPJJLLLJPXXUUUPXUUUUZ..",
    "..ZPPPPJWWWWWWLPPPXXUQQQQFTZ.ZTFFFFJLLJJJPPXXUUURPXRRRZ..",
    ".ZPPPPJWWWWLJJPPPPXXUQQQQFTTZTTFFFJLLJPPPPPPXUUURRPXRRRZ.",
    ".ZPPPJLWWWLJPPPPPPXXUQQQQFFTZTFFFFJJPPPPPPPPXUUURRRXRRRZ.",
    ".ZPPPLWWWLPPPPPPPPXXUQQQQFFTZTFFFFFPPPPPPPPPXUUURRRRXRRZ.",
    "ZQPPJLWWWJPPPPPPPPXXUQQQQFFTTTFFFFFPPPPPPPPXXUUURRRRXRRFZ",
    "ZQXPJWWLLPPPPPPPPXXUUQQQQFFTTTFFFFPPPPPPPPPXXUURRRRRRRRFZ",
    "ZTQXJLLJPPPPPPPPXXXUUQQQQFFFTFFFFPPPPPPPPPXXUUURRRRRRRFVZ",
    "ZTQXXPPPPPPPPPPXXXUUUUQQQFFFUFFXXXPPPPPPXXXUUURRRRRRRRFVZ",
    "ZTFFXXXPPPPPPXXXXUUUURRRQFFFUFUUUXXXXXXXXUUUURRRRRRRRTTVZ",
    "ZTFFQJJJXXXXXXXUUUUURRRRRRFFURUUUUUUUUUUUUUURRRRRRRRFTTVZ",
    "ZTFFJWWLXXXXUUUUUUURRRRRRRRRURRRUUUUUUUUUURRRRRRRRRFFTTVZ",
    "ZTFFJWWJUUUUUUUUURRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRFFTTVZ",
    "ZTFFQJJUUUUUUURRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRFFTTVZ",
    "ZTEFQQRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRFFTEVZ",
    "ZVTFQQQRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRFFFTVVZ",
    "ZVTEFQQRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRFFTEVVZ",
    "ZVVTFQQQRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRFFFTVVVZ",
    "ZVVVTFQQQRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRFFFTVVVVZ",
    "ZVVVTEFQQRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRFFTETVVVZ",
    "ZVVVVTTFQQRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRFFTTTVVVVZ",
    "ZNVVVVTTFQQRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRFFTTTVVVVDZ",
    ".ZVVVVVTTQQQRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRFFFTTVVVVVZ.",
    ".ZNVFVVVTTTQQRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRFFTTTVVVEVDZ.",
    "..ZNVFVVVTTTQQRRRRRRRRRRRRRRRRRRRRRRRRRRRRRFFTTTVVVEVDZ..",
    "...ZVTFVVVTTTQQRRRRRRRRRRRRRRRRRRRRRRRRRRRFFTTTVVVEEVZ...",
    "...ZNVTFVVVTTTTQRRRRRRRRRRRRRRRRRRRRRRRRRFTTTTVVVEEVDZ...",
    "....ZNVTFVVETTTTQRRRRRRRRRRRRRRRRRRRRRRRFTTTTNVVEEVDZ....",
    ".....ZNVTFVEEETTTTQRRRRRRRRRRRRRRRRRRRFTTTTNNNVEEVDZ.....",
    "......ZNVTFEEEETTTTQRRRRRRRRRRRRRRRRRFTTTTNNNNEEVDZ......",
    ".......ZNVTFEEEETTTTQRRRRRRRRRRRRRRRFTTTTNNNNEEVDZ.......",
    "........ZNVTFFEEETTTTTRRRRRRRRRRRRRTTTTTNNNEEEVDZ........",
    ".........ZNETTFEEEETTTTQRRRRRRRRRFTTTTNNNNEEENDZ.........",
    "..........ZNEETFEEEETTTTQRRRRRRRFTTTTNNNNEENNDZ..........",
    "...........ZNNETFEEEEETTTTQRRRFTTTTNNNNNEENDDZ...........",
    "............ZZNETFFEEEETTTTQRFTTTTNNNNEEENDZZ............",
    "..............ZNETTFEEEETTTTQTTTTNNNNEEENDZ..............",
    "...............ZNEETFFEEEVTTTTTNNNNEEENNDZ...............",
    "................ZNNETEFEEVVTTTNNNNENENDDZ................",
    ".................ZZNEEEFEVVVVNNNNENNNDZZ.................",
    "...................ZNNEEFVVVVNNNENNDDZ...................",
    "....................ZZNEEVVVVNNNNNDZZ....................",
    "......................ZNEVVVVNNNNDZ......................",
    ".......................ZNNVVVNNDDZ.......................",
    "........................ZZNVVNDZZ........................",
    "..........................ZNDDZ..........................",
    "...........................ZZZ..........................."
  ] };

  const bigBeat = { x: 6, y: 8, rows: [
    ".............ZZZZZ.......................ZZZZZ.............",
    "..........ZZZUUUUUZZZ.................ZZZUUUUUZZZ..........",
    "........ZZXXXUUUUUUUUZZ.............ZZUUUUUUUUUUUZZ........",
    ".......ZXXXXXXXXUUUUUUTZ...........ZTUUUUUUUUUUUUUUZ.......",
    ".....ZZPPPPPPPXXXUUUUUQTZZ.......ZZTXXXXXXXUUUUUUUUUZZ.....",
    "....ZPPPPPPPPPPPXXXUUUQQTTZ.....ZTTFPPPPPXXXUUUUXUUUUUZ....",
    "....ZPPPPPJJJJJPPXXUUUQQQTZ.....ZTFFPPPJJJJXXUUUUXUUUUZ....",
    "...ZPPPPJLWWWWLJPPXXUUQQQQTZ...ZTFFFPJJLLLJPXXUUUUPXUUUZ...",
    "..ZPPPPJWWWWWWLPPPXXUUQQQQTTZ.ZTTFFFJLLJJJPPPXXUUUUPXUUUZ..",
    "..ZPPPJWWWWLJJPPPPPXXUQQQQFTZ.ZTFFFJLLJPPPPPPXXUURRRPXRRZ..",
    ".ZPPPJLWWWLJPPPPPPPXXUQQQQFTTZTTFFFJJPPPPPPPPXXUURRRRXRRRZ.",
    ".ZPPPLWWWLPPPPPPPPPXXUQQQQFFTZTFFFFFPPPPPPPPPXXUURRRRRXRRZ.",
    ".ZXPJLWWWJPPPPPPPPXXUUQQQQFFTZTFFFFFPPPPPPPPPXXUURRRRRXRRZ.",
    "ZQXPJWWLLPPPPPPPPPXXUUQQQQFFTTTFFFFFPPPPPPPPXXUUURRRRRRRRFZ",
    "ZQXXJLLJPPPPPPPPPXXUUUQQQQFFTTTFFFFPPPPPPPPXXUUURRRRRRRRRFZ",
    "ZTQXXPPPPPPPPPPPXXXUUUQQQQFFFTFFFFXXPPPPPXXXUUUURRRRRRRRFVZ",
    "ZTQUXXXPPPPPPPXXXUUUURRQQQFFFUFFUUXXXXXXXXXUUUURRRRRRRRRFVZ",
    "ZTFFUJJJXXXXXXXXUUUURRRRRQFFFUFRUUUUUUUUUUUUURRRRRRRRRRTTVZ",
    "ZTFFJWWLXXXXXUUUUUURRRRRRRRFFRRRRRUUUUUUUUURRRRRRRRRRRFTTVZ",
    "ZTFFJWWJUUUUUUUUUURRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRFFTTVZ",
    "ZTFFQJJUUUUUUUURRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRFFTTVZ",
    "ZTFFQQRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRFFTTVZ",
    "ZTEFQQRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRFFTEVZ",
    "ZVTFQQQRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRFFFTVVZ",
    "ZVTEFQQRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRFFTEVVZ",
    "ZVVTFQQQRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRFFFTVVVZ",
    "ZVVVTFQQQRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRFFFTVVVVZ",
    "ZVVVTEFQQRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRFFTETVVVZ",
    "ZVVVVTFFQQRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRFFTTTVVVVZ",
    "ZNVVVVTTQQQRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRFFFTTVVVVDZ",
    ".ZVVVVVTTQQQRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRFFFTTVVVVVZ.",
    ".ZNVFVVVTTQQQRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRFFFTTVVVEVDZ.",
    "..ZNVFVVVTTTQQRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRFFTTTVVVEVDZ..",
    "...ZVTFVVVTTTQQRRRRRRRRRRRRRRRRRRRRRRRRRRRRRFFTTTVVVEEVZ...",
    "...ZNVTFVVVTTTQQRRRRRRRRRRRRRRRRRRRRRRRRRRRFFTTTVVVEEVDZ...",
    "....ZNVTFVVVTTTTQRRRRRRRRRRRRRRRRRRRRRRRRRFTTTTVVVEEVDZ....",
    ".....ZNVTFVVETTTTQRRRRRRRRRRRRRRRRRRRRRRRFTTTTNVVEEVDZ.....",
    "......ZNVTFVEEETTTTQRRRRRRRRRRRRRRRRRRRFTTTTNNNVEEVDZ......",
    ".......ZNVTFEEEETTTTQRRRRRRRRRRRRRRRRRFTTTTNNNNEEVDZ.......",
    "........ZNVTFEEEETTTTQRRRRRRRRRRRRRRRFTTTTNNNNEEVDZ........",
    ".........ZNVTFFEEETTTTTRRRRRRRRRRRRRTTTTTNNNEEEVDZ.........",
    "..........ZNETTFEEEETTTTQRRRRRRRRRFTTTTNNNNEEENDZ..........",
    "...........ZNEETFEEEETTTTQRRRRRRRFTTTTNNNNEENNDZ...........",
    "............ZNNETFEEEEETTTTQRRRFTTTTNNNNNEENDDZ............",
    ".............ZZNETFFEEEETTTTQRFTTTTNNNNEEENDZZ.............",
    "...............ZNETTFEEEETTTTQTTTTNNNNEEENDZ...............",
    "................ZNEETFFEEEVTTTTTNNNNEEENNDZ................",
    ".................ZNNETEFEEVVTTTNNNNENENDDZ.................",
    "..................ZZNEEEFEVVVVNNNNENNNDZZ..................",
    "....................ZNNEEFVVVVNNNENNDDZ....................",
    ".....................ZZNEEVVVVNNNNNDZZ.....................",
    ".......................ZNEVVVVNNNNDZ.......................",
    "........................ZNNVVVNNDDZ........................",
    ".........................ZZNVVNDZZ.........................",
    "...........................ZNDDZ...........................",
    "............................ZZZ............................"
  ] };

  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x, y, 1, 1);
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
    const beat = [0,1,2,2,1,0,0,1,1,0][frame % 24] || 0;
    paint([heart, smallBeat, bigBeat][beat]);
    return canvas;
  };
})();
return heart_iso;
},
function(){
const search_iso = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#3b527d", S: "#70a4e2",
    C: "#daeaff", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#5f3027", h: "#512531", v: "#984229",
    o: "#ee9627", g: "#ffdb56", y: "#fff8bb", T: "#8ec4f4",
    L: "#a6d8fb", J: "#ec8b3d", F: "#ffbf65", V: "#9c4e2c",
    U: "#d0f3ff", N: "#4d81bb", j: "#ce672e", l: "#86cbff",
    X: "#ab4d21"
  };

  const handle = { x: 40, y: 38, rows: [
    "...........hh...................",
    "........hhhOOhh.................",
    "......hhOOGYOOOhh...............",
    ".....hOOOGYYYYGOOh..............",
    "....hOOOGYYYWWYYOOh.............",
    "....hOOGYYWWYYWGGOh.............",
    "...hOGGYWWYYvYGGHGhK............",
    "..hOGGYYYYYvYGGHGYhHKK..........",
    ".hOGGGGYYvvYGHHGYOhJJHKK........",
    ".hGGGGGGvYYGHGYYOhJJJJHHKK......",
    "hOOGGGGvGGGHGYOOOhFFJJJJHHKK....",
    "hOOOGGGvGGGHOYOOhJJJFFJJJJHHK...",
    ".hOOOGvGGGHOYOOhJJJJJJFFJJJJHK..",
    ".hOOOOvGGGHOOOOhjJJJJJJJFVVVJHK.",
    "..hOOvOOGHOOOOhjjjjJJJJJVJJJJHK.",
    "...hhOOOOHOOhhVVjjjjjJJHVJVVVHHK",
    ".....hhOOOhhVVVVVVjjjjjVJVVjVVHK",
    ".......hhhHHHHVVVVVVjjHVJVVjVVHK",
    ".........KKHHHHHVVVVVVHJVVjVVVHK",
    "...........KKHHHHHVVVVHHVVVVVHHK",
    ".............KKHHHHHVVVHVVVVVHK.",
    "...............KKHHHHHVHHVVVHHK.",
    ".................KKHHHHHHHHHHK..",
    "...................KKHHHHHHKK...",
    ".....................KKKKKK....."
  ] };

  const glass = { x: 7, y: 17, rows: [
    "...................hhhhhhhhhhh...................",
    "..............hhhhhGGGGGGGGGGGhhhhh..............",
    "............hhWWWWWYYYYYYYYYYYYOOOOhh............",
    "..........hhWWWWyyyYYYYYYYYYYYYGGGOOOhh..........",
    "........hhGGWyyyWWWYYYYOOOYYYYYGGGGGGOOhh........",
    ".......hGGYyyWWWWOOHHHHHHHHHHHOOYYYYYYGOOh.......",
    ".....hhGYYyWWWOHHHHHHHHHHHHHHHHHHHOYYGGGGOhh.....",
    "....hGGYyyYYOHHHHHHNNNNNNNNNNNHHHHHHOGGGGGOOh....",
    "...hGGYyYYOHHHHNNNNNNNNNNNNNNNNNNNHHHHOGGGGOOh...",
    "...hGgYYYHHHHNNNNNNNNNTTTTTNNNNNNNNNHHHHGGGGOh...",
    "..hWgWWWHHHNNNNCCWWWWWTTUTTTTTTTNNNNNNHHHGGGGOh..",
    ".hWgWWWHHNNNNCWWWWWWWUUUUULLLLTTTTNNNNNNHHGGGOOh.",
    ".hWgWWOHBBSSCWWWWWUUUUUUULLLLLLLLTTTSSSBBHOGGGOh.",
    "hWgWWWHHBSSSWWWWUUUUUUUULLLLLLLLLLllTSSSBHHGGGOOh",
    "hWgWWOHBSSCWWWUUUUUUUUULLLLLLLLLLllllTSSSBHOGGOOh",
    "hWWWWOHBSSWWWUUUUUUUUULLLLLLLLLLllllllTSSBHOGGGOh",
    "hWWWWDBSSSWWUUUUUUUUULLLLLLLLLLlllllllTSSSBDGGGOh",
    "hWWWWOBSSTCUUUUUUUUULLLLLLLLLLlllllllllTSSBOGGgOh",
    "hGGYYODSSTTUWWCUUUULLLLLLLLLLllllllllllTSSDOGgOOh",
    "hGGYYYDSSTTUWWUUUULLLLLLLLLLllllllWWlllTSSDgggOOh",
    "hoGYYYODSSTTUUUUULLLLLLLLLLllllllWWWllTSSDOgggOOh",
    "hHGGYYYDSSTTUUUULLLLLLLLLLlllllCWWWlllTSSDgggOOHh",
    "hHoGYYYYDSSTTUULLLLLLLLLLllllCWWWllllTSSDggggOOHh",
    "hHHoOYYYYDDSTTTLLLLLLLLLlllllCClllllTSDDYYYYYOHHh",
    "hvHHOOYYYYYDDTTTLLLCCCLllllCCllllllTDDYYYYYYYHHHh",
    ".hHHoOOYYYGGYDDTTTTLLLCCCCCllllllTDDYYYWYYYYOHHh.",
    ".hvHOooOGGYYGGYDDDDTTllllllllTDDDDYYYYWYYYOOHHHh.",
    "..hvOOOoOOGGYYYYGYYDDDDDDDDDDDYYYYYYWWYYYOHHHHh..",
    "...hOOOOooOOGGGGYYYGGGGYYYGGGGgYYWWWYYYOOHHHHh...",
    "...hvOOOOOooggggggGGGGGGGGGGggWWWWWWWOOHHHHHHh...",
    "....hvvOOOooooggggGGGGGGGGGgggWWWWWOOHHHHHHHh....",
    ".....hhvOOoooooooooOOOOOOOOOOOoooOOHHHHHHHhh.....",
    ".......hvvoooooGGGGoooooooooooXXXXXHHHHHHh.......",
    "........hhvvoooGGGGOOOOOOOOOXXXXXXXHHHHhh........",
    "..........hhvvoGGGGOOOOOOOOOXXXXXXXHHhh..........",
    "............hhvvvvvOOOOOOOOOXXHHHHHhh............",
    "..............hhhhhvvvvHHHHHHHhhhhh..............",
    "...................hhhhhhhhhhh..................."
  ] };

  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x, y, 1, 1);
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
    paint(handle);
    const stripe = 3 * (frame % 42) - 20;
    glass.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        let color = row[i];
        if (color === ".") continue;
        if ("LTSUl".includes(color)) {
          const distance = i + Math.floor(j / 2) - stripe;
          if (Math.abs(distance) <= 2) color = "W";
          else if (Math.abs(distance) <= 4 || distance === 7) color = "C";
        }
        dot(glass.x + i, glass.y + j, color);
      }
    });
    return canvas;
  };
})();
return search_iso;
}
]);
