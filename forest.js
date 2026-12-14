(function(){
  var c=document.getElementById('fx'); if(!c||!c.getContext)return;
  var x=c.getContext('2d'), still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var W,H,D,fog=[],flies=[],mx=.5,my=.5,t0=performance.now();
  function rnd(a,b){return a+Math.random()*(b-a)}
  function size(){D=Math.min(devicePixelRatio||1,1.5);W=innerWidth;H=innerHeight;c.width=W*D;c.height=H*D;x.setTransform(D,0,0,D,0,0)}
  function init(){
    fog=[];for(var i=0;i<7;i++)fog.push({x:rnd(-.2,1.2),y:rnd(.35,1.05),r:rnd(.35,.7),v:rnd(.004,.012)*(Math.random()<.5?-1:1),a:rnd(.05,.11),p:rnd(0,6.28)});
    var n=Math.round(Math.min(70,W*H/16000));flies=[];
    for(var j=0;j<n;j++)flies.push({x:rnd(0,W),y:rnd(0,H),s:rnd(.8,2.4),vx:rnd(-.15,.15),vy:rnd(-.25,-.03),p:rnd(0,6.28),f:rnd(.6,1.8)});
  }
  function frame(now){
    var t=(now-t0)/1000; x.clearRect(0,0,W,H);
    // fog
    x.globalCompositeOperation='screen';
    for(var i=0;i<fog.length;i++){var f=fog[i];
      var fx=((f.x+f.v*t)%1.6+1.6)%1.6-.3, fy=f.y+Math.sin(t*.1+f.p)*.03, r=f.r*Math.max(W,H);
      var g=x.createRadialGradient(fx*W,fy*H,0,fx*W,fy*H,r);
      g.addColorStop(0,'rgba(200,200,200,'+f.a+')');g.addColorStop(1,'rgba(200,200,200,0)');
      x.fillStyle=g;x.fillRect(0,0,W,H);}
    // fireflies
    x.globalCompositeOperation='lighter';
    for(var j=0;j<flies.length;j++){var b=flies[j];
      b.x+=b.vx+Math.sin(t*.7+b.p)*.25+(mx-.5)*.3; b.y+=b.vy+Math.cos(t*.5+b.p)*.15;
      if(b.y<-10){b.y=H+10;b.x=rnd(0,W)} if(b.x<-10)b.x=W+10; if(b.x>W+10)b.x=-10;
      var a=.35+.65*Math.pow(Math.max(0,Math.sin(t*b.f+b.p)),2), r=b.s*4;
      var g2=x.createRadialGradient(b.x,b.y,0,b.x,b.y,r);
      g2.addColorStop(0,'rgba(255,255,255,'+a*.8+')');g2.addColorStop(.25,'rgba(220,220,220,'+a*.25+')');g2.addColorStop(1,'rgba(220,220,220,0)');
      x.fillStyle=g2;x.beginPath();x.arc(b.x,b.y,r,0,6.283);x.fill();}
    x.globalCompositeOperation='source-over';
    if(!still)raf=requestAnimationFrame(frame);
  }
  var raf; size();init();frame(t0);
  addEventListener('resize',function(){size();init();if(still)frame(performance.now())});
  addEventListener('pointermove',function(e){mx=e.clientX/W;my=e.clientY/H},{passive:true});
  document.addEventListener('visibilitychange',function(){if(still)return;if(document.hidden)cancelAnimationFrame(raf);else raf=requestAnimationFrame(frame)});
})();
