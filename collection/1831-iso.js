window.pixelBatch("1831-iso",[
function(){
const firewood_iso = (() => {
  // 薪　12fps・68コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 10, oy = 11;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2b1824", j: "#442026", H: "#713324", J: "#99512e", O: "#c4773a",
    T: "#e9a455", I: "#ffcf81", F: "#ffedbc"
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
  function turn(x,y,a,...p) {
    const q=[],c=Math.cos(a),s=Math.sin(a);
    for(let i=0;i<p.length;i+=2){
      const u=p[i]-x,v=p[i+1]-y;
      q.push(x+c*u-s*v,y+s*u+c*v);
    }
    return q;
  }
  function draw(t,a) {
    const fall=pulse(t,4,24,42,63),rock=pulse(t,23,27,28,34)-.4*pulse(t,34,37,38,41);
    function split(x,y,theta,dx,dy,id){
      const p=(...q)=>turn(-4,0,theta,...q).map((n,i)=>i%2?n+y+dy:n+x+dx);
      rim("j","K",...p(-36,-12,-35,-18,-21,-25,3,-13,10,-3,8,5,0,11,-8,9,-33,-4));
      poly("H",...p(-35,-17,-11,-5,-9,7,-34,-5,-35,-9));
      poly("J",...p(-35,-16,-10,-4,-11,1,-28,-7,-35,-9));
      line("j",1,...p(-33,-10,-26,-7,-22,-7,-17,-4,-12,-3));
      line("j",1,...p(-28,-13,-24,-11,-21,-11,-15,-8));
      line("O",1,...p(-31,-13,-28,-11,-26,-11));
      line("J",1,...p(-29,-5,-21,-2,-18,1,-13,3));
      poly("T",...p(-35,-18,-22,-24,3,-12,-10,-5));
      line("I",1,...p(-34,-18,-30,-19,-27,-21,-23,-23,-10,-17));
      line("O",1,...p(-32,-18,-25,-15,-21,-15,-14,-11));
      line("I",1,...p(-25,-20,-17,-16,-13,-15,-10,-13));
      if(id!==2)line("O",1,...p(-22,-20,-14,-17,-12,-17,-6,-14));
      rim("O","j",...p(-10,-5,3,-12,9,-5,10,1,8,6,3,10,-3,10,-8,8,-10,4));
      poly("I",...p(-9,-4,3,-11,8,-4,8,1,6,5,2,8,-4,8,-8,5));
      poly("F",...p(-9,-4,2,-10,6,-5,5,0,0,4,-5,3));
      line("T",1,...p(-8,-2,-6,3,-1,6,4,4,7,-1,6,-6));
      line("O",1,...p(-4,-5,-3,-2,0,0,3,-2,4,-6));
      line("J",1,...p(id===1?-6:4,8,0,5,0,3));
      dot("O",...p(0,-4));
    }
    split(51,36,0,0,0,0);
    split(36,44,0,0,0,1);
    split(40,28,-.16+.22*fall-.06*rock,Math.round(3*fall),Math.round(2*fall-rock),2);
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
return firewood_iso;
},
function(){
const elbowpipe_iso = (() => {
  // 曲がり管　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 78, ox = 8, oy = 5;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", D: "#2b283b", B: "#495370", S: "#738caf", A: "#b2cbe3",
    C: "#d9f0fa", W: "#fffcf5"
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
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    disk("A","D",16,46,14.26,7.03,9);
    for(let i=-13;i<=13;i++){
      const z=Math.sqrt(1-(i/14)**2);
      rect(i< -11?"B":i< -8?"S":i< -6?"A":i< -3?"W":i<2?"C":i<5?"A":i<9?"S":"B",16+i,47+Math.round(7*z),1,7);
    }
    arc("C",1,16,46,13.75,6.94,.9,3.2);
    tube("DBSSAC",16,39,10.67,16,28,10.67,17,22,10.67,21,17,10.67,26,15,10.67,31,15,10.67,48,23.5,10.67);
    arc("B",1,16,43,10.45,5.84,.03,3.05);
    arc("S",1,16,43,10.34,5.19,.37,1.2);
    curve("C",3,10,41,9,17,14,9,26,8);
    line("C",3,26,8,32,9,46,16);
    curve("A",1,17,41,15,24,21,16,29,15);
    line("A",1,29,15,44,22);
    curve("B",1,22,45,20,19,28,21,42,28);
    for(let j=0;j<=8;j++){
      const x=42+j,y=20+j*.5;
      oval(j===0?"D":"S",x,y,9.47,14.71,-.36);
      if(j>0)arc("A",2,x,y,9.11,14.12,3.46,4.94,-.36);
      arc("D",1,x,y,9.4,14.27,.6,2.53,-.36);
      if(j>0)arc("C",2,x,y,9.17,14.36,3.93,4.51,-.36);
    }
    arc("B",1,42,20,9.37,14.67,2.27,4.78,-.36);
    oval("D",50,24,10.08,14.95,-.36);
    oval("A",50,24,9.26,14.09,-.36);
    arc("W",1,50,24,8.93,13.69,3.34,5.18,-.36);
    oval("D",50,24,6.81,10.9,-.36);
    oval("K",51,24,5.51,9.57,-.36);
    arc("B",1,50,24,6.04,9.9,.17,1.98,-.36);
    const h=t/38;
    if(t<37){
      const b=(h-.33)*4.62;
      const x=h<.33?10:h<.67?10+16*(1-Math.cos(b)):26+(h-.67)*51;
      const y=h<.33?41-49*h:h<.67?25-17*Math.sin(b):8+(h-.67)*20;
      spark("W",x,y,t%12<5?2:1);
    }
    const glint=pulse(t,37,43,44,50);
    if(glint)spark("W",49,12,Math.round(3*glint));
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
return elbowpipe_iso;
},
function(){
const copperwire_iso = (() => {
  // 銅線　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 8, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", j: "#582032", H: "#8f3221", J: "#bc4d25", O: "#e87338",
    T: "#ff9c57", G: "#ffbd32", I: "#ffc481", F: "#ffe2af", s: "#ff985c",
    t: "#ffdab5"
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
    const pull=pulse(t,4,21,26,43)-.32*pulse(t,42,48,51,57);
    function wire(x,y,j){
      const ring=(c,w,dy,u,v)=>arc(c,w,x,y+dy,17.9,16.64,u,v,.21);
      ring("j",7,0,0,6.29);
      ring("J",5,0,0,6.29);
      ring("O",4,-.48,0,6.29);
      ring("T",2,-1.07,2.11,5.87);
      ring("s",1,-1.96,3.56,4.41);
      ring("I",1,-1.33,3.52,4.16);
      ring("I",2,-.57,2.01,2.67);
      ring("F",1,-.95,2.34,2.58);
      ring("H",1,.68,.27,1.64);
      const h=(t+j*3)%72;
      if(h<=27){
        const b=3.34+h*.077;
        ring("I",2,-1,b-.11,b+.11);
        ring("F",1,-1,b-.05,b+.05);
      }
    }
    for(let j=0;j<5;j++)wire(35-j*3,26+j*3,j);
    for(const [color,width,off] of [["j",6,0],["O",4,0],["T",2,-1],["I",1,-1]]){
      const p=[];
      for(let x=20;x<=61;x++){
        const h=(x-20)/41;
        const y=55-16*(1-Math.cos(Math.PI*h))*.5+2*Math.sin(Math.PI*2*h)-Math.max(0,x-29)*.21*pull;
        p.push(x,y+off);
      }
      line(color,width,...p);
    }
    oval("G",61,39-6.72*pull,1.85,1.89,-.12);
    dot("t",61,38-6.72*pull);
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
return copperwire_iso;
},
function(){
const propeller_iso = (() => {
  // プロペラ　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 11, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#23192a", D: "#2d2b41", B: "#495479", S: "#829cbe", A: "#accde7",
    C: "#def8ff", W: "#fffcf5", M: "#7e1933", R: "#f53a49", P: "#ff837f"
  };
  const ink = new Array(size*size);
  function spark(c,x,y,r) {
    line(c,1,x-r,y,x+r,y);
    line(c,1,x,y-r,x,y+r);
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
  function draw(t,a) {
    function blade(b){
      const c=Math.cos(b),s=Math.sin(b);
      function p(d,...q){
        const edge=[];
        for(let j=0;j<q.length;j+=2){
          const u=c*q[j]-s*q[j+1],v=s*q[j]+c*q[j+1];
          edge.push(31+.89*u+d,31+.96*v-.23*u+d*.48);
        }
        return edge;
      }
      for(let d=-3;d<=0;d++)poly(d===0?"S":d===-3?"D":"B",...p(d,-4,1,-6,-10,-5,-19,-2,-27,2,-30,7,-29,10,-26,10,-20,7,-11,3,1));
      poly("A",...p(0,-4,-5,-5,-14,-3,-22,2,-27,9,-25,6,-16,2,-9));
      poly("C",...p(0,-4,-8,-4,-16,-2,-23,3,-26,4,-20,2,-13));
      line("B",1,...p(0,-1,-3,4,-12,9,-19));
      poly("M",...p(0,-4,-21,-2,-27,2,-30,7,-29,10,-26,10,-19,4,-22));
      poly("R",...p(0,-4,-22,0,-28,4,-29,8,-27,9,-21,4,-23));
      line("P",2,...p(0,-2,-24,1,-27,4,-28));
      line("W",1,...p(0,-4,-14,-3,-19,-1,-20));
      if(Math.cos(b+.55)>.88)spark("W",...p(0,0,-15),1);
    }
    for(let j=0;j<3;j++)blade(a+j*2*Math.PI/3);
    oval("D",31,31,9.92,10.27,-.22);
    oval("S",33,32,9.08,9.52,-.22);
    oval("B",34,33,8.61,8.77,-.22);
    ball("DBSAC",35,33,7.36,7.8,-.22);
    line("W",2,31,31,33,29,36,29);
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
return propeller_iso;
},
function(){
const tire_iso = (() => {
  // タイヤ　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 79, ox = 6, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#181424", D: "#262031", B: "#57576d", S: "#8485a1", q: "#393448"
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
    const roll=pulse(t,0,20,22,48),dx=Math.round(4*roll);
    const squash=pulse(t,14,19,21,26)+.6*pulse(t,30,33,35,39);
    const sy=.97-squash*.06,dy=-Math.round(pulse(t,21,26,27,33)*3);
    const y=v=>56+(v-56)*sy+dy;
    const z=(u,v)=>u*.28+v;
    function face(c,x0,y0,r,h){
      oval(c,x0+dx,y(y0),r,h*sy,.28*sy);
    }
    // 接地面を奥から巻き、溝の移動量を転がりに合わせる
    for(let v=-40;v<=28;v++){
      for(let u=-21;u<=36;u++){
        const f=v-.28*u,aa=1/19**2+.78**2/25.3**2;
        const bb=u/19**2-.78*f/25.3**2,cc=u*u/19**2+f*f/25.3**2-1;
        const det=bb*bb-aa*cc;
        if(det<0)continue;
        const i=(bb-Math.sqrt(det))/aa;
        if(i<0||i>15)continue;
        const j=f+.78*i,angle=Math.atan2(j/25.3,(u-i)/19);
        const w=Math.round(25*angle+Math.abs(i-7.5)*.83-roll*9+105)%7;
        const c=w<2?"K":w===2&&j<7?"B":j<-16?"B":j<2?"q":j<18?"D":"K";
        dot(c,24+dx+u,y(36+v));
      }
    }
    face("K",24,36,19.53,25.56);
    face("q",24,36,18.58,24.44);
    face("D",24,36,16.55,22.67);
    face("q",24,36,15.42,21.42);
    face("K",24,36,12.42,18.46);
    face("D",24,36,11.46,17.54);
    face("",24,36,10.12,16.46);
    function ridge(c,r,h,a,b){arc(c,1,24+dx,y(36),r,h*sy,a,b,.28*sy)}
    ridge("B",18.4,24.24,2.89,5.74);
    ridge("S",18.46,24.15,3.91,4.51);
    ridge("B",14.68,20.6,3.5,5.1);
    ridge("B",12.82,18.71,.68,1.76);
    // 孔の奥のゴム
    for(let j=-16;j<=16;j++){
      const r=10*Math.sqrt(1-(j/16.5)**2);
      for(let i=Math.ceil(-r);i<=r;i++){
        const k=j+.78*10;
        if(((i-10)/11)**2+(k/17)**2>=1)
          dot(i<=-r+2?"K":j<0?"D":j>9?"B":"q",24+dx+i,y(36+z(i,j)));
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
return tire_iso;
},
function(){
const bugnet_iso = (() => {
  // 虫取り網　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 8, oy = 12;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231a2b", B: "#565576", S: "#889dc6bd", A: "#9cc1ea", C: "#b5ddff70",
    W: "#fffeff", H: "#783725", J: "#a84e29", O: "#cf722e", T: "#ef9945",
    I: "#ffdc98", b: "#2453aa", c: "#198fe5", d: "#5bd4ff", n: "#bffbff"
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
  function rim(c,edge,...p) {
    poly(c,...p);
    line(edge,1,...p,p[0],p[1]);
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
    const s=pulse(t,4,20,24,41),lag=pulse(t,9,26,31,48);
    const p=(...q)=>turn(18,46,.17*s-.07,...q);
    const bag=(...q)=>turn(18,46,.17*lag-.07,...q).map((v,i)=>i%2?v+1:v-Math.round(3*(s-lag)));
    // 袋は輪に固定し、たるんだ底だけを遅らせる
    const [x,y]=p(43,20);
    rim("C","S",...bag(13,33,15,25,22,19),...p(38,5,54,12,57,25,50,33),...bag(34,44,24,44,17,41));
    oval("C",x,y,14.37,15.09,.29);
    const [u,v]=bag(16,33);
    for(let j=0;j<54;j++)for(let i=0;i<66;i++){
      if(at(i,j)!=="C")continue;
      const dx=i-Math.round(u),dy=j-Math.round(v);
      const nx=dx+Math.round(1.4*Math.cos(.2*dy)-.16*dy);
      const ny=dy+Math.round(.009*(dx-15)**2);
      if((nx+ny)%6===0||(nx-ny)%6===0)dot(i<x-7?"W":"A",i,j);
    }
    curve("A",1,...bag(17,41,24,50),...p(49,33));
    tube("HJJOT",...p(8,56),3.31,...p(30,33),2.46);
    line("I",1,...p(7,55,13,48,22,39));
    line("H",1,...p(10,58,26,42));
    tube("BBSAW",...p(26,37),3.94,...p(34,29),3.35);
    line("W",1,...p(24,35,30,29));
    line("B",1,...p(23,34,28,39));
    const slope=.32+.21*s;
    arc("b",6,x-1,y-1,14.65,15.9,0,6.29,slope);
    arc("c",4,x,y,14.65,15.9,0,6.29,slope);
    arc("d",2,x,y-1,14.65,15.9,2.74,6.39,slope);
    arc("n",1,x,y-1,14.65,15.9,3.89,4.63,slope);
    arc("W",1,x,y-1,14.65,15.9,5.1,5.29,slope);
    arc("d",1,x,y,14.65,15.9,.29,1.17,slope);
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
        const color = x===size ? "" : ink[i] || ([i-1,i+1,i-size,i+size].every(n=>!ink[n] || "ASCW".includes(ink[n]))) ? ink[i] :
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
return bugnet_iso;
},
function(){
const fishingreel_iso = (() => {
  // 釣り用リール　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 10, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21182c", D: "#2d293e", B: "#505773", S: "#7e8eb5", A: "#c0d3e6",
    C: "#dfefff", W: "#fffcf5", J: "#a84e29", T: "#ef9945", G: "#ffbd32",
    Y: "#fff38b", I: "#ffdc98", a: "#192d61", b: "#2453aa", c: "#198fe5",
    d: "#5bd4ff"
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
    const x=Math.round(Math.cos(a)*8),y=Math.round(Math.sin(a)*14),h=Math.round(14*Math.sin(2*a));
    function bail(){
      line("D",5,23,33,23,33+h);
      line("A",2,22,33,22,33+h);
      line("D",4,12,28+h,6,25+Math.round(h*.65));
      line("C",1,12,28+h,6,25+Math.round(h*.65));
      line("D",6,11,30+h,23,36+h);
      line("S",4,11,30+h,23,36+h);
      line("C",1,11,29+h,23,35+h);
      ball("DBSAW",11,30+h,4.06,4.79);
    }
    if(Math.cos(2*a)<0)bail();
    rim("B","D",33,11,43,8,39,21,46,32,36,37,29,28,34,20);
    poly("S",35,11,40,11,36,22,40,27,32,28,36,18);
    line("A",2,36,12,34,22);
    block("C","S","B",38,2,10,13,4,"D");
    panel("A",27,11,8,2,.5);
    rim("B","D",21,23,33,20,44,26,48,36,45,44,26,54,20,52,19,37);
    ball("DBSSAC",36,35,12.19,12.55,-.18);
    flange(23,35,5.98);
    for(let j=10;j>=0;j--){
      const u=10+j,v=29+.5*j;
      oval("a",u,v,6.14,12.2,-.47);
      arc(j%3?"c":"b",2,u,v,6.14,11.84,4.7,7.7,-.47);
      arc(j%3?"d":"c",1,u,v,6.14,11.24,5.0,6.62,-.47);
      arc("d",1,u,v,6.14,11.63,5.27,5.72,-.47);
    }
    function flange(u,v,r){
      for(let i=0;i<4;i++){
        oval(i===0?"D":"B",u+i,v+i*.5,r,13.53,-.45);
        arc("A",2,u+i,v+i*.5,r,12.22,3.7,5.43,-.45);
      }
      oval("S",u+3,v+1.5,r-.61,12.74,-.45);
      arc("C",2,u+3,v+1.5,r-.51,11.84,3.94,5.69,-.45);
    }
    arc("D",2,23,35,6.33,13.68,4.05,7.84,-.45);
    arc("A",2,23,35,5.32,12.83,4.06,6.89,-.45);
    arc("W",1,23,35,5.93,12.87,5.16,5.78,-.45);
    flange(4,26,4.57);
    ball("DJTGI",26,49,3.22,3.12);
    line("D",1,8,27,8,36);
    line("C",2,6,20,6,25);
    if(Math.cos(2*a)>=0)bail();
    const u=44+x,v=36+y;
    line("K",6,37,35,u,v);
    line("S",3,37,35,u,v);
    line("W",1,37,34,u,v-1);
    ball("DJTGI",37,35,4.44,4.61);
    dot("W",36,33);
    tube("DBSA",u-2,v,3.72,u+4,v+2,3.86);
    ball("KDDB",u+5,v+2,4.97,7.54);
    line("S",2,u+3,v-1,u+5,v-3);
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
return fishingreel_iso;
},
function(){
const wickerbasket_iso = (() => {
  // 手提げかご　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 9, oy = 11;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", j: "#502226", H: "#773120", J: "#aa5826", O: "#dc8037",
    T: "#f4a948", I: "#ffdc83", F: "#fff1ca"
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
    const down=pulse(t,4,24,31,50);
    const x=32+Math.round(Math.sin(2*a)*down*2),y=31;
    const rimY=u=>y+u*.23;
    const h=27*(1-.32*down);
    arc("j",7,x,y-2,22,h,Math.PI,6.285,.23);
    arc("O",5,x,y-2,22,h,Math.PI,6.285,.23);
    arc("T",3,x-1,y-3,22,h,Math.PI,6.285,.23);
    arc("I",1,x-1,y-4,22,h,3.62,5.45,.23);
    for(let i=0;i<=9;i++){
      const b=3.3+i*.3,u=22*Math.cos(b),v=rimY(u)-2+h*Math.sin(b);
      line("J",1,x+u-1.45*Math.cos(b),v-1.45*Math.sin(b)+1,x+u+1.8*Math.cos(b),v+1.8*Math.sin(b)-1);
    }
    for(let j=18;j>=0;j--)oval(j>15?"j":"H",x,y+j,27-j*.37,11-j*.103,.23);
    for(let row=0;row<4;row++){
      const r=26-row*1.58;
      for(let i=0;i<=120;i++){
        const b=i*Math.PI/120,u=Math.round(r*Math.cos(b)),v=rimY(u)+Math.sin(b)*(10-.4*row)+2+4*row;
        const warp=(i+row*5)%10;
        const c=warp<2?"J":u>10?"O":"T";
        line(c,1,x+u,v,x+u*.966,v+3);
        if(warp>=2)dot(u>10?"T":"I",x+u,v);
        dot(u>8?"H":"J",x+u*.966,v+3);
      }
    }
    disk("T","H",x,y-1,28.6,11.73,3,.23);
    oval("H",x,y-1,23.45,8.45,.23);
    oval("j",x,y+.31,21.45,6.54,.23);
    arc("J",1,x,y,22,7.47,3.8,5.53,.23);
    for(let i=0;i<32;i++){
      const b=i*Math.PI/16,u=26*Math.cos(b),v=rimY(u)+10*Math.sin(b)-1;
      line(i<16?"J":"O",1,x+u-1,v-2,x+u+1,v+1);
      line(i<16?"I":"F",1,x+u-2,v-2,x+u-1,v);
    }
    for(let sign of [-1,1]){
      const u=sign*23,v=rimY(u)+3;
      line("H",5,x+u,v,x+u+sign,v-5);
      oval("j",x+u,v,4.65,4.58);
      ball("HJOTI",x+u,v,3.83,3.64);
      line("F",2,x+u-2,v-1,x+u,v-2);
    }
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
return wickerbasket_iso;
},
function(){
const earthenjar_iso = (() => {
  // 壺　12fps・68コマ
  const canvas = document.createElement("canvas");
  const size = 78, ox = 7, oy = 7;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2d1824", j: "#4b232b", H: "#74312c", J: "#a9432c", O: "#cf6436",
    T: "#ef8a4d", I: "#ffb469", F: "#ffefbf"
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
    const angle=.088*Math.sin(a),p=(...q)=>turn(32,55,angle,...q);
    const curveR=[[9,10],[14,10],[17,14],[21,20],[25,23],[31,25],[36,25],[41,23],[48,18],[52,14],[56,13]];
    function radius(v){
      for(let i=1;i<curveR.length;i++){
        const [y2,r2]=curveR[i],[y1,r1]=curveR[i-1];
        if(v<=y2)return r1+(r2-r1)*(v-y1)/(y2-y1);
      }
      return 13;
    }
    const rings=Array.from({length:93},(_,i)=>radius(10+i*.5));
    for(let j=6;j<=62;j++)for(let i=1;i<=62;i++){
      const [u,v]=turn(32,55,-angle,i,j);
      let z=0,r=0,k=0;
      for(let index=0;index<rings.length;index++){
        const h=10+index*.5,R=rings[index],dx=(u-32)/R,dy=(v-h)/(.41*R);
        if(dx*dx+dy*dy>1)continue;
        r=R;z=dx;k=h;break;
      }
      if(!r)continue;
      let c=z>.83?"j":z>.56?"H":z>.2?"J":z>-.62?"O":z>-.91?"J":"H";
      if(k<16)c=z>.36?"H":z<-.78?"J":"O";
      else if(k<24)c=z>.68?"H":z>.31?"J":z<-.86?"O":"T";
      else if(k>50)c=k>53?"j":z<.39?"H":"j";
      else if(k>36&&z<.56)c=z<-.79?"H":z>-.67&&z<-.32&&k<41?"O":"J";
      dot(c,i,j);
    }
    function band(v,r,c,b,e){
      arc(c,1,...p(32,v),r,.416*r,b,e,angle);
    }
    band(48,17.5,"H",.41,2.56);
    band(47,17.95,"O",1.26,2.6);
    band(36,24.18,"T",.7,2.59);
    band(37,24.17,"J",.4,2.83);
    band(22,21.54,"J",.48,2.96);
    band(21,20.23,"T",1.2,2.98);
    band(14,10,"H",.42,2.97);
    const [u,v]=p(32,8);
    disk("I","H",u,v,13.5,5.91,4,angle);
    arc("O",2,u,v+2,12.68,5.3,.72,3.21,angle);
    oval("H",u,v,10.14,4.02,angle);
    oval("j",u,v-.62,9.11,3.01,angle);
    arc("F",1,u,v,12.76,5.65,2.73,4.27,angle);
    const glow=Math.round(3*Math.sin(a+.65));
    const g=(...q)=>p(...q).map((c,i)=>i%2?c:c+glow);
    line("T",5,...g(15,34,16,27,19,23));
    line("I",3,...g(15,30,17,26,19,24));
    line("F",2,...g(16,27,17,25));
    line("T",2,...g(20,36,21,33));
    line("I",1,...g(21,34,23,31));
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
return earthenjar_iso;
},
function(){
const cork_iso = (() => {
  // コルク栓　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 79, ox = 6, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#372124", j: "#5d332b", H: "#84472c", J: "#aa632d", O: "#c2803f",
    T: "#dfa753", I: "#efbf74", F: "#ffdb94"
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
  function draw(t,a) {
    const force=pulse(t,2,17,24,38)-.21*pulse(t,37,42,44,49);
    const sx=1-.12*force,sy=1-.1*force;
    const p=(...q)=>q.map((n,i)=>32+(n-32)*(i%2?sy:sx));
    for(let k=0;k<=27;k++){
      const u=k/27,r=13.78+3.64*u;
      const [x,y]=p(18+k,43-k*.78);
      oval(k<2?"j":"H",x,y,r*sx,r*.93*sy,.42*sy/sx);
      if(k>1){
        arc("J",2,x,y,(r-1)*sx,(r*.93-1)*sy,.77,3.39,.42*sy/sx);
        arc("O",3,x,y,(r-2)*sx,(r*.93-2)*sy,1.55,3.48,.42*sy/sx);
        arc("T",3,x,y,(r-1.64)*sx,(r*.93-1.6)*sy,2.42,3.48,.42*sy/sx);
      }
    }
    poly("O",...p(6,40,26,23,42,36,19,56,12,51));
    poly("T",...p(5,37,9,32,32,14,38,32,13,51,7,45));
    poly("I",...p(6,39,10,33,31,17,31,24,8,44));
    line("F",1,...p(9,36,19,28,27,22));
    line("J",1,...p(19,55,26,49,29,48,41,38));
    line("O",1,...p(9,46,15,41,18,40,27,32));
    for(const [x,y,l] of [[10,41,3],[12,47,1],[16,50,3],[18,39,2],[21,31,1],[23,46,3],[23,35,1],[29,46,2],[25,38,1],[27,29,1],[18,45,1],[29,40,3]]){
      line("J",1,...p(x,y,x+l,y-l*.67));
      dot("I",...p(x+1,y+1));
    }
    oval("j",...p(44,23),18.13*sx,16.46*sy,.42*sy/sx);
    oval("O",...p(45,22),17.25*sx,15.78*sy,.42*sy/sx);
    oval("I",...p(45,21),16.55*sx,15.1*sy,.42*sy/sx);
    oval("F",...p(46,20),14.74*sx,13.13*sy,.42*sy/sx);
    for(let j=0;j<43;j++){
      const f=Math.sqrt(j/43),u=14*f*Math.cos(j*2.4),v=14*f*Math.sin(j*2.4)+.42*u;
      const x=45+u,y=21+v;
      line(j%3?"T":"J",1,...p(x,y,x+j%3,y+j%2));
      if(j%4===1)dot("O",...p(x+1,y+1));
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
return cork_iso;
}
]);
