(function () {
'use strict';
var wxMode=typeof wx!=='undefined', canvas=wxMode?wx.createCanvas():document.getElementById('game'), ctx=canvas.getContext('2d');
var W=390,H=844,dpr=1,screen='home',tab=0,toast='',toastAt=0,selected=-1,board=[],moves=18,score=0,level=1;
var saveKey='yun_jian_xiao_yuan_v1';
var data={coins:680,stars:3,level:1,clean:0,pet:0,decor:0,orders:0,unlocked:['tea','path'],placed:['tea'],day:1,likes:0};
var decorItems=[{id:'tea',name:'临水茶亭',emoji:'🏯',cost:0},{id:'pond',name:'锦鲤池',emoji:'🐟',cost:180},{id:'cherry',name:'樱花树',emoji:'🌸',cost:120},{id:'lantern',name:'红灯笼',emoji:'🏮',cost:90},{id:'bench',name:'竹木长椅',emoji:'🪑',cost:100},{id:'bridge',name:'小石拱桥',emoji:'🌉',cost:220},{id:'cat',name:'猫咪窝',emoji:'🐈',cost:160},{id:'bamboo',name:'翠竹',emoji:'🎋',cost:80}];
function load(){try{var x=wxMode?wx.getStorageSync(saveKey):JSON.parse(localStorage.getItem(saveKey)||'null');if(x)data=Object.assign(data,x)}catch(e){}}
function save(){try{if(wxMode)wx.setStorageSync(saveKey,data);else localStorage.setItem(saveKey,JSON.stringify(data))}catch(e){}}
function fit(){if(wxMode){var s=wx.getSystemInfoSync();W=s.windowWidth;H=s.windowHeight;dpr=s.pixelRatio||1;canvas.width=W*dpr;canvas.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0)}else{W=Math.min(innerWidth,480);H=innerHeight;dpr=window.devicePixelRatio||1;canvas.width=W*dpr;canvas.height=H*dpr;canvas.style.width=W+'px';canvas.style.height=H+'px';ctx.setTransform(dpr,0,0,dpr,0,0)}}
function round(x,y,w,h,r,c,stroke){ctx.beginPath();ctx.roundRect?ctx.roundRect(x,y,w,h,r):ctx.rect(x,y,w,h);ctx.fillStyle=c;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.stroke()}}
function label(t,x,y,size,color,align,weight){ctx.font=(weight||600)+' '+size+'px system-ui, sans-serif';ctx.fillStyle=color||'#49392d';ctx.textAlign=align||'left';ctx.textBaseline='middle';ctx.fillText(t,x,y)}
function gradient(x,y,w,h,c1,c2){var g=ctx.createLinearGradient(x,y,x,y+h);g.addColorStop(0,c1);g.addColorStop(1,c2);return g}
function bg(){ctx.fillStyle='#f7f0e3';ctx.fillRect(0,0,W,H)}
function header(title,sub){label('☁  云间小院',20,31,13,'#9b7953','left',800);label(title,20,76,27,'#49392d','left',800);label(sub,20,103,12,'#9d8b75')}
function button(x,y,w,h,t,fnColor){round(x,y,w,h,16,fnColor||'#a95e3d');label(t,x+w/2,y+h/2,13,'#fff','center',800)}
function stats(){round(20,119,W-40,52,17,'#fffaf1','#eadcc7');label('🪙 '+data.coins,38,145,15,'#8b603d');label('⭐ '+data.stars,Math.min(W-130,180),145,14,'#a77a36');label('Lv.'+data.level,W-40,145,13,'#65856c','right',800)}
function drawHome(){bg();header('江南春日 · 小院初成','修缮旧院，迎来四方客人');stats();
ctx.fillStyle=gradient(0,185,W,385,'#b9d8c4','#e7d6b2');ctx.fillRect(0,185,W,385);
ctx.fillStyle='#8fb99a';ctx.beginPath();ctx.ellipse(W/2,430,190,105,0,0,Math.PI*2);ctx.fill();
ctx.fillStyle='#6f9f84';ctx.beginPath();ctx.ellipse(W/2,490,190,65,0,0,Math.PI*2);ctx.fill();
round(W/2-85,300,170,115,10,'#e8cda3','#9d7550');ctx.fillStyle='#8d4d3a';ctx.beginPath();ctx.moveTo(W/2-102,310);ctx.lineTo(W/2,245);ctx.lineTo(W/2+102,310);ctx.closePath();ctx.fill();round(W/2-62,337,44,78,5,'#a76548');round(W/2+18,337,44,78,5,'#a76548');label('茶',W/2,355,22,'#fff2d5','center',800);
ctx.fillStyle='#74b7bd';ctx.beginPath();ctx.ellipse(W/2+104,475,65,29,0,0,Math.PI*2);ctx.fill();label('🐟',W/2+105,469,22);label('🌸',55,280,30);label('🌳',W-60,300,38);label('🌿',65,475,24);label('🪨',W-72,500,22);
var icons=data.placed.map(function(id){var d=decorItems.find(function(z){return z.id===id});return d?d.emoji:''}).join('  ');label(icons||'小院等待你的装点',W/2,545,21,'#fff','center');
round(20,588,W-40,86,18,'#fffaf2','#eadcc7');label('📜 今日来信',36,611,13,'#a16b43','left',800);label('修缮花园、招待客人，收集春日好物。',36,638,12,'#827260');button(W-112,610,76,36,'查看任务','#6c9478');
round(20,690,W-40,82,18,'#fffaf2','#eadcc7');label('🌱 小院声望',36,716,13);label('已修复 '+data.clean+' 处 · 装饰 '+data.decor+' 件 · 订单 '+data.orders+' 单',36,745,11,'#8e806d');
drawTabs();}
function drawTabs(){var names=['小院','闯关','经营','图鉴','好友'],em=['🏡','🌼','🍵','📖','👫'];round(10,H-78,W-20,66,20,'#fffdf8','#eadcc7');for(var i=0;i<5;i++){var x=(W/5)*(i+.5);label(em[i],x,H-54,20,tab===i?'#a95e3d':'#8e8a7d','center');label(names[i],x,H-28,10,tab===i?'#a95e3d':'#8e8a7d','center',tab===i?800:500)}}
function newBoard(){board=[];for(var i=0;i<36;i++)board.push(Math.floor(Math.random()*5));moves=18;score=0;selected=-1}
var flowers=['🌸','🌼','🌺','🌷','🍀'];
function drawPuzzle(){bg();header('花间寻芳','交换相邻花朵，连成三个或更多');round(20,122,W-40,62,17,'#fffaf1','#eadcc7');label('目标 '+(level*450)+' 分',38,145,13,'#8d6745');label('得分 '+score,W-38,145,13,'#678b70','right');label('剩余步数 '+moves,W/2,169,11,'#9b8b78','center');
var size=Math.min((W-54)/6,55),gap=4,startX=(W-(size*6+gap*5))/2,startY=210;
round(startX-8,startY-8,size*6+gap*5+16,size*6+gap*5+16,18,'#e8d8c1');
for(var i=0;i<36;i++){var r=Math.floor(i/6),c=i%6,x=startX+c*(size+gap),y=startY+r*(size+gap);round(x,y,size,size,10,selected===i?'#f8d79b':'#fffaf2',selected===i?'#b66b43':'#eadcc7');label(flowers[board[i]||0],x+size/2,y+size/2,size*.52,'#49392d','center')}
round(20,600,W-40,88,17,'#fffaf1','#eadcc7');label('花朵能量可兑换小院修缮材料',36,625,12,'#876c50');button(36,644,W-72,32,'完成挑战 · 领取奖励');drawTabs();}
function drawManage(){bg();header('茶馆经营','备好茶点，完成订单，赚取修缮资金');stats();round(20,190,W-40,150,20,'#e9d9be');label('🍵',W/2,240,56,'#fff','center');label('听雨茶馆',W/2,295,18,'#76523b','center',800);
round(20,360,W-40,98,17,'#fffaf1','#eadcc7');label('今日订单 · 江南来客',36,385,13,'#a16b43','left',800);label('桂花乌龙 × 1   ·   青团 × 2',36,416,13,'#6c6459');button(W-112,400,76,38,'交付订单','#71977b');
round(20,478,W-40,115,17,'#fffaf1','#eadcc7');label('经营小贴士',36,504,13,'#a16b43','left',800);label('完成订单可获得金币与星星。',36,534,12,'#827260');label('升级茶馆能解锁更多客人与菜品。',36,558,12,'#827260');button(36,610,W-72,40,'升级茶馆 · '+(200*data.level)+' 金币');drawTabs();}
function drawAlbum(){bg();header('春日图鉴','收集花木、家具与灵宠，记录小院四季');stats();var list=[['🌸','春樱','已收集'],['🐟','锦鲤','待解锁'],['🏮','灯影','待解锁'],['🐈','团子','成长中'],['🌉','月桥','待解锁'],['🎋','翠竹','已收集']];for(var i=0;i<list.length;i++){var x=20+(i%2)*(W-50)/2,y=190+Math.floor(i/2)*120;round(x,y,(W-50)/2,102,17,'#fffaf1','#eadcc7');label(list[i][0],x+35,y+39,29);label(list[i][1],x+68,y+32,13,'#6b5947');label(list[i][2],x+68,y+59,10,'#9b8c79')}round(20,570,W-40,100,17,'#e8f0e4');label('🐈 团子正在等你',38,599,14,'#63836a','left',800);label('去宠物小屋喂食、抚摸，提升亲密度。',38,630,11,'#7f8e7a');button(36,690,W-72,40,'前往宠物小屋','#71977b');drawTabs();}
function drawFriends(){bg();header('邻里雅集','拜访好友的小院，交换花种与祝福');stats();round(20,190,W-40,110,18,'#e6eee3');label('🏡',55,235,34);label('今日访客',90,220,14,'#64836a','left',800);label('已有 3 位邻居来访，留下了春日祝福。',90,250,11,'#71836f');var people=[['🌷','小满的花园','庭院点赞 128'],['🐼','阿竹的小筑','庭院点赞 96'],['🦋','云朵茶舍','庭院点赞 76']];for(var i=0;i<3;i++){var y=325+i*91;round(20,y,W-40,74,16,'#fffaf1','#eadcc7');label(people[i][0],48,y+36,27);label(people[i][1],80,y+27,13,'#6c5948','left',800);label(people[i][2],80,y+50,10,'#988a79');button(W-112,y+19,76,36,'拜访','#71977b')}round(20,620,W-40,70,16,'#f3e6d4');label('好友功能演示模式',W/2,645,12,'#9a7955','center',800);label('正式上线后接入微信好友关系与云端排行榜',W/2,668,10,'#9b8b79','center');drawTabs();}
function drawDecor(){bg();header('庭院布置','选择喜欢的装饰，让小院更有生气');stats();for(var i=0;i<decorItems.length;i++){var d=decorItems[i],x=20+(i%2)*(W-50)/2,y=190+Math.floor(i/2)*112,w=(W-50)/2;round(x,y,w,96,16,'#fffaf1','#eadcc7');label(d.emoji,x+34,y+34,27);label(d.name,x+65,y+29,12,'#6c5948');label(data.unlocked.indexOf(d.id)>=0?'已拥有':d.cost+' 金币',x+65,y+54,10,'#9b856d');button(x+12,y+65,w-24,24,data.unlocked.indexOf(d.id)>=0?'摆放':'解锁', '#71977b')}drawTabs();}
function drawRestore(){bg();header('焕新旧物','轻点灰尘与杂物，让老院恢复光彩');stats();round(20,190,W-40,350,22,'#e9dfce');label('🪟',W/2,310,94);label('擦亮窗棂',W/2,405,18,'#7b5d43','center',800);label('点击画面中的旧物，完成修复',W/2,442,12,'#8d7c68','center');label('✨   🧹   🍃',W/2,500,24,'#8d7c68','center');round(20,570,W-40,80,17,'#fffaf1','#eadcc7');label('修复进度',38,594,12,'#9b7953');round(38,615,W-76,12,8,'#e9dfd1');round(38,615,(W-76)*Math.min(1,data.clean%5/5),12,8,'#80a787');button(36,675,W-72,42,'开始修复 · 轻点收集');drawTabs();}
function drawPet(){bg();header('灵宠小屋','照顾团子，陪伴它慢慢长大');stats();round(20,190,W-40,300,22,'#e9e1cf');label('🐈',W/2,315,100);label('团子 · '+(data.pet>=5?'亲密伙伴':'初来乍到'),W/2,410,18,'#775a43','center',800);label('亲密度 '+Math.min(100,data.pet*10)+' / 100',W/2,445,12,'#8e7d68','center');round(20,515,W-40,80,17,'#fffaf1','#eadcc7');label('🍡 喜欢桂花糕，也喜欢被轻轻摸摸。',W/2,555,12,'#8c765f','center');button(24,625,(W-60)/2,46,'🍡 喂食');button(36+(W-60)/2,625,(W-60)/2,46,'🤍 抚摸','#71977b');drawTabs();}
function draw(){if(screen==='home')drawHome();else if(screen==='puzzle')drawPuzzle();else if(screen==='manage')drawManage();else if(screen==='album')drawAlbum();else if(screen==='friends')drawFriends();else if(screen==='decor')drawDecor();else if(screen==='restore')drawRestore();else if(screen==='pet')drawPet();if(toast&&Date.now()-toastAt<1600){round(42,H-112,W-84,38,18,'#49392d');label(toast,W/2,H-93,12,'#fff','center',700)}}
function say(t){toast=t;toastAt=Date.now()}
function matchCount(){var hit={};for(var r=0;r<6;r++)for(var c=0;c<6;c++){var i=r*6+c,v=board[i];if(c<4&&v===board[i+1]&&v===board[i+2]){hit[i]=1;hit[i+1]=1;hit[i+2]=1;if(c<3&&v===board[i+3])hit[i+3]=1}if(r<4&&v===board[i+6]&&v===board[i+12]){hit[i]=1;hit[i+6]=1;hit[i+12]=1;if(r<3&&v===board[i+18])hit[i+18]=1}}return Object.keys(hit).map(Number)}
function resolve(){var h=matchCount();if(!h.length)return false;score+=h.length*50;for(var i=0;i<h.length;i++)board[h[i]]=Math.floor(Math.random()*5);return true}
function swap(a,b){if(Math.abs(Math.floor(a/6)-Math.floor(b/6))+Math.abs(a%6-b%6)!==1)return;var t=board[a];board[a]=board[b];board[b]=t;if(!resolve()){t=board[a];board[a]=board[b];board[b]=t;say('试试组成三个相同花朵')}else{moves--;while(resolve()){}say('花朵连成一片！')}if(moves<=0||score>=level*450){var reward=80+level*15;data.coins+=reward;data.stars++;data.level=Math.max(data.level,level+1);save();say('挑战完成！获得 '+reward+' 金币');screen='home';tab=0} }
function point(e){var x,y;if(wxMode){x=e.touches[0].clientX;y=e.touches[0].clientY}else{x=e.clientX;y=e.clientY}return{x:x,y:y}}
function touch(e){var p=point(e),scale=Math.min(W/390,1),x=p.x/scale,y=p.y/scale;if(y>H/scale-82){var n=Math.floor(x/(390/5));tab=n;screen=['home','puzzle','manage','album','friends'][n];if(screen==='puzzle')newBoard();draw();return}
if(screen==='home'){if(y>585&&y<680){screen='restore';draw();return}if(y>185&&y<570){screen='decor';draw();return}}
if(screen==='puzzle'){var size=Math.min((W-54)/6,55),sx=(W-6*(size+4)+4)/2,sy=210;if(x>=sx&&x<=sx+6*(size+4)&&y>=sy&&y<=sy+6*(size+4)){var c=Math.floor((x-sx)/(size+4)),r=Math.floor((y-sy)/(size+4)),i=r*6+c;if(selected<0)selected=i;else{swap(selected,i);selected=-1}draw();return}}
if(screen==='manage'){if(y>380&&y<455){data.coins+=120;data.orders++;data.stars++;save();say('订单交付成功！ +120 金币')}else if(y>600&&data.coins>=200*data.level){data.coins-=200*data.level;data.level++;save();say('茶馆升级成功！')}else say('金币不足或选择订单');draw();return}
if(screen==='decor'){var idx=Math.floor((y-190)/112)*2+(x<195?0:1),d=decorItems[idx];if(d){if(data.unlocked.indexOf(d.id)<0){if(data.coins>=d.cost){data.coins-=d.cost;data.unlocked.push(d.id);data.decor++;save();say('解锁 '+d.name+'！')}else say('金币不足')}else{if(data.placed.indexOf(d.id)<0)data.placed.push(d.id);say(d.name+' 已摆放');save()}}draw();return}
if(screen==='restore'){data.clean++;data.coins+=12;save();say('清理完成！ +12 金币');if(data.clean%5===0){data.stars++;say('修复阶段完成，获得星星！')}draw();return}
if(screen==='pet'){if(y>610&&y<690){data.pet++;data.coins=Math.max(0,data.coins-10);save();say('团子开心地蹭蹭你！')}draw();return}
if(screen==='album'&&y>680){screen='pet';draw();return}
if(screen==='friends'){if(y>315&&y<600){data.likes++;data.coins+=10;save();say('拜访成功！获得邻里赠礼')}draw();return}
draw();}
load();fit();if(!board.length)newBoard();draw();
if(wxMode)wx.onTouchStart(function(e){touch(e)});else{canvas.addEventListener('pointerdown',touch);window.addEventListener('resize',function(){fit();draw()})}
setInterval(draw,500);
})();