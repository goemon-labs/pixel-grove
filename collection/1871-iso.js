window.pixelBatch("1871-iso",[
function(){
const fruitjelly_iso = (() => {
  // ゼリー　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 79, ox = 8, oy = 7;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#42162c", W: "#fffcf5", M: "#950b36", E: "#cf0934ed", R: "#fc253edf",
    P: "#ff7489f5", I: "#ffdc98", p: "#ff90b5", u: "#ffcedc"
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
  function draw(t,a) {
    const wobble=.65+.35*Math.cos(a);
    const shift=y=>Math.max(0,48-y)*.105*wobble*Math.sin(3*a+(y-32)*.09);
    const p=(...q)=>q.map((v,i)=>i%2?v:v+shift(q[i+1]));
    oval("M",32,46,27.56,10.56,.14);
    for(let y=45;y>=18;y--){
      const r=20+(y-18)*.26;
      oval("E",32+shift(y),y,r,8.91,.14);
    }
    // 模様がひだに沿って一緒にしなる
    for(const [x,u,v,side] of [[16,10,43,0],[48,54,48,1],[26,24,51,0],[37,40,53,1]]){
      const dy=(x-32)*.15;
      ball(side?"MMERR":"MERPP",u+shift(v),v,7.78,5.21,.14);
      for(let y=v;y>=16+dy;y--){
        const k=(y-16-dy)/(v-16-dy),cx=(1-k)*x+k*u+shift(y),r=5.66+1.96*k;
        for(let j=-Math.floor(r);j<=r;j++){
          const f=j/r;
          const c=f<-.88||f>.8?"M":f<-.63||f>.34?"E":f<-.18&&!side?"P":"R";
          dot(side&&c==="R"&&f>0?"E":c,cx+j,y);
        }
      }
      if(!side){
        curve("p",3,...p(x-1,23+dy,x-2,33+dy,u-2,v-6));
        line("u",2,...p(x-2,24+dy,x-3,28+dy));
        line("W",1,...p(x-1,24+dy,x-2,26+dy));
      }
      line("P",2,...p(u-2,v+2,u+1,v+2));
    }
    const cx=32+shift(17);
    oval("M",cx,18,21.29,9.33,.15);
    oval("R",cx,16,20.93,8.76,.15);
    arc("P",2,cx,16,19.01,7.84,3.13,5.51,.15);
    arc("u",1,cx,16,18.08,7.27,4.76,5.22,.15);
    const u=32+Math.round(shift(17)+1.6*Math.cos(3*a));
    line("p",3,u-14,16,u-10,13,u-2,13);
    line("W",2,u-13,15,u-10,13,u-6,13);
    line("u",1,u+8,14,u+11,15);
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
return fruitjelly_iso;
},
function(){
const applepie_iso = (() => {
  // アップルパイ　12fps・68コマ
  const canvas = document.createElement("canvas");
  const size = 78, ox = 7, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#41202a", S: "#be897480", A: "#ffead8a0", W: "#fffcf5", H: "#772d20",
    J: "#a84418", O: "#e3731d", T: "#ffa539", G: "#ffc53a", Y: "#fff692",
    I: "#ffe390"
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
    rim("J","H",4,29,6,22,22,17,60,36,59,50,24,58,13,55,6,49,4,42);
    poly("O",6,30,14,38,24,42,58,36,58,48,24,56,15,53,8,48);
    poly("T",8,36,15,42,22,44,22,53,15,51,9,46);
    line("G",2,11,44,15,48,19,49);
    poly("H",21,41,59,35,58,48,24,54,21,49);
    poly("T",23,42,58,36,57,46,25,52);
    poly("I",24,43,56,38,54,41,40,43,32,47,25,49);
    poly("G",31,50,36,46,43,45,46,47);
    line("O",2,25,47,32,43,39,43);
    line("J",1,30,50,37,47,45,47,51,44);
    line("Y",2,24,45,30,44);
    line("I",1,26,52,55,47);
    line("J",1,23,54,58,48);
    poly("J",5,28,13,21,23,16,60,35,22,42,12,37);
    for(let i=0;i<5;i++){
      const x=16+i*7,y=28+i%2*3;
      oval("O",x,y,5,3.61,.26);
      dot("T",x-1,y-1);
    }
    function lattice(x,y,X,Y){
      line("J",6,x,y+1,X,Y+1);
      line("T",5,x,y,X,Y);
      line("I",2,x-1,y-1,X-1,Y-1);
    }
    lattice(35,23,22,40);
    lattice(46,29,39,37);
    lattice(20,17,57,35);
    lattice(12,24,38,37);
    lattice(10,34,23,40);
    line("G",3,40,36,45,30);
    line("I",1,39,35,44,29);
    line("O",2,25,26,27,27,30,29);
    line("I",2,26,28,30,23);
    line("T",4,22,41,59,35);
    line("I",1,22,40,59,34);
    for(const [x,y] of [[24,17],[17,19],[11,23],[8,29],[10,35],[15,39],[21,41]]){
      ball("HJOTG",x,y,5.39,4.88,.13);
      line("I",2,x-2,y-1,x,y-2);
    }
    for(const [x,lag] of [[24,0],[37,22]]){
      const age=(t+lag)%34;
      if(age>25)continue;
      const h=Math.round(9*Math.sin(age*Math.PI/26));
      for(let j=0;j<h;j++){
        const y=(x>25?25:19)-Math.round(.45*age)-j,u=x+Math.round(Math.sin((j-age)*.45)*1.6);
        if(j%2||h>4)dot("S",u-1,y);
        rect(age>16?"A":"W",u,y,j<h/2?2:1,1);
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
        const color = x===size ? "" : ink[i] || ([i-1,i+1,i-size,i+size].every(n=>!ink[n] || "SAW".includes(ink[n]))) ? ink[i] :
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
return applepie_iso;
},
function(){
const peas_iso = (() => {
  // グリーンピース　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", Y: "#eff986", F: "#fff1ca", V: "#124630", N: "#217d39",
    U: "#62b631", L: "#b0e748", v: "#98e443"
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
  function turn(x,y,a,...p) {
    const q=[],c=Math.cos(a),s=Math.sin(a);
    for(let i=0;i<p.length;i+=2){
      const u=p[i]-x,v=p[i+1]-y;
      q.push(x+c*u-s*v,y+s*u+c*v);
    }
    return q;
  }
  function draw(t,a) {
    const open=pulse(t,4,25,41,64);
    const p=(...q)=>turn(54,20,.125*open+.02,...q);
    rim("V","K",...p(4,45,7,36,14,28,23,21,36,16,49,15,54,18,60,14,63,16,59,20,53,21,42,31,22,42,11,45));
    poly("N",...p(7,41,13,31,26,22,40,17,52,19,40,24,21,33));
    line("U",1,...p(8,39,13,32,24,24,33,20,44,18));
    line("L",1,...p(14,32,24,25,30,23));
    line("N",2,...p(52,19,58,18,61,15));
    for(let j=3;j>=0;j--){
      const up=pulse(t-4*j,6,18,26,47),x=15+10*j,y=37-j*4.45-Math.round(up*2+1.5*open);
      oval("V",x,y,7.47,7.64);
      ball("VNUvv",x,y,6.72,6.93);
      oval("Y",x-2,y-3,2.86,1.62,-.49);
      dot("F",x-3,y-3);
    }
    rim("V","K",2,51,10,42,22,36,40,28,53,23,59,23,56,31,50,39,40,46,28,50,14,52);
    poly("N",4,50,14,42,27,36,54,24,57,24,53,32,43,42,29,47,17,50);
    poly("U",5,50,15,42,34,33,53,25,55,26,47,35,38,41,27,45,16,48);
    poly("L",10,47,25,38,49,28,51,28,38,37,27,42);
    line("Y",1,19,42,27,38,39,33);
    line("N",2,5,49,12,43,20,39,35,32,53,24,58,24);
    line("v",1,5,50,13,44,21,40,36,33,54,25,57,25);
    line("U",1,24,47,36,43,41,40);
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
return peas_iso;
},
function(){
const beetroot_iso = (() => {
  // ビーツ　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291526", M: "#620e37", P: "#f2577b", V: "#144832", N: "#1a7c42",
    U: "#45b547", L: "#aced55", f: "#4d183e", m: "#98134d", r: "#ce2256",
    u: "#ffaaa1"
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
  function curve(c,w,x,y,a,b,u,v,s,h) {
    if(h===undefined){s=u;h=v;u=(s+2*a)/3;v=(h+2*b)/3;a=(x+2*a)/3;b=(y+2*b)/3;}
    const p=[],n=Math.ceil((Math.hypot(a-x,b-y)+Math.hypot(u-a,v-b)+Math.hypot(s-u,h-v))/2)+1;
    for(let i=0;i<=n;i++){
      const t=i/n,l=1-t;
      p.push(x*l**3+3*a*t*l*l+3*u*t*t*l+s*t**3,y*l**3+3*b*t*l*l+3*v*t*t*l+h*t**3);
    }
    line(c,w,...p);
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
  function turn(x,y,a,...p) {
    const q=[],c=Math.cos(a),s=Math.sin(a);
    for(let i=0;i<p.length;i+=2){
      const u=p[i]-x,v=p[i+1]-y;
      q.push(x+c*u-s*v,y+s*u+c*v);
    }
    return q;
  }
  function draw(t,a) {
    const roll=.07*Math.sin(a);
    const p=(...q)=>turn(32,42,roll,...q);
    const leaf=(...q)=>q.map((u,i)=>{
      if(i%2)return u;
      const v=q[i+1]-32;
      return u+(10-v)*roll+.16*Math.sin(a-1.1+v*.08)*Math.max(0,-v-8);
    });
    function greens(edge,patch,vein){
      rim("N","V",...leaf(...edge));
      poly("U",...leaf(...patch));
      line("M",3,...leaf(...vein));
      line("r",1,...leaf(...vein));
    }
    greens([28,24,23,12,26,6,32,2,39,4,42,9,40,17,32,27],[29,21,26,12,28,7,34,4,37,7,33,16],[33,31,31,19,32,12,35,7]);
    line("L",1,...leaf(27,12,29,8,33,6));
    greens([29,26,23,22,11,21,5,15,8,9,16,9,24,13,30,21],[9,16,8,13,12,10,20,12,25,17,17,15],[31,29,23,19,17,16,11,15]);
    line("L",1,...leaf(10,12,15,12,19,14));
    greens([32,27,39,15,48,9,55,10,59,17,54,22,45,23,39,27],[37,24,43,15,49,12,54,13,57,16,51,16,46,19],[34,29,44,20,53,16]);
    line("L",1,...leaf(42,17,48,13,52,13));
    tube("fMmrr",...p(31,47),7.06,...p(34,53),4.56,...p(34,57),2.65,...p(39,61),2.12,...p(45,62),.58);
    ball("fMMmmrr",...p(32,38),19.94,15.61,.06);
    ball("MmmrrP",...p(25,34),11.25,10.77,.12);
    ball("Mmrrr",...p(39,34),11.72,9.62,.11);
    poly("r",...p(18,36,29,30,42,31,46,37,42,41,35,45,23,42));
    curve("M",2,...p(27,24,31,29,39,26));
    curve("P",2,...p(19,34,22,27,28,28));
    line("u",2,...p(20,33,22,30));
    line("m",1,...p(19,38,27,39));
    line("m",1,...p(21,41,25,42));
    line("M",1,...p(35,44,42,43,46,40));
    line("r",1,...p(28,48,33,49));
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
return beetroot_iso;
},
function(){
const shimeji_iso = (() => {
  // しめじ　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 77, ox = 6, oy = 7;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#311c25", B: "#86716a", A: "#b9a18c", C: "#eed6b0", W: "#fffcf5",
    H: "#673324", J: "#97512f", O: "#be7a49", T: "#dca676", I: "#f5d3a1",
    F: "#fff0cf", y: "#9d806d", w: "#dec4a2"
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
    const left=.18*pulse(t,2,22,26,49),right=-.19*pulse(t,10,29,34,56);
    const bend=.061*pulse(t,18,37,41,64);
    function mushroom(x,y,r,foot,angle,front){
      const p=(...q)=>turn(foot,53,angle,...q).map((v,j)=>j%2?v:v+(front?Math.max(0,54-q[j+1])*bend:0));
      const [u,v]=p(x,y),a0=(x-32)*.011+angle+.1;
      const base=front?56:54;
      tube(front?"BywCFW":"ByAwCF",foot,base,4.1,...p(x*.47+foot*.53,42),3.18,...p(x,y+2),2.61);
      line(front?"W":"F",1,...p(x-1,y+6,x*.47+foot*.53-1,42,foot-1,51));
      oval("H",u,v,r,r*.78,a0);
      ball("HJJOOT",u-.2,v-1,r-.17,r*.74,a0);
      oval("J",u,v+r*.33,r*.91,r*.4,a0);
      oval("C",u,v+r*.39,r*.83,r*.3,a0);
      arc("H",1,u,v,r*.97,r*.72,.29,2.91,a0);
      arc("w",1,u,v+2,r*.9,r*.39,.44,2.56,a0);
      for(const [i,j,s] of [[-.49,-.25,2.1],[-.2,-.57,1.34],[.28,-.28,1.61],[.61,-.09,1.23],[-.14,-.08,1.23]]){
        oval(i<0?"I":"J",u+r*i,v+r*(j+i*a0),s,s*.76,a0);
      }
      line("F",1,u-r*.62,v-r*.34,u-r*.43,v-r*.46);
    }
    oval("y",32,55,11.74,4.21,.09);
    mushroom(29,13,12.34,31,0,false);
    mushroom(43,19,10.21,35,0,false);
    mushroom(14,26,9.7,26,left,false);
    mushroom(50,32,9.25,38,right,false);
    mushroom(25,25,11.35,28,0,true);
    mushroom(37,36,8.7,34,0,true);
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
return shimeji_iso;
},
function(){
const cornflakes_iso = (() => {
  // コーンフレーク　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 7;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#241c32", A: "#afc3e2", C: "#dfefff", W: "#fffcf5", H: "#954f19",
    J: "#9a531e", O: "#bf6c1a", T: "#ef8a1d", G: "#ffba28", Y: "#ffea6c",
    I: "#ffdc98", a: "#243164", b: "#2351ae", c: "#238be9", d: "#64ddff",
    n: "#bffbff"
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
    const sink=pulse(t,8,20,24,42),spread=pulse(t,16,34,36,51);
    disk("b","a",32,49,13.71,5.45,3,.1);
    ball("aabccdd",32,28,28.93,25.16,.06);
    arc("d",2,32,28,26.41,20.76,1.95,2.68,.07);
    arc("n",1,32,28,25.23,19.5,2.28,2.68,.07);
    for(let i=2;i<=62;i++)rect("",i,0,1,23+.12*(i-32));
    disk("d","a",32,23,30.24,13.9,3,.12);
    oval("C",32,23,28.31,12.52,.12);
    oval("W",32,24,25.89,11.01,.12);
    arc("n",1,32,23,29.49,13.14,2.1,4.29,.12);
    arc("b",2,32,23,28.33,12.04,3.72,5.85,.12);
    arc("d",2,32,24,28.9,13.21,.25,2.87,.12);
    function flake(x,y,r,hue){
      const p=(...q)=>turn(0,0,r,...q).map((u,i)=>u+(i%2?y:x));
      rim("O","J",...p(-6,0,-3,-4,1,-4,5,-2,6,2,3,4,-2,4,-5,2));
      poly(hue?"T":"G",...p(-5,0,-3,-3,2,-3,5,-1,4,2,1,3,-3,2));
      line("Y",2,...p(-4,-1,-2,-3,1,-3));
      line(hue?"G":"I",1,...p(-2,0,2,1,4,0));
      dot("O",...p(1,-1));
    }
    for(const f of [[26,15,.12,1],[36,16,.52,0],[18,18,-.57,0],[43,19,-.36,1],[30,19,.24,1],[22,22,.5,0],[49,22,-.48,0],[37,24,-.31,0],[15,24,.31,1],[44,27,.36,1],[34,28,-.31,1]])flake(...f);
    flake(27,26+Math.round(2*sink),-.31+sink*.3,0);
    if(spread>0){
      const w=Math.round(10*spread);
      for(let i=-w;i<=w;i++){
        const y=Math.round(31+2*spread-2*(i/Math.max(1,w))**2);
        dot("C",i+28,y);
        dot("W",i+28,y-1);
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
return cornflakes_iso;
},
function(){
const yogurt_iso = (() => {
  // ヨーグルト　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", B: "#4a506c", S: "#7988a5", A: "#acbcda", C: "#dfedff",
    W: "#fffcf5", a: "#243c75", b: "#1b60bc", c: "#199aec", d: "#70dbff"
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
    const peel=pulse(t,4,27,34,59);
    disk("S","B",32,52,18.45,7.55,3,.09);
    for(let j=0;j<=26;j++){
      const i=26-j,r=18.12+i*.152;
      const c=i<3?"a":i<15?"b":"A";
      oval(c,32,53-i,r,7.63+i*.072,.1);
    }
    for(let i=-21;i<=21;i++){
      const f=i/21.6;
      const v=27+9.57*Math.sqrt(1-f*f)+i*.1;
      for(let j=0;j<24;j++){
        if(Math.abs(i)>22-j*.154)continue;
        const c=j+f*4<10?f<-.84?"C":f<.35?"W":"A":f<-.85?"b":f<.29?"c":"b";
        dot(j>20?"b":c,32+i,Math.round(v)+j);
      }
    }
    arc("d",2,32,42,18.95,9.13,1.42,2.86,.1);
    line("W",2,14,34,16,48);
    line("C",2,18,50,23,54);
    disk("C","S",32,26,24.63,10.77,3,.11);
    oval("A",32,26,21.36,8.91,.11);
    oval("W",32,27,19.62,7.85,.11);
    arc("W",2,32,26,23.36,10.24,.25,2.81,.11);
    arc("A",1,32,26,22.1,9.24,.41,2.89,.11);
    const r=23-Math.round(peel),h=12+Math.round(peel*8);
    function foil(c,inset,dy){
      for(let i=-r+inset;i<=r-inset;i++){
        const x=Math.round(32+i),u=i/r,w=Math.sqrt(1-u*u);
        const y=Math.round(23+i*.11-h*w+dy);
        const b=Math.round(23+i*.11-3*w);
        const col=c||(u<-.76?"B":u<-.19?"S":u<.05?"A":u<.18?"C":u<.7?"A":"S");
        rect(col,x,y,1,b-y+1);
      }
    }
    foil("B",0,0);
    foil("",1,2);
    const u=36+Math.round(3*peel),v=23-h;
    poly("B",u-5,v+2,u-2,v-3,u+5,v-2,u+6,v+4);
    poly("C",u-4,v+2,u-1,v-2,u+4,v-1,u+5,v+3);
    arc("C",1,32,23,r-2,h-3,3.67,4.67,.11);
    arc("W",2,32,23,r-4,h-5,3.98,4.4,.11);
    line("S",1,18,22,30,20,44,22);
    const x=32+Math.round(2.46*Math.sin(2*a-Math.PI/3));
    poly("A",20,27,25,23,x-1,19,x,15,x+5,22,46,26,35,31,26,30);
    poly("C",18,28,24,24,x-1,20,x,16,x+4,22,46,26,41,30,27,31);
    poly("W",19,27,26,24,x,17,x+1,22,40,26,35,28);
    arc("A",1,32,26,12.52,4.6,.3,2.24,.14);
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
return yogurt_iso;
},
function(){
const bubbletea_iso = (() => {
  // タピオカミルクティー　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 82;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#291b26", D: "#48303c", P: "#5c3b48", B: "#565576", S: "#8393b4",
    A: "#afc3e2", C: "#dfefff", W: "#fffcf5", H: "#8d4f37",
    J: "#b3774c", T: "#d39461", I: "#f7cf98", w: "#e5ac77",
    f: "#4b2760", g: "#7037ad", h: "#a368f9", i: "#cfabff",
    u: "#cd9394", k: "#774e53", y: "#976477"
  };
  const ink = new Array(size * size);

  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 1 && xi < size - 1 && yi >= 1 && yi < size - 1) ink[yi * size + xi] = c;
  }

  function oval(c, cx, cy, rx, ry) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry;
      const span = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - span); x <= Math.floor(cx + span); x++) dot(c, x, y);
    }
  }

  // Round glossy dark boba pearl (using strict circular integer distance so pearls never look boxy)
  function bobaPearl(cx, cy, r) {
    const rr = r * r;
    const ox = r + 0.85;
    // Soft dark outer rim + glossy black-plum core
    for (let dy = -Math.ceil(ox); dy <= Math.ceil(ox); dy++) {
      for (let dx = -Math.ceil(ox); dx <= Math.ceil(ox); dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > rr + 1.2) continue;
        const x = Math.round(cx + dx), y = Math.round(cy + dy);
        if (d2 > rr - 1.1) {
          dot("K", x, y);
        } else {
          const u = dx / r, v = dy / r;
          if (u + v < -0.55) dot("k", x, y);
          else if (u + v > 0.35) dot("K", x, y);
          else dot("D", x, y);
        }
      }
    }
    // Crisp glossy highlight on upper-left of each pearl
    dot("y", Math.round(cx - r * 0.32), Math.round(cy - r * 0.35));
    dot("u", Math.round(cx - r * 0.32) - 1, Math.round(cy - r * 0.35));
  }

  // Sturdy slightly wider isometric cup proportions
  const cx = 41, topY = 26, botY = 66, topRx = 23.5, botRx = 17.5, aspect = 0.40;
  function cupRxAt(y) {
    const q = Math.max(0, Math.min(1, (y - topY) / (botY - topY)));
    return topRx + (botRx - topRx) * q;
  }

  // Organic staggered heap of round dark boba pearls inside the curved bottom bowl
  const pearlPos = [
    // Back upper layer (smaller/darker depth)
    [32.5, 56.5, 3.4], [49.0, 56.0, 3.5], [39.5, 55.0, 3.4],
    // Middle layer staggered organically
    [29.5, 61.5, 3.5], [36.0, 60.5, 3.7], [44.5, 60.2, 3.6], [52.0, 61.5, 3.5],
    // Lower front layer
    [32.0, 66.0, 3.6], [39.2, 65.5, 3.8], [46.5, 65.8, 3.7],
    // Bottom center anchor pearl resting on thick glass base
    [42.2, 68.4, 3.4], [35.4, 68.0, 3.2]
  ];

  // Angled chunky purple straw (base submerged inside milk tea -> tip upper-right)
  function drawStrawSegment(yStart, yEnd, submerged) {
    const halfW = 3.7;
    for (let y = yStart; y <= yEnd; y++) {
      const q = (34 - y) / 24; // 0 at tea meniscus, 1 at top tip (y=10)
      const sx = 40.5 + q * 12.2;
      for (let x = Math.floor(sx - halfW - 1); x <= Math.ceil(sx + halfW + 1); x++) {
        const rel = (x - sx) / halfW;
        if (Math.abs(rel) > 1.04) continue;
        if (Math.abs(rel) > 0.78) {
          dot(submerged ? "k" : "f", x, y);
        } else if (submerged) {
          dot(rel < -0.25 ? "u" : rel < 0.35 ? "y" : "k", x, y);
        } else {
          dot(rel < -0.34 ? "i" : rel < 0.14 ? "h" : rel < 0.58 ? "g" : "f", x, y);
        }
      }
    }
  }

  function hexToABGR(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) pal32[k] = hexToABGR(v);

  return function(frame = 0) {
    ink.fill("");
    data.fill(0);
    const t = frame % 72;
    const tilt = 1.9 * Math.sin((t / 72) * Math.PI * 6); // 3 smooth liquid waves per loop
    const surfBaseY = 35;

    // 1. Thick clear glass base foot (isometric rounded bottom ellipse)
    for (let y = botY + 3; y >= botY - 2; y--) {
      const r = botRx + (y > botY ? 0.3 : 0);
      oval(y >= botY + 2 ? "D" : y >= botY ? "S" : "A", cx, y, r, r * aspect);
    }

    // 2. Back interior translucent glass wall
    for (let y = topY; y <= surfBaseY + 2; y++) {
      const r = cupRxAt(y);
      oval(y < topY + 3 ? "C" : "A", cx, y, r, r * aspect);
    }
    for (let y = topY; y <= surfBaseY + 1; y++) {
      const r = cupRxAt(y) - 1.6;
      for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) {
        const u = (x - cx) / r;
        if (Math.abs(u) > 0.72) dot("S", x, y);
        else if (u < -0.18) dot("C", x, y);
      }
    }

    // 3. Milk tea body volume
    for (let y = surfBaseY - 3; y <= botY + 2; y++) {
      const r = cupRxAt(y);
      const rTea = r - 2.0;
      for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) {
        const u = (x - cx) / r;
        const surfY = surfBaseY + u * tilt;
        const botCurve = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (r * aspect) - 1.4;
        if (y < surfY - 0.5 || y > botCurve + 1.6) continue;
        if (Math.abs(u) > rTea / r) {
          dot(u < -0.85 ? "C" : u > 0.85 ? "B" : "A", x, y);
        } else if (y > botCurve - 1.0) {
          dot(y > botCurve ? "B" : "S", x, y);
        } else {
          const depth = (y - surfY) / Math.max(1, botCurve - surfY);
          if (depth > 0.82) dot("H", x, y);
          else if (u < -0.42) dot(depth < 0.35 ? "I" : "T", x, y);
          else if (u < 0.25) dot(depth < 0.55 ? "w" : "J", x, y);
          else if (u < 0.68) dot(depth < 0.45 ? "J" : "H", x, y);
          else dot("H", x, y);
        }
      }
    }

    // 4. Submerged straw descending cleanly behind/into pearls
    drawStrawSegment(34, 57, true);

    // 5. Rising pearl travelling inside submerged straw (if currently below liquid line)
    for (let j = 0; j < 2; j++) {
      const u = ((t + j * 36 + 12) % 72) / 72;
      const py = 54 - u * 41;
      if (py >= 34) {
        const q = (34 - py) / 24;
        const px = 40.5 + q * 12.2;
        oval("K", px, py, 2.2, 2.1);
        dot("u", px - 1, py - 1);
      }
    }

    // 6. Round glossy dark tapioca pearls nestled inside bottom curve
    for (const [px, py, pr] of pearlPos) {
      bobaPearl(px, py, pr);
    }

    // 7. Swaying isometric milk tea meniscus surface
    const surfR = cupRxAt(surfBaseY) - 1.9;
    const surfRy = surfR * aspect;
    for (let y = Math.floor(surfBaseY - surfRy - 3); y <= Math.ceil(surfBaseY + surfRy + 3); y++) {
      for (let x = Math.ceil(cx - surfR); x <= Math.floor(cx + surfR); x++) {
        const u = (x - cx) / surfR;
        const localY = surfBaseY + u * tilt;
        const v = (y - localY) / surfRy;
        const rr = u * u + v * v;
        if (rr > 1) continue;
        if (rr > 0.80) dot(v < 0 ? "J" : "I", x, y);
        else if (Math.hypot(u - 0.0, v + 0.02) < 0.25) dot("H", x, y);
        else if (u < -0.22 && v > -0.2) dot("I", x, y);
        else if (u < 0.30) dot("w", x, y);
        else dot("T", x, y);
      }
    }

    // 8. Clear glass bottom thick highlight curve (sits cleanly beneath/around front rim without clipping pearls)
    for (let x = Math.ceil(cx - botRx); x <= Math.floor(cx + botRx); x++) {
      const u = (x - cx) / botRx;
      if (Math.abs(u) > 0.98) continue;
      const arcY = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (botRx * aspect) + 0.8;
      dot(u < 0.1 ? "C" : "A", x, Math.round(arcY));
      dot(u < -0.05 ? "W" : "S", x, Math.round(arcY + 1));
    }

    // 9. Upper cup curved rim lip (isometric front & back arcs)
    const rimRx = topRx + 1.1, rimRy = rimRx * aspect;
    for (let a = 0; a <= Math.PI * 2; a += 0.025) {
      const x = cx + Math.cos(a) * rimRx;
      const y = topY + Math.sin(a) * rimRy;
      const front = Math.sin(a) >= 0;
      dot(front ? "C" : "A", x, y - 1);
      dot(front ? (Math.cos(a) < 0.15 ? "W" : "A") : "C", x, y);
      dot(front ? "B" : "S", x, y + 1);
      if (front) dot("S", x, y + 2);
    }

    // 10. Upper opaque chunky purple straw rising out of the liquid opening
    drawStrawSegment(10, 35, false);
    const tipX = 40.5 + ((34 - 10) / 24) * 12.2;
    oval("f", tipX, 10, 4.1, 2.0);
    oval("K", tipX, 10, 2.7, 1.2);
    dot("i", tipX - 3, 10);

    // 11. Rising pearl travelling inside upper purple straw
    for (let j = 0; j < 2; j++) {
      const u = ((t + j * 36 + 12) % 72) / 72;
      const py = 54 - u * 41;
      if (py < 34) {
        const q = (34 - py) / 24;
        const px = 40.5 + q * 12.2;
        oval("K", px, py, 2.3, 2.2);
        dot("i", px - 1, py - 1);
      }
    }

    // 12. Crisp glass vertical specular streaks (stopping cleanly below front rim)
    for (let y = 37; y <= 62; y++) {
      const r = cupRxAt(y);
      const lx = Math.round(cx - r * 0.68);
      const rx = Math.round(cx + r * 0.74);
      if (y < 54) {
        dot("W", lx, y);
        dot("C", lx + 1, y);
      } else if (y < 59) {
        dot("C", lx, y);
      }
      if (y < 53) dot("C", rx, y);
    }

    // 1px crisp dark silhouette outline (standard Pixel Grove iso style)
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return bubbletea_iso;
},
function(){
const cola_iso = (() => {
  // コーラ　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 82;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const pal = {
    K: "#261724", B: "#443148", S: "#857690", A: "#b3b8d0",
    C: "#deeafc", W: "#fffcf5", M: "#691d1a", j: "#441421",
    H: "#7b261e", J: "#ae4825", O: "#df752b", T: "#eb9c4d",
    I: "#ffd897", F: "#fff1c4"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(pal)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);

  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 1 && xi < size - 1 && yi >= 1 && yi < size - 1) ink[yi * size + xi] = c;
  }
  function oval(c, cx, cy, rx, ry) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry;
      const sp = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - sp); x <= Math.floor(cx + sp); x++) dot(c, x, y);
    }
  }
  function disc(cx, cy, r, fill, hi) {
    const rr = r * r;
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
        if (dx * dx + dy * dy <= rr) {
          dot(dx + dy < -r * 0.45 && hi ? hi : fill, cx + dx, cy + dy);
        }
      }
    }
  }

  const cx = 41, topY = 18, botY = 63, rx = 18.5, asp = 0.44;
  const ry = rx * asp;
  const frothY = 26;

  // Deterministic bubble specs rising inside the glass
  const bubbles = Array.from({ length: 18 }, (_, i) => ({
    angle: ((i * 2.399) % (Math.PI * 2)),
    rFrac: 0.28 + ((i * 37) % 62) / 100,
    speed: 0.85 + (i % 3) * 0.28,
    phase: (i * 11) % 30,
    big: i % 4 === 0
  }));

  // Rim puffs for creamy foam head
  const puffs = [
    [-11, -3, 5.2], [-4, -5, 5.6], [4, -4.5, 5.5], [11, -2.5, 4.9],
    [-13.5, 1, 4.3], [13, 1.2, 4.3], [-7, 2.8, 5.4], [0, 3.5, 6.0], [7, 2.5, 5.2],
    [-3, -0.5, 6.2], [4.5, -0.8, 5.5]
  ];

  return function(frame = 0) {
    ink.fill("");
    data.fill(0);
    const t = frame % 60;
    const wavePhase = (t / 60) * Math.PI * 6;

    // 1. Thick clear straight glass base foot
    for (let y = botY + 4; y >= botY - 3; y--) {
      const c = y >= botY + 3 ? "B" : y >= botY + 1 ? "S" : y >= botY - 1 ? "A" : "C";
      oval(c, cx, y, rx, ry);
    }

    // 2. Back interior glass wall above foam
    for (let y = topY; y <= frothY + 2; y++) {
      oval(y < topY + 2 ? "C" : "A", cx, y, rx, ry);
    }
    for (let y = topY + 1; y <= frothY + 1; y++) {
      const irx = rx - 1.9, iry = irx * asp;
      for (let x = Math.ceil(cx - irx); x <= Math.floor(cx + irx); x++) {
        const u = (x - cx) / irx;
        const backArc = y <= topY + Math.sqrt(Math.max(0, 1 - u * u)) * iry;
        if (!backArc) {
          dot(Math.abs(u) > 0.78 ? "S" : u < -0.15 ? "C" : "A", x, y);
        }
      }
    }

    // 3. Cola liquid body (straight cylinder, rich dark center + translucent amber edge)
    for (let y = frothY; y <= botY + 1; y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const u = (x - cx) / rx;
        const botArc = botY + Math.sqrt(Math.max(0, 1 - u * u)) * ry - 1.6;
        if (y > botArc + 1.8) continue;
        const au = Math.abs(u);
        if (au > 0.88) {
          dot(u < 0 ? "C" : "B", x, y);
        } else if (y > botArc - 0.6) {
          dot(y > botArc + 0.6 ? "C" : "W", x, y);
        } else {
          const depth = (y - frothY) / Math.max(1, botArc - frothY);
          if (u < -0.66) dot(depth < 0.72 ? "O" : "J", x, y);
          else if (u < -0.45) dot(depth < 0.6 ? "J" : "H", x, y);
          else if (u > 0.62) dot(depth < 0.55 ? "O" : "J", x, y);
          else if (u > 0.42) dot("M", x, y);
          else if (depth > 0.84) dot("H", x, y);
          else if (depth < 0.14) dot("H", x, y);
          else dot(u < -0.18 && depth < 0.65 ? "M" : "j", x, y);
        }
      }
    }

    // 4. Amber base glow ring reflected inside thick glass floor
    for (let x = Math.ceil(cx - rx * 0.82); x <= Math.floor(cx + rx * 0.82); x++) {
      const u = (x - cx) / rx;
      const by = botY + Math.sqrt(Math.max(0, 1 - u * u)) * ry - 2.6;
      dot(Math.abs(u) < 0.55 ? "J" : "H", x, by);
      dot(u < 0.2 ? "W" : "C", x, by + 2.2);
      dot(u < -0.1 ? "C" : "A", x, by + 3.2);
    }

    // 5. Rising carbonation bubbles inside front-visible cola
    for (const b of bubbles) {
      const age = (t + b.phase) % 30;
      const prog = age / 29;
      const bx = cx + Math.sin(b.angle) * (rx * 0.76 * b.rFrac) + Math.sin(age * 0.5 + b.angle) * 0.8;
      const by = botY + 1 - prog * 33 * b.speed;
      if (by < frothY + 4 || by > botY - 1) continue;
      if (b.big) {
        disc(bx, by, 1.35, "J", "T");
        dot("I", bx - 0.5, by - 0.5);
      } else {
        dot(age % 3 ? "T" : "I", bx, by);
        if (prog > 0.45) dot("O", bx, by + 1);
      }
    }

    // 6. Thick creamy isometric foam cap (rippling smoothly)
    const frx = rx - 1.8, fry = frx * asp;
    for (let y = Math.floor(frothY - fry - 2); y <= Math.ceil(frothY + fry + 4); y++) {
      for (let x = Math.ceil(cx - frx); x <= Math.floor(cx + frx); x++) {
        const u = (x - cx) / frx;
        const bob = Math.sin(u * 4.2 + wavePhase) * 0.8;
        const localY = frothY + bob;
        const v = (y - localY) / fry;
        if (u * u + v * v <= 1) {
          const c = v > 0.62 ? "T" : v > 0.3 ? "I" : u < 0.15 ? "F" : "I";
          dot(c, x, y);
        } else if (v > 0.4 && y <= frothY + Math.sqrt(Math.max(0, 1 - u * u)) * fry + 3.2 + bob) {
          dot(y > frothY + Math.sqrt(Math.max(0, 1 - u * u)) * fry + 1.4 + bob ? "O" : "T", x, y);
        }
      }
    }

    // Cute bubbly foam mounds on top
    for (let i = 0; i < puffs.length; i++) {
      const [px, py, pr] = puffs[i];
      const bob = Math.sin(px * 0.35 + wavePhase + i * 0.4) * 0.75;
      const gx = cx + px, gy = frothY + py + bob - 1.0;
      disc(gx, gy, pr * 0.66, "I", "F");
      // Tiny highlight bubble dome
      if (i % 2 === 0) {
        dot("W", gx - 1, gy - 1);
        dot("F", gx, gy - 1);
      } else {
        dot("F", gx - 1, gy - 1);
      }
    }

    // Popping surface fizz droplets above foam
    for (let i = 0; i < 4; i++) {
      const age = (t + i * 15) % 30;
      if (age < 10) {
        const px = cx - 9 + i * 6 + Math.sin(age + i) * 1.2;
        const py = frothY - 5 - age * 0.65;
        dot(age < 5 ? "F" : "I", px, py);
        if (age < 4) dot("W", px + 1, py);
      }
    }

    // 7. Front & back crisp glass rim ellipse
    const rimRx = rx + 0.6, rimRy = rimRx * asp;
    for (let a = 0; a < Math.PI * 2; a += 0.025) {
      const x = cx + Math.cos(a) * rimRx;
      const y = topY + Math.sin(a) * rimRy;
      const front = Math.sin(a) >= 0;
      dot(front ? (Math.cos(a) < 0.2 ? "W" : "C") : "A", x, y);
      dot(front ? "C" : "S", x, y - 0.8);
      if (front) dot("A", x, y + 0.9);
    }

    // 8. Crisp vertical glass specular highlights
    for (let y = 26; y <= 60; y++) {
      if (y % 14 === 13) continue;
      dot("W", cx - rx + 3.5, y);
      if (y < 52) dot("C", cx - rx + 4.5, y);
      if (y > 29 && y < 56) dot("C", cx + rx - 3.6, y);
    }
    // Diagonal bright sheen on lower front glass wall
    for (let i = 0; i < 12; i++) {
      dot("W", cx - 10 + i, botY + 2 - i * 0.12);
    }

    // 1px dark plum outline
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cola_iso;
},
function(){
const blacktea_iso = (() => {
  // 紅茶　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 82;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const pal = {
    K: "#271821", B: "#545170", S: "#8990b2", A: "#c0c7dd",
    C: "#eaedf5", W: "#fffdf1", H: "#671d1e", J: "#9c3310",
    O: "#cf540a", T: "#ef8820", I: "#ffd876", F: "#fff1ca",
    n: "#ffefd3", q: "#e8cfba"
  };
  const pal32 = {};
  for (const [k, v] of Object.entries(pal)) {
    const n = parseInt(v.slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(size * size);

  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 1 && xi < size - 1 && yi >= 1 && yi < size - 1) ink[yi * size + xi] = c;
  }
  function oval(c, cx, cy, rx, ry) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry;
      const sp = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - sp); x <= Math.floor(cx + sp); x++) dot(c, x, y);
    }
  }

  const cx = 36, rimY = 39, baseY = 66, topRx = 23.5, asp = 0.45;
  function cupRx(y) {
    const q = Math.max(0, Math.min(1, (y - rimY) / (baseY - rimY)));
    if (q < 0.72) {
      const s = q / 0.72;
      return topRx * (1 - 0.14 * s * s);
    }
    const s = (q - 0.72) / 0.28;
    return topRx * (0.86 - 0.34 * s * s);
  }

  return function(frame = 0) {
    ink.fill("");
    data.fill(0);
    const t = frame % 72;

    // 1. Right-side porcelain loop handle (3D thick rounded D-ring)
    for (let a = -Math.PI * 0.48; a <= Math.PI * 0.48; a += 0.03) {
      const hx = cx + topRx - 3.0 + Math.cos(a) * 14.5;
      const hy = 49.5 + Math.sin(a) * 10.2;
      const tr = 3.2;
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > tr) continue;
          const x = hx + dx, y = hy + dy;
          if (dy < -1.1 && Math.sin(a) < 0.35) dot("W", x, y);
          else if (dx < 0 && Math.sin(a) > 0.2) dot("C", x, y);
          else if (dy > 1.4 || Math.sin(a) > 0.55) dot("B", x, y);
          else if (dx > 1.2) dot("A", x, y);
          else dot("C", x, y);
        }
      }
    }

    // 2. Cup base foot ring (no saucer)
    const footRx = 11.8, footRy = footRx * asp;
    for (let y = baseY + 3; y >= baseY - 2; y--) {
      oval(y >= baseY + 2 ? "B" : y >= baseY ? "S" : "A", cx, y, footRx, footRy);
    }
    // Front foot highlight
    for (let x = Math.ceil(cx - footRx); x <= Math.floor(cx + footRx); x++) {
      const u = (x - cx) / footRx;
      if (Math.abs(u) > 0.92) continue;
      const fy = baseY + Math.sqrt(Math.max(0, 1 - u * u)) * footRy + 0.5;
      dot(u < 0.1 ? "C" : "S", x, fy);
    }

    // 3. Porcelain outer bowl body (smooth curved hemisphere tapering to foot)
    for (let y = rimY; y <= baseY; y++) {
      const r = cupRx(y);
      const ry = r * asp;
      const q = (y - rimY) / (baseY - rimY);
      for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) {
        const u = (x - cx) / r;
        const botArc = y + Math.sqrt(Math.max(0, 1 - u * u)) * ry * 0.2;
        if (q > 0.85 && botArc > baseY + 2.5) continue;
        let c = "C";
        if (q > 0.80) c = u < -0.25 ? "A" : u < 0.35 ? "S" : "B";
        else if (u < -0.58) c = q < 0.5 ? "W" : "C";
        else if (u < -0.18) c = q < 0.55 ? "W" : "A";
        else if (u < 0.35) c = q < 0.6 ? "C" : "A";
        else if (u < 0.72) c = q < 0.5 ? "A" : "S";
        else c = q < 0.55 ? "S" : "B";
        dot(c, x, y);
      }
    }
    // Curved front porcelain sheen band
    for (let y = rimY + 6; y <= baseY - 4; y++) {
      const r = cupRx(y);
      const lx = cx - r * 0.48;
      if (y < baseY - 6) {
        dot("W", lx, y);
        dot("W", lx + 1, y);
      }
      dot("C", lx + 2, y);
    }
    // Subtle decorative lower-front rim arc on bottom curve
    for (let x = Math.ceil(cx - topRx * 0.82); x <= Math.floor(cx + topRx * 0.82); x++) {
      const u = (x - cx) / (topRx * 0.82);
      const y = rimY + 1 + Math.sqrt(Math.max(0, 1 - u * u)) * (topRx * asp);
      dot(u < -0.2 ? "W" : "C", x, y + 1);
    }

    // 4. Wide oval interior rim opening + recessed inner porcelain wall
    const rimRx = topRx, rimRy = topRx * asp;
    oval("W", cx, rimY, rimRx, rimRy);
    const inRx = rimRx - 2.3, inRy = inRx * asp;
    for (let y = Math.floor(rimY - inRy); y <= Math.ceil(rimY + inRy); y++) {
      for (let x = Math.ceil(cx - inRx); x <= Math.floor(cx + inRx); x++) {
        const u = (x - cx) / inRx, v = (y - rimY) / inRy;
        if (u * u + v * v <= 1) {
          dot(v < -0.45 ? (u < 0.1 ? "C" : "A") : "A", x, y);
        }
      }
    }

    // 5. Clear reddish-brown tea surface ellipse with shimmering ripples
    const teaY = rimY + 2.4, teaRx = inRx - 0.3, teaRy = inRy - 1.3;
    const rippleShift = Math.sin((t / 72) * Math.PI * 4);
    for (let y = Math.floor(teaY - teaRy); y <= Math.ceil(teaY + teaRy); y++) {
      for (let x = Math.ceil(cx - teaRx); x <= Math.floor(cx + teaRx); x++) {
        const u = (x - cx) / teaRx, v = (y - teaY) / teaRy;
        const rr = u * u + v * v;
        if (rr > 1) continue;
        // Restrict inside cup mouth oval
        const mu = (x - cx) / inRx, mv = (y - rimY) / inRy;
        if (mu * mu + mv * mv > 1) continue;
        const d = Math.sqrt(rr);
        const wave = Math.sin(d * 11 - (t / 72) * Math.PI * 8);
        let c = "J";
        if (v < -0.45 || d > 0.85) c = "H";
        else if (u < -0.3 && v > -0.15) c = "O";
        else if (d < 0.42 && v > -0.2) c = "T";
        else if (v > 0.35 && u < 0.35) c = "O";
        if (wave > 0.72 && d > 0.2 && d < 0.78 && v > -0.25) c = d < 0.5 ? "I" : "T";
        dot(c, x, y);
      }
    }
    // Crisp bright tea surface reflection crescent (upper-left) & drifting ripple glints
    for (let i = -5; i <= 4; i++) {
      const rxp = cx - 9 + i + Math.round(rippleShift * 1.4);
      const ryp = teaY - 1 + Math.round(Math.sin(i * 0.4 + t * Math.PI / 18) * 0.7);
      if (Math.hypot((rxp - cx) / teaRx, (ryp - teaY) / teaRy) < 0.82) {
        dot(Math.abs(i) < 2 ? "F" : "I", rxp, ryp);
      }
    }
    for (let i = -4; i <= 4; i++) {
      const rxp = cx + 5 + i - Math.round(rippleShift * 1.2);
      const ryp = teaY + 3 + Math.round(Math.cos(i * 0.5 + t * Math.PI / 18) * 0.6);
      if (Math.hypot((rxp - cx) / teaRx, (ryp - teaY) / teaRy) < 0.82) {
        dot(i % 2 === 0 ? "I" : "T", rxp, ryp);
      }
    }

    // 6. Front rim crisp porcelain lip highlight
    for (let a = 0; a <= Math.PI * 2; a += 0.025) {
      const x = cx + Math.cos(a) * (rimRx - 0.6);
      const y = rimY + Math.sin(a) * (rimRy - 0.3);
      if (Math.sin(a) >= 0) {
        dot(Math.cos(a) < 0.25 ? "W" : "C", x, y);
        dot(Math.cos(a) < 0.15 ? "C" : "A", x, y + 1);
      } else {
        dot("W", x, y - 0.6);
      }
    }

    // 7. Two slender curling opaque steam wisps rising and softly breaking apart
    for (let s = 0; s < 2; s++) {
      const age = (t + s * 36) % 72;
      const baseX = cx - 7 + s * 13;
      const len = 18;
      for (let j = 0; j < len; j++) {
        const h = j + 2 + Math.floor((age % 36) * 0.45);
        if (h > 27) continue;
        // Fade by thinning and breaking into wisps near top (pure opaque pixels)
        if (h > 22 && (j + s) % 2 === 1) continue;
        if (h > 25 && j % 3 !== 0) continue;
        const sway = Math.sin(h * 0.36 - (t / 72) * Math.PI * 8 + s * 1.9) * (2.2 + h * 0.07);
        const sx = baseX + sway;
        const sy = rimY - 2 - h;
        if (sy < 8) continue;
        dot(h < 15 ? "n" : "q", sx, sy);
        if (h < 16) dot(h < 10 ? "W" : "n", sx + 1, sy);
      }
    }

    // 1px crisp dark outline
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return blacktea_iso;
}
]);
