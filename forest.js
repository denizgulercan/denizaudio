/* Falling leaves over the forest */
(function(){
  var c=document.getElementById('fx'); if(!c||!c.getContext)return;
  var x=c.getContext('2d'), still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var W,H,D,leaves=[],sprites=[],wind=0,raf,last=performance.now();
  function rnd(a,b){return a+Math.random()*(b-a)}

  /* Leaf sprites: a few leaf shapes, shaded in greys to match the black-and-white forest */
  function leafPath(g,w,h,kind){
    g.beginPath();
    if(kind===0){ // oval leaf
      g.moveTo(0,-h/2);
      g.bezierCurveTo(w*.62,-h*.28,w*.5,h*.3,0,h/2);
      g.bezierCurveTo(-w*.5,h*.3,-w*.62,-h*.28,0,-h/2);
    }else if(kind===1){ // slim pointed leaf
      g.moveTo(0,-h/2);
      g.bezierCurveTo(w*.45,-h*.1,w*.35,h*.32,0,h/2);
      g.bezierCurveTo(-w*.35,h*.32,-w*.45,-h*.1,0,-h/2);
    }else{ // oak-like leaf with lobes
      g.moveTo(0,-h/2);
      var n=4;
      for(var i=0;i<n;i++){var y0=-h/2+h*(i/n),y1=-h/2+h*((i+1)/n),wi=w*(.38+.14*Math.sin(Math.PI*(i+.5)/n));
        g.quadraticCurveTo(wi*1.25,(y0+y1)/2-h*.04,wi*.55,y1);}
      g.lineTo(0,h/2);
      for(var j=n-1;j>=0;j--){var a0=-h/2+h*((j+1)/n),a1=-h/2+h*(j/n),wj=w*(.38+.14*Math.sin(Math.PI*(j+.5)/n));
        g.quadraticCurveTo(-wj*1.25,(a0+a1)/2-h*.04,-wj*.55,a1);}
    }
    g.closePath();
  }
  function makeSprite(kind,tone){
    var w=60,h=96,s=document.createElement('canvas');s.width=w+20;s.height=h+30;
    var g=s.getContext('2d');g.translate(s.width/2,h/2+8);
    leafPath(g,w,h,kind);
    var gr=g.createLinearGradient(-w/2,-h/2,w/2,h/2);
    gr.addColorStop(0,'rgb('+(tone+40)+','+(tone+40)+','+(tone+40)+')');
    gr.addColorStop(.5,'rgb('+tone+','+tone+','+tone+')');
    gr.addColorStop(1,'rgb('+(tone-25)+','+(tone-25)+','+(tone-25)+')');
    g.fillStyle=gr;g.fill();
    g.save();g.clip();
    // veins
    g.strokeStyle='rgba(255,255,255,.18)';g.lineWidth=1.6;
    g.beginPath();g.moveTo(0,-h/2);g.lineTo(0,h/2);g.stroke();
    g.lineWidth=.9;g.strokeStyle='rgba(255,255,255,.1)';
    for(var k=1;k<6;k++){var y=-h/2+h*k/6.5;g.beginPath();g.moveTo(0,y+6);g.quadraticCurveTo(w*.2,y,w*.42,y-6);g.moveTo(0,y+6);g.quadraticCurveTo(-w*.2,y,-w*.42,y-6);g.stroke();}
    // soft edge shadow for depth
    g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=3;leafPath(g,w,h,kind);g.stroke();
    g.restore();
    // stem
    g.strokeStyle='rgb('+(tone-10)+','+(tone-10)+','+(tone-10)+')';g.lineWidth=2;g.lineCap='round';
    g.beginPath();g.moveTo(0,h/2);g.quadraticCurveTo(2,h/2+8,-1,h/2+14);g.stroke();
    return s;
  }
  for(var k=0;k<3;k++){sprites.push(makeSprite(k,45));sprites.push(makeSprite(k,85));}

  function size(){D=Math.min(devicePixelRatio||1,1.5);W=innerWidth;H=innerHeight;c.width=W*D;c.height=H*D;x.setTransform(D,0,0,D,0,0)}
  function leaf(top){
    var z=rnd(.35,1); // depth: far leaves are smaller, slower and blurrier
    return {x:rnd(-50,W+50),y:top?rnd(-H,-40):rnd(-40,H),z:z,sc:z*rnd(.5,.75),
      sp:sprites[(Math.random()*sprites.length)|0],vy:20+45*z,sw:rnd(25,70)*z,f:rnd(.6,1.3),
      p:rnd(0,6.28),rot:rnd(0,6.28),vr:rnd(-1,1),flip:rnd(1.5,3.5)};
  }
  function init(){var n=Math.round(Math.min(26,Math.max(10,W*H/60000)));leaves=[];for(var i=0;i<n;i++)leaves.push(leaf(false));leaves.sort(function(a,b){return a.z-b.z})}
  function draw(t,dt){
    x.clearRect(0,0,W,H);
    wind=Math.sin(t*.13)*18+Math.sin(t*.37)*8;
    for(var i=0;i<leaves.length;i++){var L=leaves[i];
      L.y+=L.vy*dt; L.x+=(Math.sin(t*L.f+L.p)*L.sw+wind*L.z)*dt; L.rot+=L.vr*dt+Math.sin(t*L.f+L.p)*.012;
      if(L.y>H+60){leaves[i]=leaf(true);continue}
      var turn=Math.cos(t*L.flip+L.p); // tumbling: leaf turns edge-on and over
      x.save();x.translate(L.x,L.y);x.rotate(L.rot);x.scale(L.sc*(.25+.75*Math.abs(turn)),L.sc);
      x.globalAlpha=.75+.25*L.z;
      x.filter=L.z<.55?'blur('+((.55-L.z)*5).toFixed(1)+'px)':'none';
      x.drawImage(L.sp,-L.sp.width/2,-L.sp.height/2);
      x.restore();
    }
    x.filter='none';x.globalAlpha=1;
  }
  function frame(now){var dt=Math.min(.05,(now-last)/1000);last=now;draw(now/1000,dt);raf=requestAnimationFrame(frame)}
  size();init();
  if(still){draw(0,0)}else{raf=requestAnimationFrame(frame)}
  addEventListener('resize',function(){size();init();if(still)draw(0,0)});
  document.addEventListener('visibilitychange',function(){if(still)return;if(document.hidden)cancelAnimationFrame(raf);else{last=performance.now();raf=requestAnimationFrame(frame)}});
})();
