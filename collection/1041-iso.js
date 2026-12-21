window.pixelBatch("1041-iso",[
function(){
const kickscooter_iso = (() => {
  // キックボード　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 10, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b", A: "#98b0d6",
    C: "#dcf1ff", W: "#fffef9", R: "#fc3342", P: "#ff8478", a: "#142260",
    b: "#174db2", c: "#1989f2", d: "#69dbff"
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
  function draw(t,a) {
    const x=40+Math.round(2.1*Math.sin(a));
    // 銀の支柱は下端を固定し、握りの方を軽く振る。
    line("B",7,x,11,46,45);
    line("A",5,x,10,46,45);
    line("W",2,x-1,10,43,34);
    tube("abcd",44,31,3.5,46,45,3.8);
    line("a",2,41,32,46,31);
    line("d",1,43,34,45,42);
    line("B",5,x-13,17,x+13,4);
    line("C",3,x-13,16,x+13,3);
    line("W",1,x-11,15,x+11,4);
    tube("abcd",x+7,7,3.5,x+14,3,3.6);
    tube("abcd",x-14,17,3.6,x-7,14,3.5);
    poly("a",7,29,15,25,40,38,45,36,49,40,39,50,32,49,7,36);
    poly("b",7,30,14,26,39,39,44,35,47,39,37,48,32,47,7,34);
    poly("c",7,30,15,26,38,38,44,36,36,45,32,44);
    line("d",2,13,33,34,44,41,40);
    line("a",1,14,36,36,47);
    arc("B",3,10,36,7,8,3.48,5.8,.38);
    arc("R",2,10,36,7,8,3.7,4.95,.38);
    line("P",1,5,28,9,27);
    for(const [u,v] of [[10,36],[47,54]]) {
      oval("K",u+2,v-1,6.8,7.4,.32);
      oval("B",u+2,v-1,6.3,6.85,.32);
      oval("D",u,v,6.1,7.1,.34);
      oval("S",u,v,4.45,5.1,.34);
      for(let i=0;i<3;i++){
        const q=3*a+i*2*Math.PI/3;
        dot("W",u+3*Math.cos(q),v+3.6*Math.sin(q)+Math.cos(q));
      }
      ball("DBAC",u,v,2.35,2.75);
    }
    line("B",4,47,54,42,44,45,41);
    line("C",2,47,54,43,44,45,41);
    line("B",3,10,36,19,37);
    line("A",1,10,36,18,37);
    dot("W",10,36);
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
return kickscooter_iso;
},
function(){
const tricycle_iso = (() => {
  // 三輪車　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 8, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b", A: "#98b0d6",
    C: "#dcf1ff", W: "#fffef9", M: "#86122b", E: "#c21734", R: "#fc3342",
    P: "#ff8478", H: "#733828", O: "#ca7026", G: "#ffb91d", Y: "#ffec76",
    F: "#fff2ce"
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
  function draw(t,a) {
    function rear(x,y) {
      oval("K",x+1,y-1,8.5,8.9,.37);
      oval("B",x+2,y-1,7.9,8.45,.37);
      oval("D",x,y,7.45,8.15,.37);
      oval("S",x,y,5.5,6.35,.35);
      ball("HOGY",x,y,3.5,4,.33);
    }
    rear(28,32);
    line("D",5,10,41,28,32);
    line("A",2,10,40,28,31);
    tube("MERP",15,23,4.5,20,38,4.9,29,42,4.9,40,27,4.6);
    line("M",2,17,37,28,43,38,30);
    line("P",2,18,27,20,34);
    tube("HOGY",8,17,4,11,24,5.5,20,24,6.3);
    ball("OGYYF",18,21,8,4.7,-.2);
    curve("Y",2,6,15,7,22,12,23);
    arc("O",2,18,23,9,5,.17,2.76,-.15);
    line("D",6,34,9,46,33);
    line("A",4,34,9,46,33);
    line("W",1,33,10,44,32);
    line("M",5,25,11,49,4);
    line("R",3,25,10,49,3);
    for(const [x,y] of [[25,10],[49,4]])ball("HOGGY",x,y,5.2,4.7);
    tube("MERRP",41,24,5,45,33,4.8);
    rear(10,41);
    oval("W",10+4*Math.cos(3*a),41+4*Math.sin(3*a)+1.3*Math.cos(3*a),1.25);
    // 前輪を回す六本のスポークとペダル。
    const u=46,v=47;
    oval("K",u+2,v-1,13.4,14.2,.35);
    oval("B",u+2,v-1,12.6,13.7,.32);
    oval("D",u,v,12.2,13.65,.33);
    oval("A",u,v,9.4,10.5,.32);
    oval("C",u,v,8,9.3,.32);
    for(let i=0;i<6;i++){
      const q=2*a+i*Math.PI/3;
      line("S",2,u,v,u+8*Math.cos(q),v+9*Math.sin(q)+2.56*Math.cos(q));
    }
    ball("MERR",u,v,4.6,4.7);
    arc("M",5,u+1,v-1,13.4,14.2,3.12,5.99,.3);
    arc("R",4,u+1,v-2,13.4,14.3,3.12,5.99,.3);
    arc("P",1,u+1,v-3,13.4,14.5,3.42,5.09,.3);
    const x=u+Math.round(7*Math.cos(2*a)),y=v+Math.round(8*Math.sin(2*a)+2.3*Math.cos(2*a));
    line("D",3,u,v,x,y);
    line("C",1,u,v,x,y);
    tube("HOGY",x-5,y+1,2.7,x+2,y-2,2.65);
    oval("W",u,v,1.2);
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
return tricycle_iso;
},
function(){
const wheelchair_iso = (() => {
  // 車椅子　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 10, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b", A: "#98b0d6",
    C: "#dcf1ff", W: "#fffef9", a: "#122545", b: "#125195", c: "#178ada",
    d: "#54c4f7"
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
  function draw(t,a) {
    const dx=Math.round(1.4*Math.sin(a));
    function piece(c,...p){poly(c,...p.map((v,i)=>i%2?v:v+dx));}
    function bar(c,w,...p){line(c,w,...p.map((v,i)=>i%2?v:v+dx));}
    function castor(x,y) {
      oval("D",x+dx,y,5.3,5.8,.33);
      ball("BSAC",x+dx-1,y,3.5,4.2,.28);
      oval("W",x+dx-1+Math.round(2*Math.sin(3*a)),y-Math.round(2*Math.cos(3*a)),1.1);
    }
    arc("D",3,31+dx,33,12,14,0,6.3,.34);
    castor(53,48);
    bar("D",4,22,3,30,7,37,32,54,44);
    bar("A",2,22,3,30,7,37,32,54,44);
    bar("D",5,21,3,26,5);
    piece("a",11,15,30,6,36,30,16,39);
    piece("b",12,15,29,7,34,26,17,35);
    piece("c",13,16,27,9,31,24,17,30);
    bar("d",1,14,17,27,10);
    piece("a",16,37,35,27,52,34,52,39,33,48,17,42);
    piece("c",16,36,34,27,51,35,33,44);
    piece("b",16,36,34,28,42,32,24,41);
    bar("d",2,34,43,50,35);
    bar("D",4,38,29,52,35,55,48);
    bar("S",2,38,29,51,35,55,48);
    bar("B",4,34,25,48,32);
    bar("A",1,35,24,48,31);
    bar("D",5,4,12,10,15,19,40,35,45,45,55);
    bar("A",2,5,11,10,14,19,40,34,44,45,55);
    bar("D",5,3,10,9,13);
    bar("B",2,3,9,8,11);
    piece("B",42,53,55,46,61,49,61,52,48,59,42,56);
    piece("C",42,53,55,46,61,49,48,56);
    bar("S",1,48,53,56,49);
    castor(39,56);
    bar("D",4,19,27,32,33,32,43);
    bar("A",2,19,27,32,33,32,43);
    bar("a",6,16,25,32,33);
    bar("B",3,16,24,32,32);
    // 駆動輪は外輪の内側を透かし、十本のスポークを回す。
    const x=17+dx,y=44;
    for(let i=0;i<10;i++){
      const q=a+i*Math.PI/5;
      const u=x+11.5*Math.cos(q),v=y+13.2*Math.sin(q)+4*Math.cos(q);
      line("S",2,x,y,u,v);
      line("A",1,x,y,u,v);
    }
    arc("D",5,x+1,y,12,14,0,6.3,.33);
    arc("A",3,x,y,12,14,0,6.3,.33);
    arc("W",1,x,y,12.5,14.8,2.71,5.4,.33);
    arc("B",1,x,y,10.4,12.5,0,6.3,.33);
    ball("BSAACW",x,y,5.1,5.5,.3);
    oval("S",x-1,y,2.6,2.9,.3);
    oval("C",x-2,y-1,1.4);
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
return wheelchair_iso;
},
function(){
const skateboard_iso = (() => {
  // スケートボード　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 11, oy = 11;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#272031", B: "#454255", S: "#656785", A: "#98b0d6",
    C: "#dcf1ff", W: "#fffef9", M: "#86122b", R: "#fc3342", P: "#ff8478"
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
  function draw(t,a) {
    const jump=pulse(t,5,11,14,22)+.26*pulse(t,22,25,26,32);
    const angle=-.039*Math.round(5*jump);
    const tip=(...p)=>turn(14,34,angle,...p.map((v,i)=>i%2?v-3:v));
    for(const [i,j] of [[14,34],[42,48]]){
      const [x,y]=tip(i,j+3);
      for(const k of [10,0]){
        const u=x+k,v=y-k*.5;
        oval("D",u+1,v-1,6.4,6.7,.31);
        ball("BSACW",u,v,5.65,5.9,.31);
        oval("C",u-1,v,4.4,4.7,.25);
        oval("S",u-1,v,2.4,2.65,.3);
        spark("B",u-1,v,2);
        dot("A",u-1,v);
      }
      line("B",3,x+4,y-3,x+8,y-6);
    }
    // 両端の反りは、縁の赤と側面の影にもつける。
    const deck=[3,15,5,11,12,9,17,9,22,14,52,29,58,29,60,32,58,37,52,41,47,42,40,42,13,29,7,24,3,19];
    for(let i=5;i>=0;i--)poly(i===0?"B":i===1?"P":i<4?"R":"M",...tip(...deck).map((v,j)=>j%2?v+i:v));
    poly("D",...tip(4,15,8,12,15,10,21,15,51,30,57,31,58,34,55,37,48,40,42,40,14,26,8,22));
    line("S",1,...tip(5,15,10,12,15,12,19,15));
    line("B",2,...tip(9,20,15,22,19,24,44,36,49,36,56,32));
    line("S",1,...tip(18,26,41,38,47,40,53,37));
    for(const [x,y] of [[14,20],[20,17],[38,32],[44,29]])dot("A",...tip(x,y));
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
return skateboard_iso;
},
function(){
const stroller_iso = (() => {
  // ベビーカー　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 9, oy = 7;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b", A: "#98b0d6",
    C: "#dcf1ff", W: "#fffef9", a: "#10193d", b: "#213771", c: "#385da2"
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
    const f=pulse(t,4,24,38,62);
    function tire(x,y){
      oval("D",x+1,y-1,6.5,7.3,.28);
      oval("B",x,y,5.65,6.9,.27);
      ball("SAACWW",x-1,y,3.9,4.7,.26);
      spark("B",x-1,y,2);
    }
    tire(29,40);
    tire(54,50);
    line("B",4,28,39,47,33,54,49);
    line("A",2,28,39,46,33,54,48);
    line("D",5,15,45,43,55);
    line("S",3,13,47,32,33,43,55);
    line("C",1,14,46,31,32,43,54);
    line("a",3,22,42,37,48);
    tire(13,47);
    tire(41,56);
    // 押し手と座面の枠
    line("B",4,6,16,14,12,27,16);
    line("D",5,3,14,17,7);
    line("S",1,3,13,16,6);
    line("B",3,9,15,16,19,26,35);
    line("C",1,10,14,17,18,27,35);
    poly("a",12,20,30,12,56,26,53,33,43,41,31,45,19,39);
    poly("b",13,20,41,33,51,30,42,38,31,42,20,36);
    poly("c",16,25,40,36,34,40,23,35);
    poly("S",14,21,32,13,55,25,39,34);
    poly("D",20,23,32,16,51,25,40,31);
    line("C",2,39,33,54,26);
    line("A",2,15,22,38,33);
    line("D",4,16,32,38,53);
    line("S",2,17,32,38,52);
    line("B",4,16,46,36,36);
    line("A",2,16,45,36,35);
    line("C",1,19,43,29,38);
    ball("BSACW",26,40,3.6,3.45);
    // 幌の支点は動かさず、手前の骨を右へ回して広げる。
    const x=32+Math.round(13*f),y=16+Math.round(9*f);
    poly("D",22,25,35,9,x+12,y-6,x,y,26,29);
    poly("B",27,24,35,12,x+10,y-5,x,y+1);
    const hood=[11,21,12,14,16,9,28,3,36,3,44+5*f,8,x+12,y-6,x,y,25,29];
    poly("a",...hood);
    poly("b",12,19,15,12,21,8,29,4,35,4,42+4*f,8,x+10,y-7,x-2,y-1,25,27);
    poly("c",14,19,17,12,23,7,31,5,24,10,21,17,22,25,16,22);
    curve("a",2,23,25,19,14,28,6,34,4);
    curve("a",2,25,27,27,17,32+5*f,10,39+4*f,7);
    line("S",1,15,15,19,10,24,8);
    line("B",4,25,28,x,y);
    line("A",2,25,27,x,y-1);
    ball("BSACW",25,28,3.8,3.8);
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
return stroller_iso;
},
function(){
const toothbrush_iso = (() => {
  // 歯ブラシ　12fps・42コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 8, oy = 13;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", B: "#4a537e", S: "#6888b9", A: "#99bce6", C: "#dbf1ff",
    W: "#fffef9", a: "#183783", b: "#1957b7", c: "#128fea", d: "#48d4fc",
    n: "#9afaff"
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
  function draw(t,a) {
    const f=pulse(t,2,6,8,13)+pulse(t,15,19,21,26);
    const flex=pulse(t,2,5,7,10)-pulse(t,8,11,13,16)+pulse(t,15,18,20,23)-pulse(t,21,24,26,29);
    const dx=Math.round(3*f),dy=-Math.round(3*f),k=Math.round(2.2*flex);
    // 二列の白い毛束は根元を軸に毛先だけしなる。
    for(let j=1;j>=0;j--)for(let i=3;i>=0;i--){
      const x=42+dx+i*4-3*j,y=26+dy-i*2-2*j;
      const u=x-4-k,v=y-10;
      poly("S",x-2,y,x+3,y-1,u+3,v,u-1,v);
      poly("C",x-2,y,x+1,y,u+1,v,u-2,v);
      poly("W",u-3,v,u,v-2,u+3,v,u,v+2);
      line("A",1,x+2,y-2,u+2,v+1);
    }
    tube("abccddn",8+dx,47+dy,6.45,12+dx,45+dy,6.5,25+dx,38+dy,5.25,37+dx,32+dy,3.05,44+dx,29+dy,4.7,56+dx,23+dy,4.9);
    line("b",2,9+dx,49+dy,23+dx,41+dy);
    line("n",2,7+dx,44+dy,21+dx,37+dy);
    line("W",1,7+dx,44+dy,14+dx,40+dy);
    line("n",1,27+dx,35+dy,40+dx,29+dy);
    line("W",2,43+dx,27+dy,55+dx,21+dy);
    line("d",1,45+dx,31+dy,56+dx,25+dy);
  }
  return function(frame = 0) {
    const t = frame % 42;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/42);
    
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
return toothbrush_iso;
},
function(){
const toothpaste_iso = (() => {
  // 歯磨き粉　12fps・54コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", B: "#4a537e", S: "#6888b9", A: "#99bce6", C: "#dbf1ff",
    W: "#fffef9", X: "#24cab9", z: "#92ffdc", a: "#183783", b: "#1957b7",
    c: "#128fea", d: "#48d4fc", n: "#9afaff"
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
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    const f=pulse(t,4,14,21,37);
    // ねじ式の青いふた
    disk("d","a",32,51,10.9,4.9,8);
    arc("b",3,32,56,10,4.4,.03,3.09);
    rect("c",23,52,12,7);
    rect("d",25,52,4,7);
    oval("c",32,51,10.6,4.45);
    arc("n",1,32,50,10.7,5,.87,3.11);
    arc("b",1,32,54,10.4,4.2,.12,3);
    line("W",1,26,56,28,57);
    // 平らな上端から丸い口金へ。胴の中ほどだけをへこませる。
    for(let v=0;v<=40;v++){
      const q=v/40,m=Math.max(0,1-Math.abs(v-19)/14);
      const r=18.7-4.3*q-4*Math.max(0,(v-32)/8)-3.6*f*m;
      for(let i=-Math.floor(r);i<=r;i++){
        const u=i/r,z=Math.sqrt(1-u*u);
        const y=10+v+Math.round(-i*.4*(1-q)+4*q*z);
        let c=u<-.94?"S":u<-.7?"A":u<-.54?"C":u<.39?"W":u<.66?"C":u<.88?"A":"S";
        if(m*f>.45&&u<-.12&&u>-.56)c="C";
        const stripe=v+u*4+u*u*2;
        if(stripe>17&&stripe<25)c=u<-.82?"c":u<-.17?"n":u<.5?"d":"c";
        if(stripe>=22&&stripe<26)c=u<.52?"c":"b";
        if(stripe>=26&&stripe<28)c=u<-.2?"z":"X";
        rect(c,32+i,y,1,2);
      }
    }
    rim("C","B",11,17,50,1,54,3,54,8,14,24,11,22);
    panel("W",14,18,39,5,-.4);
    for(let i=0;i<9;i++)rect("A",16+4*i,18-1.6*i,1,4);
    line("C",1,14,22,51,7);
    line("A",1,12,17,50,2);
    arc("b",2,32,50,10,4.8,.18,2.97);
    arc("d",1,32,51,10,4.8,.44,2.91);
    line("n",1,25,57,30,58);
    line("W",1,26,57,28,57);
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
return toothpaste_iso;
},
function(){
const soap_iso = (() => {
  // 石けん　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 7;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#351b32", D: "#453049", C: "#ffede6", W: "#fffcfa", F: "#ffdee1",
    m: "#923855", r: "#cb627a", p: "#ef90a0", u: "#ffbdc8"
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
  function draw(t,a) {
    const outline=[2,33,3,28,7,24,36,10,42,9,48,10,59,16,62,20,62,26,59,30,29,45,23,46,17,45,6,39];
    for(let i=12;i>=0;i--)poly(i>=11?"m":i>=7?"r":i>=2?"p":"u",...outline.map((v,j)=>j%2?v+i:v));
    poly("r",53,35,60,28,62,23,62,36,58,42,53,44);
    poly("p",3,32,8,36,17,41,19,52,8,46,3,42);
    poly("u",3,32,4,27,9,23,36,10,42,9,49,11,59,16,61,22,58,28,29,43,23,44,16,42,6,37);
    poly("F",4,29,9,24,37,10,44,10,49,12,55,15,57,19,54,23,25,38,17,39,8,35);
    poly("u",8,31,15,24,39,13,48,13,55,17,57,21,53,27,25,40,14,38);
    // 圧し型の浅いくぼみ
    oval("F",32,27,15.2,6.25,-.44);
    oval("r",32,25.5,14.4,6.15,-.44);
    oval("p",32,26.3,13.5,5.6,-.44);
    oval("u",33,27,12.4,5.25,-.44);
    arc("F",2,32,26,14.1,5.7,.31,2.69,-.44);
    curve("W",2,6,30,6,24,29,16,34,13);
    curve("F",2,15,40,23,45,31,39,44,33);
    line("C",1,18,41,24,42,33,38);
    line("F",1,54,28,58,25,59,21);
    if(t<34)for(let x=3;x<62;x++)for(let y=9;y<47;y++){
      const d=x+Math.round(y/2)-11-2*t;
      if(d>=0&&d<=2&&at(x,y)&&"uFp".includes(at(x,y))&&Math.hypot(x-32,2*(y-26+.44*(x-32)))>15)dot(d===2?"C":"W",x,y);
    }
    const r=Math.round(2*pulse(t,25,30,31,38));
    if(r)spark("W",46,22,r);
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
return soap_iso;
},
function(){
const shampoo_iso = (() => {
  // シャンプー　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", B: "#4a537e", S: "#6888b9", A: "#99bce6", C: "#dbf1ff",
    W: "#fffef9", Q: "#123b53", Z: "#027681", X: "#15c6ba", z: "#87f6de"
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
    const h=Math.round(5*pulse(t,5,10,14,26));
    // 丸みのある肩から少し平らな底に向かう曲面。
    disk("Z","Q",27,51,19.7,9.35,3);
    tube("QQZZXXXz",27,36,19.45,27,42,20.6);
    oval("Z",27,49,20.4,11.4);
    oval("X",24,48,17.4,11.3);
    ball("QZZXXXXzz",26,40,20.6,19.6,-.03);
    oval("X",25,45,14.7,13.2);
    arc("z",2,25,44,16.3,14.7,1.43,3.64);
    curve("z",4,11,45,8,37,14,28,19,27);
    curve("W",2,12,41,12,35,15,32);
    arc("Q",1,29,42,17,16.8,-.9,1.23);
    line("z",1,38,28,41,32,42,37);
    disk("z","Q",27,19,10.45,4.8,7);
    arc("Z",3,27,22,9.6,4.3,.03,3);
    arc("X",2,27,21,9.8,4.7,.76,3.02);
    line("W",1,20,21,22,22);
    // 白い押し子と、右手前へ伸びる注ぎ口
    rect("S",23,6+h,9,14-h);
    rect("C",24,6+h,5,14-h);
    rect("W",25,8+h,2,12-h);
    oval("A",27,19,4.3,2);
    disk("W","B",26,6+h,11.85,5.2,4);
    arc("A",2,26,8+h,11.6,5.2,.07,3.04);
    poly("B",27,6+h,34,3+h,52,11+h,59,17+h,59,22+h,54,25+h,48,19+h,29,12+h);
    poly("C",27,6+h,34,3+h,51,11+h,58,17+h,57,21+h,54,22+h,49,17+h,29,10+h);
    poly("W",26,4+h,34,3+h,51,11+h,56,15+h,50,16+h,30,7+h);
    poly("C",23,7+h,32,7+h,37,11+h,24,10+h);
    line("A",2,34,10+h,48,16+h,53,21+h);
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
return shampoo_iso;
},
function(){
const toiletpaper_iso = (() => {
  // トイレットペーパー　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 78, ox = 6, oy = 6;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", B: "#536182", S: "#7686ac", A: "#a1b4d4", C: "#deefff",
    W: "#fffef9", j: "#3e2224", H: "#663727", J: "#995224", O: "#c8793b",
    T: "#ea9647"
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
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    const wave=pulse(t,4,16,18,33)+.48*pulse(t,33,40,42,52);
    disk("W","B",26,16,22.8,12.55,31);
    disk("C","S",26,16,22.8,12.55,29);
    disk("A","A",26,16,22.8,12.55,26);
    oval("C",24,42,19.2,10.5);
    rect("C",5,17,32,27);
    rect("W",10,21,17,21);
    oval("W",18,42,9,7,.2);
    line("C",2,10,24,10,44);
    line("A",1,7,31,7,39);
    arc("A",1,26,42,21,11.6,1.1,2.8);
    // 端の紙は右手前の円周に沿わせ、先だけふわりと上げる。
    function flap(c,...p){
      for(let i=0;i<p.length;i+=2) {
        const f=Math.max(0,(p[i+1]-33)/26)**2*wave;
        p[i]+=Math.round(5*f);
        p[i+1]-=Math.round(6*f);
      }
      poly(c,...p);
    }
    flap("B",26,24,48,15,50,37,54,45,59,49,43,60,37,62,31,60,27,55,26,46);
    flap("A",27,24,48,15,50,39,54,46,58,49,39,60,34,59,29,55,27,44);
    flap("C",28,24,47,17,49,40,52,46,56,49,38,58,32,56,29,49);
    flap("W",28,24,44,20,46,40,49,47,53,49,38,56,33,54,30,49,28,39);
    flap("C",30,35,45,29,45,30,30,36);
    oval("W",26,16,22.5,12.35);
    arc("C",1,26,16,19.35,10.18,2.43,5.65);
    arc("A",1,26,16,22.1,12.2,.12,2.91);
    oval("A",26,16,10.5,6.5);
    oval("J",26,16,9.66,5.74);
    oval("H",26,15,9,4.73);
    oval("j",26,14,7.6,3.45);
    arc("O",2,26,16,8,4,.24,2.61);
    arc("T",1,26,16,8,4,.91,2.35);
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
return toiletpaper_iso;
}
]);
