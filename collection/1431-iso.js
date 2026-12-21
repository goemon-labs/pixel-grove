window.pixelBatch("1431-iso",[
function(){
const lipstick_iso = (() => {
  // 口紅　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2b1626", D: "#35314b", B: "#515778", S: "#778bb2", A: "#abc2df",
    W: "#fffeff", M: "#8f1132", E: "#c61736", R: "#f52e45", P: "#ff7182",
    H: "#78311a", J: "#b44b15", O: "#db7510", G: "#ffbd19", Y: "#ffeb67",
    I: "#ffb7a8", F: "#fff8cd"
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
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    const up=pulse(t,6,21,29,46),lift=Math.round(5*up);
    // 黒い台座と繰り出しリング
    disk("B","K",32,39,17.85,7.95,15);
    disk("S","D",32,38,17.75,7.25,14);
    rect("B",17,41,6,12);
    rect("S",19,42,2,9);
    arc("B",2,32,53,16,6,.42,2.45);
    for(let x=16+Math.round(12*up)%4;x<49;x+=4){
      const y=43+Math.round(6.35*Math.sqrt(1-((x-32)/17)**2));
      rect("K",x,y,1,8);
      rect(x<26?"A":"B",x+1,y,1,7);
    }
    arc("K",2,32,41,17.5,7.35,0,Math.PI);
    arc("G",1,32,40,17.7,7.3,0,Math.PI);
    disk("Y","J",32,34,17.45,7.6,3);
    arc("G",2,32,35,17,7,.71,3.1);
    arc("F",2,32,35,17,7,1.81,2.59);
    // 金のスリーブと斜めに切った芯
    disk("G","H",32,23,13.45,5.75,11);
    disk("Y","O",31,23,12.05,5.6,10);
    disk("F","G",30,23,9.55,5.3,10);
    rect("Y",22,24,5,12);
    rect("W",23,25,2,11);
    rect("I",36,27,2,9);
    oval("Y",32,23,13.35,5.65);
    oval("J",32,23,11,4.5);
    for(let x=-10;x<=10;x++){
      const q=Math.sqrt(1-(x/10.5)**2);
      const y=Math.round(15-lift-x*.68-5*q);
      const c=x>7?"M":x>2?"E":x< -6?"P":"R";
      rect(c,32+x,y,1,24+Math.round(q*3.3)-y);
    }
    oval("M",32,16-lift,10.3,5.95,-.68);
    oval("P",32,14.6-lift,10.35,5.9,-.68);
    oval("I",30,15-lift,6.4,3.35,-.68);
    line("W",2,25,18-lift,32,13-lift);
    arc("Y",1,32,23,12,5,.28,2.9);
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
return lipstick_iso;
},
function(){
const nailpolish_iso = (() => {
  // マニキュア　12fps・52コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#23182f", D: "#35314b", B: "#5a5886", S: "#8189b7", A: "#afbde0",
    C: "#d8e3ff", W: "#fffffa", M: "#7d124b", m: "#9e0f57", r: "#d9156b",
    p: "#ff66a2", u: "#ffbcdb"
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
  function rim(c,edge,...p) {
    poly(c,...p);
    line(edge,1,...p,p[0],p[1]);
  }
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    const lift=Math.round(4*pulse(t,8,19,24,34)),sway=pulse(t,24,33,36,47);
    const bottle=[6,39,11,31,29,23,46,24,55,29,58,36,57,49,52,54,31,62,13,57,7,51];
    rim("B","B",...bottle);
    poly("S",7,37,17,29,35,21,50,26,56,31,57,47,53,52,31,60,14,55,8,49);
    poly("A",8,37,12,32,34,22,52,28,54,34,54,48,49,52,31,58,15,53,9,48);
    poly("C",9,36,14,31,33,22,50,27,54,32,30,43);
    poly("W",12,35,15,31,31,24,41,24,22,36);
    disk("C","S",32,23,12.75,5.75,6);
    disk("C","A",31,23,10.2,4.8,6);
    rect("D",28,19-lift,8,29);
    rect("S",29,19-lift,3,26);
    rect("m",31,31,4,13);
    // マニキュアの液面が筆を囲んで揺れる
    for(let x=11;x<=53;x++){
      const dx=x-31,y=38-.18*dx+Math.round(1.75*sway*Math.sin(.31*x+t*.55));
      const h=Math.max(0,8-Math.abs(dx-2)*.36);
      const bottom=Math.round(56-Math.abs(dx)*.41-Math.max(0,Math.abs(dx)-16)*.71);
      for(let j=Math.round(y-h);j<=bottom;j++){
        let c=j>bottom-2?"M":x<29?"p":x>45?"m":"r";
        if(j<=y+h)c=j>y+h-1?"r":x>=29&&x<=34&&j<=y?(j<34?x===30?"A":"B":"m"):x<31?"u":"p";
        dot(c,x,j);
      }
    }
    line("C",2,11,35,11,46,15,50);
    line("W",2,17,33,21,31);
    line("W",2,17,37,17,47,20,49);
    line("C",1,51,32,51,45,49,48);
    line("W",1,27,56,31,57,39,54);
    line("W",1,49,29,52,31);
    line("u",2,43,49,47,47);
    // 光沢のあるふた
    const y=9-lift;
    disk("S","D",32,y,13.9,5.95,19);
    rect("B",21,y+1,6,19);
    rect("S",23,y+3,2,18);
    rect("B",40,y+1,3,19);
    arc("B",1,32,y+18,13.6,5.85,.24,3.1);
    oval("B",32,y,13.55,5.85);
    oval("D",32,y+1,11.45,4.35);
    arc("A",1,32,y,12,5.15,3.15,5.02);
    line("C",1,23,y+5,23,y+16);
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
return nailpolish_iso;
},
function(){
const perfume_iso = (() => {
  // 香水　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2b1626", B: "#5a5886", A: "#afbde0", C: "#d8e3ff", W: "#fffeff",
    H: "#78311a", J: "#b44b15", O: "#db7510", G: "#ffbd19", Y: "#ffeb67",
    I: "#fff0a1", F: "#fff8cd", g: "#6b389e", h: "#9b60ea", i: "#c29aff",
    u: "#ded0ff"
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
    const press=pulse(t,5,9,14,21),y=5+Math.round(3*press);
    // 金色の押しボタンと右の噴射口
    disk("Y","J",27,10,6.9,3.25,10);
    disk("I","H",27,y,9.65,4.55,7);
    rect("G",19,y,12,8);
    rect("Y",21,y+2,3,6);
    oval("Y",27,y,9.65,4.45);
    arc("F",2,27,y,9,4,3,4.68);
    block("I","O","J",34,y+2,5,4,5,"G");
    oval("B",37,y+7,2.35,2.05,-.29);
    oval("K",38,y+7,1.36,1.4);
    // ひし形のカットを施した厚いガラス
    poly("B",1,36,7,29,19,23,33,20,49,26,55,33,55,47,47,56,28,62,14,59,4,53);
    poly("u",1,36,9,27,22,21,34,20,49,26,55,33,52,43,37,51,17,53);
    poly("i",2,37,15,42,20,58,8,53);
    poly("g",3,42,18,49,27,59,15,57,6,52);
    poly("h",20,48,50,37,54,44,47,55,28,60,21,57);
    poly("i",25,46,51,34,50,47,42,54,28,58);
    poly("C",2,35,19,26,29,25,17,42);
    poly("W",6,33,19,26,14,35,11,39);
    poly("C",17,42,29,25,42,26,54,33,39,37);
    poly("i",18,43,26,34,40,28,48,36,41,48,28,55);
    poly("u",23,42,29,35,39,31,44,38,37,46,29,50);
    poly("W",21,42,26,34,35,31,28,36);
    poly("h",43,46,49,36,53,42,48,49);
    line("C",1,9,47,17,53,23,54);
    line("W",2,25,40,29,36);
    line("u",2,26,57,32,57,44,52);
    line("C",2,46,29,52,33,50,36);
    disk("Y","H",27,20,12.55,5.45,4);
    disk("G","O",27,18,10.85,5,4);
    disk("Y","J",27,17,8.25,3.35,3);
    arc("F",2,27,20,11,5,1.33,2.89);
    line("W",2,19,19,22,21);
    // 噴射口から広がる短い霧。細かな粒だけが残って消える
    for(let i=0;i<9;i++){
      const age=t-9-i%4;
      if(age<0||age>9)continue;
      const x=42+Math.round(age*(1.53+(i%3)*.37));
      const h=15+Math.round((i-4)*(age+2)*.22+age*.32);
      const r=age<6&&i%2===0?1:0;
      if(r)rect(age<4?"h":"i",x,h,2,age<4?2:1);
      else dot(age<7?"g":"h",x,h);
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
        const color = x===size ? "" : ink[i] || (x-ox>=41 && y-oy<18+(x-ox-40)*.54) ? ink[i] :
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
return perfume_iso;
},
function(){
const hairbrush_iso = (() => {
  // ヘアブラシ　12fps・52コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", D: "#56425c", B: "#725366", S: "#d3aea6", j: "#49212b",
    H: "#703422", J: "#9c4926", O: "#c36b32", T: "#e99147", I: "#ffc779",
    F: "#ffe6a9"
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
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    // 丸く削った柄と木の縁
    tube("jHJOTIF",8,54,7,24,40,5.35,36,31,8.5);
    line("F",2,5,51,18,40);
    line("I",1,7,55,12,51);
    disk("O","j",42,25,20.2,14.9,6,-.49);
    disk("T","J",42,24,20.2,14.8,4,-.49);
    arc("O",1,42,28,19,14,.1,2.21,-.49);
    arc("F",2,42,24,19,14.6,2.8,4.48,-.49);
    oval("H",42,24,17.7,12.55,-.49);
    ball("jHHJJO",42,22,17.5,12.45,-.49);
    arc("J",2,42,23,16.8,12.65,.45,2.53,-.49);
    // 先端の丸いピンを奥から順に並べる
    for(let j=0;j<4;j++){
      const n=j===0||j===3?3:4;
      for(let i=0;i<n;i++){
        const u=7.4*((n-1)*.5-i),v=5.7*(j-1.5);
        const x=42+u+.54*v,y=23-u*.63+.82*v;
        const bend=pulse(t-2*i-j,3,13,16,25);
        const dx=x-5+Math.round(bend*3),dy=y-8-Math.round(bend);
        oval("H",x,y,2,1.35);
        line("K",2,x,y,dx,dy);
        line("D",1,x-1,y-1,dx-1,dy);
        oval("K",dx,dy,1.95,1.85);
        oval("B",dx-.4,dy-.6,1.25,1.08);
        dot("S",dx-1,dy-1);
      }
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
return hairbrush_iso;
},
function(){
const handbag_iso = (() => {
  // ハンドバッグ　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", W: "#fffefd", j: "#49212b", H: "#77232a", J: "#ae3726",
    O: "#d85632", T: "#e9884d", G: "#ffbf2f", Y: "#fff28a", I: "#ffc779",
    F: "#ffe6a9"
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
    const open=Math.round(5*pulse(t,17,25,32,41));
    function handle(x,y){
      curve("j",7,x,y,x-2,y-27,x+21,y-35,x+21,y-10);
      curve("J",5,x,y,x-2,y-27,x+21,y-35,x+21,y-10);
      curve("O",2,x-1,y,x-3,y-27,x+20,y-35,x+20,y-10);
      curve("T",1,x,y-7,x+1,y-18,x+7,y-22);
    }
    handle(16,30);
    // まちの折り込みと広い底
    poly("j",10,26,45,13,56,17,62,49,24,64,2,55);
    poly("H",11,25,46,12,56,17,60,47,24,61,4,54);
    poly("J",11,25,23,30,21,60,4,53);
    poly("j",12,28,19,32,16,53,10,51);
    poly("H",12,30,17,34,13,47,8,52);
    poly("O",21,32,55,18,60,46,24,60);
    poly("J",24,49,54,35,57,46,25,58);
    line("T",2,24,43,25,57,56,45);
    line("j",2,20,32,22,59);
    line("O",1,8,49,11,30);
    line("G",2,24,59,26,58);
    line("G",2,56,46,58,45);
    poly("J",11,25,45,12,56,17,22,31);
    line("T",1,11,25,45,12,53,16);
    line("j",2,15,26,47,14);
    handle(28,32);
    // かぶせと留め具
    poly("j",20,34,55,20,58,34,48,45,34,51,23,49);
    const h=45-open;
    poly("H",19,29,54,15,57,h-14,48,h-4,34,h+2,23,h+1);
    poly("O",19,29,54,15,56,h-16,46,h-6,34,h-1,23,h-1);
    line("T",2,21,30,52,17);
    line("I",1,23,31,35,26);
    line("J",2,22,32,24,h-3,34,h-2,47,h-7,55,h-15);
    panel("H",32,h-5,14,10,-.43);
    panel("G",33,h-5,12,8,-.43);
    panel("J",35,h-4,8,6,-.43);
    line("F",1,33,h-5,44,h-10);
    const c=h-4;
    if(t<10||t>48){
      line("Y",3,36,c+1,42,c-2);
      line("W",1,36,c,40,c-2);
    }else if(t<14||t>44){
      line("Y",3,37,c-3,41,c+1);
      dot("W",37,c-3);
    }else{
      line("G",4,39,c-4,39,c+3);
      line("W",1,38,c-4,38,c+1);
    }
    if(t===50||t===51)spark("W",42,h-6,2);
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
return handbag_iso;
},
function(){
const sweater_iso = (() => {
  // セーター　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 8, oy = 7;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2b1626", H: "#78311a", J: "#b44b15", O: "#cd6617", T: "#df841d",
    G: "#f2ac24", Y: "#ffdd5b"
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
    const pull=Math.round(1.65*(1-Math.cos(a))),sway=Math.round(2*Math.sin(a));
    // 奥の袖、胴、手前の袖をそれぞれ独立させる
    function sleeve(near){
      const d=near?1:-1,u=near?11:54,v=near?46:37,p=u+pull*d;
      const x=near?17:43,y=near?22:13;
      tube("HHJOTG",x,y,9.25,u+d*2,v-14,8.65,p,v,7.75);
      tube("JOTGGY",x-1,y,7.65,u-1+d*2,v-13,7.2,p-1,v-1,6.35);
      curve("O",2,p-4,v-10,p+1,v-6,p+6,v-8);
      line("Y",2,u-4+d*2,v-18,u-4,v-12);
      disk("H","H",p,v,6.9,3.35,7);
      disk("T","T",p,v,6.85,3.2,5);
      for(let i=-5;i<=5;i+=3){
        const h=v+Math.round(3*Math.sqrt(1-(i/7)**2));
        line("J",1,p+i,h,p+i,h+4);
        line("G",1,p+i+1,h,p+i+1,h+4);
      }
      arc("O",2,p,v,6.6,3,.3,3);
    }
    sleeve(false);
    const x=32+sway;
    disk("J","H",x,49,17.95,6.95,7,-.23);
    disk("O","T",x,49,17.7,6.9,5,-.23);
    for(let i=-15;i<=15;i+=3){
      const h=48+Math.round(6.9*Math.sqrt(1-(i/17)**2)-i*.23);
      line("J",1,x+i,h,x+i,h+6);
      line("G",1,x+i+1,h,x+i+1,h+5);
    }
    tube("HJOTGG",32,22,17.6,x,38,17.25);
    ball("HJOTGG",32,21,17.9,13.3,-.3);
    poly("O",22,25,46,18,x+16,43,x+10,50,x-8,53);
    poly("G",20,17,34,12,44,17,x+11,42,x+7,48,x-9,51,18,45);
    line("T",2,x-11,43,x-4,46,x+3,45);
    line("T",2,x+12,40,x+8,44);
    arc("J",2,x,48,17,6.5,.1,2.83,-.23);
    for(let i=0;i<3;i++)for(let j=0;j<3;j++){
      const u=27+i*7+sway*j*.27,v=25+7*j-2*i;
      dot("Y",u,v);dot("Y",u+2,v-1);dot("T",u+1,v+1);
    }
    sleeve(true);
    disk("G","J",31,10,11.45,6.7,5,-.21);
    arc("Y",2,31,12,11,6.55,.4,2.81,-.21);
    oval("H",31,9,8.95,4.65,-.21);
    oval("J",32,10,7.5,3.45,-.21);
    for(let i=-6;i<=7;i+=3)line("T",1,31+i,15-i*.21,31+i,17-i*.21);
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
return sweater_iso;
},
function(){
const rainboot_iso = (() => {
  // 長靴　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 10, oy = 7;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2b1626", D: "#35314b", B: "#515778", S: "#778bb2", A: "#abc2df",
    W: "#fffeff", H: "#78311a", O: "#db7510", T: "#ef9516", G: "#ffbd19",
    Y: "#ffeb67"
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
    const lift=pulse(t,4,15,19,30)+.48*pulse(t,30,34,35,40);
    const h=Math.round(lift*3.25),fold=Math.round(lift*2);
    const heel=42-h;
    // 沈み込む黒いゴム底と溝
    for(let z=6;z>=0;z--){
      const c=z>4?"D":z?"B":"S";
      poly(c,5,heel+z,23,heel-8+z,56,44+z,51,55+z,34,57+z);
      oval(c,18,heel+z,13.6,6.55);
      oval(c,44,50+z,15.7,7.9,.12);
    }
    for(const [x,y] of [[8,52-h],[16,55-h],[25,58-h*.6],[34,61],[43,62],[51,62]]){
      panel("D",x,y-2,6,4,x<35?.4:-.12);
      line("K",2,x,y-2,x,y+1);
    }
    tube("HOTGGY",19,heel-5,13.35,28,40-h*.37,12.9,44,44,13.85);
    ball("HOTGGY",44,45,15.34,11.65,.12);
    arc("Y",2,44,45,13.75,9.7,3.85,5.62,.12);
    line("W",2,47,36,51,38);
    // 筒の光と足首のしわ
    for(let j=0;j<=30;j++){
      const y=12-h+j,x=18-Math.round(fold*Math.max(0,1-Math.abs(j-20)/6));
      for(let i=-13;i<=13;i++){
        const c=i>10||i< -12?"O":i>7||i< -10?"T":i>=-9&&i<=-4?"Y":"G";
        const d=Math.round(5*Math.sqrt(1-(i/13)**2));
        dot(c,x+i,y+d);
        if(j===0)rect(c,x+i,y,1,d+1);
      }
    }
    poly("G",18,40-h,30,32-h,36,38,38,45,29,48-h,18,46-h);
    line("W",2,11,18-h,11,32-h);
    curve("T",2,16-fold,37-h,22-fold,34-h,30,34-h);
    line("Y",1,22,37-h,29,35-h);
    if(fold)line("O",1,20-fold,32-h,28,31-h);
    disk("D","D",18,12-h,15.55,6.95,5);
    arc("B",3,18,14-h,15,6.7,.35,2.88);
    oval("S",18,12-h,15.55,6.75);
    oval("D",18,12-h,12.3,5);
    oval("K",18,11-h,10.55,3.62);
    arc("A",1,18,12-h,14.4,6.22,2.79,4.9);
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
return rainboot_iso;
},
function(){
const hibiscus_iso = (() => {
  // ハイビスカス　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#29172d", M: "#861133", E: "#ca1033", R: "#fb2d3f", P: "#ff6767",
    J: "#c13b13", O: "#ca7026", G: "#ffbf2f", Y: "#fff28a", I: "#ffaaa0"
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
  function draw(t,a) {
    // 花弁の縁に波を付け、手前の反り返りに厚みを持たせる
    for(let i=0;i<5;i++){
      const theta=-1.94+i*Math.PI*.4;
      const spread=.97+Math.sin(a+i*.81)*.047;
      const p=(...pts)=>{
        const out=[];
        for(let j=0;j<pts.length;j+=2){
          const u=pts[j]*spread,v=pts[j+1]*spread;
          const x=u*Math.cos(theta)-v*Math.sin(theta),y=u*Math.sin(theta)+v*Math.cos(theta);
          out.push(Math.round(31+x*.91),Math.round(35+.86*y-.167*x-u*.12));
        }
        return out;
      };
      const edge=p(0,0,11,-9,18,-13,24,-13,28,-9,30,-8,31,-3,29,1,31,5,28,10,22,12,16,12,11,9,6,4);
      poly("M",...edge.map((n,j)=>j%2?n+3:n-1));
      rim("E","M",...edge);
      poly("R",...p(5,0,12,-6,21,-12,26,-9,30,-6,28,0,29,5,26,9,20,10,11,6));
      poly("P",...p(17,-9,23,-11,28,-8,29,-5,26,-1,24,-5,21,-4));
      poly("P",...p(25,1,29,3,27,8,23,9,21,7));
      line("I",1,...p(23,-9,26,-7,27,-5));
      line("M",2,...p(2,0,10,-3,15,-6));
      line("E",2,...p(3,0,11,0,18,3));
      line("P",1,...p(12,2,19,4));
    }
    oval("M",31,34,8.4,6.15,-.25);
    oval("E",33,33,5.55,4.45,-.25);
    const s=Math.sin(a+.45);
    const top=(x,y)=>[x+(34-y)*s*.12,y];
    tube("MERP",32,33,3.7,...top(48,15),2.65,...top(54,10),2.25);
    line("G",2,32,32,...top(49,14),...top(54,9));
    for(const [x,y] of [[53,5],[56,7],[57,11],[55,14]]){
      line("R",2,...top(52,11),...top(x,y));
      ball("MERP",...top(x,y),2.5,2.25);
    }
    for(const [x,y] of [[47,11],[50,8],[52,12],[45,15],[49,15],[53,16],[47,18]]){
      line("O",2,...top(49,14),...top(x,y));
      ball("JOGY",...top(x,y),2.25);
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
return hibiscus_iso;
},
function(){
const daisy_iso = (() => {
  // ヒナギク　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 11, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201b2a", B: "#5a5886", A: "#afbde0", C: "#d8e3ff", W: "#fffffa",
    H: "#733828", J: "#aa5128", O: "#ca7026", G: "#ffbf2f", Y: "#ffec74",
    I: "#ffdf9e", F: "#fff2ce", V: "#12482e", N: "#18733a", U: "#39ad32",
    L: "#91df38"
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
    const wind=Math.sin(a),s=Math.round(3*wind),x=30+s,y=25;
    const lag=Math.sin(a-.73);
    curve("V",7,29,60,20+wind,46,x,27);
    curve("U",4,29,59,19+wind,45,x,27);
    curve("L",1,27,57,20+wind,44,x-1,32);
    const u=54+Math.round(lag*3+wind*.65),h=40+Math.round(wind);
    poly("V",26,54,33,47,u,h,u-2,h+8,45,54,35,57,28,56);
    poly("N",27,54,36,47,u-1,h+1,u-3,h+8,43,53,34,55);
    poly("U",28,54,35,47,u-1,h+1,45,48,35,53);
    line("L",2,31,53,45,46,u-3,h+2);
    line("V",1,30,55,46,48);
    // 放射状の白い花弁を奥から二重に重ねる
    for(let row=0;row<2;row++)for(let j=0;j<7;j++){
      const b=(j*2+row)*Math.PI/7-.2;
      const loc=(r,w)=>{
        const d=r*Math.cos(b)-w*Math.sin(b);
        return [x+d,y+.91*(r*Math.sin(b)+w*Math.cos(b))-.21*d];
      };
      const r=row?18.9:19.8;
      tube("B",...loc(6,0),2.4,...loc(15,0),5.55,...loc(r,0),5.05);
      tube("ACCWW",...loc(7,-.45),2.2,...loc(15,-.34),4.73,...loc(r,-.25),4.15);
      line("W",2,...loc(13,-1),...loc(r,-1));
      line("A",1,...loc(8,0),...loc(12,.25));
    }
    oval("H",x+1,y+1,11.15,10.5,-.18);
    ball("HJOGGY",x+1,y,10.6,9.7,-.18);
    oval("F",x-3,y-3,3.55,2.25,-.39);
    for(const [i,j] of [[-5,3],[-2,5],[3,3],[6,1],[5,-3],[0,0]]){
      oval(j>1?"O":"G",x+i+1,y+j,1.4,1.25);
      dot("Y",x+i,y+j-1);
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
return daisy_iso;
},
function(){
const lily_iso = (() => {
  // ユリ　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 10, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271c31", S: "#8189b7", C: "#d8e3ff", W: "#fffffa", J: "#802f1a",
    O: "#ef7214", T: "#ffab1a", Y: "#f1fb80", I: "#ffdf55", V: "#413020",
    N: "#18733a", U: "#39ad32", L: "#91df38"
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
    const bloom=.5-.5*Math.cos(a),d=Math.round(bloom*2),s=Math.sin(a+.3);
    // 斜めに立ち上がる茎
    curve("V",6,6,60,15,49,18,40,27,33);
    curve("N",5,6,59,15,48,17,40,27,32);
    curve("L",2,5,58,14,48,16,40,26,32);
    // 奥の二枚と左の反り
    rim("C","S",23,38,17,22,11-d,13,4-d,10,12-d,5,23-d,6,29,13,30,27);
    poly("W",24,31,18,17,11-d,10,17-d,7,24-d,10,27,16);
    rim("C","S",24,34,28,18,34-d,10,45-d,8,51-d,4,50,13,44,23,33,30);
    poly("W",30,27,34,16,41,11,48-d,9,44,17);
    poly("L",24,34,29,19,31,25,40,16,33,31);
    rim("C","S",24,39,16,36,10-d,27,2-d,22,8-d,17,16,17,22,22,26,32);
    poly("W",23,33,13,24,6-d,21,12,18,18,19,22,24);
    line("Y",1,22,28,17,23);
    // 右の一枚
    rim("C","S",24,35,39,23,51+d,21,57+d,25,60+d,34,54+d,31,44,33,32,40);
    poly("W",29,34,42,24,52+d,23,57+d,29,52,28,40,30);
    line("L",2,22,36,34,28,44,26);
    for(const [x,y,lean] of [[30,7,0],[41,14,.9],[48,20,-.45],[22,15,.24]]){
      const u=x+Math.round(s*(33-y)*.09);
      curve("V",3,25,35,(u+25)/2,20,u,y);
      curve("L",1,25,35,(u+24)/2,20,u-1,y);
      oval("J",u,y,3.45,4.35,lean);
      ball("JOTI",u,y-.7,3,3.94,lean);
    }
    // 前に重なる二枚
    rim("C","S",19,39,29,30,42,29,51+d,33,54+d,42,53+d,49+d,47,42,35,40,26,42);
    poly("W",21,38,32,31,43,31,50+d,36,52+d,43,45,38,34,37);
    line("Y",2,23,37,32,33,38,33);
    rim("C","S",19,39,24,36,32,38,36,45,34,51+d,26,54+d,20,53+d,25,48,23,43);
    poly("W",21,39,25,37,30,39,33,45,31,49+d,25,52+d,28,47,26,42);
    line("L",2,20,39,24,38,27,39);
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
return lily_iso;
}
]);
