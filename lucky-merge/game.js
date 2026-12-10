(function () {
  'use strict';
  var isWx = typeof wx !== 'undefined';
  var canvas = isWx ? wx.createCanvas() : document.getElementById('game');
  var ctx = canvas.getContext('2d');
  var W=375,H=812,dpr=1, state, selected=-1, toast='',toastUntil=0;
  var COLORS={bg:'#fff8ed',ink:'#35291f',muted:'#9b8876',orange:'#ff8b45',gold:'#ffd36b',green:'#5baf83',card:'#fffdf8',line:'#f0e4d4'};
  var items=['🍊','🥐','🍡','🧋','🍰','🍜','🍓','🍮'];
  function rand(n){return Math.floor(Math.random()*n)}
  function fresh(){var b=[];for(var i=0;i<25;i++)b.push(Math.random()<.22?0:1+rand(3));return {board:b,coins:120,level:1,orders:0,best:1,day:0}}
  function load(){try{return isWx?wx.getStorageSync('lucky_merge_v1'):(JSON.parse(localStorage.getItem('lucky_merge_v1')||'null'))}catch(e){return null}}
  function save(){try{if(isWx)wx.setStorageSync('lucky_merge_v1',state);else localStorage.setItem('lucky_merge_v1',JSON.stringify(state))}catch(e){}}
  state=load()||fresh();
  function fit(){if(isWx){var info=wx.getSystemInfoSync();W=info.windowWidth;H=info.windowHeight;dpr=info.pixelRatio||1;canvas.width=W*dpr;canvas.height=H*dpr;canvas.getContext('2d').scale(dpr,dpr)}else{dpr=window.devicePixelRatio||1;W=Math.min(innerWidth,480);H=innerHeight;canvas.width=W*dpr;canvas.height=H*dpr;canvas.style.width=W+'px';canvas.style.height=H+'px';ctx.setTransform(dpr,0,0,dpr,0,0)}}
  function rr(x,y,w,h,r,fill,stroke){ctx.beginPath();ctx.roundRect?ctx.roundRect(x,y,w,h,r):(ctx.rect(x,y,w,h));ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.stroke()}}
  function text(t,x,y,size,color,align,weight){ctx.font=(weight||'600')+' '+size+'px system-ui, sans-serif';ctx.fillStyle=color||COLORS.ink;ctx.textAlign=align||'left';ctx.textBaseline='middle';ctx.fillText(t,x,y)}
  function draw(){ctx.clearRect(0,0,W,H);ctx.fillStyle=COLORS.bg;ctx.fillRect(0,0,W,H);
    var s=Math.min(W/375,1),ox=(W-375*s)/2;ctx.save();ctx.translate(ox,0);ctx.scale(s,s);
    text('LUCKY  MERGE',22,30,12,COLORS.orange,'left','800');text('好运小铺',22,68,30,COLORS.ink,'left','800');text('合成好物 · 经营你的第一家小店',22,96,13,COLORS.muted);
    rr(22,119,331,64,18,'#fff0d8');text('🪙',43,151,22);text(state.coins+'',70,151,22,COLORS.ink);text('金币',112,151,12,COLORS.muted);rr(222,133,112,36,18,'#fffdf8');text('店铺 Lv.'+state.level,278,151,13,COLORS.orange,'center','800');
    rr(22,199,331,82,16,COLORS.card,COLORS.line);text('顾客订单',40,219,12,COLORS.muted);var need=Math.min(2+Math.floor(state.orders/5),7);text('需要：'+items[(need-1)%items.length]+'  Lv.'+need+' 商品',40,248,14,COLORS.ink,'left','700');rr(245,229,91,36,18,'#5baf83');text('交付 +'+(30*need),290,247,12,'#fff','center','800');
    rr(22,297,331,390,20,'#f7e8d5');text('✨  合成工作台',40,322,15,COLORS.ink,'left','800');text('点击两个相邻的同级商品进行合成',40,345,11,COLORS.muted);
    var gap=7,cell=56,startX=40,startY=365;
    for(var i=0;i<25;i++){var r=Math.floor(i/5),c=i%5,x=startX+c*(cell+gap),y=startY+r*(cell+gap),v=state.board[i];rr(x,y,cell,cell,12,selected===i?'#ffe1a8':'#fffaf3',selected===i?COLORS.orange:'#efdfcb');if(v){text(items[(v-1)%items.length],x+28,y+27,v>=5?27:29,'#333','center');text('Lv.'+v,x+28,y+48,9,COLORS.muted,'center','600')}else{text('＋',x+28,y+28,22,'#e6d5c2','center')}}
    rr(22,701,331,67,17,COLORS.card,COLORS.line);text('🏪',43,727,22);text('小店升级',75,722,14,COLORS.ink);text('升级可提高订单奖励',75,745,11,COLORS.muted);rr(250,716,86,37,18,COLORS.orange);text('升级 '+(80*state.level),293,735,12,'#fff','center','800');
    text('订单完成 '+state.orders+' 单    ·    最高商品 Lv.'+state.best,22,792,11,COLORS.muted);
    if(toast&&Date.now()<toastUntil){rr(65,650,245,36,18,'#35291f');text(toast,187,668,13,'#fff','center')}
    ctx.restore();
  }
  function say(t){toast=t;toastUntil=Date.now()+1600}
  function pos(e){var x,y;if(isWx){x=e.touches[0].clientX;y=e.touches[0].clientY}else{x=e.clientX;y=e.clientY}var s=Math.min(W/375,1),ox=(W-375*s)/2;return {x:(x-ox)/s,y:y/s}}
  function touch(e){var p=pos(e);if(p.y>=199&&p.y<282&&p.x>=235){var need=Math.min(2+Math.floor(state.orders/5),7),idx=state.board.indexOf(need);if(idx>=0){state.board[idx]=0;state.coins+=30*need;state.orders++;say('订单完成！ +'+(30*need)+'金币');save()}else say('还没有 Lv.'+need+' 商品，继续合成！');draw();return;}if(p.y>=365&&p.y<680&&p.x>=40&&p.x<355){var c=Math.floor((p.x-40)/63),r=Math.floor((p.y-365)/63);if(c<0||c>4||r<0||r>4)return;var i=r*5+c,v=state.board[i];if(selected<0){if(!v){say('先选择一个商品');}else selected=i;}else if(i===selected){selected=-1;}else{var sv=state.board[selected],adj=Math.abs(Math.floor(i/5)-Math.floor(selected/5))+Math.abs(i%5-selected%5)===1;if(!v){state.board[i]=sv;state.board[selected]=0;selected=-1;say('移动成功');save()}else if(adj&&v===sv){state.board[i]=v+1;state.board[selected]=0;state.best=Math.max(state.best,v+1);state.coins+=5*v;selected=-1;say('合成成功！ +'+(5*v)+'金币');save()}else{selected=v?i:-1;say('相邻的同级商品才能合成')}}}
    else if(p.y>=700&&p.y<780&&p.x>=240){var cost=80*state.level;if(state.coins>=cost){state.coins-=cost;state.level++;say('店铺升级成功！');save()}else say('金币不足，先多合成商品！')}
    draw();
  }
  fit();draw();
  if(isWx){wx.onTouchStart(function(e){touch(e)})}else{canvas.addEventListener('pointerdown',touch);window.addEventListener('resize',function(){fit();draw()});}
  setInterval(draw,250);
})();