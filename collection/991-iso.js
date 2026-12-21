window.pixelBatch("991-iso",[
function(){
const play_iso = (() => {
  // 再生　12fps・36コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 9, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21192e", W: "#fffefd", Y: "#beff8c", V: "#0d482e", N: "#0c753b",
    U: "#17a442", L: "#74e85b", X: "#39c94c"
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
    const f=3.5*pulse(t,3,9,11,17)-1.3*pulse(t,14,18,19,25);
    const dx=Math.round(f),dy=Math.round(.5*f);
    function face(c,h,...p){poly(c,...p.map((v,i)=>v+(i%2?dy+h:dx)));}
    function edge(c,w,...p){line(c,w,...p.map((v,i)=>v+(i%2?dy:dx)));}
    const triangle=[13,6,16,3,21,3,24,5,55,33,57,36,57,40,54,43,10,50,6,50,2,47,2,42];
    for(let h=10;h>0;h--)face(h>7?"V":h>2?"N":"U",h,...triangle);
    face("V",0,2,45,6,47,7,59,3,56,2,53);
    face("U",0,8,51,19,49,19,54,9,56);
    face("U",0,51,42,55,40,55,48,51,50);
    face("U",0,...triangle);
    face("X",0,14,6,17,4,20,4,24,6,54,34,54,38,51,40,9,47,5,45,5,41);
    face("L",0,14,6,18,4,22,5,48,29,37,24,21,14,17,18,9,37,6,39);
    face("Y",0,14,8,18,5,22,6,32,15,21,12,16,15,12,24,10,24);
    face("W",0,15,9,18,7,21,7,24,10,19,10,15,14);
    edge("W",2,13,17,12,20);
    edge("L",2,25,42,43,39);
    edge("N",1,9,50,52,43,56,40);
    edge("Y",1,18,4,22,4,29,10);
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
return play_iso;
},
function(){
const pause_iso = (() => {
  // 一時停止　12fps・40コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", W: "#fffefd", a: "#143478", b: "#1959be", c: "#1f91f4",
    d: "#5dcaff", n: "#abefff"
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
    const d=Math.round(2*pulse(t,4,10,15,23));
    function bar(x,y) {
      const f=(c,...p)=>poly(c,...p.map((v,i)=>v+(i%2?y:x)));
      const e=(c,w,...p)=>line(c,w,...p.map((v,i)=>v+(i%2?y:x)));
      // 角の丸みに沿って上面から奥の小口へ色を落とす。
      f("a",0,10,3,5,11,1,15,1,24,6,26,10,26,40,24,43,15,48,11,48,2,43,0,39);
      f("b",15,12,24,8,25,10,25,39,23,42,15,46);
      f("c",16,13,25,9,25,18,20,22,16,35);
      f("n",1,7,3,5,11,1,15,1,24,6,24,8,16,13,12,13,2,8);
      f("d",6,6,14,2,23,6,23,8,16,12,10,10);
      f("b",0,8,3,6,14,11,17,14,17,43,15,46,12,46,2,41,0,38);
      f("c",1,8,4,6,13,10,16,13,16,40,14,43,11,43,2,39,1,36);
      f("d",1,9,4,6,13,10,14,12,8,16,5,23,4,35,2,33);
      f("n",2,10,4,7,11,10,5,14,3,22);
      e("W",2,3,13,3,9,6,6,12,3);
      e("W",1,4,16,4,18);
      e("d",1,4,38,12,42,14,41);
      e("b",1,17,14,17,42);
      e("d",1,15,15,15,21);
      e("n",1,17,12,23,9);
    }
    bar(4-d,2-Math.round(d/2));
    bar(35+d,15+Math.round(d/2));
  }
  return function(frame = 0) {
    const t = frame % 40;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/40);
    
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
return pause_iso;
},
function(){
const stop_iso = (() => {
  // 停止　12fps・44コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 12;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#29172d", W: "#fffffb", M: "#9b1136", E: "#cd1737", R: "#fa3745",
    P: "#ff7371", j: "#690f30", I: "#ffada0"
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
    const h=Math.round(4*(pulse(t,4,9,16,22)-.23*pulse(t,20,24,25,31)));
    const cap=[2,23,2,20,5,17,26,6,30,5,34,5,38,6,59,17,62,20,62,23,59,26,38,37,34,38,30,38,26,37,5,26];
    // 底面は動かさず、左右の側面の厚さだけを変える。
    for(let i=15;i>h;i--) {
      const c=i>12?"j":i>9?"M":i>7?"j":i>4?"E":"R";
      poly(c,...cap.map((v,j)=>j%2?v+i:v));
      const side=i>12?"j":i>9?"M":i>7?"j":i>4?"M":"E";
      poly(side,34,38+i,38,37+i,59,26+i,62,23+i,62,20+i,34,20+i);
    }
    function top(c,...p){poly(c,...p.map((v,i)=>i%2?v+h:v));}
    function shine(c,w,...p){line(c,w,...p.map((v,i)=>i%2?v+h:v));}
    top("E",...cap);
    top("R",3,21,5,18,27,7,31,6,34,6,38,7,59,18,61,21,59,24,37,35,33,36,30,36,26,35,5,24);
    top("P",3,20,6,17,26,7,31,5,35,5,39,7,57,16,58,18,40,12,34,12,22,15,11,21,9,25,5,24);
    top("I",5,21,7,18,27,8,31,7,36,7,44,11,34,9,28,11,11,19,8,23);
    shine("W",2,12,16,28,8,32,7);
    shine("W",1,7,20,9,18);
    shine("P",2,40,31,53,25);
    shine("R",1,28,36,34,36,37,35);
  }
  return function(frame = 0) {
    const t = frame % 44;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/44);
    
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
return stop_iso;
},
function(){
const next_iso = (() => {
  // 次へ　12fps・40コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 10, oy = 6;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", W: "#fffefd", a: "#143478", b: "#1959be", c: "#1f91f4",
    d: "#5dcaff", n: "#abefff"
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
    const shift=pulse(t,3,9,12,26),x=Math.round(4*shift),y=Math.round(2*shift);
    function facet(c,h,...p){poly(c,...p.map((v,i)=>v+(i%2?y+h:x)));}
    function gleam(c,w,...p){line(c,w,...p.map((v,i)=>v+(i%2?y:x)));}
    const v=[13,10,23,4,27,4,30,6,54,32,55,36,54,39,50,41,11,54,7,53,3,45,3,42,6,40,31,32,13,15];
    for(let h=9;h>0;h--)facet(h>6?"a":"b",h,...v);
    facet("a",0,13,11,33,30,32,36,27,37,13,24);
    facet("b",0,3,43,7,47,11,49,11,61,7,60,3,54);
    facet("c",0,10,51,21,48,21,55,10,59);
    facet("c",0,51,37,54,36,54,44,51,47);
    facet("b",0,...v);
    facet("c",0,14,11,23,5,27,5,29,6,53,32,53,36,51,38,12,51,9,51,4,44,5,41,33,32,14,14);
    facet("d",0,14,10,24,4,28,5,47,26,29,13,25,12,16,16,14,14);
    facet("d",0,5,41,34,31,37,34,35,36,12,44,8,49,4,44);
    facet("n",0,15,11,24,5,28,6,32,11,25,9,16,15);
    gleam("W",2,17,11,24,7,27,7);
    gleam("n",2,6,43,16,39,31,34);
    gleam("W",2,7,44,9,42,13,41);
    gleam("d",1,25,45,47,38,50,36,49,33);
    gleam("a",1,13,54,49,42);
  }
  return function(frame = 0) {
    const t = frame % 40;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/40);
    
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
return next_iso;
},
function(){
const mute_iso = (() => {
  // ミュート　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 10, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", W: "#fffefd", M: "#841331", E: "#cb152e", R: "#ff3946",
    P: "#ff8282", a: "#143478", b: "#1959be", c: "#1f91f4", d: "#5dcaff",
    n: "#abefff"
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
  function block(top,left,right,x,y,a,b,h,edge) {
    const u=x+a,v=y+a/2,l=x-b,k=y+b/2,f=x+a-b,g=y+(a+b)/2;
    poly(left,l,k,f,g,f,g+h,l,k+h);
    poly(right,f,g,u,v,u,v+h,f,g+h);
    poly(top,x,y,u,v,f,g,l,k);
    if(edge) line(edge,1,l,k,f,g,u,v,f,g,f,g+h);
  }
  function draw(t,a) {
    // 後ろの箱からラッパ状の縁まで。
      block("d","c","b",8,19,11,8,18,"a");
      line("n",1,1,23,8,20,16,24);
      line("d",2,2,25,2,36);
      line("b",2,2,40,10,44);
      poly("a",10,27,23,8,29,7,35,11,35,55,31,59,26,57,10,45);
      poly("b",11,27,24,9,29,8,35,11,28,56,12,44);
      poly("c",12,27,24,10,28,10,24,27,25,49,12,42);
      poly("d",12,27,24,9,29,8,34,10,28,14,19,28,14,30);
      line("n",2,14,26,25,11,28,10);
      line("W",1,16,22,23,13);
      line("d",1,14,39,22,44);
      oval("a",31,35,9.5,24.6,-.46);
      oval("c",31,33,9.6,24.1,-.46);
      arc("n",2,31,33,9,23.5,3.17,4.87,-.46);
      oval("b",33,34,7.2,20.4,-.46);
      oval("a",34,34,5.4,17.3,-.46);
      arc("b",2,35,33,4.8,16.5,2.18,3.64,-.46);
      arc("d",1,33,34,7.1,20,1.35,2.98,-.46);
      // 消音記号は中央を固定して縮み、少し大きく弾む。
      const scale=1-.23*(pulse(t,3,9,10,14)-.42*pulse(t,11,16,17,22));
      function cross(c,w,h,...p) {
        line(c,Math.round(w*scale),...p.map((v,i)=>Math.round(v*scale)+(i%2?39+h:48)));
      }
      for(const [c,w,h] of [["K",10,3],["K",10,-1],["M",8,3],["E",8,1],["R",7,-1]]) {
        cross(c,w,h,-8,-10,8,10);
        cross(c,w,h,-8,7,8,-7);
      }
      cross("P",4,-2,-8,-10,6,8);
      cross("R",4,-1,-8,7,8,-7);
      cross("P",2,-2,-9,6,7,-8);
      cross("W",2,-2,-9,-10,-7,-11);
      cross("W",1,-2,5,-7,7,-9);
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
return mute_iso;
},
function(){
const refresh_iso = (() => {
  // 更新　12fps・52コマ
  const canvas = document.createElement("canvas");
  const size = 79, ox = 9, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", W: "#fffefd", a: "#143478", b: "#1959be", c: "#1f91f4",
    d: "#5dcaff", n: "#abefff"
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
  function oval(c,x,y,rx,ry=rx,slope=0) {
    for(let i=Math.ceil(x-rx);i<=x+rx;i++){
      const h=ry*Math.sqrt(Math.max(0,1-((i-x)/rx)**2)),v=y+(i-x)*slope;
      for(let j=Math.ceil(v-h);j<=v+h;j++) dot(c,i,j);
    }
  }
  function draw(t,a) {
    const phase=Math.PI*(1-Math.cos(Math.PI*Math.min(t,32)/32));
    // 青い環を水平面上で回し、斜め上から見た輪郭を取る。
    function point(r,theta){
      const q=phase+theta;
      return [32+r*Math.cos(q),27+.67*r*Math.sin(q)];
    }
    const ring=[];
    for(let i=0;i<=80;i++)ring.push(...point(26.4,.8+i*4.56/80));
    ring.push(...point(31.4,5.38),...point(28.2,6.16),...point(10,5.31));
    for(let i=80;i>=0;i--)ring.push(...point(15.3,.8+i*4.56/80));
    poly("c",...ring);
    const [x,y]=point(20.9,.8);
    oval("c",x,y,5.55,3.8);
    const surface=[];
    for(let i=1;i<64;i++)for(let j=5;j<50;j++) {
      if(!at(i,j))continue;
      let color="c";
      if(!at(i-4,j-3))color="d";
      if(!at(i-2,j-2))color=i+j<42?"W":"n";
      if(!at(i,j+1)||!at(i+1,j+1))color="b";
      if(!at(i,j+1)&&i+j<32)color="d";
      surface.push([i,j,color]);
    }
    // 内壁と外壁を同時に立ち上げ、最後に面をかぶせる。
    for(const [i,j] of surface) {
      if(at(i,j+1))continue;
      rect("a",i,j+1,1,6);
      rect(i<26&&j>27?"c":"b",i,j+1,1,i<50?4:3);
    }
    for(const [i,j,c] of surface)dot(c,i,j);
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
return refresh_iso;
},
function(){
const star_iso = (() => {
  // 星　12fps・52コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 7;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2b1626", W: "#fffeff", H: "#78311a", O: "#db7510", G: "#ffbd19",
    Y: "#ffeb67", I: "#fff0a1", F: "#fff8cd"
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
  function turn(x,y,a,...p) {
    const q=[],c=Math.cos(a),s=Math.sin(a);
    for(let i=0;i<p.length;i+=2){
      const u=p[i]-x,v=p[i+1]-y;
      q.push(x+c*u-s*v,y+s*u+c*v);
    }
    return q;
  }
  function draw(t,a) {
    const swing=pulse(t,3,11,13,20)-.62*pulse(t,16,23,25,34);
    const tilt=-.093*swing;
    function facet(c,h,...p) {
      const points=turn(32,28,tilt,...p);
      poly(c,...points.map((v,i)=>v+(i%2?h:-Math.round(h*.4))));
    }
    function glow(c,w,...p) {line(c,w,...turn(32,28,tilt,...p));}
    const body=[32,5,35,4,37,5,45,18,60,19,62,21,62,23,49,35,51,49,50,52,47,52,33,46,16,54,13,53,12,51,16,36,5,25,5,23,8,21,24,19];
    for(let i=8;i>0;i--)facet(i>5?"H":"O",i,...body);
    facet("G",0,...body);
    facet("O",0,60,21,62,22,49,35,47,33);
    facet("O",0,51,49,50,52,47,52,33,46,16,54,13,53,33,43);
    facet("Y",0,33,6,36,6,44,19,58,20,60,22,46,34,49,48,33,42,15,51,19,35,7,24,9,22,25,20);
    facet("G",0,35,12,42,22,55,23,43,33,46,45,33,39,19,46,22,34,12,25,27,23);
    facet("I",0,33,7,35,6,36,11,32,21,29,24,12,25,10,23,25,21);
    facet("F",0,11,23,25,21,29,17,27,23,14,25);
    glow("W",2,28,19,34,8);
    glow("I",1,20,48,33,41,46,47);
    glow("Y",1,38,10,44,20,55,21);
    const r=Math.round(3.3*pulse(t,7,12,14,21));
    if(r){
      const [x,y]=turn(32,28,tilt,15,24);
      line("W",1,x-r,y,x+r,y);
      line("W",1,x,y-r,x,y+r);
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
return star_iso;
},
function(){
const file_iso = (() => {
  // ファイル　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 10, oy = 6;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251d32", B: "#475e8b", S: "#7b95c7", A: "#a6c7ea", C: "#d6e9ff",
    W: "#fffffb"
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
    const rise=pulse(t,6,15,23,33)+.36*pulse(t,34,39,40,46);
    const h=Math.round(4*rise);
    // 紙の縁は左側と下側に青灰色の陰を残す。
    poly("B",7,18,10,15,31,4,36,4,53,14,54,16,54,45,51,48,18,64,13,63,8,60,7,57);
    poly("S",8,18,11,16,34,5,49,17,19,62,14,62,8,58);
    poly("A",8,19,13,15,34,5,51,15,15,29);
    poly("C",9,18,31,6,35,5,42,10,16,24);
    poly("A",13,22,16,19,36,7,54,16,54,43,51,46,18,62,14,61,13,58);
    poly("C",14,22,17,19,36,8,52,16,52,42,50,44,18,60,15,59,14,56);
    poly("W",16,22,18,19,36,9,50,17,50,40,48,42,19,57,17,57,16,55);
    line("C",1,19,40,19,23,21,21,33,15);
    line("W",1,11,18,29,9);
    line("A",1,10,23,10,49);
    // 折り線を残したまま、手前の角だけを持ち上げる。
    poly("S",33,7,53,16,35,27,32,26,32,8);
    poly("A",32,7,52,16,35,25,32,25);
    poly("B",34,5,53,14,54,17,36,26-h,33,25-h,33,7);
    poly("C",34,5,51,14,53,16,36,24-h,34,23-h);
    poly("W",35,6,50,14,37,21-h,35,20-h);
    line("A",1,36,24-h,53,16);
    line("C",1,36,6,51,14);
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
return file_iso;
},
function(){
const grid_iso = (() => {
  // グリッド　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 15;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201836", W: "#ffffff", a: "#123774", b: "#1963ba", c: "#1b99e2",
    d: "#42c6fc", n: "#91ecff"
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
    function tile(x,y,i){
      const step=t-9*i;
      y-=Math.round(3.4*pulse(step,0,4,5,10)-pulse(step,9,11,12,16));
      function face(c,...p){poly(c,...p.map((v,i)=>v+(i%2?y:x)));}
      function shine(c,w,...p){line(c,w,...p.map((v,i)=>v+(i%2?y:x)));}
      face("a",-13,-1,-1,-7,1,-7,13,-1,13,5,11,7,2,12,-2,12,-11,7,-13,5);
      face("b",-13,0,0,6,13,0,13,4,11,6,2,10,-2,10,-11,6,-13,4);
      face("c",-13,0,-2,4,0,6,0,10,-2,10,-12,5,-13,3);
      face("c",-13,-1,-2,-7,2,-7,13,-1,13,1,2,7,-2,7,-13,1);
      face("d",-12,-1,-2,-6,2,-6,12,-1,12,1,2,5,-2,5,-12,0);
      face("n",-12,-1,-2,-6,2,-6,8,-3,2,-4,-4,-1,-8,2,-11,1);
      shine("W",1,-10,-1,-2,-5,1,-5);
      shine("W",1,-8,0,-7,-1);
      shine("n",1,1,5,9,1);
    }
    // 奥、左右、手前の順に重ねる。弾む順番は時計回り。
    tile(32,9,0);
    tile(14,25,3);
    tile(50,25,1);
    tile(32,41,2);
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
return grid_iso;
},
function(){
const info_iso = (() => {
  // 情報　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 79, ox = 9, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", C: "#deefff", W: "#fffefd", a: "#143478", b: "#1959be",
    c: "#1f91f4", d: "#5dcaff", n: "#abefff"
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
    const jump=pulse(t,5,11,12,17)+.48*pulse(t,17,20,21,25);
    const wave=Math.sin(a);
    // 厚い青の円盤。奥の面から、手前の丸い縁、光沢の順に描く。
    for(let h=7;h>0;h--) oval(h>5?"a":"b",34-h,29+Math.round(.75*h),26.4,25.2,-.2);
    oval("a",34,29,26.6,25.6,-.2);
    oval("b",34,28,26.5,24.8,-.2);
    oval("c",34.6,26.6,25.3,23.3,-.2);
    arc("d",3,34,27,24.4,22.7,2.84,5.29,-.2);
    arc("n",2,34,27,23.5,22.8,3.31,4.72,-.2);
    arc("d",2,35,26,23,22,.37,1.22,-.2);
    arc("c",1,31,31,26,24,1.81,2.55,-.2);
    oval("d",22,16,10.4,6.5,-.72);
    const u=17+Math.round(1.25*wave),v=17-Math.round(1.2*wave);
    line("n",5,u-3,v+5,u,v,u+5,v-5);
    line("W",3,u-1,v+3,u,v,u+4,v-4);
    dot("W",u+1,v+3);
    // 白い i は上の点だけが二段に跳ねる。
    const serif=[28,25,40,22,40,35,44,34,45,35,45,39,28,43,27,42,27,38,32,37,32,30,28,31,27,30,27,26];
    for(let h=3;h>=0;h--)poly(h===3?"a":h===2?"b":h===1?"C":"W",...serif.map((v,i)=>v+(i%2?h:-Math.floor(h/2))));
    const y=14-Math.round(3*jump);
    oval("a",34,y+2,5.7,5.7,-.16);
    oval("C",35,y+1,5.7,5.4,-.16);
    oval("W",35,y,5.4,4.8,-.16);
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
return info_iso;
}
]);
