window.pixelBatch("1631-iso",[
function(){
const policebox_iso = (() => {
  // 交番　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 10, oy = 11;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf", A: "#abc7ea",
    C: "#daefff", W: "#ffffff", M: "#7a1536", R: "#f33743", P: "#ff7f7d",
    H: "#773520", J: "#af5126", O: "#e67926", T: "#f6a454", G: "#ffbf24",
    Y: "#fff18b", I: "#ffe1a0", F: "#fff4d0", Q: "#104a64", a: "#15295e",
    b: "#1552af", c: "#148cef", d: "#4dcfff", n: "#a6f2ff", s: "#ff9462"
  };
  const ink = new Array(size*size);
  function panel(c,x,y,w,h,s=-.5) {
    for(let i=0;i<w;i++) rect(c,x+i,Math.round(y+i*s),1,h);
  }
  function spark(c,x,y,r) {
    line(c,1,x-r,y,x+r,y);
    line(c,1,x,y-r,x,y+r);
  }
  function pulse(t,start,peak,hold,end) {
    return Math.max(0,Math.min(1,(t-start)/(peak-start),(end-t)/(end-hold)));
  }
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function rect(c,x,y,w,h) {
    for(let j=0;j<h;j++) for(let i=0;i<w;i++) dot(c,x+i,y+j);
  }
  function line(c,w,...p) {
    const r=(w-1)/2;
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],y=p[i-1],dx=p[i]-x,dy=p[i+1]-y;
      const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))));
      for(let k=0;k<=n;k++){
        const u=Math.round(x+dx*k/n-r),v=Math.round(y+dy*k/n-r);
        if(w===1) dot(c,u,v);
        else for(let j=0;j<w;j++) for(let h=0;h<w;h++)
          if((j-r)**2+(h-r)**2<=w*w/4) dot(c,u+h,v+j);
      }
    }
  }
  function poly(c,...p) {
    const ys=p.filter((_,i)=>i%2);
    for(let y=Math.ceil(Math.min(...ys));y<=Math.max(...ys);y++){
      const cuts=[];
      for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
        if((p[i+1]>y)!==(p[j+1]>y))
          cuts.push(p[i]+(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1]));
      }
      cuts.sort((a,b)=>a-b);
      for(let i=0;i<cuts.length;i+=2)
        for(let x=Math.ceil(cuts[i]);x<=cuts[i+1];x++) dot(c,x,y);
    }
    line(c,1,...p,p[0],p[1]);
  }
  function oval(c,x,y,rx,ry=rx,slope=0) {
    for(let i=Math.ceil(x-rx);i<=x+rx;i++){
      const h=ry*Math.sqrt(Math.max(0,1-((i-x)/rx)**2)),v=y+(i-x)*slope;
      for(let j=Math.ceil(v-h);j<=v+h;j++) dot(c,i,j);
    }
  }
  function shade(ramp,u,v,z) {
    const i=Math.floor((.23+.48*z-.29*u-.39*v)*ramp.length);
    return ramp[Math.min(ramp.length-1,Math.max(0,i))];
  }
  function ball(ramp,x,y,rx,ry=rx,slope=0) {
    for(let i=Math.ceil(x-rx);i<=x+rx;i++){
      const u=(i-x)/rx,h=Math.sqrt(Math.max(0,1-u*u)),b=y+slope*(i-x);
      for(let j=Math.ceil(b-h*ry);j<=b+h*ry;j++){
        const v=(j-b)/ry;
        dot(shade(ramp,u,v,Math.sqrt(Math.max(0,1-u*u-v*v))),i,j);
      }
    }
  }
  function rim(c,edge,...p) {
    poly(c,...p);
    line(edge,1,...p,p[0],p[1]);
  }
  function block(top,left,right,x,y,a,b,h,edge) {
    const u=x+a,v=y+a/2,l=x-b,k=y+b/2,f=x+a-b,g=y+(a+b)/2;
    poly(left,l,k,f,g,f,g+h,l,k+h);
    poly(right,f,g,u,v,u,v+h,f,g+h);
    poly(top,x,y,u,v,f,g,l,k);
    if(edge) line(edge,1,l,k,f,g,u,v,f,g,f,g+h);
  }
  function draw(t,a) {
    const opening=Math.round(6*pulse(t,10,20,33,45));
    block("W","A","C",42,5,18,38,26);
    panel("S",4,42,18,9,.5);
    panel("B",22,52,38,8);
    panel("S",22,52,37,3);
    panel("C",5,27,2,14,.5);
    panel("S",18,33,3,16,.5);
    panel("W",23,36,35,15);
    // 受付窓とカウンター
    panel("B",24,39,15,13);
    for(const x of [25,32]){
      const y=39-(x-24)*.5;
      panel("c",x,y,6,10);
      panel("d",x,y,5,8);
      line("n",1,x+1,y+6,x+4,y+1);
      dot("W",x+1,y+3);
    }
    panel("a",24,50,16,2);
    panel("A",23,50,16,1);
    // 暖かい室内を背にガラス戸を引く
    panel("D",41,31,17,18);
    panel("J",42,35,7,7);
    panel("I",42,36,7,4);
    for(const x of [42+opening,49]){
      const y=31-(x-41)*.5;
      panel("S",x,y,8,17);
      panel("b",x+1,y,6,16);
      panel("c",x+1,y,6,10);
      panel("Q",x+1,y+11,6,5);
      line("d",2,x+2,y+6,x+5,y);
      dot("W",x+4,y+1);
    }
    panel("B",40,49,19,2);
    panel("A",41,49,17,1);
    panel("S",40,51,19,2);
    // 紺のひさしは縁を立ち上げる
    block("b","a","a",42,1,20,42,6);
    line("c",2,1,22,42,2,60,11);
    line("D",1,0,28,20,38,62,17);
    line("a",1,5,23,42,5,57,12);
    line("S",1,20,32,62,11);
    line("b",1,22,34,60,15);
    const lit=t%30>=14&&t%30<25;
    oval("D",27,33,4.2,4);
    ball(lit?"MRssY":"MMRRP",28,32,3.7,3.65);
    if(lit)spark("Y",27,31,2);
    else rect("F",26,30,2,1);
    // 金色の五角の章
    const badge=[42,14,44,18,50,17,47,22,49,27,43,26,38,31,38,25,34,22,40,20];
    poly("H",...badge.map((n,i)=>n+(i%2?1:-1)));
    rim("G","J",...badge);
    poly("Y",42,16,44,20,48,19,44,23,43,25,39,28,40,23,36,22,41,21);
    line("W",1,40,22,43,21,46,21);
  }
  return function(frame = 0) {
    const t = frame % 60;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/60);
    
    for(let y=0; y<size; y++) {
      let previous = "", start = 0;
      for(let x=0; x<=size; x++) {
        const i = x+y*size;
        const color = x===size ? "" : ink[i] ||
          (ink[i-1] || ink[i+1] || ink[i-size] || ink[i+size] ? "K" : "");
        if(color !== previous) {
          if(previous) {
            ctx.fillStyle = palette[previous];
            ctx.fillRect(start, y, x-start, 1);
          }
          previous = color;
          start = x;
        }
      }
    }
    return canvas;
  };
})();
return policebox_iso;
},
function(){
const firestation_iso = (() => {
  // 消防署　12fps・62コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 11, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7", A: "#abc4e5",
    C: "#daeefe", W: "#fffefb", M: "#7a1536", E: "#bd1734", R: "#f33743",
    P: "#ff7f7d", G: "#ffc523", Y: "#ffed76", I: "#ffe1ab", Q: "#104967",
    d: "#55cdff"
  };
  const ink = new Array(size*size);
  function panel(c,x,y,w,h,s=-.5) {
    for(let i=0;i<w;i++) rect(c,x+i,Math.round(y+i*s),1,h);
  }
  function pulse(t,start,peak,hold,end) {
    return Math.max(0,Math.min(1,(t-start)/(peak-start),(end-t)/(end-hold)));
  }
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function rect(c,x,y,w,h) {
    for(let j=0;j<h;j++) for(let i=0;i<w;i++) dot(c,x+i,y+j);
  }
  function line(c,w,...p) {
    const r=(w-1)/2;
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],y=p[i-1],dx=p[i]-x,dy=p[i+1]-y;
      const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))));
      for(let k=0;k<=n;k++){
        const u=Math.round(x+dx*k/n-r),v=Math.round(y+dy*k/n-r);
        if(w===1) dot(c,u,v);
        else for(let j=0;j<w;j++) for(let h=0;h<w;h++)
          if((j-r)**2+(h-r)**2<=w*w/4) dot(c,u+h,v+j);
      }
    }
  }
  function poly(c,...p) {
    const ys=p.filter((_,i)=>i%2);
    for(let y=Math.ceil(Math.min(...ys));y<=Math.max(...ys);y++){
      const cuts=[];
      for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
        if((p[i+1]>y)!==(p[j+1]>y))
          cuts.push(p[i]+(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1]));
      }
      cuts.sort((a,b)=>a-b);
      for(let i=0;i<cuts.length;i+=2)
        for(let x=Math.ceil(cuts[i]);x<=cuts[i+1];x++) dot(c,x,y);
    }
    line(c,1,...p,p[0],p[1]);
  }
  function block(top,left,right,x,y,a,b,h,edge) {
    const u=x+a,v=y+a/2,l=x-b,k=y+b/2,f=x+a-b,g=y+(a+b)/2;
    poly(left,l,k,f,g,f,g+h,l,k+h);
    poly(right,f,g,u,v,u,v+h,f,g+h);
    poly(top,x,y,u,v,f,g,l,k);
    if(edge) line(edge,1,l,k,f,g,u,v,f,g,f,g+h);
  }
  function draw(t,a) {
    const rise=Math.round(13*pulse(t,9,24,34,51));
    // 奥にある車庫を先に組む
    block("A","S","C",41,13,17,36,23);
    block("R","M","E",41,10,19,38,5);
    line("P",1,4,29,41,11,59,20);
    line("P",1,22,39,60,20);
    line("E",1,23,23,41,14,55,21,23,37);
    line("M",2,22,43,60,24);
    panel("S",23,60,36,3);
    for(let n=0;n<2;n++){
      const x=25+17*n,y=47-8.5*n;
      panel("B",x-1,y,16,16);
      panel("K",x,y+1,14,15);
      const offset=n?rise:0;
      for(let j=offset;j<16;j++){
        const c=j===15?"S":j===14?"A":j===5||j===6||j===7?"B":j%4===0?"M":j%4===1?"P":"E";
        panel(c,x+1,y+j-offset,12,1);
        if(j===5||j===6){
          for(const k of [2,8])panel(k===2?"W":"d",x+k,y+j-offset-(k-1)*.5,4,1);
        }
      }
      const on=t>2&&t<51&&n===(t%12<6?0:1);
      panel("M",x+3,y-5.5,8,4);
      panel(on?"G":"R",x+4,y-5,6,2);
      panel(on?"Y":"P",x+5,y-5,4,1);
    }
    // 左側の訓練塔は正面より高く、屋根も独立
    block("A","S","W",13,6,10,12,45);
    panel("A",2,14,2,40,.5);
    line("B",1,1,56,11,61,23,55);
    panel("C",11,18,12,43);
    for(let y of [22,34]){
      panel("B",12,y,10,8);
      panel("Q",13,y,8,6);
      panel("d",14,y,6,5);
      line("W",1,15,y,15,y+2);
      line("S",1,11,y+8,22,y+2.5);
    }
    panel("M",13,44,8,17);
    panel("E",14,45,6,15);
    panel("R",14,46,1,13);
    rect("I",18,49,2,2);
    panel("B",11,61,12,2);
    line("A",1,11,60,23,54);
    block("R","M","E",13,1,12,14,5);
    line("P",1,0,8,13,2,24,7);
    line("P",1,11,14,24,7);
    line("M",1,11,19,25,12);
  }
  return function(frame = 0) {
    const t = frame % 62;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/62);
    
    for(let y=0; y<size; y++) {
      let previous = "", start = 0;
      for(let x=0; x<=size; x++) {
        const i = x+y*size;
        const color = x===size ? "" : ink[i] ||
          (ink[i-1] || ink[i+1] || ink[i-size] || ink[i+size] ? "K" : "");
        if(color !== previous) {
          if(previous) {
            ctx.fillStyle = palette[previous];
            ctx.fillRect(start, y, x-start, 1);
          }
          previous = color;
          start = x;
        }
      }
    }
    return canvas;
  };
})();
return firestation_iso;
},
function(){
const dam_iso = (() => {
  // ダム　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7", A: "#abc4e5",
    C: "#daeefe", W: "#fffefb", Q: "#104967", a: "#1b2b61", b: "#1a54b2",
    c: "#198be8", d: "#55cdff", n: "#bdffff"
  };
  const ink = new Array(size*size);
  function panel(c,x,y,w,h,s=-.5) {
    for(let i=0;i<w;i++) rect(c,x+i,Math.round(y+i*s),1,h);
  }
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function rect(c,x,y,w,h) {
    for(let j=0;j<h;j++) for(let i=0;i<w;i++) dot(c,x+i,y+j);
  }
  function line(c,w,...p) {
    const r=(w-1)/2;
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],y=p[i-1],dx=p[i]-x,dy=p[i+1]-y;
      const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))));
      for(let k=0;k<=n;k++){
        const u=Math.round(x+dx*k/n-r),v=Math.round(y+dy*k/n-r);
        if(w===1) dot(c,u,v);
        else for(let j=0;j<w;j++) for(let h=0;h<w;h++)
          if((j-r)**2+(h-r)**2<=w*w/4) dot(c,u+h,v+j);
      }
    }
  }
  function poly(c,...p) {
    const ys=p.filter((_,i)=>i%2);
    for(let y=Math.ceil(Math.min(...ys));y<=Math.max(...ys);y++){
      const cuts=[];
      for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
        if((p[i+1]>y)!==(p[j+1]>y))
          cuts.push(p[i]+(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1]));
      }
      cuts.sort((a,b)=>a-b);
      for(let i=0;i<cuts.length;i+=2)
        for(let x=Math.ceil(cuts[i]);x<=cuts[i+1];x++) dot(c,x,y);
    }
    line(c,1,...p,p[0],p[1]);
  }
  function oval(c,x,y,rx,ry=rx,slope=0) {
    for(let i=Math.ceil(x-rx);i<=x+rx;i++){
      const h=ry*Math.sqrt(Math.max(0,1-((i-x)/rx)**2)),v=y+(i-x)*slope;
      for(let j=Math.ceil(v-h);j<=v+h;j++) dot(c,i,j);
    }
  }
  function block(top,left,right,x,y,a,b,h,edge) {
    const u=x+a,v=y+a/2,l=x-b,k=y+b/2,f=x+a-b,g=y+(a+b)/2;
    poly(left,l,k,f,g,f,g+h,l,k+h);
    poly(right,f,g,u,v,u,v+h,f,g+h);
    poly(top,x,y,u,v,f,g,l,k);
    if(edge) line(edge,1,l,k,f,g,u,v,f,g,f,g+h);
  }
  function draw(t,a) {
    // 堤体の天端と、下方へ厚くなる側壁
    poly("B",4,24,13,28,50,9,54,31,16,51,2,45);
    poly("S",12,27,50,8,51,28,15,48);
    line("D",2,5,27,4,44,15,50);
    block("A","B","S",41,1,10,40,7,"D");
    line("W",1,2,21,41,2,50,6);
    line("C",2,11,27,51,7);
    line("D",1,11,31,51,11);
    line("S",1,6,21,41,4);
    for(let i=0;i<4;i++){
      const x=14+10*i;
      line("C",2,x,28-5*i,x+6,25-5*i);
      line("W",1,x-4,21-5*i,x+1,18-5*i);
    }
    for(let k=-1;k<=1;k++){
      const x=31+12*k,y=29-6*k,phase=a-Math.abs(k)*2.64;
      panel("D",x-5,y-3,11,15);
      panel("Q",x-4,y-2,9,8);
      panel("b",x-4,y,9,5);
      const depth=17+Math.round(1.5*Math.sin(phase));
      // 三つの水路は中央と外側で位相を変える
      for(let j=0;j<depth+5;j++){
        const w=3+Math.floor(.18*j),u=x+Math.round(j*j*(.022+.005*k)),v=y+j;
        rect("c",u-w,v,w*2+1,1);
        rect("d",u-w,v,w+2,1);
        if((j-t*2+120)%12<7)rect("n",u-w+1,v,2,1);
        if((j+185-t*3)%15<4)dot("W",u+1,v);
      }
    }
    for(let j=0;j<4;j++){
      const x=12+12*j,y=30-j*6;
      poly("B",x-3,y+2,x,y+3,x+5,y+19,x+1,y+19);
      poly("A",x,y+3,x+3,y+1,x+8,y+17,x+4,y+19);
      line("C",1,x,y+3,x+4,y+17);
      block("S","B","A",x,y,3,4,4);
      line("C",1,x-1,y+4,x+3,y+2);
    }
    for(let pass=0;pass<2;pass++)for(let k=-1;k<=1;k++){
      const x=40+14*k,y=48-7*k+Math.round(1.5*Math.sin(a-Math.abs(k)*2.7));
      for(let i=-1;i<=1;i++){
        const u=x+4*i,v=y-2*i+(i===0?-2:Math.round(Math.sin(t*Math.PI/6+i)));
        if(!pass)oval("a",u,v,5.65,4.55);
        else{
          oval("c",u,v,5.5,4.1);oval("d",u,v-1,5.45,3.86);
          oval("n",u-1,v-2,4.25,3.1);
          line("W",2,u-3,v-3,u,v-4);
        }
      }
    }
  }
  return function(frame = 0) {
    const t = frame % 60;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/60);
    
    for(let y=0; y<size; y++) {
      let previous = "", start = 0;
      for(let x=0; x<=size; x++) {
        const i = x+y*size;
        const color = x===size ? "" : ink[i] ||
          (ink[i-1] || ink[i+1] || ink[i-size] || ink[i+size] ? "K" : "");
        if(color !== previous) {
          if(previous) {
            ctx.fillStyle = palette[previous];
            ctx.fillRect(start, y, x-start, 1);
          }
          previous = color;
          start = x;
        }
      }
    }
    return canvas;
  };
})();
return dam_iso;
},
function(){
const museum_iso = (() => {
  // 博物館　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 9, oy = 6;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", D: "#4c2935", W: "#fffefa", H: "#7e3823", J: "#ab4e27",
    O: "#cd702f", G: "#ffbf55", Y: "#fff393", I: "#ffd588", F: "#fff1c0",
    a: "#1b2b61", b: "#1a54b2", c: "#198be8", d: "#55cdff", n: "#bdffff",
    y: "#b87848", w: "#dfa363"
  };
  const ink = new Array(size*size);
  function panel(c,x,y,w,h,s=-.5) {
    for(let i=0;i<w;i++) rect(c,x+i,Math.round(y+i*s),1,h);
  }
  function spark(c,x,y,r) {
    line(c,1,x-r,y,x+r,y);
    line(c,1,x,y-r,x,y+r);
  }
  function pulse(t,start,peak,hold,end) {
    return Math.max(0,Math.min(1,(t-start)/(peak-start),(end-t)/(end-hold)));
  }
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function rect(c,x,y,w,h) {
    for(let j=0;j<h;j++) for(let i=0;i<w;i++) dot(c,x+i,y+j);
  }
  function line(c,w,...p) {
    const r=(w-1)/2;
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],y=p[i-1],dx=p[i]-x,dy=p[i+1]-y;
      const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))));
      for(let k=0;k<=n;k++){
        const u=Math.round(x+dx*k/n-r),v=Math.round(y+dy*k/n-r);
        if(w===1) dot(c,u,v);
        else for(let j=0;j<w;j++) for(let h=0;h<w;h++)
          if((j-r)**2+(h-r)**2<=w*w/4) dot(c,u+h,v+j);
      }
    }
  }
  function poly(c,...p) {
    const ys=p.filter((_,i)=>i%2);
    for(let y=Math.ceil(Math.min(...ys));y<=Math.max(...ys);y++){
      const cuts=[];
      for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
        if((p[i+1]>y)!==(p[j+1]>y))
          cuts.push(p[i]+(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1]));
      }
      cuts.sort((a,b)=>a-b);
      for(let i=0;i<cuts.length;i+=2)
        for(let x=Math.ceil(cuts[i]);x<=cuts[i+1];x++) dot(c,x,y);
    }
    line(c,1,...p,p[0],p[1]);
  }
  function oval(c,x,y,rx,ry=rx,slope=0) {
    for(let i=Math.ceil(x-rx);i<=x+rx;i++){
      const h=ry*Math.sqrt(Math.max(0,1-((i-x)/rx)**2)),v=y+(i-x)*slope;
      for(let j=Math.ceil(v-h);j<=v+h;j++) dot(c,i,j);
    }
  }
  function block(top,left,right,x,y,a,b,h,edge) {
    const u=x+a,v=y+a/2,l=x-b,k=y+b/2,f=x+a-b,g=y+(a+b)/2;
    poly(left,l,k,f,g,f,g+h,l,k+h);
    poly(right,f,g,u,v,u,v+h,f,g+h);
    poly(top,x,y,u,v,f,g,l,k);
    if(edge) line(edge,1,l,k,f,g,u,v,f,g,f,g+h);
  }
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    const open=pulse(t,5,20,30,46);
    // 石の基壇と三段の階段
    block("w","H","J",43,30,18,40,5);
    block("I","y","H",43,28,16,40,3);
    line("F",1,19,56,59,36);
    line("I",1,21,60,61,40);
    block("w","J","H",43,26,14,40,3);
    line("I",1,17,53,57,33);
    block("y","y","D",43,13,10,39,18);
    panel("H",15,35,38,16);
    panel("D",27,29,15,16);
    panel("G",28,30,13,14);
    panel("Y",29,31,11,13);
    panel("F",31,32,7,10);
    const width=Math.round(7*(1-.83*open));
    for(const s of [-1,1]){
      const x=s<0?28:42-width,y=30-(x-28)*.5;
      panel("a",x,y,width,16);
      panel("b",x,y+1,width,13);
      if(width>1)panel("a",x,y,1,15);
      if(width>2){
        panel("c",x+1,y,width-2,8);
        line("d",1,x+1,y+5,x+width-2,y);
        const u=s<0?x+width-2:x+1;
        rect("G",u,39-(u-28)*.5,1,2);
      }
    }
    // 円柱と柱頭の丸み
    for(const x of [17,24,45,52]){
      const y=52-(x-17)/2;
      disk("I","J",x,y-2,3.76,1.84,2);
      disk("I","y",x,y-17,2.93,1.46,15);
      rect("I",x-2,y-16,3,15);rect("F",x-1,y-16,1,14);
      disk("w","H",x,y-19,3.63,1.9,3);
      line("I",1,x-3,y-17,x,y-16,x+3,y-17);
    }
    // 奥へ伸びる切妻と琥珀色の破風
    poly("H",1,31,14,37,14,42,1,36);
    poly("J",14,37,56,16,56,20,14,42);
    poly("H",22,5,35,11,56,17,43,11);
    poly("y",1,31,22,5,35,11,14,38);
    poly("J",14,38,35,11,56,17);
    poly("O",16,36,35,13,54,17);
    line("I",2,1,31,22,5,35,11,56,17);
    line("F",2,14,37,35,11,55,17);
    line("G",2,15,38,55,18);
    line("H",1,14,41,56,20);
    line("I",1,5,32,23,10);
    line("O",1,10,33,28,11);
    line("H",1,6,39,6,51);
    oval("H",35,21,6.4,6.85,-.33);
    oval("G",35,20,5.7,6.28,-.33);
    const points=[];
    for(let j=0;j<39;j++){
      const v=j*.255,r=.43+.112*j,u=r*Math.cos(v);
      points.push(35+u,20+r*Math.sin(v)-.33*u);
    }
    line("H",2,...points);line("F",1,...points);
    if(t>12&&t<25)spark("W",31,18,Math.round(2*pulse(t,12,17,19,25)));
  }
  return function(frame = 0) {
    const t = frame % 60;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/60);
    
    for(let y=0; y<size; y++) {
      let previous = "", start = 0;
      for(let x=0; x<=size; x++) {
        const i = x+y*size;
        const color = x===size ? "" : ink[i] ||
          (ink[i-1] || ink[i+1] || ink[i-size] || ink[i+size] ? "K" : "");
        if(color !== previous) {
          if(previous) {
            ctx.fillStyle = palette[previous];
            ctx.fillRect(start, y, x-start, 1);
          }
          previous = color;
          start = x;
        }
      }
    }
    return canvas;
  };
})();
return museum_iso;
},
function(){
const radiotower_iso = (() => {
  // 電波塔　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 10, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7", A: "#abc4e5",
    C: "#daeefe", W: "#fffefb", M: "#7a1536", E: "#bd1734", R: "#f33743",
    P: "#ff7f7d", Y: "#ffed76", Q: "#104967", a: "#1b2b61", c: "#198be8",
    d: "#55cdff", n: "#bdffff"
  };
  const ink = new Array(size*size);
  function spark(c,x,y,r) {
    line(c,1,x-r,y,x+r,y);
    line(c,1,x,y-r,x,y+r);
  }
  function pulse(t,start,peak,hold,end) {
    return Math.max(0,Math.min(1,(t-start)/(peak-start),(end-t)/(end-hold)));
  }
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function rect(c,x,y,w,h) {
    for(let j=0;j<h;j++) for(let i=0;i<w;i++) dot(c,x+i,y+j);
  }
  function line(c,w,...p) {
    const r=(w-1)/2;
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],y=p[i-1],dx=p[i]-x,dy=p[i+1]-y;
      const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))));
      for(let k=0;k<=n;k++){
        const u=Math.round(x+dx*k/n-r),v=Math.round(y+dy*k/n-r);
        if(w===1) dot(c,u,v);
        else for(let j=0;j<w;j++) for(let h=0;h<w;h++)
          if((j-r)**2+(h-r)**2<=w*w/4) dot(c,u+h,v+j);
      }
    }
  }
  function poly(c,...p) {
    const ys=p.filter((_,i)=>i%2);
    for(let y=Math.ceil(Math.min(...ys));y<=Math.max(...ys);y++){
      const cuts=[];
      for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
        if((p[i+1]>y)!==(p[j+1]>y))
          cuts.push(p[i]+(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1]));
      }
      cuts.sort((a,b)=>a-b);
      for(let i=0;i<cuts.length;i+=2)
        for(let x=Math.ceil(cuts[i]);x<=cuts[i+1];x++) dot(c,x,y);
    }
    line(c,1,...p,p[0],p[1]);
  }
  function oval(c,x,y,rx,ry=rx,slope=0) {
    for(let i=Math.ceil(x-rx);i<=x+rx;i++){
      const h=ry*Math.sqrt(Math.max(0,1-((i-x)/rx)**2)),v=y+(i-x)*slope;
      for(let j=Math.ceil(v-h);j<=v+h;j++) dot(c,i,j);
    }
  }
  function block(top,left,right,x,y,a,b,h,edge) {
    const u=x+a,v=y+a/2,l=x-b,k=y+b/2,f=x+a-b,g=y+(a+b)/2;
    poly(left,l,k,f,g,f,g+h,l,k+h);
    poly(right,f,g,u,v,u,v+h,f,g+h);
    poly(top,x,y,u,v,f,g,l,k);
    if(edge) line(edge,1,l,k,f,g,u,v,f,g,f,g+h);
  }
  function draw(t,a) {
    // 四隅から中央へ細くなる鉄骨
    for(const [x,y] of [[31,41],[7,51],[55,51],[31,57]]){
      const k=Math.sign(x-31),dx=31+k*8,dy=y>55?34:y<45?26:30;
      block("S","D","B",x,y-2,4,4,3);
      line("M",5,x,y,31+12*k,y-12,dx,dy);
      line(k>0?"E":"R",3,x-1,y-1,30+12*k,y-12,dx-1,dy);
    }
    for(let k of [-1,1]){
      const x=31+14*k;
      line("M",1,x,41,31,51,x,46,31,42);
      line("R",2,x,41,31,47);
      line("C",2,x+k,43,31,49);
      line("E",1,x-3*k,34,31,43,x,40,31,35);
    }
    line("A",2,11,48,15,45);
    line("C",2,47,45,51,48);
    line("C",2,14,43,31,50,48,43);
    line("B",1,14,45,31,52,48,45);
    line("R",2,17,42,31,48,45,42);
    for(let k of [-1,1]){
      const x=31+9*k;
      line("E",3,x+4*k,41,x,28,31+5*k,14);
      line("P",1,x+3*k,40,x-1,28);
      line("C",2,x,32,x+1,35);
      line("E",2,31,35,x,40);
      line("M",1,x,34,31,41);
      line("C",1,31,37,x,42);
    }
    line("R",3,31,45,31,28);
    line("C",2,31,49,31,52);
    line("W",2,31,38,31,41);
    // 二段の展望台と紅白のマスト
    function deck(y,r){
      block("R","M","E",31,y-r/2,r,r,5);
      for(const k of [-1,1]){
        for(let i=0;i<r-1;i++){
          const x=31+k*i,h=y+(r-i)*.5;
          rect(i%4===0?"a":k<0?"c":"d",x,h+1,1,3);
          if(i%4>1)dot("n",x,h+1);
        }
      }
      line("P",1,31-r,y,31,y+r*.5,31+r,y);
    }
    deck(25,12);
    line("M",7,31,15,31,27);
    line("R",4,30,15,30,25);
    rect("C",28,19,7,5);
    rect("W",29,19,3,5);
    deck(13,7);
    line("M",4,31,3,31,13);
    line("R",2,30,3,30,12);
    rect("C",30,7,3,3);
    for(const [y,x,beat] of [[43,15,1],[27,11,8],[15,7,15],[3,0,21]]){
      const intensity=pulse(t,beat,beat+4,beat+7,beat+14);
      for(const side of x?[-1,1]:[1]){
        const u=31+side*x;
        oval(intensity>.4?"R":"M",u,y,x?1.6:2.65,x?1.6:2.25);
        if(intensity>.1)spark(intensity>.7?"Y":"P",u,y,Math.round((x?2:3)*intensity));
      }
    }
  }
  return function(frame = 0) {
    const t = frame % 56;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/56);
    
    for(let y=0; y<size; y++) {
      let previous = "", start = 0;
      for(let x=0; x<=size; x++) {
        const i = x+y*size;
        const color = x===size ? "" : ink[i] ||
          (ink[i-1] || ink[i+1] || ink[i-size] || ink[i+size] ? "K" : "");
        if(color !== previous) {
          if(previous) {
            ctx.fillStyle = palette[previous];
            ctx.fillRect(start, y, x-start, 1);
          }
          previous = color;
          start = x;
        }
      }
    }
    return canvas;
  };
})();
return radiotower_iso;
},
function(){
const towtruck_iso = (() => {
  // レッカー車　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 10, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7", A: "#abc4e5",
    C: "#daeefe", W: "#fffefb", M: "#7a1536", E: "#bd1734", H: "#883b20",
    J: "#ad531d", O: "#d97a12", T: "#f79f2a", G: "#ffc523", Y: "#ffed76",
    I: "#ffe1ab", Q: "#104967", a: "#1b2b61", c: "#198be8", d: "#55cdff",
    n: "#bdffff"
  };
  const ink = new Array(size*size);
  function panel(c,x,y,w,h,s=-.5) {
    for(let i=0;i<w;i++) rect(c,x+i,Math.round(y+i*s),1,h);
  }
  function spark(c,x,y,r) {
    line(c,1,x-r,y,x+r,y);
    line(c,1,x,y-r,x,y+r);
  }
  function pulse(t,start,peak,hold,end) {
    return Math.max(0,Math.min(1,(t-start)/(peak-start),(end-t)/(end-hold)));
  }
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function rect(c,x,y,w,h) {
    for(let j=0;j<h;j++) for(let i=0;i<w;i++) dot(c,x+i,y+j);
  }
  function line(c,w,...p) {
    const r=(w-1)/2;
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],y=p[i-1],dx=p[i]-x,dy=p[i+1]-y;
      const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))));
      for(let k=0;k<=n;k++){
        const u=Math.round(x+dx*k/n-r),v=Math.round(y+dy*k/n-r);
        if(w===1) dot(c,u,v);
        else for(let j=0;j<w;j++) for(let h=0;h<w;h++)
          if((j-r)**2+(h-r)**2<=w*w/4) dot(c,u+h,v+j);
      }
    }
  }
  function poly(c,...p) {
    const ys=p.filter((_,i)=>i%2);
    for(let y=Math.ceil(Math.min(...ys));y<=Math.max(...ys);y++){
      const cuts=[];
      for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
        if((p[i+1]>y)!==(p[j+1]>y))
          cuts.push(p[i]+(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1]));
      }
      cuts.sort((a,b)=>a-b);
      for(let i=0;i<cuts.length;i+=2)
        for(let x=Math.ceil(cuts[i]);x<=cuts[i+1];x++) dot(c,x,y);
    }
    line(c,1,...p,p[0],p[1]);
  }
  function oval(c,x,y,rx,ry=rx,slope=0) {
    for(let i=Math.ceil(x-rx);i<=x+rx;i++){
      const h=ry*Math.sqrt(Math.max(0,1-((i-x)/rx)**2)),v=y+(i-x)*slope;
      for(let j=Math.ceil(v-h);j<=v+h;j++) dot(c,i,j);
    }
  }
  function shade(ramp,u,v,z) {
    const i=Math.floor((.23+.48*z-.29*u-.39*v)*ramp.length);
    return ramp[Math.min(ramp.length-1,Math.max(0,i))];
  }
  function ball(ramp,x,y,rx,ry=rx,slope=0) {
    for(let i=Math.ceil(x-rx);i<=x+rx;i++){
      const u=(i-x)/rx,h=Math.sqrt(Math.max(0,1-u*u)),b=y+slope*(i-x);
      for(let j=Math.ceil(b-h*ry);j<=b+h*ry;j++){
        const v=(j-b)/ry;
        dot(shade(ramp,u,v,Math.sqrt(Math.max(0,1-u*u-v*v))),i,j);
      }
    }
  }
  function turn(x,y,a,...p) {
    const q=[],c=Math.cos(a),s=Math.sin(a);
    for(let i=0;i<p.length;i+=2){
      const u=p[i]-x,v=p[i+1]-y;
      q.push(x+c*u-s*v,y+s*u+c*v);
    }
    return q;
  }
  function block(top,left,right,x,y,a,b,h,edge) {
    const u=x+a,v=y+a/2,l=x-b,k=y+b/2,f=x+a-b,g=y+(a+b)/2;
    poly(left,l,k,f,g,f,g+h,l,k+h);
    poly(right,f,g,u,v,u,v+h,f,g+h);
    poly(top,x,y,u,v,f,g,l,k);
    if(edge) line(edge,1,l,k,f,g,u,v,f,g,f,g+h);
  }
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    const lift=pulse(t,6,21,26,44),angle=.14+.36*lift;
    // 車台と奥のタイヤ
    oval("K",51,48,6.45,7.9,-.35);
    block("S","D","B",22,24,39,16,7);
    block("B","B","D",22,23,38,16,3);
    line("S",2,6,34,44,53);
    line("G",2,7,31,27,41);
    panel("E",6,33,3,3,.5);
    // 荷台から起き上がるブーム
    const rot=(...p)=>turn(26,28,angle,...p);
    const [x,y]=rot(7,17),swing=Math.sin(a*2+1);
    block("S","D","B",26,24,6,7,9);
    const u=x-2.35*swing,v=y+11;
    line("D",2,x,y,u,v);
    line("K",3,u,v,u-2,v+2,u-5,v+1,u-5,v-2);
    line("A",1,u,v-1,u-2,v+1,u-4,v,u-5,v-2);
    line("H",7,...rot(26,28,7,17));
    line("O",5,...rot(26,27,7,16));
    line("T",2,...rot(25,25,6,15));
    line("I",1,...rot(22,24,11,18));
    line("B",3,...rot(24,30,14,23));
    line("A",1,...rot(23,29,14,22));
    ball("DBSAC",x,y,4.1,3.9,.21);
    oval("B",x-1,y+1,1.5,1.7,.3);
    // 黄色い運転台と前面のグリル
    block("G","J","O",43,23,18,16,9);
    poly("O",27,36,27,20,39,26,46,40,46,47);
    poly("G",28,21,39,26,45,39,46,45,28,36);
    poly("a",29,23,38,27,43,38,29,32);
    poly("c",30,24,37,28,41,36,30,31);
    poly("n",30,24,36,27,31,31,30,31);
    line("W",1,31,25,31,27);
    line("J",2,30,34,33,35);
    poly("Q",39,26,55,18,61,31,45,39);
    poly("c",41,26,54,20,59,30,46,36);
    poly("d",41,26,54,20,55,22,46,35);
    line("n",2,44,29,48,24);
    line("W",1,45,31,51,23);
    line("Q",2,39,26,45,39);
    line("T",1,38,27,43,38);
    block("Y","T","G",43,11,12,16,2);
    line("G",2,45,40,61,32);
    panel("D",49,44,10,6);
    panel("B",50,45,8,1);
    panel("Y",46,43,4,4);
    panel("W",47,43,2,2);
    panel("Y",59,36,3,4);
    panel("A",45,51,17,2);
    panel("D",46,54,15,2);
    panel("K",53,52,7,4);
    panel("S",47,51,13,1);
    // 屋根の回転灯
    disk("E","M",41,15,5.45,2.4,3);
    oval("E",41,14,4.45,3.65);
    rect("T",38,13,4,2);
    if(t%14<7)spark("Y",39+t%14%4,14,2);
    for(const [cx,cy] of [[14,41],[38,53]]){
      oval("K",cx+1,cy,7.3,8.36,.38);
      oval("D",cx,cy,6.69,7.88,.38);
      oval("B",cx-1,cy,4.5,5.48,.38);
      oval("A",cx-1,cy,3.7,4.1,.38);
      oval("B",cx-1,cy,1.5,1.9,.38);
      rect("C",cx-3,cy-4,2,2);
    }
  }
  return function(frame = 0) {
    const t = frame % 56;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/56);
    
    for(let y=0; y<size; y++) {
      let previous = "", start = 0;
      for(let x=0; x<=size; x++) {
        const i = x+y*size;
        const color = x===size ? "" : ink[i] ||
          (ink[i-1] || ink[i+1] || ink[i-size] || ink[i+size] ? "K" : "");
        if(color !== previous) {
          if(previous) {
            ctx.fillStyle = palette[previous];
            ctx.fillRect(start, y, x-start, 1);
          }
          previous = color;
          start = x;
        }
      }
    }
    return canvas;
  };
})();
return towtruck_iso;
},
function(){
const tugboat_iso = (() => {
  // タグボート　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 11;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7", A: "#abc4e5",
    C: "#daeefe", W: "#fffefb", M: "#7a1536", E: "#bd1734", R: "#f33743",
    P: "#ff7f7d", J: "#ad531d", G: "#ffc523", Q: "#104967", a: "#162459",
    b: "#0b499a", d: "#55cdff", n: "#bdffff"
  };
  const ink = new Array(size*size);
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function rect(c,x,y,w,h) {
    for(let j=0;j<h;j++) for(let i=0;i<w;i++) dot(c,x+i,y+j);
  }
  function line(c,w,...p) {
    const r=(w-1)/2;
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],y=p[i-1],dx=p[i]-x,dy=p[i+1]-y;
      const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))));
      for(let k=0;k<=n;k++){
        const u=Math.round(x+dx*k/n-r),v=Math.round(y+dy*k/n-r);
        if(w===1) dot(c,u,v);
        else for(let j=0;j<w;j++) for(let h=0;h<w;h++)
          if((j-r)**2+(h-r)**2<=w*w/4) dot(c,u+h,v+j);
      }
    }
  }
  function poly(c,...p) {
    const ys=p.filter((_,i)=>i%2);
    for(let y=Math.ceil(Math.min(...ys));y<=Math.max(...ys);y++){
      const cuts=[];
      for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
        if((p[i+1]>y)!==(p[j+1]>y))
          cuts.push(p[i]+(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1]));
      }
      cuts.sort((a,b)=>a-b);
      for(let i=0;i<cuts.length;i+=2)
        for(let x=Math.ceil(cuts[i]);x<=cuts[i+1];x++) dot(c,x,y);
    }
    line(c,1,...p,p[0],p[1]);
  }
  function arc(c,w,x,y,rx,ry,start,end,slope=0) {
    const p=[],n=1+Math.ceil(Math.max(rx,ry)*Math.abs(end-start)/2);
    for(let i=0;i<=n;i++){
      const v=start+(end-start)*i/n,dx=rx*Math.cos(v);
      p.push(x+dx,y+ry*Math.sin(v)+slope*dx);
    }
    line(c,w,...p);
  }
  function oval(c,x,y,rx,ry=rx,slope=0) {
    for(let i=Math.ceil(x-rx);i<=x+rx;i++){
      const h=ry*Math.sqrt(Math.max(0,1-((i-x)/rx)**2)),v=y+(i-x)*slope;
      for(let j=Math.ceil(v-h);j<=v+h;j++) dot(c,i,j);
    }
  }
  function turn(x,y,a,...p) {
    const q=[],c=Math.cos(a),s=Math.sin(a);
    for(let i=0;i<p.length;i+=2){
      const u=p[i]-x,v=p[i+1]-y;
      q.push(x+c*u-s*v,y+s*u+c*v);
    }
    return q;
  }
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    const rock=-.078*Math.sin(a),bob=Math.round(1.3*Math.sin(a-.7));
    const p=(...q)=>turn(32,32,rock,...q).map((n,i)=>i%2?n+bob:n);
    const plane=(c,...v)=>poly(c,...p(...v)),edge=(c,w,...v)=>line(c,w,...p(...v));
    // 赤い船底に深い紺の船べり
    plane("M",5,31,57,34,56,45,48,53,37,56,23,52,12,45);
    plane("R",8,34,57,37,55,44,46,50,38,53,25,50,14,43);
    plane("E",33,44,57,37,55,44,47,51,38,53);
    plane("a",3,23,25,16,54,28,61,32,58,42,50,46,37,49,20,43,7,36);
    plane("b",4,25,34,36,41,41,39,47,20,41,7,35);
    plane("S",3,24,22,15,50,24,61,31,53,36,40,39,21,34,6,29);
    edge("W",2,4,27,21,35,39,40,53,37,60,33);
    edge("D",2,3,25,20,33,39,38,53,35,61,31);
    edge("C",2,44,38,54,35,60,32);
    edge("W",1,40,39,53,36,60,32);
    // 白い操舵室と赤い屋根
    plane("A",18,15,36,22,36,36,18,28);
    plane("W",36,22,51,15,51,29,36,36);
    plane("a",19,16,35,23,35,32,19,25);
    plane("Q",37,23,50,17,50,26,37,32);
    for(let i=0;i<2;i++){
      const x=21+7*i,y=18+3*i;
      plane("d",x,y,x+5,y+2,x+5,y+8,x,y+6);
      edge("n",1,x+1,y+4,x+4,y+1);
      const u=38+6*i,v=24-3*i;
      plane("d",u,v,u+4,v-2,u+4,v+3,u,v+5);
      edge("W",1,u+1,v+3,u+3,v-1);
    }
    plane("M",16,12,53,11,53,15,36,23,16,15);
    plane("R",16,12,33,4,53,11,36,19);
    edge("P",1,17,12,33,5,51,11);
    edge("E",2,36,20,52,12);
    plane("J",29,6,36,3,41,5,41,10,34,13,29,11);
    plane("G",30,7,35,8,35,11,30,10);
    plane("G",29,6,35,3,40,5,35,8);
    edge("W",1,30,7,32,8);
    // 太い煙突と三つの防舷材
    const [x,y]=p(13,24);
    disk("P","M",x,y-11,6.1,3.13,15);
    rect("E",x-5,y-10,7,16);
    rect("R",x-4,y-10,3,15);
    disk("C","W",x,y-7,6.1,2.76,4);
    disk("S","D",x,y-13,7.2,3.6,4);
    oval("B",x,y-14,6.6,3.35);
    oval("K",x,y-14,5.2,2.5);
    for(const [k,u,v] of [[-14,13,36],[-2,25,42],[9,38,46]]){
      const cx=u+Math.round(Math.sin(a-k*.024-.7)),cy=v+Math.round((u-32)*rock)+bob;
      line("K",2,u,cy-9,cx,cy-4);
      oval("K",cx,cy,6.55,7.34,.22);
      oval("D",cx,cy-1,5.8,6.15,.22);
      oval("K",cx,cy,3.72,4.42,.22);
      oval("b",cx,cy,2.72,3.4,.22);
      arc("a",2,cx,cy,2.3,3.1,3.3,5.98,.22);
      arc("S",1,cx,cy-1,5.3,5.65,3.52,4.75,.22);
    }
  }
  return function(frame = 0) {
    const t = frame % 56;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/56);
    
    for(let y=0; y<size; y++) {
      let previous = "", start = 0;
      for(let x=0; x<=size; x++) {
        const i = x+y*size;
        const color = x===size ? "" : ink[i] ||
          (ink[i-1] || ink[i+1] || ink[i-size] || ink[i+size] ? "K" : "");
        if(color !== previous) {
          if(previous) {
            ctx.fillStyle = palette[previous];
            ctx.fillRect(start, y, x-start, 1);
          }
          previous = color;
          start = x;
        }
      }
    }
    return canvas;
  };
})();
return tugboat_iso;
},
function(){
const racecar_iso = (() => {
  // レーシングカー　12fps・36コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 11;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7", A: "#abc4e5",
    C: "#daeefe", W: "#fffefb", M: "#7a1536", E: "#bd1734", R: "#f33743",
    P: "#ff7f7d", G: "#ffc523", a: "#1b2b61", c: "#198be8", d: "#55cdff",
    n: "#bdffff"
  };
  const ink = new Array(size*size);
  function pulse(t,start,peak,hold,end) {
    return Math.max(0,Math.min(1,(t-start)/(peak-start),(end-t)/(end-hold)));
  }
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function line(c,w,...p) {
    const r=(w-1)/2;
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],y=p[i-1],dx=p[i]-x,dy=p[i+1]-y;
      const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))));
      for(let k=0;k<=n;k++){
        const u=Math.round(x+dx*k/n-r),v=Math.round(y+dy*k/n-r);
        if(w===1) dot(c,u,v);
        else for(let j=0;j<w;j++) for(let h=0;h<w;h++)
          if((j-r)**2+(h-r)**2<=w*w/4) dot(c,u+h,v+j);
      }
    }
  }
  function poly(c,...p) {
    const ys=p.filter((_,i)=>i%2);
    for(let y=Math.ceil(Math.min(...ys));y<=Math.max(...ys);y++){
      const cuts=[];
      for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
        if((p[i+1]>y)!==(p[j+1]>y))
          cuts.push(p[i]+(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1]));
      }
      cuts.sort((a,b)=>a-b);
      for(let i=0;i<cuts.length;i+=2)
        for(let x=Math.ceil(cuts[i]);x<=cuts[i+1];x++) dot(c,x,y);
    }
    line(c,1,...p,p[0],p[1]);
  }
  function arc(c,w,x,y,rx,ry,start,end,slope=0) {
    const p=[],n=1+Math.ceil(Math.max(rx,ry)*Math.abs(end-start)/2);
    for(let i=0;i<=n;i++){
      const v=start+(end-start)*i/n,dx=rx*Math.cos(v);
      p.push(x+dx,y+ry*Math.sin(v)+slope*dx);
    }
    line(c,w,...p);
  }
  function oval(c,x,y,rx,ry=rx,slope=0) {
    for(let i=Math.ceil(x-rx);i<=x+rx;i++){
      const h=ry*Math.sqrt(Math.max(0,1-((i-x)/rx)**2)),v=y+(i-x)*slope;
      for(let j=Math.ceil(v-h);j<=v+h;j++) dot(c,i,j);
    }
  }
  function turn(x,y,a,...p) {
    const q=[],c=Math.cos(a),s=Math.sin(a);
    for(let i=0;i<p.length;i+=2){
      const u=p[i]-x,v=p[i+1]-y;
      q.push(x+c*u-s*v,y+s*u+c*v);
    }
    return q;
  }
  function draw(t,a) {
    const dive=pulse(t,4,11,13,21);
    function tire(x,y,r,far){
      for(let i=6;i>=0;i--){
        oval(i===6?"K":i>3?"D":i?"B":"K",x+i,y-i/2,r,r*1.12,.36);
        if(i)arc("D",3,x+i,y-i/2,r-1.5,r*1.12-1.5,4.83,6.35,.36);
      }
      oval("D",x,y,r-1,r*1.12-1,.36);
      arc("B",1,x+3,y-1.5,r-1,r*1.12-.8,3.53,4.53,.36);
      if(far)return;
      oval("K",x,y,r-2.1,r*1.12-2.1,.36);
      oval("S",x,y,r-3.1,r*1.12-3.1,.36);
      oval("A",x-1,y-.5,r-4.1,r*1.12-4,.36);
      oval("R",x,y,2.25,2.7,.32);
      dot("M",x,y);
      for(let i=0;i<4;i++){
        const v=t*Math.PI/6+i*Math.PI/2,u=(r-4.1)*Math.cos(v);
        dot("W",x+u,y+u*.36+(r-3.8)*Math.sin(v));
      }
    }
    tire(25,21,7.4,true);
    tire(49,34,6.9,true);
    const p=(c,...v)=>poly(c,...turn(12,33,.052*dive,...v));
    const l=(c,w,...v)=>line(c,w,...turn(12,33,.052*dive,...v));
    // 平たいモノコック、サイドポッドと運転席
    p("D",8,25,23,20,56,38,56,42,39,49,11,35);
    p("B",14,33,36,44,48,45,40,50,12,36);
    p("M",8,17,24,15,53,34,48,42,33,46,14,34);
    p("E",10,21,20,12,26,13,34,21,39,32,28,39,12,31);
    p("R",13,21,20,12,25,13,31,21,24,27);
    l("P",2,16,20,21,14,24,15);
    p("K",20,24,25,18,32,19,40,26,32,32);
    p("D",21,24,27,20,32,22,36,26,30,28);
    p("a",28,30,35,22,39,23,42,28,35,33);
    p("c",30,29,35,23,38,23,40,26,34,31);
    l("n",2,32,28,36,24);
    p("R",18,31,24,27,31,32,41,27,48,31,34,39,25,38);
    l("W",2,20,32,28,36,35,35,44,30);
    p("R",40,28,46,29,56,39,52,42,35,34);
    l("P",1,42,29,45,30,53,37);
    // 前後のウイング
    p("M",2,13,18,5,24,8,24,14,8,22,2,19);
    p("R",2,13,18,5,24,8,8,16);
    l("P",1,4,13,18,6,22,8);
    p("E",2,13,8,16,8,22,2,19);
    p("M",40,46,57,37,62,39,62,44,46,52,40,50);
    p("R",40,46,57,37,62,39,46,48);
    l("P",1,43,46,59,38);
    l("G",1,56,38,59,40);
    tire(10,33,8.15,false);
    tire(36,46,7.22,false);
  }
  return function(frame = 0) {
    const t = frame % 36;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/36);
    
    for(let y=0; y<size; y++) {
      let previous = "", start = 0;
      for(let x=0; x<=size; x++) {
        const i = x+y*size;
        const color = x===size ? "" : ink[i] ||
          (ink[i-1] || ink[i+1] || ink[i-size] || ink[i+size] ? "K" : "");
        if(color !== previous) {
          if(previous) {
            ctx.fillStyle = palette[previous];
            ctx.fillRect(start, y, x-start, 1);
          }
          previous = color;
          start = x;
        }
      }
    }
    return canvas;
  };
})();
return racecar_iso;
},
function(){
const motorhome_iso = (() => {
  // キャンピングカー　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7", A: "#abc4e5",
    C: "#daeefe", W: "#fffefb", M: "#7a1536", E: "#bd1734", R: "#f33743",
    P: "#ff7f7d", H: "#883b20", G: "#ffc523", Y: "#ffed76", Q: "#104967",
    Z: "#098d9d", X: "#2dd1c5", a: "#1b2b61", c: "#198be8", d: "#55cdff",
    n: "#bdffff"
  };
  const ink = new Array(size*size);
  function panel(c,x,y,w,h,s=-.5) {
    for(let i=0;i<w;i++) rect(c,x+i,Math.round(y+i*s),1,h);
  }
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function rect(c,x,y,w,h) {
    for(let j=0;j<h;j++) for(let i=0;i<w;i++) dot(c,x+i,y+j);
  }
  function line(c,w,...p) {
    const r=(w-1)/2;
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],y=p[i-1],dx=p[i]-x,dy=p[i+1]-y;
      const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))));
      for(let k=0;k<=n;k++){
        const u=Math.round(x+dx*k/n-r),v=Math.round(y+dy*k/n-r);
        if(w===1) dot(c,u,v);
        else for(let j=0;j<w;j++) for(let h=0;h<w;h++)
          if((j-r)**2+(h-r)**2<=w*w/4) dot(c,u+h,v+j);
      }
    }
  }
  function poly(c,...p) {
    const ys=p.filter((_,i)=>i%2);
    for(let y=Math.ceil(Math.min(...ys));y<=Math.max(...ys);y++){
      const cuts=[];
      for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
        if((p[i+1]>y)!==(p[j+1]>y))
          cuts.push(p[i]+(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1]));
      }
      cuts.sort((a,b)=>a-b);
      for(let i=0;i<cuts.length;i+=2)
        for(let x=Math.ceil(cuts[i]);x<=cuts[i+1];x++) dot(c,x,y);
    }
    line(c,1,...p,p[0],p[1]);
  }
  function oval(c,x,y,rx,ry=rx,slope=0) {
    for(let i=Math.ceil(x-rx);i<=x+rx;i++){
      const h=ry*Math.sqrt(Math.max(0,1-((i-x)/rx)**2)),v=y+(i-x)*slope;
      for(let j=Math.ceil(v-h);j<=v+h;j++) dot(c,i,j);
    }
  }
  function block(top,left,right,x,y,a,b,h,edge) {
    const u=x+a,v=y+a/2,l=x-b,k=y+b/2,f=x+a-b,g=y+(a+b)/2;
    poly(left,l,k,f,g,f,g+h,l,k+h);
    poly(right,f,g,u,v,u,v+h,f,g+h);
    poly(top,x,y,u,v,f,g,l,k);
    if(edge) line(edge,1,l,k,f,g,u,v,f,g,f,g+h);
  }
  function draw(t,a) {
    const bob=Math.round(Math.sin(2*a)),sway=Math.sin(a);
    const p=(c,...v)=>poly(c,...v.map((n,i)=>i%2?n+bob:n));
    const l=(c,w,...v)=>line(c,w,...v.map((n,i)=>i%2?n+bob:n));
    const side=(c,x,y,w,h)=>panel(c,x,y+bob,w,h,.5);
    // 屋根が運転台まで伸びる白い車体
    oval("K",54,49,6.4,7.6,.43);
    block("S","D","B",19,23+bob,42,17,8);
    block("W","C","A",19,3+bob,30,17,25);
    p("W",2,12,19,3,56,21,59,26,42,34,2,15);
    p("C",2,12,39,30,42,34,40,39,2,20);
    p("A",40,30,57,22,59,26,57,31,40,39);
    l("C",2,2,13,36,30);
    l("A",1,2,12,39,30);
    l("S",1,2,37,32,52);
    side("Z",2,28,30,3);
    side("X",2,27,30,1);
    side("E",2,35,3,3);
    // 居住窓と揺れる左右のカーテン
    side("S",6,17,13,11);
    side("Q",7,17,11,10);
    side("c",8,18,9,9);
    l("n",1,10,25,15,20);
    for(let i=0;i<9;i++){
      const u=Math.round(sway*.15*i);
      side("M",8+u,18+i,3,1);
      side("R",8+u,18+i,2,1);
      side("M",15+u,21.5+i,3,1);
      side("R",15+u,21.5+i,2,1);
    }
    side("S",21,25,10,22);
    side("A",22,27,8,19);
    side("Q",23,27,6,8);
    side("d",24,28,4,6);
    side("D",28,37,2,2);
    side("C",22,38,7,3);
    // 運転席と前照灯
    p("A",32,34,53,28,61,43,61,53,44,61,32,52);
    p("W",32,35,39,39,46,49,46,58,32,51);
    p("Q",32,36,40,39,45,50,32,44);
    p("c",33,37,39,40,43,48,33,43);
    p("n",34,38,38,40,34,43);
    p("Q",40,39,56,31,61,42,45,50);
    p("c",42,39,55,33,59,42,46,48);
    p("d",43,40,55,34,47,46);
    l("n",1,46,43,50,37);
    p("W",45,50,61,42,61,49,45,57);
    l("Z",2,31,45,45,52);
    l("X",1,31,44,45,51);
    l("B",3,45,58,61,50);
    l("D",3,50,52,58,48);
    l("B",1,50,53,58,49);
    l("S",1,50,54,58,50);
    p("G",45,52,49,50,49,54,45,56);
    p("G",59,45,61,44,61,47,59,48);
    l("Y",2,46,53,48,52);
    side("Q",31,29,7,5);
    side("d",32,30,5,3);
    // 懸架の動きとは独立して車輪が回る
    for(const [x,y] of [[11,40],[37,53]]){
      oval("K",x+2,y,6.9,7.95,.4);
      oval("D",x,y,6.7,7.85,.4);
      oval("B",x,y,4.65,5.75,.4);
      oval("A",x,y,3.6,4.2,.4);
      oval("Q",x,y,1.45,1.85,.4);
      for(let j=0;j<3;j++){
        const v=t*Math.PI/6+j*2*Math.PI/3,u=2.94*Math.cos(v);
        dot("W",x+u,y+3.2*Math.sin(v)+.4*u);
      }
    }
  }
  return function(frame = 0) {
    const t = frame % 48;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/48);
    
    for(let y=0; y<size; y++) {
      let previous = "", start = 0;
      for(let x=0; x<=size; x++) {
        const i = x+y*size;
        const color = x===size ? "" : ink[i] ||
          (ink[i-1] || ink[i+1] || ink[i-size] || ink[i+size] ? "K" : "");
        if(color !== previous) {
          if(previous) {
            ctx.fillStyle = palette[previous];
            ctx.fillRect(start, y, x-start, 1);
          }
          previous = color;
          start = x;
        }
      }
    }
    return canvas;
  };
})();
return motorhome_iso;
},
function(){
const handtruck_iso = (() => {
  // 二輪運搬車　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 14, oy = 11;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7", A: "#abc4e5",
    C: "#daeefe", W: "#fffefb", M: "#7a1536", E: "#bd1734", R: "#f33743",
    P: "#ff7f7d"
  };
  const ink = new Array(size*size);
  function pulse(t,start,peak,hold,end) {
    return Math.max(0,Math.min(1,(t-start)/(peak-start),(end-t)/(end-hold)));
  }
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function line(c,w,...p) {
    const r=(w-1)/2;
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],y=p[i-1],dx=p[i]-x,dy=p[i+1]-y;
      const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))));
      for(let k=0;k<=n;k++){
        const u=Math.round(x+dx*k/n-r),v=Math.round(y+dy*k/n-r);
        if(w===1) dot(c,u,v);
        else for(let j=0;j<w;j++) for(let h=0;h<w;h++)
          if((j-r)**2+(h-r)**2<=w*w/4) dot(c,u+h,v+j);
      }
    }
  }
  function poly(c,...p) {
    const ys=p.filter((_,i)=>i%2);
    for(let y=Math.ceil(Math.min(...ys));y<=Math.max(...ys);y++){
      const cuts=[];
      for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
        if((p[i+1]>y)!==(p[j+1]>y))
          cuts.push(p[i]+(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1]));
      }
      cuts.sort((a,b)=>a-b);
      for(let i=0;i<cuts.length;i+=2)
        for(let x=Math.ceil(cuts[i]);x<=cuts[i+1];x++) dot(c,x,y);
    }
    line(c,1,...p,p[0],p[1]);
  }
  function arc(c,w,x,y,rx,ry,start,end,slope=0) {
    const p=[],n=1+Math.ceil(Math.max(rx,ry)*Math.abs(end-start)/2);
    for(let i=0;i<=n;i++){
      const v=start+(end-start)*i/n,dx=rx*Math.cos(v);
      p.push(x+dx,y+ry*Math.sin(v)+slope*dx);
    }
    line(c,w,...p);
  }
  function oval(c,x,y,rx,ry=rx,slope=0) {
    for(let i=Math.ceil(x-rx);i<=x+rx;i++){
      const h=ry*Math.sqrt(Math.max(0,1-((i-x)/rx)**2)),v=y+(i-x)*slope;
      for(let j=Math.ceil(v-h);j<=v+h;j++) dot(c,i,j);
    }
  }
  function turn(x,y,a,...p) {
    const q=[],c=Math.cos(a),s=Math.sin(a);
    for(let i=0;i<p.length;i+=2){
      const u=p[i]-x,v=p[i+1]-y;
      q.push(x+c*u-s*v,y+s*u+c*v);
    }
    return q;
  }
  function draw(t,a) {
    const angle=-.268*pulse(t,5,21,27,46);
    function wheel(x,y,r,near){
      for(let j=5;j>=0;j--)oval(j>3?"K":j?"D":"K",x+j,y-j*.5,r,r*1.12,.35);
      oval("D",x,y,r-1,r*1.12-1,.35);
      oval("B",x-.5,y,r*.7,r*.83,.35);
      if(!near)return;
      oval("A",x-1,y,r*.55,r*.69,.35);
      arc("C",1,x-1,y,r*.55,r*.65,3.27,5.09,.35);
      oval("E",x-1,y,2.7,3.32,.35);
      dot("R",x-2,y-2);
      for(let i=0;i<4;i++){
        const v=i*Math.PI/2+angle,u=3.8*Math.cos(v);
        dot("W",x-1+u,y+4.16*Math.sin(v)+.35*u);
      }
    }
    wheel(37,42,7.7,false);
    // 同じ車軸を支点に、左右の支柱を後ろに倒す
    const p=(...v)=>turn(20,51,angle,...v);
    const q=(...v)=>p(...v).map((n,i)=>n+(i%2?-8:16));
    line("B",4,19,51,39,41);
    for(const post of [q,p]){
      line("M",6,...post(23,49,23,14,20,10,10,9));
      line("R",4,...post(22,49,22,14,20,11,10,9));
      line("P",1,...post(21,47,21,14,18,11));
      line("K",7,...post(17,10,10,10));
      line("B",4,...post(16,9,10,9));
      line("S",1,...post(15,8,10,8));
    }
    for(const j of [18,30,42]){
      const end=q(23,j),start=p(23,j);
      line("M",5,...start,...end);
      line("R",3,...start,...end);
      line("P",1,...p(23,j-1),...q(23,j-1));
    }
    // 鉄板を車輪の間から右手前へ
    const plate=[...p(23,46),...q(23,46),...q(41,54),...p(41,54)];
    poly("B",...plate.map((n,i)=>i%2?n+3:n));
    poly("A",...plate);
    line("C",2,...p(26,47),...p(40,53),...q(40,53));
    line("S",1,...p(29,48),...q(29,48));
    line("D",1,...p(41,56),...q(41,56));
    wheel(19,51,9.22,true);
  }
  return function(frame = 0) {
    const t = frame % 60;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/60);
    
    for(let y=0; y<size; y++) {
      let previous = "", start = 0;
      for(let x=0; x<=size; x++) {
        const i = x+y*size;
        const color = x===size ? "" : ink[i] ||
          (ink[i-1] || ink[i+1] || ink[i-size] || ink[i+size] ? "K" : "");
        if(color !== previous) {
          if(previous) {
            ctx.fillStyle = palette[previous];
            ctx.fillRect(start, y, x-start, 1);
          }
          previous = color;
          start = x;
        }
      }
    }
    return canvas;
  };
})();
return handtruck_iso;
}
]);
