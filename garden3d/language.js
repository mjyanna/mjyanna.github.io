// Keep scene identifiers stable when switching languages mid-visit.
const GardenText=(()=>{
 const english={
  '返回主页':'Back to homepage','滑板':'Skate','换装':'Outfit','日游':'Day','夜游':'Night','全景':'Overview',
  '游园图':'Map','看噜噜':'Lulu','过石桥':'Cross bridge','上岸':'Go ashore','出门':'Exit','回园':'Back',
  '场边':'Sideline','上场':'Play','看窗外':'Look out','看桌上':'Table','继续游园':'Continue',
  '游园导航':'Garden navigation','选择目的地':'Destination','操作说明':'Help',
  '银杏藏蓝':'Midnight Ginkgo','竹影青瓷':'Celadon Bamboo','梅花绛雪':'Winter Plum','云月霁蓝':'Moonlit Blue',
  '点击换装':'Change outfit','开启滑板，加快移动':'Skate to travel faster','关闭滑板，恢复步行':'Switch back to walking',
  '滑板已开启 · 平路加速':'Skating on level paths','已切回步行':'Back on foot',
  '藏书阁':'Library','银杏树':'Ginkgo Tree','工坊':'Workshop','造物坊':'Workshop',
  '羽球场':'Badminton Court','棋亭':'Chess Pavilion','乌篷船':'Canal Boat','茶室':'Tea House',
  '翻开一本书':'Open a book','冰抹茶拿铁':'Iced matcha latte','马佳羽':'Jiayu Ma','许愿':'Make a wish',
  '发条鸟':'Clockwork bird','芋圆和啵啵':'Taro balls and boba','来一局':'Play a rally','球鞋':'Court shoes',
  '坐下对弈':'Play chess','拆开信封':'Open the envelope','阳光玫瑰':'Shine Muscat grapes',
  '答案之书':'The Book of Answers','抹茶':'Matcha','问噜噜':'Ask Lulu','噜噜':'Lulu',
  '去藏书阁':'Visit the library','去球场':'Play badminton','去棋亭':'Visit the chess pavilion',
  '再翻一本':'Another book','再抽一签':'Draw again','摇一摇':'Shake','回信':'Write back','见字如晤':'A note from Jiayu',
  '进船篷坐一会儿。':'Come sit under the canopy.',
  '点石板路或石桥，也可以从游园图选个地方。':'Tap the path or bridge, or choose a place on the map.',
  '点石板路散步，点建筑进屋。\n拖动环顾，滚轮或双指缩放。\n遇到喜欢的物件，点一下试试。':'Tap the path to walk or a building to enter.\nDrag to look around. Scroll or pinch to zoom.\nIf something catches your eye, tap it.',
  '点击场地发球，左右移拍，拍框亮起时点击或按空格回球。手机上直接点来球。夜游时，看看场边有什么变化。':'Tap the court to start. Move left or right and click or press Space when the racket lights up. On a phone, tap the incoming shuttle. At night, keep an eye on the sidelines.',
  '嘘，刚读到一半。你看，桌上那片银杏叶就是我的书签。':'Shh, I’m halfway through this one. See that ginkgo leaf? It’s my bookmark.',
  '猜猜木牌上藏着哪两种爱好？':'Can you spot the two hobbies hidden in the name on this sign?',
  '装完这颗小齿轮，就可以试试它会不会唱歌了。':'One last gear, and we’ll see if this little bird can sing.',
  '我跳这么高，头上的橘子都没掉！站到网那边，陪我打几拍吧。':'I jumped that high and the orange stayed on my head! Fancy a rally?',
  '坐下来陪我下一盘吧。你想执白还是执黑？':'Join me for a game. White or black?',
  '嘘，别晃。刚才有条小鱼躲到荷叶底下去了。':'Shh, hold still. A little fish just slipped under that lotus leaf.',
  '盘里三块点心。你一块，我一块，还有一块……等茶凉一点再分。':'Three cakes. One for you, one for me, and one… let’s split it when the tea cools.',
  '刚才读到哪儿了？我只记得冰块响了一下。':'Where was I? All I remember is the clink of ice.',
  '我的名字里藏着两个爱好。姓氏「马」是棋盘上的骑士，名字里的「羽」是一颗羽毛球。一个让我坐下来想，另一个让我跑起来。':'My surname, Ma (马), means horse, the knight on a chessboard. Yu (羽) means feather, the first character in the Chinese word for badminton. One gets me thinking, the other gets me moving.',
  '接住一片银杏叶，默念一个小小的愿望。':'Catch a ginkgo leaf and make a quiet wish.',
  '翅膀会动了。可是它一张嘴，怎么还是滴答滴答？':'Its wings work! But why does it still sing tick-tock?',
  '齿轮慢下来了。':'The gears are slowing down.',
  '我喜欢把日常小麻烦做成工具。比如给 Word 调格式，我做了 EasyOfficer，能照着模板或一份参考文档来排版。这个园子也是我的小作品。':'I like building tools for everyday annoyances. I made EasyOfficer to format Word documents using a template or a sample file. This garden is another little project of mine.',
  '她说只加一点小料。现在已经看不见碗底了。':'She said “just a few toppings.” Now I can’t see the bottom of the bowl.',
  '说好只打一小时的。怎么又到闭馆时间了？':'We said just one hour. How is it closing time already?',
  '很高兴你逛到了这里。\n\n其实还有很多喜欢的东西，没来得及放进这座园子里。等下次见面的时候，也许这里又会有些不一样。\n\n如果你也有什么想和我分享的，欢迎来信。\n\n祝好，\n佳羽':'I’m glad you found your way here.\n\nI still have a few favorite things to find a spot for in the garden. It might look a little different next time you visit.\n\nIf there’s something you’d like to share, I’d love to hear from you.\n\nWarmly,\nJiayu',
  '她最喜欢阳光玫瑰。这一串本来是留给你的。':'Shine Muscat grapes are her favorite. I was saving this bunch for you.',
  '在心里问件事。想好了，摇一摇。':'Think of a question. When you’re ready, give it a shake.',
  '她打抹茶的时候，我负责扶碗。':'She whisks the matcha. I hold the bowl.',
  '与噜噜对弈':'Chess with Lulu','关闭对弈':'Close chess','选择执子':'Choose a side','我执白':'White','我执黑':'Black',
  '棋力':'Difficulty','入门':'Easy','切磋':'Medium','挑战':'Hard','新局':'New game','悔棋':'Undo','对弈棋盘':'Chessboard',
  '升变为':'Promote to','兵':'pawn','后':'queen','车':'rook','象':'bishop','马':'knight','王':'king',
  '轮到你了':'Your move','噜噜在思考…':'Lulu is thinking…','将军':'Check','将死，噜噜获胜':'Checkmate. Lulu wins.',
  '将死，你赢了！':'Checkmate. You win!','和棋':'Draw','无子可动':'stalemate','三次重复':'threefold repetition','子力不足':'insufficient material','五十回合规则':'fifty-move rule',
  '点一下，让噜噜发球':'Tap to let Lulu serve','球拍亮起时，点来球':'Tap the shuttle when your racket lights up',
  '左右移拍，亮起时点击或按空格':'Move left or right. Click or press Space when the racket lights up.',
  '差一点！点一下再来':'So close! Tap to try again.',
  '正在开园…':'Opening the garden…',
  '未能打开三维场景，请使用支持 WebGL 的浏览器并开启图形加速。':'The garden couldn’t open. Please use a WebGL browser with graphics acceleration enabled.'
 };
 let zh=false;
 try{zh=localStorage.getItem('garden3d.language')==='zh'}catch{}
 const t=key=>zh?key:english[key]??key;
 const toggle=document.querySelector('#language');
 const labels=[...document.querySelectorAll('[data-zh]')];
 const accessible=[...document.querySelectorAll('[data-aria-zh]')];
 function apply(){
  document.documentElement.lang=zh?'zh-CN':'en';
  toggle.textContent=zh?'English':'中文';
  toggle.lang=zh?'en':'zh-CN';
  for(const el of labels)el.textContent=t(el.dataset.zh);
  for(const el of accessible)el.setAttribute('aria-label',t(el.dataset.ariaZh));
 }
 toggle.onclick=()=>{
  zh=!zh;
  try{localStorage.setItem('garden3d.language',zh?'zh':'en')}catch{}
  apply();window.dispatchEvent(new Event('gardenlanguage'));
 };
 apply();
 return {t,get zh(){return zh}};
})();
