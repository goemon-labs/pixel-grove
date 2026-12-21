window.pixelBatch("1251-iso",[
function(){
const crown_iso = (() => {
  // 王冠　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 79, ox = 8, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2b1626", W: "#fffeff", M: "#750c2a", E: "#b6112d", R: "#fc263a",
    P: "#ff7376", H: "#78311a", J: "#b44b15", O: "#db7510", T: "#ef9516",
    G: "#ffbd19", Y: "#ffeb67", F: "#fff8cd"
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
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    const tips=[[6,19],[17,10],[36,6],[48,13],[57,21]];
    // 奥の二山と内側、金の縁
    disk("M","J",31,40,21.7,10.7,6);
    poly("H",8,24,17,9,31,28,48,12,56,24,48,43,12,43);
    poly("E",10,25,17,13,31,30,48,15,53,24,47,42,14,42);
    poly("M",11,24,18,15,25,30,42,26,47,16,52,25,46,39,16,40);
    line("G",3,9,27,17,11,29,27,36,27,48,14,54,28);
    line("Y",1,10,26,17,12,27,26);
    line("O",2,39,29,48,15,52,25);
    // 手前の高い山を右に寄せ、帯を回し込む
    poly("H",5,20,22,33,36,6,46,34,58,21,52,49,36,56,11,48);
    poly("O",6,21,22,32,36,8,46,33,57,22,52,45,37,52,11,47);
    poly("G",6,19,20,33,25,32,36,9,42,29,46,36,55,25,51,43,36,48,12,42);
    poly("Y",7,23,18,34,24,35,31,26,35,14,34,29,27,39,12,39);
    poly("T",36,13,42,31,46,36,54,27,50,41,41,43,37,35);
    line("F",2,21,37,27,33,32,24);
    for(let i=-21;i<=21;i++){
      const y=38+Math.round(8.8*Math.sqrt(1-(i/21.8)**2));
      rect(i<7?"G":"T",31+i,y-6,1,8);
      rect(i<2?"Y":"O",31+i,y-2,1,2);
      rect("J",31+i,y,1,3);
      rect("H",31+i,y+3,1,8);
    }
    for(let k=7;k>=0;k--){
      arc(k===7?"J":k===6?"O":k===0?"Y":"G",2,31,40+k,21.3,9.95,0,Math.PI);
      arc(k>5?"H":"T",2,31,40+k,21.25,9.95,0,1.02);
    }
    line("F",2,13,46,19,49,27,50);
    line("Y",2,17,52,23,54,28,54);
    for(const [x,y] of tips){
      oval("H",x,y+1,4.95,4.85);
      ball("JOTGYY",x,y,4.55,4.6);
      line("F",1,x-2,y-1,x,y-3,x+1,y-3);
    }
    // 菱形の石留めとカット面
    rim("Y","H",37,34,47,45,37,59,26,49);
    rim("E","J",37,37,45,45,37,57,29,49);
    poly("M",29,49,37,51,44,46,37,56);
    poly("R",30,48,37,38,41,45,37,51);
    poly("P",31,48,37,40,37,46,34,49);
    line("W",1,34,46,36,43);
    [...tips,[48,47],[36,44]].forEach(([x,y],i)=>{
      const r=Math.round((i===6?6:3)*pulse(t-i*7,2,6,6,11));
      if(r)spark("F",x,y,r);
      if(r>=2)oval("W",x,y,r>3?2:1);
    });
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
return crown_iso;
},
function(){
const longbow_iso = (() => {
  // 木の弓　12fps・54コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", A: "#abc2df", j: "#49212b", H: "#703422",
    J: "#9c4926", O: "#c36b32", T: "#e99147", G: "#ffbf2f", Y: "#fff28a",
    I: "#ffc779", F: "#ffe6a9"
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
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    const pull=pulse(t,4,19,24,27),step=Math.round(5*pull);
    const recoil=t<26?0:Math.round(4*Math.cos((t-27)*1.7)*Math.max(0,(40-t)/13));
    const x=23-Math.round(16*pull)+recoil,tip=23-step;
    const half=Math.round(28*(1-step/54));
    const upper=31-half,lower=31+half;
    line("F",1,tip,upper,x,31,tip,lower);
    // 厚みを持つ反った木の両端。動かない握りの方へ絞る
    for(const s of [-1,1]){
      const y=31+s*half;
      const q=[tip-2,y,tip+11,y+s*1,46,33+s*23,50,33+s*7];
      curve("H",7,...q);
      curve("O",5,...q);
      curve("T",3,...q.map((v,i)=>i%2?v-1:v));
      curve("I",1,...q.map((v,i)=>i%2?v-2:v-1));
      line("D",5,tip-3,y,tip+3,y);
      line("A",1,tip-4,y-1,tip+1,y-1);
      line("H",2,tip+4,y-2,tip+4,y+2);
    }
    disk("O","j",50,24,6.45,3,17);
    for(let i=0;i<4;i++){
      const h=28+i*4;
      line("J",3,45,h,51,h-3,54,h-3);
      line("O",1,45,h,49,h-2);
      line("H",1,51,h-1,54,h-2);
    }
    for(const h of [22,40]){
      arc("H",4,50,h+1,5.5,2.6,0,Math.PI);
      arc("G",3,50,h,5.5,2.55,0,Math.PI);
      line("Y",1,44,h-1,47,h+1,52,h+2);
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
return longbow_iso;
},
function(){
const katana_iso = (() => {
  // 日本刀　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#6d91bb", A: "#90b9df",
    C: "#daefff", W: "#fffef9", H: "#78311a", O: "#db7510", G: "#ffbd19",
    Y: "#ffeb67", I: "#fff0a1"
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
    const flare=Math.round(3*pulse(t,30,34,35,41));
    // 棟、鎬、刃文を別の曲率で重ねる
    poly("S",17,38,33,30,44,23,54,14,60,6,60,12,57,18,47,29,34,39,23,45);
    poly("A",18,38,34,30,45,22,55,13,60,6,59,13,54,20,44,30,32,39,22,44);
    poly("C",20,41,35,32,48,22,60,6,58,15,51,23,40,33,24,44);
    line("W",1,22,43,29,39,30,38,34,36,39,32,43,30,45,27,49,24,55,18,58,13,60,7);
    line("B",1,17,38,33,30,44,23,54,14,60,6);
    if(t>4&&t<38){
      const k=38+Math.round((t-5)*.83);
      for(let y=6;y<=45;y++)for(let x=17;x<=60;x++){
        const d=x+Math.round(y*.5)-k;
        if(at(x,y)&&d>=0&&d<=2)dot(d===2?"C":"W",x,y);
      }
    }
    // 漆黒の柄巻き、金の柄頭と厚い円鍔
    tube("DDBB",6,51,4.7,21,41,4.7);
    for(let i=0;i<3;i++){
      const x=8+4*i,y=50-2.6*i;
      line("K",1,x-3,y-3,x+2,y+3);
      line("B",1,x-2,y-4,x+1,y-1);
      poly("I",x-1,y-1,x+1,y-1,x+2,y+1,x,y+1);
    }
    oval("H",5,52,4.4,4.6,.7);
    oval("G",5,51,3.9,3.4,.7);
    line("Y",2,3,48,7,51);
    oval("H",19,41,8.1,5.65,.68);
    oval("O",20,40,8.05,5.15,.68);
    oval("Y",21,39,7.9,4.95,.68);
    oval("G",21,39,6.55,4.2,.68);
    line("H",3,18,36,24,42);
    line("I",2,15,32,19,33,25,38);
    line("W",1,15,32,18,33);
    poly("O",18,36,22,34,27,39,24,42);
    line("Y",2,19,36,22,35,25,38);
    if(flare)spark("W",59,8,flare);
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
return katana_iso;
},
function(){
const slingshot_iso = (() => {
  // パチンコ　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 79, ox = 7, oy = 7;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", j: "#49212b", H: "#703422", J: "#9c4926", O: "#c36b32",
    T: "#e99147", G: "#ffbc21", Y: "#fff088", I: "#ffc779"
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
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    const pull=pulse(t,3,17,21,24);
    const rebound=t<23?0:-4*Math.cos((t-24)*1.22)*Math.max(0,(35-t)/11);
    const dy=Math.round(11*pull+rebound);
    // 左右の枝は奥と手前で高さを変える
    tube("jHJOTT",13,9,6.15,15,19,6.4,21,28,6.65,30,35,7.4,31,56,6.35);
    tube("jHJOTI",30,35,7.1,42,30,6.45,49,23,6.6,51,15,6.45);
    line("I",1,10,15,13,22,17,27);
    line("J",1,18,22,22,27,28,31);
    line("T",1,39,29,46,23,47,20);
    // 革の巻き目
    disk("H","j",31,37,8.45,4.15,18);
    for(let j=0;j<4;j++){
      const h=42+j*4;
      line("H",4,25,h-2,30,h,37,h-3);
      line("J",2,25,h-3,29,h-1,33,h-2);
      line("O",1,25,h-3,28,h-2);
    }
    arc("O",1,31,56,6,3.6,1.1,2.7);
    for(const [x,y] of [[13,8],[51,14]]){
      disk("T","H",x,y-1,6.85,3.65,7);
      oval("I",x-1,y-2,4.55,2.3);
      oval("T",x,y-2,3.2,1.4);
    }
    for(const [c,w] of [["K",6],["O",4],["Y",2]]){
      line(c,w,17,10,28,14+dy);
      line(c,w,47,16,36,16+dy);
    }
    for(const [x,y] of [[13,8],[51,14]]){
      for(let h=4;h>=0;h-=4){
        disk("G","H",x,y+h,7.45,3.65,4);
        arc("O",2,x,y+h+1,6.9,3.4,0,3.15);
        arc("Y",2,x,y+h,6.9,3.4,1.45,3);
      }
      oval("H",x,y-1,6,2.9);
      oval("T",x,y-2,5.25,2.8);
      oval("I",x-1,y-3,3.6,1.4);
      line("O",1,x-2,y-2,x+2,y-2);
    }
    const y=14+dy;
    rim("H","j",25,y-4,38,y-1,38,y+6,33,y+7,26,y+5);
    poly("J",26,y-3,37,y-1,34,y+4,28,y+3);
    line("I",1,26,y-3,33,y-2);
    line("O",1,28,y+2,33,y+3);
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
return slingshot_iso;
},
function(){
const anvil_iso = (() => {
  // 金床　12fps・50コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 10, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#302939", B: "#474563", S: "#666c8e", A: "#979fcb",
    C: "#c3daef", W: "#fffef9"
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
    const h=Math.round(2*(pulse(t,5,7,7,10)+pulse(t,12,14,14,17)));
    // 方形の台座とくびれた胴
    block("S","B","D",18,30,25,17,8,"D");
    line("A",1,3,39,25,50,40,42);
    panel("",8,46,10,8,.5);
    panel("",30,53,8,8,-.5);
    poly("D",8,46,13,48,8,51);
    poly("B",35,51,38,49,38,53);
    poly("D",8,46,17,50,17,52,12,49);
    panel("D",30,53,8,2,-.5);
    poly("B",3,38,11,32,13,26,9,18,32,29,29,36,28,43,25,50);
    poly("D",25,50,27,40,26,34,37,25,36,35,42,42);
    poly("S",5,38,13,32,15,26,19,29,17,36,13,40,10,41);
    line("A",1,5,38,10,36,14,32);
    line("B",2,33,32,32,38,35,43);
    line("D",2,14,22,26,31,35,26);
    // 打面と右手前の角
    function part(c,...p){
      poly(c,...p.map((v,i)=>i%2?v+h:v));
    }
    part("D",26,20,42,13,62,33,57,35,45,35,33,31);
    part("S",32,22,41,16,62,33,48,32,39,29);
    part("A",36,20,41,16,60,32,47,28);
    part("C",38,20,42,18,56,29,47,26);
    block("A","B","D",17,3+h,27,17,12,"D");
    part("C",17,3,33,11,16,19,0,11);
    part("S",38,13,44,16,27,25,20,22);
    part("B",29,24,42,18,58,32,49,34,33,31);
    part("A",30,24,42,18,61,33,46,31);
    part("C",31,24,36,22,54,31,46,30);
    line("W",1,1,11+h,17,3+h,21,5+h);
    line("A",1,1,13+h,25,25+h);
    line("S",2,4,15+h,4,21+h,16,27+h);
    part("D",12,10,16,8,20,10,16,12);
    line("A",1,14,12+h,16,13+h,20,11+h);
    if(t>=9&&t<39){
      const center=5+Math.round((t-9)*2.5);
      for(let y=3;y<=34;y++)for(let x=0;x<=62;x++){
        const c=at(x,y+h),d=x+Math.round(y*.5)-center;
        if(d>=0&&d<=2&&c&&"ASC".includes(c)&&(y<=13+x*.5||x>40))dot(d===2?"C":"W",x,y+h);
      }
    }
  }
  return function(frame = 0) {
    const t = frame % 50;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/50);
    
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
return anvil_iso;
},
function(){
const horseshoe_iso = (() => {
  // 蹄鉄　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 10, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2", A: "#abc2df",
    C: "#daefff", W: "#fffef9"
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
  function oval(c,x,y,rx,ry=rx,slope=0) {
    for(let i=Math.ceil(x-rx);i<=x+rx;i++){
      const h=ry*Math.sqrt(Math.max(0,1-((i-x)/rx)**2)),v=y+(i-x)*slope;
      for(let j=Math.ceil(v-h);j<=v+h;j++) dot(c,i,j);
    }
  }
  function draw(t,a) {
    const s=Math.round(3*Math.sin(a));
    function points(z,...xy){
      const result=[];
      for(let i=0;i<xy.length;i+=2){
        const x=xy[i],y=xy[i+1];
        result.push(x+z*.35-s*(y-32)*.04,y+z+(x-30)*(.09+.038*s));
      }
      return result;
    }
    // Ｕ字の外周から内周を通る一筆の面
    const shape=[10,6,25,6,25,14,21,15,16,26,16,34,19,41,24,45,30,46,36,45,41,41,44,34,44,26,39,15,35,14,35,6,50,6,55,18,58,29,57,39,52,49,46,54,38,57,30,58,22,57,14,54,8,48,4,40,3,29,5,19];
    for(let i=5;i>=0;i--)poly(i>3?"D":i>1?"B":i?"S":"A",...points(i,...shape));
    line("S",3,...points(0,20,14,14,26,14,35,17,42,23,47,30,48,37,47,42,43,46,35,46,26,40,12));
    line("C",2,...points(0,11,8,6,23,5,33,7,42,12,49,20,54,30,56,39,55,47,51,54,41));
    line("W",1,...points(0,7,25,6,33,8,42,13,49,19,53));
    for(const x of [10,35]){
      poly("C",...points(0,x,6,x+15,6,x+15,12,x,12));
      line("W",1,...points(0,x+1,6,x+14,6));
      line("S",1,...points(0,x,13,x+15,13));
    }
    for(const side of [-1,1]){
      for(const [d,h] of [[17.7,19],[20.4,29],[19.1,39],[13.7,47],[4.85,51.8]]){
        const [x,y]=points(0,30+d*side,h);
        oval("C",x,y+1,2.85,2.6,.14);
        oval("B",x,y,2.5,2.35,.14);
        oval("D",x,y-.4,1.65,1.6,.14);
      }
    }
    if(t>4&&t<43)for(let y=0;y<=65;y++)for(let x=-1;x<65;x++){
      const d=x+Math.round(y/2)-2*(t-4);
      if(d>=0&&d<=2&&at(x,y)&&at(x,y)!=="D")dot(d===2?"C":"W",x,y);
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
return horseshoe_iso;
},
function(){
const sack_iso = (() => {
  // 麻袋　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 78, ox = 8, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", j: "#49212b", H: "#703422", J: "#995127", O: "#c47b3c",
    T: "#eba461", I: "#fbd78f"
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
    const squash=pulse(t,4,15,17,27)-.4*pulse(t,26,31,33,39);
    const lag=pulse(t,8,18,19,29)-.5*pulse(t,28,35,36,44);
    function body(...p){
      return p.map((v,i)=>i%2?v+(57-v)*squash*.07:v+(v-31)*squash*.07);
    }
    // 底の角を張らせ、中央の量感を丸くする
    poly("H",...body(8,41,5,52,11,54,20,54,30,58,42,57,48,55,57,55,54,45,48,33,44,23,32,14,20,21));
    poly("J",...body(11,45,7,51,19,51,31,55,43,53,54,53,49,43,41,32,22,32));
    const y=38+1.4*squash;
    ball("HJJOTTTI",31,y,24.45+1.6*squash,19.7-1.35*squash);
    poly("O",...body(8,32,19,20,22,14,37,13,47,23,54,34,41,40,19,42));
    poly("T",...body(10,34,21,19,25,17,31,17,40,23,48,36,43,46,32,51,22,50,12,43));
    poly("I",...body(9,36,14,27,21,21,24,21,20,30,14,37,12,41));
    poly("I",...body(28,20,31,19,39,26,40,30,36,27));
    poly("J",...body(34,19,42,20,50,28,53,34,47,29));
    line("O",2,...body(26,18,24,24,21,27));
    line("O",2,...body(15,41,18,45,22,46));
    line("I",1,...body(24,49,29,50,35,49));
    // 口の布とひもの端は胴より少し遅れる
    function neck(...p){
      return p.map((v,i)=>i%2?v+Math.round(3*lag):v+lag*(14-p[i+1])/6);
    }
    rim("O","H",...neck(23,15,14,6,18,2,27,5,31,1,37,4,47,2,48,6,39,15));
    poly("T",...neck(17,5,19,3,25,6,28,14,24,14));
    poly("I",...neck(28,5,32,3,36,5,34,13,30,13));
    poly("J",...neck(36,14,38,5,44,4,40,7,39,12));
    poly("H",...neck(24,5,27,5,30,14,27,12));
    line("j",6,...neck(22,14,30,16,39,15,44,20,48,20));
    line("H",2,...neck(21,11,31,13,39,12));
    line("T",3,...neck(22,13,30,15,39,14,43,18,48,19));
    line("J",2,...neck(22,16,31,18,39,16,42,21));
    line("I",1,...neck(23,12,29,14,33,14));
    oval("H",...neck(38,15),4.75,4.25);
    ball("HJOTI",...neck(38,15),4.25,3.65);
    line("I",1,...neck(36,14,39,13));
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
return sack_iso;
},
function(){
const bandageroll_iso = (() => {
  // 包帯　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 10, oy = 6;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#655e78", S: "#9e91a6", A: "#c5bfd3",
    C: "#e5e5f2", W: "#fffef8"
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
    const wind=pulse(t,3,21,27,48),dx=Math.round(wind*2);
    const x=17-dx;
    // 斜めに寝た円筒の巻き
    for(let i=20;i>=0;i--){
      const u=x+i,y=33-i*.5;
      oval(i>18?"S":"A",u,y,14.75,18.5,.21);
      if(i<=18)oval("C",u,y-2,14,16.5,.21);
    }
    poly("W",x-1,14,x+18,5,x+31,14,x+11,24);
    poly("A",x+14,31,x+34,21,x+32,35,x+14,44);
    line("C",2,x+6,18,x+22,10);
    oval("A",x,33,15.35,19.25,.22);
    oval("W",x,33,14.55,18.45,.22);
    arc("C",1,x,33,12,15.3,.35,6,.22);
    arc("A",1,x,34,9.1,12.35,2.15,7.6,.22);
    oval("S",x,34,6.55,8.75,.22);
    oval("B",x+1,33,5.5,7.6,.22);
    oval("D",x+2,32,4.2,6.3,.21);
    oval("",x+3,31,2.7,4.4,.22);
    const b=2.1-2.5*wind;
    line("S",1,x+8*Math.cos(b),33+10*Math.sin(b),x+12*Math.cos(b),33+15*Math.sin(b));
    // 布端は右へ伸び、巻きと反対側だけが浮き上がる
    const width=22+2*dx;
    function edge(i){
      const u=i/width,v=Math.round(u*(1+Math.sin(t*Math.PI/14-4*u))*1.65);
      return [x+i,50+.5*i-2*Math.sin(u*Math.PI)-v];
    }
    for(let j=3;j>=0;j--){
      for(let i=0;i<width;i++){
        const [X,Y]=edge(i),[U,V]=edge(i+1);
        const c=j===3?"B":j===2?"S":j?"A":i>width-4?"C":"W";
        poly(c,X,Y+j,U,V+j,U+20,V-10+j,X+20,Y-10+j);
      }
    }
    const [end,h]=edge(width);
    line("A",1,end,h,end+20,h-10);
    line("C",1,x,50,x+20,40);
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
return bandageroll_iso;
},
function(){
const glassbottle_iso = (() => {
  // ガラス瓶　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", C: "#c0fce7", W: "#fffef9", Q: "#174953", Z: "#29817b",
    X: "#65c3ab", z: "#afffe0", x: "#b8ffe36e"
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
    const y=t-4;
    // 空洞を透かして底の厚さを見せる
    disk("X","Q",31,51,17.4,8.65,3);
    oval("Z",31,51,16.65,8.1);
    oval("z",31,51,14.9,6.75);
    oval("x",31,51,13.8,5.85);
    arc("W",1,31,51,15.6,7.65,1.65,2.7);
    poly("x",24,8,38,8,38,20,47,27,48,51,43,55,26,56,15,51,15,29,24,20);
    line("Q",2,14,52,14,29,17,25,24,20,24,9);
    line("Z",3,16,52,16,29,18,26,25,20,25,9);
    line("Q",2,47,53,48,50,48,29,46,25,39,20,39,8);
    line("X",3,46,51,46,30,44,26,37,21,37,8);
    line("z",2,18,50,18,30,20,26,27,21,27,9);
    line("C",3,21,45,21,31,23,27,28,22,28,12);
    line("W",1,20,39,20,30,22,27);
    line("C",1,44,49,44,31,42,27,35,21,35,10);
    line("z",2,40,46,40,35);
    arc("X",1,31,52,13.5,5.7,3.55,5.95);
    arc("z",2,31,52,11.85,4.45,3.55,5.8);
    line("C",1,25,48,32,47,38,48);
    arc("Z",2,31,51,16.35,8.2,.2,1.62);
    arc("z",1,31,53,15.8,7.34,.7,2.7);
    // 厚口のリムと内壁
    disk("X","Q",31,6,10.85,5.4,4);
    disk("C","Z",31,5,10.55,4.95,3);
    arc("X",2,31,7,10.35,4.95,1.15,3);
    oval("W",30,5,9.35,4.25);
    oval("Q",31,5,7.4,3.25);
    oval("Z",31,6,6.6,2.25);
    line("z",1,28,7,34,7);
    if(y>=0&&y<=48){
      const x=y<8?22:y<17?26:y<27?26-Math.round(.8*(y-17)):y<42?18:18+y-42;
      const v=4+Math.round(y*1.08);
      rect("W",x,v,4,1);
      rect("W",x,v+1,3,1);
      if(y>25&&y<42)rect("z",40,v-2,2,1);
    }
    const r=Math.round(3*pulse(t,47,52,53,58));
    if(r)spark("W",28,56,r);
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
return glassbottle_iso;
},
function(){
const coal_iso = (() => {
  // 石炭　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191425", D: "#292337", B: "#3f3b54", S: "#585678", A: "#7c8eac",
    C: "#b4cbe2"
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
    poly("D",2,28,9,16,19,13,26,4,38,5,53,11,57,20,55,27,62,33,60,45,48,53,25,58,12,54,5,44);
    // 左上の大きな割り面
    poly("B",2,28,9,16,22,13,35,20,30,31,14,40,5,36);
    poly("S",3,28,10,16,22,14,28,17,16,20,10,27);
    poly("B",22,13,26,4,41,7,53,11,57,20,46,25,35,20);
    poly("S",23,12,27,5,38,6,50,10,42,14,32,9);
    poly("D",34,11,41,13,44,17,48,17,45,21,41,19,39,15);
    line("K",1,24,13,30,16,34,15,38,19,43,19);
    // 奥の塊から手前に小さく張り出した欠け
    poly("K",28,34,35,21,44,25,56,19,55,28,50,34,33,44,18,45);
    poly("B",28,34,43,27,54,26,61,33,45,40,36,40);
    poly("S",30,34,45,28,51,29,42,31,39,34,34,35);
    poly("D",39,35,51,31,58,33,48,36);
    poly("K",37,41,47,39,62,33,59,46,47,51,27,56);
    poly("B",44,43,52,40,58,36,55,42,50,44,40,48);
    poly("D",39,49,48,44,51,44,46,49);
    poly("B",7,42,12,38,22,42,31,39,32,45,24,52,14,51);
    poly("D",13,40,20,36,25,38,32,35,29,41,21,44);
    poly("D",6,31,15,25,11,33,13,36,8,39);
    line("D",2,17,23,22,26,23,31,28,34);
    line("K",1,16,53,23,47,26,47,36,39);
    line("S",1,11,44,17,47,23,46);
    line("B",1,29,53,34,49,38,48);
    line("S",1,32,19,38,22,44,24,54,19);
    line("B",1,25,55,30,52,37,51);
    line("S",1,45,40,59,33);
    function cut(lag,face,edge){
      const amount=pulse(t-lag,2,8,10,19);
      if(amount<=.28)return;
      poly(amount<.8?"S":"A",...face);
      line(amount<.8?(lag?"S":"A"):(lag?"A":"C"),1,...edge);
    }
    cut(0,[5,27,11,17,19,15,13,20,10,26],[8,22,11,17,17,16]);
    cut(11,[25,11,28,5,38,6,48,11,37,9,31,8],[27,8,29,6,35,6]);
    cut(26,[35,34,45,29,51,29,54,30,46,30,42,33],[41,31,46,29]);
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
return coal_iso;
}
]);
