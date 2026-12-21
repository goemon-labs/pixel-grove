window.pixelBatch("1261-iso",[
function(){
const quartz_iso = (() => {
  // 水晶　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", B: "#515778", S: "#6893c6", A: "#9dc9ed", C: "#daefff",
    W: "#fffef9", d: "#65cfff", n: "#bcf6ff", x: "#8cdeff93"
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
  function draw(t,a) {
    const h=64-Math.round(t*1.17);
    // 左右と手前の柱面。後ろの稜を透かす
    poly("S",13,16,30,1,51,16,51,52,45,57,40,58,37,61,31,59,24,62,13,55);
    poly("A",14,16,24,21,24,60,14,54);
    poly("x",25,22,42,22,42,56,38,59,32,57,25,60);
    poly("d",42,22,49,17,49,51,42,56);
    poly("S",46,22,50,18,50,38,46,42);
    poly("C",14,17,20,21,20,41,14,48);
    poly("n",25,22,42,22,42,30,25,44);
    poly("C",27,49,39,31,41,30,41,38,28,54);
    line("W",1,16,18,16,36);
    line("W",2,24,22,24,53);
    line("n",1,42,21,42,52);
    line("A",1,33,24,33,36);
    line("C",1,46,47,49,42,49,46,44,51);
    // 先端と根元の小さな割れ面
    poly("C",13,16,30,1,24,23);
    poly("W",14,16,30,1,26,12,20,19);
    poly("n",24,23,30,1,42,22);
    poly("A",30,1,51,16,42,22);
    poly("S",35,7,50,16,43,20);
    line("W",1,24,23,30,2,40,18);
    line("C",1,26,23,42,22,50,16);
    poly("S",14,52,21,47,24,59);
    poly("d",25,59,32,51,36,55,29,56);
    poly("n",31,55,41,46,38,55,34,58);
    line("C",1,25,59,30,55,34,56);
    line("S",1,44,54,49,51);
    for(let y=1;y<=62;y++)for(let x=13;x<=51;x++){
      const d=y-h+Math.round((x-28)*(x<40?.8:-.8));
      if(at(x,y)&&d>=-4&&d<=3)dot(Math.abs(d)<2?"W":x>40?"d":"n",x,y);
    }
    const k=Math.round(3*pulse(t,45,51,53,60));
    if(k)spark("W",28,8,k);
  }
  return function(frame = 0) {
    const t = frame % 64;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/64);
    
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
return quartz_iso;
},
function(){
const stonewall_iso = (() => {
  // 石壁　12fps・68コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 10, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251928", D: "#453449", B: "#5b5062", S: "#82798a", A: "#aaa0a4",
    C: "#dad1ca", W: "#fff5e6", k: "#706270", y: "#94878d", w: "#bbafb0"
  };
  const ink = new Array(size*size);
  function panel(c,x,y,w,h,s=-.5) {
    for(let i=0;i<w;i++) rect(c,x+i,Math.round(y+i*s),1,h);
  }
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function at(x,y) {
    return ink[(Math.round(y)+oy)*size+Math.round(x)+ox];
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
    const front=t*2-15;
    // 目地と奥行きのある四段の石積み
    block("D","D","D",46,1,13,44,32);
    const seams=[[0,11,30,44],[0,7,21,37,44],[0,15,29,44],[0,9,23,39,44]];
    for(let n=0;n<4;n++){
      const h=n*8,edges=seams[n];
      for(let i=0;i<edges.length-1;i++){
        const u=edges[i],v=edges[i+1]-1,w=v-u;
        const x=15+u,y=30+h-u*.5;
        const tone=["y","A","y","S","A","S","y"][(n*3+i)%7];
        if(n===0){
          poly("w",x,y,x+w,y-w*.5,x+w-13,y-w*.5-6.5,x-13,y-6.5);
          line("C",1,x-12,y-6,x-12+w-2,y-5-.5*w);
          line("A",1,x-11,y-5,x-1,y);
        }
        panel("k",x,y,w,7);
        panel(tone,x+1,y+.5,w-2,5);
        line("C",1,x+1,y-.5,x+w-2,y-(w-2)*.5);
        line("S",1,x+1,y+1,x+1,y+4);
        if(w>=10){
          line(n%2?"k":"S",1,x+6,y-2,x+4,y+1,x+6,y+2);
          dot("w",x+3,y+1);
          dot("S",x+w-3,y-.5*(w-3)+4);
        }
      }
      panel("B",2,23+h,13,7,.5);
      panel(n%2?"k":"S",3,24+h,10,5,.5);
      line("y",1,3,24+h,12,28+h);
      if(n===1||n===3)line("B",1,8,27+h,9,29+h,7,31+h);
    }
    dot("w",46,1);
    for(let y=1;y<=62;y++)for(let x=2;x<=59;x++){
      const d=Math.abs(x+Math.round(y*1.35)-front),c=at(x,y);
      if(d<7){
        if(c==="C"||c==="w")dot("W",x,y);
        else if(c==="y"||c==="A")dot("w",x,y);
        else if(c==="S"&&d<4)dot("y",x,y);
      }
    }
  }
  return function(frame = 0) {
    const t = frame % 68;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/68);
    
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
return stonewall_iso;
},
function(){
const stonestairs_iso = (() => {
  // 石段　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 10, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251928", D: "#453449", B: "#524961", S: "#7a768b", A: "#a3a2b2",
    C: "#dedde1", W: "#fff5e6", k: "#706270", w: "#bbafb0"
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
    // 長い側面に目地を刻み、奥から一段ずつ積む
    for(let n=3;n>=0;n--){
      const x=10+n*8,y=37-n*12;
      const face=x+26,base=y+13;
      block("A","S","B",x,y,26,8,8*(n+1),"D");
      panel("k",face-7,base+4,6,8*(n+1)-2);
      line("B",1,face-7,base+6,face-2,base+3);
      if(n>0)line("B",1,face-7,base+11,face-2,base+9);
      if(n===3)line("B",1,face-6,base+23,face-1,base+20);
      panel("S",x-8,y+4,26,7,.5);
      panel("B",x-8,y+11,26,2,.5);
      const seam=8+6*(n%3);
      panel("B",x-8+seam,y+5+seam*.5,1,6);
      poly("w",x,y,face-8,y+9,face-16,y+13,x-8,y+4);
      line("A",1,x+seam,y+seam*.5,x-7+seam,y+4+seam*.5);
      panel("C",x-7,y+4,25,1,.5);
      line("A",1,x-7,y+5,x+3,y+10);
      line("B",1,face-8,y+18,face-8,y+24);
    }
    for(let i=0;i<4;i++){
      const e=pulse(t-i*10,1,7,10,21),n=Math.round(23*e);
      if(!n)continue;
      const x=3+8*i,y=41-12*i;
      for(let j=0;j<=n;j++){
        const v=y+Math.floor(j/2);
        dot("W",x+j,v);
        if(e>.5&&j){
          dot("C",x+j,v-1);
          dot("A",x+j,v+1);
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
return stonestairs_iso;
},
function(){
const portcullis_iso = (() => {
  // 落とし格子　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 12, oy = 6;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#322b42", B: "#52506b", S: "#837f97", A: "#b0b5c8",
    C: "#daefff", W: "#fffef9"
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
    const lift=Math.round(12*pulse(t,5,23,32,36)+2*pulse(t,36,38,38,41));
    // 二本の柱の内側に縦溝
    for(const i of [0,38]){
      const x=10+i,y=26-i*.5;
      block("S","B","D",x,y,6,6,34);
      panel("B",x+2,y+5,4,32);
      panel("D",x+2,y+5,2,30);
      line("S",1,x+5,y+4,x+5,y+34);
      panel("S",x-5,y+5,2,28,.5);
      panel("S",x,y+36,6,3);
      panel("A",x,y+36,6,1);
    }
    // 鋭い鉄棒は上枠の内側で止める
    for(let j=0;j<5;j++){
      const x=18+j*7,y=24-j*3.5;
      const bottom=y+37-lift;
      poly("D",x-1,y,x+1,y-2,x+1,bottom-4,x,bottom,x-1,bottom-4);
      rect("S",x-1,y,2,Math.round(bottom-y-5));
      line("A",1,x-1,y+4,x-1,bottom-6);
      poly("C",x-1,bottom-5,x,bottom-5,x,bottom-2);
    }
    function beam(x,y,w,h){
      panel("D",x,y,w,h);
      panel("B",x,y,w,h-2);
      panel("S",x,y,w,h-2);
      panel("A",x,y,w,1);
    }
    function rivet(x,y){
      oval("D",x,y+.65,1.7,1.45,-.5);
      oval("A",x,y,1.55,1.4,-.5);
      dot("W",x-1,y);
    }
    for(const shift of [14,24]){
      const y=25+shift-lift;
      if(y<27)continue;
      beam(15,y,34,5);
      for(let j=0;j<5;j++)rivet(18+j*7,y+.5-j*3.5);
    }
    block("A","B","D",48,4,6,44,7);
    panel("S",5,27,5,6,.5);
    beam(10,29,45,8);
    line("C",1,5,26,47,5);
    dot("A",47,4);
    for(let j=0;j<4;j++)rivet(14+12*j,30-6*j);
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
return portcullis_iso;
},
function(){
const stonecolumn_iso = (() => {
  // 石柱　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 10, oy = 7;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251928", B: "#665767", S: "#99919a", A: "#c5c4c4", C: "#eeece0",
    W: "#fffef6"
  };
  const ink = new Array(size*size);
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function at(x,y) {
    return ink[(Math.round(y)+oy)*size+Math.round(x)+ox];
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
    const light=t*.95-12;
    // 方形の台座の上に段を付け、円柱へつなぐ
    block("C","A","S",31,41,20,20,4,"S");
    line("W",1,12,51,31,42,50,51);
    block("W","C","A",31,39,17,17,5,"S");
    line("B",1,32,60,48,52);
    line("S",1,15,53,31,61);
    disk("A","S",31,47,14.8,7.15,4);
    arc("C",2,31,49,14.25,6.75,1.35,3.1);
    disk("C","A",31,15,12.75,6.3,32);
    arc("S",1,31,47,12.1,6,.25,2.94);
    // 円周に沿って幅の違う溝を刻む
    for(let i=-12;i<=12;i++){
      const z=Math.sqrt(1-(i/12.7)**2);
      const b=Math.asin(i/12.7);
      const u=(b*2.3+4)%1;
      const c=i>8?(u<.44?"B":"S"):u<.22?"S":u<.55?"A":i<0?"W":"C";
      rect(c,31+i,15+Math.floor(z*6),1,32);
      if(u<.55)dot("S",31+i,46+Math.floor(z*6));
    }
    disk("C","S",31,14,14.75,7.2,4);
    arc("A",2,31,16,14.25,6.9,.7,3.1);
    block("C","A","S",31,10,17,17,5);
    block("C","A","S",31,3,20,20,5);
    line("W",1,12,13,31,4,49,13);
    dot("C",30,3);
    line("W",1,11,13,31,23,51,13);
    line("B",1,32,28,50,19);
    line("S",1,14,20,31,28);
    line("W",1,15,22,30,29);
    line("S",1,16,25,31,32);
    for(let y=3;y<=66;y++)for(let x=11;x<=51;x++){
      const d=Math.abs((x-11)*.84+Math.round((y-3)/7)-light),c=at(x,y);
      if(d>4)continue;
      if(c==="C"||c==="A"&&d<2)dot("W",x,y);
      else if(c==="A")dot("C",x,y);
      else if(c==="S")dot("A",x,y);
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
return stonecolumn_iso;
},
function(){
const gravestone_iso = (() => {
  // 墓石　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 78, ox = 8, oy = 6;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251928", D: "#453449", B: "#5b5062", S: "#777687", A: "#999aac",
    C: "#aeb8d1", W: "#dde6f4", n: "#bee8f1"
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
  function arc(c,w,x,y,rx,ry,start,end,slope=0) {
    const p=[],n=1+Math.ceil(Math.max(rx,ry)*Math.abs(end-start)/2);
    for(let i=0;i<=n;i++){
      const v=start+(end-start)*i/n,dx=rx*Math.cos(v);
      p.push(x+dx,y+ry*Math.sin(v)+slope*dx);
    }
    line(c,w,...p);
  }
  function draw(t,a) {
    const glow=pulse(t,20,35,39,57);
    // 半円をかたどった御影石の奥行き
    for(let layer=0;layer<=12;layer++){
      const x=25+layer,y=24+layer*.5;
      for(let i=-18;i<=18;i++){
        const u=i/18.3,top=y-18.7*Math.sqrt(1-u*u)-i*.45;
        const bottom=y+25-i*.45;
        let c=i<-15?"B":i<-10?"S":i<2?"A":"S";
        if(layer===12)c=i>16||i<-16?"S":"A";
        rect(c,x+i,top,1,Math.round(bottom-top));
      }
    }
    panel("B",19,59,37,4,-.45);
    panel("D",7,52,13,5,.5);
    panel("C",20,58,35,1,-.45);
    arc("C",2,37,30,17.75,18.8,3.1,5.85,-.45);
    arc("A",1,31,27,17.65,18.7,3.3,5.35,-.45);
    line("S",1,22,36,22,55);
    line("C",1,20,39,20,55);
    // 石端の小さな欠け
    poly("D",7,36,15,40,7,42);
    poly("",7,38,11,40,7,41);
    line("B",2,54,34,49,39,44,36);
    line("C",1,54,36,49,40,45,37);
    line("B",1,48,38,47,34,44,33);
    line("B",1,13,54,15,53,18,56);
    // 浅く彫った十字。下側の面だけに縁の明かり
    function cross(c,dx,dy){
      panel(c,34+dx,21+dy,7,29,-.45);
      panel(c,26+dx,32+dy,23,7,-.45);
    }
    cross("C",0,2);
    cross("D",-1,-1);
    cross("B",0,0);
    if(glow>=.14){
      const c=glow<.4?"S":glow<.75?"A":glow<.89?"C":"n";
      panel(c,35,21.6,5,27,-.45);
      panel(c,27,32.55,21,5,-.45);
    }
    if(t>=4&&t<25){
      const b=3.25+(t-4)*.082;
      arc("W",2,37,30,17.4,18.7,b,b+.13,-.45);
    }
  }
  return function(frame = 0) {
    const t = frame % 72;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/72);
    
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
return gravestone_iso;
},
function(){
const candle_iso = (() => {
  // ろうそく　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 10, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2e1525", W: "#fffefb", E: "#d83816", R: "#f43c49", j: "#692032",
    T: "#ff9836", G: "#ffbc12", Y: "#fff363", I: "#ffd18b", F: "#fff2c8",
    t: "#ffdfb5", o: "#ff6714", w: "#bc8c73"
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
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    const strength=Math.sin(3*a+.7)+.4*Math.sin(7*a);
    const lean=2.1*Math.sin(2*a)+Math.sin(5*a);
    const dy=-Math.round(strength);
    // 太い蝋の柱とくぼんだ上面
    disk("F","w",31,23,16.95,8.2,31);
    disk("F","I",31,23,16.5,8.15,29);
    poly("t",16,25,38,27,43,31,43,53,36,58,24,58,16,53);
    poly("F",16,27,32,30,34,56,24,57,16,53);
    poly("W",19,30,26,31,26,54,22,54,19,52);
    rect("I",37,41,2,9);
    line("t",2,22,34,23,43,25,46);
    // 順に長さの違う蝋だれ
    for(const [x,y,h,r] of [[18,28,6,2],[26,31,12,3.2],[33,31,5,1.9],[42,29,8,2.7]]){
      tube("wIIt",x,y-1,r+1.55,x+1,y+h-3,r-.5,x+1,y+h,r);
      tube("tFWW",x-.4,y-1,r+1,x,y+h-4,r-1.2,x,y+h-1,r-.65);
    }
    oval("W",31,23,16.65,8.2);
    oval("t",31,23,13.65,6.1);
    oval("T",31,22,11.85,5);
    oval("I",31,23,10.55,4.35);
    oval(strength>0?"Y":"G",31,23,9.35,3.7);
    oval(strength>.8?"F":"I",31,25,6.7,1.6);
    // 炎は芯から離れるほど大きく揺れる
    function fire(c,...p){
      poly(c,...p.map((v,i)=>i%2?v+dy:v+lean*((22-p[i+1])/21)**2));
    }
    fire("j",29,1,34,4,38,10,40,16,38,21,35,23,28,23,23,20,22,15,27,8,29,5);
    fire("E",30,2,35,6,39,14,38,19,34,22,28,22,24,19,23,15,29,8);
    fire("o",31,4,36,11,37,17,34,21,28,21,25,18,25,14,30,10);
    fire("G",32,8,36,15,35,20,28,21,26,18,27,14,29,15);
    fire("Y",32,11,35,17,33,21,28,21,27,18,30,16);
    fire("W",31,15,33,18,32,21,29,21,29,18);
    line("j",2,31,24,30,20+dy);
    dot("R",30,19+dy);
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
return candle_iso;
},
function(){
const ironnail_iso = (() => {
  // 釘　12fps・52コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2", A: "#abc2df",
    C: "#daefff", W: "#fffef9"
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
  function draw(t,a) {
    const roll=pulse(t,3,23,27,47),offset=Math.round(roll*4);
    // 円い軸から鋭い先へ
    poly("D",10,39,46,13,62,8,52,22,17,48);
    poly("B",11,39,46,13,62,8,51,21,17,46);
    poly("A",10,39,46,13,62,8,48,17,15,43);
    poly("C",13,37,46,13,53,11,45,16,14,39);
    poly("S",46,13,62,8,49,16);
    line("A",1,50,14,61,8);
    line("B",1,48,17,50,19);
    for(let i=0;i<=32;i++){
      if(i<12&&(i+3)%4<2)continue;
      const x=14+i+offset*.6,y=37-i*.72+offset*.85;
      rect(offset<4?"W":"S",x,y,2,1);
    }
    // 釘首の溝
    for(let i=0;i<3;i++){
      const x=17+i*3,y=34.4-i*2.15;
      line("B",1,x,y,x+5,y+7);
      line("C",1,x+.5,y-1,x+3,y+2);
      line("D",1,x+4,y+6,x+5,y+7);
    }
    // 平たい頭と縁の反射
    for(let i=5;i>=0;i--)oval(i>3?"D":"B",12+i,46-i*.7,11.5,9.2,.65);
    oval("S",12,46,11.65,9.45,.65);
    oval("A",11,46,10.8,8.7,.65);
    oval("C",10,46,9.65,7.2,.65);
    oval("W",8,44,5.55,3.45,.65);
    arc("A",1,11,46,10.5,8.4,.1,2.3,.65);
    if(t>19&&t<35)for(let y=28;y<62;y++)for(let x=0;x<=29;x++){
      const d=x+Math.round(y*.5)-(t*2.45-31);
      const c=at(x,y);
      if(d>=0&&d<3&&c&&c!=="D"&&x-y*.6<4)dot(d>2?"C":"W",x,y);
    }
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
return ironnail_iso;
},
function(){
const wagonwheel_iso = (() => {
  // 車輪　12fps・96コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2", A: "#abc2df",
    C: "#daefff", W: "#fffef9", H: "#703422", J: "#9c4926", O: "#c36b32",
    T: "#e99147", I: "#ffc779"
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
    const x=35,y=33,s=-.24;
    function pos(b,r){
      const u=22*r*Math.cos(b);
      return [x+u,y+25.5*r*Math.sin(b)+u*s];
    }
    // 補強した鉄のたが。奥の木の内面も描いておく
    oval("D",x-6,y-3,25.2,28.75,s);
    for(let i=6;i>=0;i--)oval(i>4?"B":"S",x-i,y-i*.5,24.95,28.6,s);
    arc("A",2,x-4,y-2,24.45,28.4,3.1,5.33,s);
    arc("C",1,x-5,y-3,24.15,28.35,3.36,4.75,s);
    oval("J",x,y,21.5,24.35,s);
    oval("H",x-2,y-1,18.95,21.7,s);
    oval("",x-2.6,y-1.3,18.3,21.5,s);
    // 八本の放射状の木材
    for(let i=0;i<8;i++){
      const [u,v]=pos(a+i*Math.PI/4,.9);
      line("H",5,x-1,y-1,u-1,v-1);
      line("J",4,x,y,u,v);
      line("T",2,x,y-1,u,v-1);
    }
    // 前面の縁と木釘
    arc("D",3,x,y,23.25,27.4,0,Math.PI*2,s);
    arc("A",1,x,y,23.55,27.4,2.65,5.6,s);
    arc("J",5,x,y,19.65,22.65,0,Math.PI*2,s);
    arc("T",2,x,y,21.1,24.6,2.8,5.83,s);
    arc("O",2,x,y,19.25,22.5,.3,3.1,s);
    for(let i=0;i<8;i++){
      const [u,v]=pos(a+i*Math.PI/4,.9);
      oval("H",u,v,1.65,1.85,s);
      dot("I",u,v-1);
    }
    // 突き出した輪軸の留め金
    oval("H",x,y,8.95,10.2,s);
    oval("O",x+1,y,8.15,9.5,s);
    oval("T",x+2,y,7.45,8.8,s);
    arc("I",2,x+2,y,7.15,8.65,2.9,4.6,s);
    oval("D",x+2,y+1,5.76,6.75,s);
    ball("BSAACW",x+3,y+1,5.24,6.05,s);
    const u=2.8*Math.cos(a),v=3.4*Math.sin(a)+u*s;
    line("B",1,x+3-u,y+1-v,x+3+u,y+1+v);
  }
  return function(frame = 0) {
    const t = frame % 96;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/96);
    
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
return wagonwheel_iso;
},
function(){
const pawn_iso = (() => {
  // チェスのポーン　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 11, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#868197", A: "#bbbacf",
    C: "#e9e7ef", W: "#fffdf4"
  };
  const ink = new Array(size*size);
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function at(x,y) {
    return ink[(Math.round(y)+oy)*size+Math.round(x)+ox];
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
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    const jump=Math.max(0,1-((t-18)/7)**2),bounce=Math.max(0,1-((t-30)/3)**2);
    const h=-Math.round(jump*4+bounce);
    // 広がる台座と足の段
    disk("A","B",31,51+h,19.9,8.85,4);
    disk("C","S",31,50+h,19.6,8.95,3);
    arc("A",3,31,51+h,18.85,8.5,1,3.04);
    arc("W",2,31,49+h,18.55,8.9,1.85,3.45);
    disk("W","S",31,47+h,16.9,8.25,3);
    arc("C",2,31,48+h,16.4,8.2,1.4,3.1);
    // 胴を回転体の断面で描く
    for(let y=47;y>=26;y--){
      const k=(y-26)/21,r=7.25+8.85*k**3;
      for(let i=-Math.floor(r);i<=r;i++){
        const u=i/r,d=Math.sqrt(1-u*u);
        const color=u>.8?"S":u>.35||u<-.8?"A":u<-.1?"W":"C";
        rect(color,31+i,y+h,1,1+Math.round(d*r*.45));
      }
    }
    disk("C","S",31,26+h,11.85,5.65,3);
    arc("W",2,31,26+h,11.55,5.3,1.4,3.5);
    disk("W","A",31,24+h,8.8,4.65,3);
    ball("BSAAACCWWW",31,17+h,12.25,12.6);
    arc("C",1,31,17+h,10.75,11.1,2.3,3.95);
    if(t>=25&&t<41){
      const edge=57-(t-25)*2.55;
      for(let y=5;y<=64;y++)for(let x=11;x<=51;x++){
        const d=x+Math.round(y*.5)-edge,c=at(x,y+h);
        if(c&&d>=0&&d<3)dot(d>2?"C":"W",x,y+h);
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
return pawn_iso;
}
]);
