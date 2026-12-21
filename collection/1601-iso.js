window.pixelBatch("1601-iso",[
function(){
const tannedhide_iso = (() => {
  // なめし革　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", D: "#4c2935", H: "#69232a", J: "#9e3d23", O: "#c05c29",
    T: "#e78642", I: "#ffd588", F: "#fff1c0"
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
  function draw(t,a) {
    const curl=pulse(t,4,17,21,33),n=Math.round(curl*8);
    // 四隅の張り出しと、革の断面
    const shape=[2,22,10,16,19,18,22,16,21,12,31,7,36,10,40,9,
      45,3,53,5,54,8,49,13,47,18,48,23,52,29,56,32,62-n,35-Math.round(n*.4),
      62-n,39-Math.round(n*.45),56-n,43-Math.round(n*.35),48-Math.round(n*.45),41,44,43,43,48,35,52,30,49,
      25,50,20,56,11,54,10,51,15,44,16,38,14,32,9,27];
    for(let j=3;j>=0;j--)poly(j===3?"D":j?"H":"J",...shape.map((p,i)=>i%2?p+j:p));
    poly("O",3,22,10,17,19,19,24,16,23,13,31,8,36,11,41,10,46,5,52,6,
      46,13,43,20,45,26,49,32,52,35,47,36,40,40,39,46,35,48,31,46,24,47,
      18,52,13,52,18,44,19,36,15,29,10,25);
    poly("T",3,22,10,17,19,19,24,16,22,13,31,8,36,11,41,10,46,5,52,6,
      45,9,41,13,36,14,30,12,27,14,26,18,20,22,11,20,6,24);
    line("I",2,4,22,10,17,16,19);
    line("I",1,23,13,31,9,35,11,40,10,45,5,50,5);
    line("T",2,13,51,18,44,19,38,17,33);
    line("I",1,13,51,17,46);
    line("T",1,12,24,20,26,24,30,25,33);
    line("J",1,46,12,41,16,39,20,36,22);
    line("H",1,25,44,21,45,18,49);
    line("T",1,20,43,26,41,29,42);
    line("J",1,38,35,41,33,45,33);
    if(curl>.08){
      // 翻った先端から、明るい裏面がのぞく
      const x=61-n*.5,y=38-n*.23;
      const fold=(c,...p)=>poly(c,...p.map((v,i)=>(i%2?y:x)+v*curl));
      fold("D",-13,6,-6,-7,0,-4,2,1,-4,5);
      fold("T",-13,4,-12,-3,-8,-10,-1,-6,1,0,-4,3);
      fold("I",-13,4,-13,0,-12,-4,-8,-10,-4,-7,-6,-1,-9,3);
      line("F",1+Math.round(curl),x-13*curl,y+3*curl,x-11*curl,y-4*curl,x-8*curl,y-9*curl);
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
return tannedhide_iso;
},
function(){
const fleece_iso = (() => {
  // 羊毛　12fps・46コマ
  const canvas = document.createElement("canvas");
  const size = 79, ox = 7, oy = 11;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", W: "#fffef6", I: "#ffd39a", F: "#ffefce", k: "#955857",
    y: "#975353", w: "#c27c57"
  };
  const ink = new Array(size*size);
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
  function draw(t,a) {
    const lift=pulse(t,2,15,17,33),fluff=pulse(t,8,20,22,38);
    const f=Math.round(fluff*1.6),b=Math.round(3*fluff),h=Math.round(4*lift);
    // 向こう側の軟毛と、麦色の陰
    ball("yywwIIFF",31,36,26.5,18.4,-.13);
    ball("ywIFFW",11,32,8.8,8.4);
    ball("yywIFF",54,30,8.8,9.3);
    ball("kwIIFFW",31,21,20.6,12.75,-.1);
    ball("yywwIFF",29,46,11.1,9.77);
    ball("ywwIIFF",44,43,12.4,10.4);
    ball("ywIIFF",17,44,10.5,8.9);
    function tuft(x,y,r,side){
      const s=side*.11;
      oval("k",x,y+1,r+.5,r*.92,s);
      ball("ywIIFFWW",x,y,r,r*.92,s);
      arc("w",1,x+side,y+1,r*.53,r*.49,.85,3.94,s);
      arc("I",2,x+side,y+1,r*.44,r*.39,1.55,4.7,s);
      arc("I",2,x+side,y,r*.31,r*.32,3.67,6.93,s);
      arc("W",2,x+side,y+1,r*.21,r*.19,1.1,4.7,s);
      line("w",1,x+side+3,y+3,x+side+1,y+4,x+side,y+3);
      line("W",2,x-4,y-4,x-1,y-5,x+2,y-4);
      rect("W",x-6,y-3,2,2);
      dot("I",x+2,y+2);
    }
    tuft(45+f,21-b,12.2,1);
    tuft(17-f,25-b,11.9,-1);
    tuft(30,18-h,13.1,-1);
    tuft(41+f,35-Math.round(lift*2),14.35,1);
    tuft(22-f,39-f,12.25,1);
    line("w",1,29,52,31,51,33,51);
    line("I",1,30,50,32,50);
  }
  return function(frame = 0) {
    const t = frame % 46;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/46);
    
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
return fleece_iso;
},
function(){
const clothroll_iso = (() => {
  // 反物　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 78, ox = 6, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", A: "#abc7ea", C: "#daefff",
    W: "#ffffff", Q: "#104a64", a: "#15295e", b: "#1552af", c: "#148cef",
    d: "#4dcfff", n: "#a6f2ff"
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
  function draw(t,a) {
    const wave=Math.sin(a);
    // 反物の軸は右手前へ
    for(let x=18;x<=49;x++){
      const y=16+(x-18)/2;
      oval("a",x,y,12.5,14.6,-.26);
      oval("b",x,y-2,12.52,12.6,-.26);
      oval("c",x,y-5,12.3,9.7,-.26);
      oval("d",x,y-9,10,5.6,-.26);
      oval("n",x,y-12,7.3,2.8,-.26);
    }
    line("W",1,16,4,46,19);
    oval("D",49,32,13.15,15.2,-.24);
    oval("b",49,31,12.44,14.4,-.24);
    oval("d",49,30,11.8,13.5,-.24);
    arc("n",3,49,30,10.85,12.2,3.1,5.43,-.24);
    arc("W",2,49,30,10.9,12.2,3.48,4.49,-.24);
    const spiral=[];
    for(let j=0;j<=94;j++){
      const r=.27+j*.125,v=j*.196-.24*wave,u=r*Math.cos(v);
      spiral.push(49+u,31+1.15*r*Math.sin(v)-.24*u);
    }
    line("b",2,...spiral);
    line("a",1,...spiral);
    // 両側の耳ごと波打つ垂れ布
    for(let j=0;j<=33;j++){
      const q=j/33,x=10-6*Math.sin(q*Math.PI)+4*q*q+(j-1)*.09*Math.sin(a-(j-10)*.09),y=9+j;
      const c=j===0?"a":j===1?"n":j<6?"d":j<19?"c":j<29?"b":j<32?"c":"a";
      const start=Math.round(x);
      for(let i=0;i<=31;i++)rect(c,start+i,y+(i>>1),1,2);
      if(j>0&&j<32){
        const shine=j<6?"W":j<23?"n":"d";
        for(let i=2;i<5;i++)rect(shine,start+i,y+(i>>1),1,2);
        rect(j<11?"n":"d",start+28,y+14,2,2);
        if(j===3)for(let i=6;i<=16;i++)dot("W",start+i,y+(i>>1));
      }
      dot("b",start,y+1);dot("a",start+31,y+16);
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
return clothroll_iso;
},
function(){
const pearl_iso = (() => {
  // 真珠　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 76, ox = 6, oy = 6;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", B: "#505478", S: "#9676be", A: "#d4c8fc", C: "#cdefff",
    W: "#fffefb", F: "#ffdfce", z: "#9dffeb", n: "#bdffff", i: "#b49df5",
    u: "#ffc2dc"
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
  function oval(c,x,y,rx,ry=rx,slope=0) {
    for(let i=Math.ceil(x-rx);i<=x+rx;i++){
      const h=ry*Math.sqrt(Math.max(0,1-((i-x)/rx)**2)),v=y+(i-x)*slope;
      for(let j=Math.ceil(v-h);j<=v+h;j++) dot(c,i,j);
    }
  }
  function draw(t,a) {
    const gloss=Math.floor(4*pulse(t,11,19,20,29));
    // 真珠層の反射を球面に沿って重ねる
    for(let y=-28;y<=28;y++)for(let x=-28;x<=28;x++){
      const d=Math.hypot(x,y);
      if(d>28.35)continue;
      const r=Math.hypot(x+4,y+7);
      let c=d>27.1?"B":d>25?"S":d>23.4?"i":"A";
      if(r<27&&d<25.8)c="C";
      if(r<22.7&&d<26.6)c=x>7?"u":"F";
      if(r<19&&x<12)c="F";
      if(r>21&&r<25&&x<-11)c="n";
      if(d>20&&y>13&&d<23.8)c=x<5?"u":"C";
      if(d>23.8&&d<25&&x<-9&&y>4)c="C";
      if(x>14&&d<22.8&&d>19.1&&y>-12)c="A";
      if(d>26.1&&x+y<-23)c="i";
      dot(c,32+x,32+y);
    }
    oval("W",18,19,7.2,5.6,-.55);
    oval("W",27,12,3.4,2.1,-.2);
    oval("W",13,27,1.8,2.1);
    oval("W",27,24,1.85,1.6);
    spark("W",20,20,4+Math.round(gloss*1.5));
    if(gloss>0) oval("W",20,20,3+gloss*.55,3+gloss*.6,-.4);
    rect("W",30,20,2,2);
    rect("W",17,31,2,2);
    if(t>8&&t<49)for(let i=0;i<15;i++){
      const v=.23+(t-9)*.057-i*.04;
      if(v<.2||v>2.38)continue;
      oval(i<4?"W":i<9?"z":"u",32+22*Math.cos(v),32+22*Math.sin(v),1.55,1.6);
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
return pearl_iso;
},
function(){
const fishscale_iso = (() => {
  // うろこ　12fps・54コマ
  const canvas = document.createElement("canvas");
  const size = 76, ox = 6, oy = 5;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", W: "#fffef6", F: "#fff2cf", L: "#b3ffc0", Q: "#1b3367",
    Z: "#1167a1", X: "#21bfbb", z: "#86f7fc"
  };
  const ink = new Array(size*size);
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function at(x,y) {
    return ink[(Math.round(y)+oy)*size+Math.round(x)+ox];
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
  function curve(c,w,x,y,a,b,u,v,s,h) {
    if(h===undefined){s=u;h=v;u=(s+2*a)/3;v=(h+2*b)/3;a=(x+2*a)/3;b=(y+2*b)/3;}
    const p=[],n=Math.ceil((Math.hypot(a-x,b-y)+Math.hypot(u-a,v-b)+Math.hypot(s-u,h-v))/2)+1;
    for(let i=0;i<=n;i++){
      const t=i/n,l=1-t;
      p.push(x*l**3+3*a*t*l*l+3*u*t*t*l+s*t**3,y*l**3+3*b*t*l*l+3*v*t*t*l+h*t**3);
    }
    line(c,w,...p);
  }
  function draw(t,a) {
    const sway=Math.sin(a),flash=Math.round(1.7*t)-40;
    // 弧を重ねた鱗。扇の根元は奥の右上
    const path=(c,w,...p)=>curve(c,w,...p.map((v,i)=>i%2?v:v+.092*sway*(p[i+1]-31)));
    for(let j=4;j>=0;j--){
      const q=(x,y)=>[x+.092*sway*(y-31),y+j];
      const edge=[];
      for(let k=0;k<88;k++){
        const v=k*Math.PI/44,u=Math.cos(v),b=Math.sin(v);
        edge.push(...q(32+27.4*u+1*u*b,30+21*b-10*u-1.2*u*b));
      }
      poly(j>2?"Q":j?"Z":"X",...edge);
    }
    path("z",10,14,27,22,16,41,8,50,14);
    path("L",5,33,14,42,10,49,12);
    path("Z",4,8,32,6,52,36,58,52,34);
    path("X",3,11,32,11,53,35,54,50,34);
    path("Z",2,8,42,11,51,19,53,31,50);
    for(const [x,y] of [[12,31],[18,44],[32,49],[47,40],[56,26]]){
      path("Z",2,47,16,(x+47)/2,(y+16)/2+2,x,y);
      path("z",1,47,15,(x+47)/2,(y+16)/2,x-1,y-1);
    }
    for(const [x,y,h,u,v] of [[13,26,58,54,23],[23,20,46,52,20],[33,16,35,49,17]]){
      path("Z",2,x,y,x+6,h,u+1,h-10,u,v);
      path("z",2,x,y-1,x+6,h-2,u,h-12,u,v-1);
    }
    path("L",2,13,27,19,16,28,16,39,13);
    path("F",2,38,12,45,10,50,12);
    path("W",2,44,16,47,13,50,14);
    path("z",1,11,34,13,41,16,44,23,46);
    for(let y=4;y<57;y++)for(let x=2;x<63;x++){
      const c=at(x,y);
      if(c&&"XzLZ".includes(c)&&Math.abs(((x-32)-(.45+.092*sway)*(y-31))*.81-flash)<=3)
        dot(c==="Z"?"X":c==="X"?"L":"W",x,y);
    }
  }
  return function(frame = 0) {
    const t = frame % 54;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/54);
    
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
return fishscale_iso;
},
function(){
const fang_iso = (() => {
  // 牙　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 79, ox = 7, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", W: "#fffefa", H: "#8e3920", J: "#b2501e", T: "#f59330",
    I: "#ffcf78", F: "#fff2c8", y: "#ba7746"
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
  function shade(ramp,u,v,z) {
    const i=Math.floor((.23+.48*z-.29*u-.39*v)*ramp.length);
    return ramp[Math.min(ramp.length-1,Math.max(0,i))];
  }
  function tube(ramp,...p) {
    const surface=new Map();
    for(let n=3;n<p.length;n+=3){
      const x=p[n-3],y=p[n-2],r=p[n-1];
      const dx=p[n]-x,dy=p[n+1]-y,dr=p[n+2]-r;
      const steps=1+Math.ceil(1.5*Math.hypot(dx,dy));
      for(let i=0;i<=steps;i++){
        const f=i/steps,a=x+dx*f,b=y+dy*f,s=r+dr*f+.19;
        for(let j=Math.ceil(b-s);j<=b+s;j++) for(let k=Math.ceil(a-s);k<=a+s;k++){
          const u=(k-a)/s,v=(j-b)/s,d=1-u*u-v*v;
          if(d<0) continue;
          const key=k+j*size;
          if(surface.has(key)&&surface.get(key)>=d) continue;
          surface.set(key,d);
          dot(shade(ramp,u,v,Math.sqrt(d)),k,j);
        }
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
  function draw(t,a) {
    const rock=-.11*pulse(t,3,14,18,33),p=(...v)=>turn(32,32,rock,...v);
    // 根元の厚みから先端へ、ゆるい弧を描いて細くなる象牙
    const section=u=>{
      return [...p(20-3*u+42*u*u,14+71*u-27*u*u),15*(1-u**1.5)+.3];
    };
    const body=[];
    for(let i=0;i<=24;i++)body.push(...section(i/24));
    tube("HyIIFFFWW",...body);
    const groove=[];
    for(let j=0;j<=18;j++){
      const [x,y,r]=section(j/20);
      groove.push(x-.54*r,y+.09*r);
    }
    line("W",2,...groove);
    // 根元の帯と、断面のくぼみ
    const [x,y]=p(20,13),s=-.1+rock;
    for(let i=-18;i<=18;i++)rect("",x+i,y-20,1,20+Math.round(i*s));
    for(let j=4;j>=0;j--)oval(j===4?"H":j>1?"J":"T",x,y+j,15.6,8.4,s);
    for(const [u,h] of [[-12,4],[-8,2],[-3,5],[4,3],[11,5]]){
      const v=y+8*Math.sqrt(1-(u/16)**2)+u*s;
      line("y",1,x+u,v+2,x+u+1,v+4+h);
      line("H",1,x+u,v+2,x+u,v+4);
    }
    oval("I",x-1,y-1,13.9,7.3,s);
    oval("T",x+1,y,9.2,4.9,s);
    oval("J",x+1,y,7.3,3.7,s);
    arc("H",2,x+1,y,6.6,3.2,3.23,5.89,s);
    arc("F",2,x-1,y-1,12.3,5.6,3.23,4.69,s);
    line("I",1,x-10,y+6-s*10,x-6,y+8-s*6);
    if(t>8&&t<26){
      const u=(t-8)/18,[cx,cy,r]=section(.2+.72*u);
      const h=1+Math.round(2*Math.sin(Math.PI*u));
      spark("W",cx-r*.68,cy+r*.34,h+1);
      oval("W",cx-r*.68,cy+r*.34,.8*h,.8*h);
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
return fang_iso;
},
function(){
const antler_iso = (() => {
  // 鹿の角　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 9, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", W: "#fffefa", H: "#7e3823", J: "#ab4e27", O: "#cd702f",
    T: "#ec9345", I: "#ffd588"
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
  function tube(ramp,...p) {
    const surface=new Map();
    for(let n=3;n<p.length;n+=3){
      const x=p[n-3],y=p[n-2],r=p[n-1];
      const dx=p[n]-x,dy=p[n+1]-y,dr=p[n+2]-r;
      const steps=1+Math.ceil(1.5*Math.hypot(dx,dy));
      for(let i=0;i<=steps;i++){
        const f=i/steps,a=x+dx*f,b=y+dy*f,s=r+dr*f+.19;
        for(let j=Math.ceil(b-s);j<=b+s;j++) for(let k=Math.ceil(a-s);k<=a+s;k++){
          const u=(k-a)/s,v=(j-b)/s,d=1-u*u-v*v;
          if(d<0) continue;
          const key=k+j*size;
          if(surface.has(key)&&surface.get(key)>=d) continue;
          surface.set(key,d);
          dot(shade(ramp,u,v,Math.sqrt(d)),k,j);
        }
      }
    }
  }
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    const sway=Math.sin(a),sx=(x,y)=>x+.055*sway*(54-y);
    function limb(ramp,...pts){
      for(let j=0;j<pts.length;j+=3)pts[j]=sx(pts[j],pts[j+1]);
      tube(ramp,...pts);
    }
    // 角幹の奥側から出た枝
    limb("HHJOTT",16,42,4.2,8,37,4.3,6,29,3.6,7,24,2.9,10,20,1.3);
    limb("HHJOTI",25,31,5.8,21,23,5.1,20,14,4,20,8,2.5,19,5,.9);
    limb("HHJOTT",32,28,5.5,43,31,4.6,50,30,3.7,58,26,1.25);
    limb("HHJOTI",32,26,4.9,37,17,4.9,39,9,3.1,41,4,1.2);
    // 主幹と、淡い先端
    limb("HHJOOT",11,54,5.5,14,43,5.75,19,36,6.6,29,28,6.25,41,24,5.25,51,18,4.2,58,11,1.2);
    limb("JOTI",14,44,1,18,36,1.6,26,29,1.25,33,26,.45);
    limb("OTI",44,21,1.4,51,16,1.8,57,11,1);
    limb("OTI",21,16,2,20,8,1.45,19,6,1);
    limb("OTI",37,14,1.6,39,8,1.5,41,5,1);
    limb("OTI",49,29,1.2,56,26,1.2);
    limb("OTI",5,31,.65,6,25,1.25,10,20,1);
    // こぶの連なる根元
    const x=sx(11,54);
    disk("O","H",x,55,8.25,3.6,3,.19);
    for(const [u,v,r] of [[-6,-1,2.85],[-3,0,3.5],[1,1,3.9],[5,2,3.15],[8,2,2.2]])
      ball("HJOTI",x+u,54+v,r,r+.1);
    for(const [u,v,beat] of [[8,23,10],[20,10,16],[40,8,22],[54,14,28],[54,28,34]]){
      const g=pulse(t,beat-4,beat,beat+1,beat+5);
      if(g>0)spark("W",sx(u,v),v,Math.round(g*2));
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
return antler_iso;
},
function(){
const spiderweb_iso = (() => {
  // クモの巣　12fps・54コマ
  const canvas = document.createElement("canvas");
  const size = 78, ox = 7, oy = 7;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#282147", B: "#485184", S: "#778fbf", A: "#8da5d2",
    C: "#c7ddff", W: "#ffffff", z: "#33e6ff"
  };
  const ink = new Array(size*size);
  function pulse(t,start,peak,hold,end) {
    return Math.max(0,Math.min(1,(t-start)/(peak-start),(end-t)/(end-hold)));
  }
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function at(x,y) {
    return ink[(Math.round(y)+oy)*size+Math.round(x)+ox];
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
  function curve(c,w,x,y,a,b,u,v,s,h) {
    if(h===undefined){s=u;h=v;u=(s+2*a)/3;v=(h+2*b)/3;a=(x+2*a)/3;b=(y+2*b)/3;}
    const p=[],n=Math.ceil((Math.hypot(a-x,b-y)+Math.hypot(u-a,v-b)+Math.hypot(s-u,h-v))/2)+1;
    for(let i=0;i<=n;i++){
      const t=i/n,l=1-t;
      p.push(x*l**3+3*a*t*l*l+3*u*t*t*l+s*t**3,y*l**3+3*b*t*l*l+3*v*t*t*l+h*t**3);
    }
    line(c,w,...p);
  }
  function draw(t,a) {
    const sway=pulse(t,3,15,16,28)-.38*pulse(t,26,33,34,43);
    function spoke(i,r){
      const v=i*Math.PI/4,u=29*r*Math.cos(v);
      return [32+u+Math.round(4*sway*(1-r)),31+25*r*Math.sin(v)-.23*u+2*(1-r*r)];
    }
    // 斜め上から見た網の糸。放射糸の間をつなぐ横糸はたわむ
    for(const [c,w,h] of [["S",1,1],["C",1,0]]){
      for(let i=0;i<8;i++){
        const [x,y]=spoke(i,1),[u,v]=spoke(i,0);
        line(c,w,x,y+h,u,v+h);
        for(const r of [.33,.63,.94]){
          const [x1,y1]=spoke(i,r),[x2,y2]=spoke(i+1,r),[a1,b1]=spoke(i+.5,.64*r);
          curve(c,w,x1,y1+h,a1,b1+h,x2,y2+h);
          if(!h)dot("W",x1,y1);
        }
      }
    }
    if(t>18)for(let y=4;y<=58;y++)for(let x=2;x<=62;x++){
      const c=at(x,y);
      if((c==="C"||c==="W")&&Math.abs((x-32)*.86+(y-32)-3*t+99)<=3)dot("z",x,y);
    }
  }
  return function(frame = 0) {
    const t = frame % 54;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/54);
    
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
return spiderweb_iso;
},
function(){
const birdnest_iso = (() => {
  // 鳥の巣　12fps・52コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", D: "#4c2935", j: "#541f25", H: "#7e3823", J: "#ab4e27",
    O: "#cd702f", T: "#ec9345", I: "#ffd588"
  };
  const ink = new Array(size*size);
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
  function curve(c,w,x,y,a,b,u,v,s,h) {
    if(h===undefined){s=u;h=v;u=(s+2*a)/3;v=(h+2*b)/3;a=(x+2*a)/3;b=(y+2*b)/3;}
    const p=[],n=Math.ceil((Math.hypot(a-x,b-y)+Math.hypot(u-a,v-b)+Math.hypot(s-u,h-v))/2)+1;
    for(let i=0;i<=n;i++){
      const t=i/n,l=1-t;
      p.push(x*l**3+3*a*t*l*l+3*u*t*t*l+s*t**3,y*l**3+3*b*t*l*l+3*v*t*t*l+h*t**3);
    }
    line(c,w,...p);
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
  function draw(t,a) {
    const wind=Math.sin(a),straw=.18*Math.sin(a-6*Math.PI/26);
    // 深くくぼんだ椀形の内側
    ball("jjHJOO",32,32,27.4,21.9,-.04);
    oval("H",32,28,29.65,15.65);
    oval("O",32,27,29.15,15.35);
    oval("J",32,27,24.75,12.35);
    oval("H",32,28,23.5,11.5);
    oval("j",32,29,22.3,10.5);
    oval("D",32,31,18.8,8.9);
    arc("J",1,30,29,19,9,3.43,4.9);
    arc("H",2,33,31,18.3,6.5,4.6,5.8);
    arc("T",2,32,26,26,12,3.27,5.4);
    arc("I",1,30,27,26,13,3.84,4.9);
    line("T",2,29,14,37,12,45,13,51,17);
    line("J",1,42,14,51,15,58,20);
    line("I",1,10,23,18,19,30,17);
    line("J",1,11,21,20,16,30,15);
    // 交互に差した小枝
    function weave(c,w,...p){
      curve("j",w+1,...p.map((v,i)=>i%2?v+1:v));
      curve(c,w,...p);
    }
    weave("J",3,8,33,13,55,43,61,57,37);
    weave("H",2,9,42,20,54,44,52,55,38);
    weave("O",2,6,35,19,49,32,50,50,45);
    weave("O",3,15,46,41,51,60,27);
    weave("T",2,6,25,7,35,31,46,42,46);
    weave("J",3,28,44,51,45,60,23);
    weave("T",2,6,22,13,42,37,37);
    weave("O",2,21,42,41,41,59,27);
    line("T",1,49,44,57,37,61,29);
    line("J",2,34,49,48,46,54,40);
    line("T",1,16,46,24,48,36,47);
    // 伸び出た草と枝を別々に揺らす
    const grass=(...p)=>turn(16,34,.22*wind,...p);
    line("J",2,...grass(16,34,8,22,7,12));
    line("I",1,...grass(14,30,9,21,8,13));
    line("T",2,...grass(17,36,12,30,5,23));
    line("I",1,...grass(16,34,4,21));
    const reed=(...p)=>turn(48,36,straw,...p);
    line("H",3,...reed(44,40,52,28,55,11));
    line("T",2,...reed(45,39,51,28,54,11));
    line("I",1,...reed(49,32,54,17));
    line("J",2,...reed(48,36,55,29,60,19));
    line("I",1,...reed(49,34,55,28,59,20));
    const n=Math.round(wind);
    curve("T",2,12+n,30,26+n,43,43+n,35,51+n,31);
    curve("I",1,14+n,31,25+n,39,37+n,36);
    line("I",1,9,32,13,36,18,38);
    line("I",1,19,42,25,40,35,40);
    line("T",1,9,40,18,45,24,45,31,44);
    line("J",1,13,36,21,42,35,47);
    line("O",1,22,51,32,48,42,43);
    line("T",1,39,46,48,41,51,37,55,34);
    line("T",1,15,13,23,15,30,14);
    line("T",1,10,19,22,16,29,15);
    line("I",1,33,13,39,14,44,16);
    line("I",1,...grass(11,27,8,20,5,18));
    line("O",1,...reed(50,34,52,22,50,16));
  }
  return function(frame = 0) {
    const t = frame % 52;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/52);
    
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
return birdnest_iso;
},
function(){
const beehive_iso = (() => {
  // ハチの巣　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 79, ox = 7, oy = 7;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", D: "#4c2935", H: "#863125", O: "#ce5b16", T: "#ee8e16",
    G: "#ffbc22", Y: "#fff393", I: "#ffda56", F: "#fff1c0"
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
  function draw(t,a) {
    const swing=y=>Math.round(.085*(y-5)*Math.sin(a-Math.max(0,y-32)*.015));
    // 丸い層を下段から重ねる
    for(const [y,r,h] of [[53,13,8],[46,21,10],[37,26,12],[27,25,12],[18,20,11],[11,12,8.5]]){
      const x=32+swing(y);
      oval("H",x,y+1,r+.45,h+.25);
      ball("HOOTGGIY",x,y,r+.35,h+.25);
      arc("T",1,x,y-1,r-2,h-1,.93,2.55);
      arc("I",1,x,y-2,r-4,h-2,1.55,2.33);
      oval("Y",x-.49*r,y-h*.32,r*.19,1.8,-.14);
      rect("F",x-Math.round(.56*r),y-4,3,1);
    }
    // 右手前の出入り口と内側の段差
    const u=43+swing(37);
    oval("O",u,36,10.3,10.7,-.22);
    oval("I",u,35,9.65,10,-.22);
    oval("H",u,35,8.65,9.4,-.22);
    oval("K",u+1,35,7.75,8.7,-.22);
    arc("D",2,u,35,6.8,7.6,.2,2.39,-.22);
    arc("Y",1,u,35,9.5,10.1,.33,1.95,-.22);
    arc("G",1,u,35,10.1,10,3.5,5.51,-.22);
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
return beehive_iso;
}
]);
