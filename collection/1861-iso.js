window.pixelBatch("1861-iso",[
function(){
const marker_iso = (() => {
  // マーカーペン　12fps・52コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 9, oy = 5;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251a28", D: "#2e2735", B: "#505067", S: "#7d8a9d", A: "#afc3e2",
    C: "#dfefff", O: "#c88a09", T: "#ef9945", G: "#ffd710", Y: "#fbff3c",
    I: "#ffdc98", F: "#ffffa6", L: "#b2db00", H: "#934617"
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
  function rim(c,edge,...p) {
    poly(c,...p);
    line(edge,1,...p,p[0],p[1]);
  }
  function draw(t,a) {
    const swipe=pulse(t,3,22,26,43),dx=Math.round(5*swipe),dy=Math.round(2*pulse(t,1,6,22,30));
    const p=(...q)=>q.map((u,i)=>u+(i%2?dy:dx));
    const n=(...q)=>q.map((u,i)=>u+(i%2?dy:dx-dy));
    poly("O",...n(38,21,46,14,57,13,57,22,47,28));
    poly("L",...n(44,18,55,14,57,15,56,21,49,26));
    poly("Y",...n(43,17,56,14,56,20,50,22));
    line("F",1,...n(47,17,55,15));
    rim("O","H",...p(6,38,34,16,47,22,50,32,18,53,9,48));
    poly("G",...p(6,38,34,16,48,23,48,29,18,50,11,46));
    poly("Y",...p(6,38,35,16,46,22,13,45));
    line("F",3,...p(11,37,34,21));
    line("I",1,...p(18,46,44,28));
    rim("D","K",...p(31,18,38,13,43,13,53,20,54,25,52,29,46,33,45,28,33,20));
    line("D",3,...p(46,33,52,29));
    poly("B",...p(33,18,39,14,43,14,51,20,43,26));
    line("S",3,...p(36,19,42,15));
    line("A",1,...p(36,18,41,15));
    line("D",2,...p(31,19,43,27,46,33));
    line("D",3,...p(4,39,22,26));
    line("S",1,...p(5,38,21,26));
    rim("D","K",...p(2,40,12,33,25,41,27,48,17,54,13,55,3,49,1,45));
    poly("B",...p(2,41,11,34,23,42,15,49,10,48));
    poly("S",...p(3,41,10,36,15,39,8,44));
    line("A",1,...p(4,41,10,37));
    line("B",1,...p(6,49,14,53,23,48));
    line("K",2,...p(12,33,25,41,26,47));
    line("T",1,...p(14,33,25,40,27,46));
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
return marker_iso;
},
function(){
const chalk_iso = (() => {
  // チョーク　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 8, oy = 7;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#29223b", B: "#585b7e", S: "#909bb8", A: "#bbc8de", C: "#e2eef5",
    W: "#fffdf5"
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
    const write=pulse(t,2,19,25,46);
    const dx=Math.round(5*write),dy=Math.round(1.5*Math.sin(2*a)*write);
    const p=(...q)=>q.map((v,i)=>v+(i%2?dy:dx));
    poly("B",...p(3,39,42,11,50,12,56,17,58,26,54,30,19,55,7,52));
    poly("S",...p(7,40,44,12,55,17,57,25,54,29,18,54));
    poly("A",...p(5,40,42,12,53,15,55,24,17,51));
    poly("C",...p(4,39,41,12,48,11,53,19,13,48));
    poly("W",...p(3,39,42,11,47,12,50,16,8,46));
    poly("A",...p(42,12,49,11,55,15,57,24,51,22));
    poly("C",...p(44,12,49,12,54,15,56,19,52,20));
    line("W",1,...p(46,12,51,13,55,17));
    oval("S",...p(12,47),10.44,8.32,.42);
    oval("C",...p(11,47),9.72,7.92,.42);
    oval("W",...p(11,46),9.34,7.16,.42);
    arc("A",1,...p(12,47),9.76,8.27,4.25,5.98,.42);
    for(let i=1;i<=42;i++){
      const x=17+(i*13)%31,y=33-.71*(x-16)+(i*17)%18;
      const v=at(...p(x,y));
      if(v==="W"||v==="C")dot(i%3?"C":"A",...p(x,y));
      if(v==="A"||v==="S")dot(i%3?"C":"S",...p(x,y));
    }
    for(let i=0;i<4;i++){
      const age=t-8-i*4;
      if(age<0||age>16)continue;
      const u=57+Math.round(i*1.2+Math.sin(age*.4+i)*1.5),v=27+Math.round(age*age*.12);
      if(age<13&&i%2===0){
        oval("S",u,v,1.72,1.59);
        rect("W",u-1,v-1,2,2);
      }else oval("C",u,v,age<11?1:.31);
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
        const color = x===size ? "" : ink[i] || (x-ox>51 && y-oy>33 && [i-1,i+1,i-size,i+size].every(n=>!ink[n] || "SWC".includes(ink[n]))) ? ink[i] :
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
return chalk_iso;
},
function(){
const correctiontape_iso = (() => {
  // 修正テープ　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 8, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", S: "#8393b4", A: "#b1c8e1", C: "#dfefff", W: "#fffcf5",
    Q: "#12365c", Z: "#0a799b", X: "#45d3e0", z: "#97ffde", n: "#99f3ff"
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
  function oval(c,x,y,rx,ry=rx,slope=0) {
    for(let i=Math.ceil(x-rx);i<=x+rx;i++){
      const h=ry*Math.sqrt(Math.max(0,1-((i-x)/rx)**2)),v=y+(i-x)*slope;
      for(let j=Math.ceil(v-h);j<=v+h;j++) dot(c,i,j);
    }
  }
  function rim(c,edge,...p) {
    poly(c,...p);
    line(edge,1,...p,p[0],p[1]);
  }
  function draw(t,a) {
    const slide=pulse(t,4,24,27,43);
    const dx=Math.round(5*slide),dy=Math.round(2*pulse(t,2,10,27,37));
    const p=(...q)=>q.map((n,i)=>n+(i%2?dy:dx));
    const body=[2,25,4,17,10,12,18,10,27,12,36,16,44,23,50,32,52,42,48,50,35,48,21,46,12,43,6,38,2,32];
    for(let i=7;i>=0;i--)poly(i===7?"Q":i>4?"Z":i>1?"X":"n",...p(...body).map((v,j)=>v+i*(j%2?-.5:1)));
    rim("X","Q",...p(...body));
    poly("n",...p(3,26,6,17,11,13,19,11,28,14,40,20,47,30,50,40,40,33,22,29));
    poly("S",...p(39,43,52,39,59,44,59,50,52,53,42,50));
    poly("W",...p(43,42,52,40,58,45,52,49,40,48));
    line("C",3,...p(17,42,36,44,51,48));
    for(const [x,y,r,speed] of [[18,28,13.84,2.8],[37,35,9.04,-4.5]]){
      const [u,v]=p(x,y);
      oval("Q",u,v,r,r*1.05,.3);
      oval("C",u,v,r-1.64,r-.94,.3);
      oval("W",u-1,v-1,r-2.17,r-1.97,.3);
      oval("Z",u,v,r*.59,r*.67,.3);
      for(let j=0;j<4;j++){
        const b=speed*slide+j*Math.PI/2,k=r*.49*Math.cos(b);
        line("n",2,u,v,u+k,v+.3*k+r*.59*Math.sin(b));
      }
      oval("Q",u,v,2.66,2.73,.21);
      line("z",1,u-1,v-1,u+1,v-1);
    }
    line("W",2,...p(8,20,12,16,16,15));
    line("C",1,...p(31,18,40,23,44,28));
    line("W",1,...p(18,9,23,8,29,10));
    line("Q",1,...p(50,42,55,45,56,49));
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
return correctiontape_iso;
},
function(){
const stickynote_iso = (() => {
  // 付箋　12fps・68コマ
  const canvas = document.createElement("canvas");
  const size = 78, ox = 7, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#402033", H: "#955027", O: "#ce8020", T: "#f2a330", G: "#ffcd39",
    Y: "#fff363", I: "#ffe89a", F: "#fffee0"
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
  function block(top,left,right,x,y,a,b,h,edge) {
    const u=x+a,v=y+a/2,l=x-b,k=y+b/2,f=x+a-b,g=y+(a+b)/2;
    poly(left,l,k,f,g,f,g+h,l,k+h);
    poly(right,f,g,u,v,u,v+h,f,g+h);
    poly(top,x,y,u,v,f,g,l,k);
    if(edge) line(edge,1,l,k,f,g,u,v,f,g,f,g+h);
  }
  function draw(t,a) {
    const lift=pulse(t,4,25,37,56),r=4+Math.round(15*lift);
    block("T","O","H",32,12,29,29,9,"H");
    for(let j=2;j<9;j+=3){
      line(j===8?"T":"G",1,3,26.5+j,32,41+j);
      line(j===8?"O":"T",1,32,41+j,61,26.5+j);
    }
    line("T",1,32,42,32,50);
    block("G","T","O",32,10,29,29,2,"O");
    line("I",1,3,26,32,40.5,61,26);
    poly("Y",3,24.5,32,10,61,24.5,32,39);
    poly("G",3,24.5,32,10,37,12.5,8,27);
    line("I",1,4,24,32,10,59,23.5);
    line("F",1,4,25,29,37.5);
    line("G",1,33,39,60,25.5);
    // 留めた辺の対角に、折り返しとその落ち影
    const u=32-r,v=39-r*.5,h=Math.round(lift*7)+1;
    poly("G",u,v,u+2*r,v,32,39);
    poly("T",u+1,v,u+2*r-1,v,32+r*.22,39-r*.15);
    line("O",1,u,v,u+2*r,v);
    poly("I",u,v,32+r*.19,v-h,32+r,v);
    poly("F",u,v,32+r*.19,v-h,32+r*.5,v-1);
    line("T",1,u,v,32+r*.19,v-h,32+r,v);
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
return stickynote_iso;
},
function(){
const newspaper_iso = (() => {
  // 新聞　12fps・84コマ
  const canvas = document.createElement("canvas");
  const size = 79, ox = 7, oy = 13;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251f30", D: "#363247", B: "#565466", S: "#848395", A: "#b2b1b7",
    C: "#d8d8dc", W: "#fffcec"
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
    const lift=pulse(t,7,29,40,68);
    block("C","S","B",27,10,34,24,5,"D");
    for(let j=2;j<5;j+=2){
      line(j===8?"A":"C",1,3,22+j,37,39+j);
      line(j===8?"S":"A",1,37,39+j,61,27+j);
    }
    line("B",1,4,22,4,26);
    block("A","C","S",27,9,34,24,3,"S");
    // 紙面の右端から持ち上げる
    function p(x,y,h=0){
      const k=Math.max(0,(x-14)/21);
      return [27+x-y,8+Math.round((x+y)*.5-lift*k*k*8)+h];
    }
    function stroke(c,w,x1,y1,x2,y2,h=0){
      const q=[],steps=Math.max(2,Math.round(Math.hypot(x2-x1,y2-y1)));
      for(let i=0;i<=steps;i++)q.push(...p(x1+(x2-x1)*i/steps,y1+(y2-y1)*i/steps,h));
      line(c,w,...q);
    }
    for(let x=0;x<=34;x++){
      line("A",2,...p(x,0,2),...p(x,23,2));
      line("B",1,...p(x,22,1),...p(x,24,1));
    }
    for(let x=0;x<=34;x++)line(x%2?"W":"C",2,...p(x,0),...p(x,23));
    for(let x=1;x<34;x++)line("W",2,...p(x,1),...p(x,22));
    stroke("D",2,3,3,31,3);
    stroke("S",1,3,6,31,6);
    for(let x=3;x<17;x++){
      line("B",2,...p(x,9),...p(x,16));
      line("S",2,...p(x,10),...p(x,15));
      const h=12+Math.abs(9-x)*.68;
      if(h<=15)line("D",2,...p(x,h),...p(x,15));
    }
    oval("C",...p(13,11),1.64,1.32);
    for(let j=0;j<2;j++)for(let i=0;i<3;i++)stroke("B",1,19+j*7,8+3.5*i,24+j*7-(i===2),8+3.5*i);
    for(let j=0;j<3;j++)for(let i=0;i<2;i++)stroke("S",1,3+10*j,17+3*i,11+10*j,17+3*i);
    stroke("A",1,1,23,34,23);
    stroke("W",1,1,22,34,22);
    stroke("C",1,34,1,34,22);
  }
  return function(frame = 0) {
    const t = frame % 84;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/84);
    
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
return newspaper_iso;
},
function(){
const sugarcube_iso = (() => {
  // 角砂糖　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 76, ox = 6, oy = 6;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2d2438", B: "#6d7290", S: "#8e9ec3", A: "#b4c7e1", C: "#dfedfc",
    W: "#fffefa", Y: "#fff38b", F: "#fff2a4"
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
  function block(top,left,right,x,y,a,b,h,edge) {
    const u=x+a,v=y+a/2,l=x-b,k=y+b/2,f=x+a-b,g=y+(a+b)/2;
    poly(left,l,k,f,g,f,g+h,l,k+h);
    poly(right,f,g,u,v,u,v+h,f,g+h);
    poly(top,x,y,u,v,f,g,l,k);
    if(edge) line(edge,1,l,k,f,g,u,v,f,g,f,g+h);
  }
  function draw(t,a) {
    block("W","C","A",32,4,27,27,26);
    line("S",1,5,18,5,42,31,55);
    line("C",1,6,17,32,4,57,16);
    line("B",1,33,56,59,43,59,19);
    line("S",1,32,31,32,56);
    line("A",1,6,40,31,53,31,32);
    line("W",1,7,19,7,35);
    line("C",1,33,32,57,20);
    for(let j=0;j<245;j++){
      const u=7+(j*47)%51,y=6+Math.floor((j*31.175+j*j*.391)%50);
      const c=at(u,y);
      if(!c)continue;
      const q=c==="W"?"C":c==="C"?(j%4?"W":"A"):c==="A"?(j%4?"C":"S"):"A";
      dot(q,u,y);
      if(j%6===0&&at(u+1,y-1))dot(q,u+1,y-1);
    }
    poly("S",54,22,59,20,59,29,56,26);
    poly("C",55,22,59,20,59,23,56,24);
    poly("",59,22,60,21,60,29,56,25);
    poly("S",5,39,8,41,10,45,5,43);
    poly("",5,41,8,44,5,44);
    for(const [x,y,lag] of [[21,14,0],[42,17,8],[29,28,15],[16,36,23],[46,34,30],[39,46,39]]){
      const r=Math.round(2*pulse(t-lag,0,3,4,9));
      if(r>0){
        spark(y<25?"Y":"W",x,y,r);
        dot("W",x,y);
        dot("A",x+1,y+1);
        dot("F",x-1,y-1);
      }
    }
    for(let j=0;j<2;j++){
      const h=t-33-j*9;
      if(h<0||h>=14)continue;
      const x=12-Math.round(h*.29)-j,y=46+Math.round(h*h*.074);
      if(h<10)ball("SAWW",x,y,1.71,1.82,.3);
      else oval("C",x,y,1.21);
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
return sugarcube_iso;
},
function(){
const jam_iso = (() => {
  // ジャム　12fps・68コマ
  const canvas = document.createElement("canvas");
  const size = 77, ox = 6, oy = 6;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", D: "#48233b", B: "#815877", S: "#c2809b", A: "#edabb0",
    C: "#ffe0d7", W: "#fffcf5", M: "#891338", E: "#ca0e38", R: "#f52740",
    P: "#ff7978", T: "#ef9945", I: "#ffdc98", F: "#fff1ca", u: "#ffcedc"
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
    const b=Math.sin(a);
    disk("A","B",32,29,23.67,10.47,22,.12);
    disk("S","A",32,28,22.68,10.46,21,.12);
    disk("A","C",32,27,21.62,10.07,21,.12);
    disk("R","M",32,26,19.37,8.79,21,.12);
    for(let i=-18;i<=18;i++){
      const f=i/19,z=Math.sqrt(1-f*f);
      const c=f>.69?"M":f>.34?"E":f<-.83?"E":"R";
      rect(c,32+i,26+8*z+i*.12,1,18+z);
    }
    ball("MERP",35,39,6.51,6.17,-.26);
    oval("E",23,44,6.62,5.17,.26);
    oval("M",23,45,5.4,3.46,.25);
    oval("E",43,47,5.31,5.92,-.42);
    line("P",2,39,47,41,44,44,43);
    for(const [x,y] of [[19,34],[22,43],[26,48],[28,36],[34,42],[31,51],[40,36],[43,45],[45,49]]){
      dot("I",x,y);
      dot("T",x,y+1);
    }
    arc("B",1,32,49,22.82,10.35,0,3.1,.12);
    line("W",2,11,29,11,43);
    line("W",2,13,48,16,51);
    line("S",2,53,34,53,49);
    arc("W",1,32,49,21.56,9.33,1.6,2.69,.12);
    disk("S","B",32,16,20.4,8.72,6,.12);
    disk("M","A",32,15,19.84,8.37,5,.12);
    arc("C",2,32,20,19.82,8.55,.58,3.11,.12);
    arc("W",1,32,19,20.64,8.15,2.1,3.11,.12);
    disk("C","S",32,14,23.04,9.78,4,.12);
    oval("M",32,14,18.53,7.5,.12);
    oval("E",32,15,16.92,6.11,.12);
    ball("MMERR",32,14,16.34,5.52,.12);
    poly("R",20,13,26,10,29+4*b,6,30+4*b,4,35+4*b,6,39,10,44,13,38,16,27,17);
    line("P",2,21,13,26,11,30+4*b,6,32+4*b,6);
    line("W",1,26+2*b,10,29+2*b,10);
    line("P",2,39,12,42,14);
    arc("u",2,32,14,19.86,8.05,.15,2.92,.12);
    arc("W",2,32,14,21.45,8.69,2.04,4.1,.12);
    const k=Math.round(t%34*.67)-13;
    if(k<9){
      rect("P",32+k,32,3,1);
      rect("u",34+k,33,2,1);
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
return jam_iso;
},
function(){
const cookingoil_iso = (() => {
  // 食用油　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 10, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", D: "#403047", S: "#94818b", A: "#ccb299", C: "#e3e9db",
    W: "#fffcf5", O: "#ca640d", T: "#f08c0d", G: "#ffb708", Y: "#ffe642",
    I: "#fff198", F: "#fff1ca", V: "#144832", N: "#1a7c42", U: "#45b547",
    L: "#aced55"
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
    const pour=pulse(t,5,24,37,58),theta=.205*pour;
    const p=(...q)=>turn(32,32,theta,...q);
    const s=(c,...q)=>poly(c,...p(...q));
    s("S",15,28,17,23,26,17,26,8,38,8,38,17,48,24,49,28,49,54,46,57,32,62,17,56,15,53);
    s("C",16,26,26,17,26,8,37,8,37,18,47,24,48,53,45,55,32,60,17,54);
    s("F",17,26,26,21,30,18,27,12,35,11,35,18,46,25,32,30,32,58,17,52);
    s("A",33,31,46,25,48,27,48,52,33,58);
    line("W",2,...p(18,27,27,20,28,13));
    line("C",1,...p(19,26,32,32,46,25));
    line("W",1,...p(20,55,32,60,46,54));
    // 瓶に固定した底と側壁で水平な油面を切る
    for(let y=32;y<=59;y++)for(let x=10;x<=53;x++){
      const [u,v]=turn(32,32,-theta,x,y);
      if(u<18||u>46||v>58-.41*Math.abs(u-32))continue;
      const c=y===32?"O":y===33?"Y":y<36?"I":u<21?"T":u<31?"Y":u<34?"O":u<43?"G":"T";
      dot(c,x,y);
    }
    for(const [x,start,r] of [[-1,2,1],[4,10,1],[-3,24,2],[3,36,1]]){
      const age=t-start;
      if(age<0||age>=25)continue;
      const y=49-Math.round(age*.65);
      oval("T",32+x,y,r+.32,r+.29);
      dot("W",32+x,y-1);
    }
    line("W",2,...p(20,29,20,47));
    line("F",1,...p(22,37,22,42));
    line("I",1,...p(44,33,44,50,39,53));
    line("W",1,...p(33,32,33,36));
    const [x,y]=p(32,5);
    disk("L","V",x,y,8.16,3.67,5,.09+theta);
    for(let i=-7;i<=7;i++){
      const v=3.6*Math.sqrt(1-(i/8)**2)+i*(.09+theta);
      rect(i>=3?"N":i===-3?"L":"U",x+i,y+v,1,4);
    }
    arc("V",1,x,y,8,3.74,0,3.15,.09+theta);
    oval("N",x,y,6.32,2.3,.09+theta);
    line("L",1,...p(26,4,33,3));
    line("A",1,...p(36,14,36,18,42,22));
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
return cookingoil_iso;
},
function(){
const flour_iso = (() => {
  // 小麦粉　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 77, ox = 7, oy = 6;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", A: "#aba9c2", C: "#eee9e7", W: "#fffdf6", H: "#713622",
    J: "#99502d", O: "#c77c3c", T: "#e9ad61", I: "#ffdd97", F: "#fff3cd"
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
  function draw(t,a) {
    const sink=pulse(t,6,17,26,49);
    rim("J","H",9,17,31,9,53,16,51,28,55,42,56,51,51,56,27,61,13,58,7,53,8,44,11,31);
    poly("O",11,23,26,29,48,24,48,39,53,50,49,55,28,60,12,54,9,49,13,31);
    poly("T",12,23,23,25,45,24,46,41,49,51,45,54,26,58,14,53,12,47,16,36);
    poly("I",27,26,45,22,43,34,45,44,49,52,30,56,27,48,25,40);
    poly("J",9,49,15,41,23,41,21,43,14,44);
    line("O",2,25,25,23,40,27,52,27,57);
    line("T",1,16,46,20,44,24,45);
    poly("O",38,52,44,45,49,47,50,51,45,48);
    line("T",2,26,55,34,54,41,51);
    line("J",1,48,39,50,43,51,49);
    // 小麦の穂を紙袋の手前に印刷
    oval("F",36,38,8.73,11.76,-.25);
    line("J",1,36,30,36,47);
    oval("O",36,31,1.38,3.21,-.17);
    for(let j=0;j<3;j++)for(let k of [-1,1]){
      const x=36+k*3.18,y=34+j*4-k*.85;
      line("J",2,x,y,36,y+3);
      line("O",2,x+k,y-1,x,y+1);
    }
    oval("H",31,17,23.74,8.56,.1);
    const b=Math.round(sink*3);
    ball("ACCWW",31,15+b,20.94,6.37,.09);
    ball("ACWW",34,12+b,11.53,8.14,-.1);
    oval("C",42,17+b,6.21,3.93,.09);
    ball("CWWW",26,13+b,9.76,6.27,-.11);
    line("C",2,39,10+b,42,13+b,45,14+b);
    dot("A",35,14+b);
    rim("T","H",8,14,22,19,51,16,54,19,52,25,24,27,8,22,6,19);
    poly("O",8,16,23,20,23,26,8,21);
    line("I",2,9,15,23,20,51,17);
    line("F",1,26,21,45,19);
    line("J",1,24,22,24,26);
    for(let i=0;i<7;i++){
      const h=t-11-i*5%8;
      if(h<0||h>15)continue;
      const x=31+(i%2?1:-1)*(13+i+Math.round(.38*h));
      const y=17-Math.round((i%3+4)*Math.sin(h*Math.PI/13));
      oval(i%2?"C":"W",x,y,h<10?1.35:.35);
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
        const color = x===size ? "" : ink[i] || (y-oy<21 && [i-1,i+1,i-size,i+size].every(n=>!ink[n] || "CW".includes(ink[n])) && (x-ox<13 || x-ox>48)) ? ink[i] :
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
return flour_iso;
},
function(){
const macaroni_iso = (() => {
  // マカロニ　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 79, ox = 8, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#482221", H: "#92451c", J: "#bd5a16", O: "#de7e12", T: "#f6a420",
    G: "#ffca35", Y: "#ffdf5c", I: "#ffeb8f", F: "#fff7cd"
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
    const roll=Math.sin(a),p=(...q)=>turn(32,32,roll*.124,...q);
    tube("HJJOTGGYI",...p(16,44),11.5,...p(16,42),11.43,...p(19,34),11.72,...p(25,26),12,...p(33,20),12.48,...p(41,17),12.6,...p(46,17),12.45);
    curve("I",3,...p(8,45,8,27,27,10,47,8));
    curve("F",1,...p(10,32,17,16,32,11,43,10));
    curve("T",1,...p(12,45,12,30,28,13,46,12));
    curve("I",2,...p(15,45,15,32,29,17,45,15));
    curve("O",1,...p(22,46,22,33,34,23,46,22));
    curve("G",1,...p(24,47,24,35,37,25,46,24));
    const [x,y]=p(16,50);
    oval("H",x,y,11.97,6.88,.14+roll*.15);
    oval("G",x,y,11.03,6.16,.14+roll*.15);
    oval("J",x,y,7.59,3.36,.14+roll*.15);
    arc("O",2,x,y,6.25,2.28,3.41,6.01,.14+roll*.15);
    arc("I",1,x,y,9.74,4.87,3.34,5.64,.14+roll*.15);
    arc("F",1,x,y,7.24,3.04,.36,2.34,.14+roll*.15);
    const [u,v]=p(49,17);
    oval("J",u,v,10.34,12.88,-.42+.1*roll);
    oval("Y",u,v,9.34,12.17,-.42+.1*roll);
    oval("T",u+1,v+1,8.05,10.97,-.42+.1*roll);
    const i=u+Math.round(.82*roll),r=5.48+.8*roll;
    oval("H",i,v,r,8.57,-.42+.1*roll);
    oval("J",i+1,v+.37,r-1.34,7.68,-.42+.1*roll);
    arc("O",2,i+1,v,r-1.84,6.73,.06,2.21,-.42+.1*roll);
    arc("F",1,u,v,8.51,11.37,3.4,5.4,-.42+.1*roll);
    arc("I",2,u,v,7.36,9.81,1.74,3.31,-.42+.1*roll);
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
return macaroni_iso;
}
]);
