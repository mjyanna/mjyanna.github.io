(() => {
  let serial = 0;
  function gardenRobe(id) {
    return `<g class="robe" stroke="#1d3040" stroke-opacity=".75">
      <defs>
        <linearGradient id="${id}silk" x2=".1" y2="1">
          <stop stop-color="#18293b"/><stop offset=".42" stop-color="#49667a"/>
          <stop offset=".8" stop-color="#30495f"/><stop offset="1" stop-color="#192b3c"/>
        </linearGradient>
      </defs>
      <path fill="url(#${id}silk)" d="M27 92Q22 109 24 129L16 157Q60 169 104 157L96 129Q98 109 93 92Z"/>
      <path fill="none" stroke="#efca85" stroke-width="3.6" d="M34 96L61 115M86 96L40 131"/>
      <path fill="none" stroke="#e1b571" stroke-width="1.4" d="M18 155Q60 166 102 155M40 131L34 158"/>
      <path fill="#172d42" stroke="#d4a568" d="M24 124Q60 131 96 124V133Q60 140 24 133Z"/>
      <path fill="#f6cd78" d="M55 132L60 128L65 132L60 136Z"/>
      ${[false,true].map(flip=>`<g transform="scale(${flip?-1:1} 1) translate(${flip?-120:0} 0)">
        <ellipse cx="16" cy="139" rx="6" ry="7" stroke="none"/>
        <path fill="url(#${id}silk)" d="M30 93Q10 100 6 136Q15 142 27 141L32 111"/>
        <path fill="none" stroke="#f3ce8a" stroke-width="2" d="M7 133Q16 138 27 138"/>
      </g>`).join('')}
      <path fill="#edc47d" stroke="none" d="M76 149Q64 145 69 140Q73 137 76 142Q78 136 83 140Q88 144 76 149L79 154L77 154Z"/>
    </g>`;
  }
  function lulu(robed = false) {
    const id = 'lulu' + ++serial;
    return `<svg viewBox="${robed ? '0 0 120 178' : '-14 -2 148 170'}" aria-hidden="true">
      <defs>
        <radialGradient id="${id}fur" cx=".57" cy=".28" r=".75">
          <stop stop-color="#fffda5"/><stop offset=".65" stop-color="#ffe66d"/><stop offset="1" stop-color="#da9c43"/>
        </radialGradient>
        <radialGradient id="${id}face" cx=".48" cy=".63" r=".64">
          <stop stop-color="#ffa329"/><stop offset=".66" stop-color="#ffae36"/><stop offset="1" stop-color="#ffdc62" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="${id}pants" x2=".12" y2="1">
          <stop stop-color="#ed8c42"/><stop offset=".25" stop-color="#ed8c42"/><stop offset="1" stop-color="#70351c"/>
        </linearGradient>
      </defs>
      ${robed ? `<ellipse cx="60" cy="171" rx="40" ry="5" fill="#493418" opacity=".16"/>` : ''}
      <g fill="url(#${id}fur)" stroke="#b9772e" stroke-opacity=".35" stroke-width=".8">
        ${robed ? `<rect class="foot left" x="27" y="150" width="20" height="21" rx="6"/>
        <rect class="foot right" x="73" y="150" width="20" height="21" rx="6"/>
        ${gardenRobe(id)}` : `
        <path d="M30 87Q10 103 20 140H100Q110 103 90 87Z"/>
        <ellipse class="paw" cx="14" cy="119" rx="14" ry="13"/>
        <ellipse class="paw paw-right" cx="106" cy="119" rx="14" ry="13"/>
        `}
        <g class="${robed ? 'keeper-face' : 'coder'}">
        <g class="yu-head">
          <g class="yu-orange">
            <path d="M60 16Q58 9 60 5" stroke="#6c9130" stroke-width="3" stroke-opacity="1" stroke-linecap="round"/>
            <ellipse cx="60" cy="18" rx="13" ry="10" fill="#ffaf33"/>
            <ellipse cx="55" cy="14" rx="5" ry="3" fill="#ffda76" stroke="none"/>
          </g>
          <path d="M26 43Q5 13 32 31M95 41Q109 12 89 30"/>
          <path d="M60 22C86 20 99 33 108 55C127 92 96 104 60 105C24 104 -7 91 12 54C22 32 35 22 60 22Z"/>
          <ellipse cx="60" cy="71" rx="50" ry="33" fill="url(#${id}face)" stroke="none"/>
          <g class="yu-eyes" stroke="none">
            ${[40,80].map((x,i)=>`<g transform="translate(${x} 40) scale(${i?-1:1} 1)">
              <ellipse rx="7.6" ry="6.6" fill="white"/><circle cx="1.4" r="5.9" fill="#536798"/>
              <circle cx="2" r="4.9" fill="#1b1420"/><circle cx="4" cy="-2" r="1.65" fill="white"/>
            </g>`).join('')}
          </g>
          <path d="M49 81Q60 89 73 79" stroke="#753d22" stroke-opacity="1" stroke-width="1.1" stroke-linecap="round" fill="none"/>
        </g>
        </g>
      </g>
      ${robed ? '' : `
      <defs>
        <linearGradient id="${id}lid" x2=".65" y2="1">
          <stop stop-color="#f7fafb"/><stop offset=".45" stop-color="#dce3e8"/><stop offset="1" stop-color="#acb9c3"/>
        </linearGradient>
      </defs>
      <ellipse cx="60" cy="160" rx="68" ry="5" fill="#183427" opacity=".13"/>
      <path fill="url(#${id}lid)" stroke="#8798a3" stroke-width="1.6" d="M9 114Q8 108 15 108H105Q112 108 111 114L103 154H17Z"/>
      <path fill="#ce9a34" d="M60 142Q60 135 49 132C47 125 55 120 59 125L60 128L62 124C68 120 74 126 71 132Q61 135 62 142Z"/>
      <path fill="#cbd5dc" stroke="#85949d" stroke-width="1.4" d="M-3 153H123Q121 160 112 160H8Q-1 160-3 153Z"/>
      <path fill="#8d9ca5" d="M49 153H71L68 156H52Z"/>`}
    </svg>`;
  }
  const visit = document.querySelector('.yu-visit');
  visit.innerHTML = lulu(false) + '<span class="code-note" lang="en" aria-hidden="true"></span>';
  const note = visit.querySelector('.code-note');
  const messages = ['Thinking...', 'loss ↓', 'It works!', 'One more epoch...', 'Coffee break?', 'Click me!', 'Psst... Click me!', 'Explore my garden!'];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let nextNote, hideNote, lastNote = -1;
  function say(message){
    clearTimeout(hideNote);
    note.textContent = message;
    note.classList.add('visible');
    hideNote = setTimeout(()=>note.classList.remove('visible'),3000);
  }
  function scheduleNote(delay = 15000 + Math.random()*15000){
    clearTimeout(nextNote);
    if(reduced.matches || document.hidden || !onScreen)return;
    nextNote = setTimeout(()=>{
      if(!document.querySelector('dialog[open]') && !visit.matches(':hover,:focus-visible')){
        const choices = messages.filter((_,i)=>i!==lastNote);
        const message = choices[Math.floor(Math.random()*choices.length)];
        lastNote = messages.indexOf(message);
        say(message);
      }
      scheduleNote();
    },delay);
  }
  let onScreen = false;
  function updateNotes(){
    note.classList.remove('visible');
    scheduleNote(4500);
  }
  new IntersectionObserver(([entry])=>{
    onScreen = entry.isIntersecting;
    updateNotes();
  }).observe(visit);
  document.addEventListener('visibilitychange',updateNotes);
  reduced.addEventListener('change',updateNotes);
  visit.addEventListener('pointerenter',e=>{
    if(e.pointerType!=='touch')say('Click me!');
  });
  visit.addEventListener('focus',()=>{
    if(visit.matches(':focus-visible'))say('Click me!');
  });

  const garden = document.querySelector('#garden');
  const page = document.querySelector('#garden-page');
  const $ = selector => garden.querySelector(selector);
  const article = page.querySelector('article');
  let en = !navigator.language.startsWith('zh');
  const t = (zh, english) => en ? english : zh;
  const stops = [
    [22,24,'藏书阁','Library'],
    [14,47,'茶室','Tea Room'],
    [41,48,'银杏树','Ginkgo'],
    [66,37,'棋亭','Chess'],
    [89,45,'造物坊','Workshop'],
    [14,73,'羽球场','Badminton'],
    [88,70,'乌篷船','Boat']
  ];
  const answers = [
    ['好啊。','Why not?'],
    ['再等一班车。','Wait for the next one.'],
    ['问问当事人。','Ask them.'],
    ['你刚才希望抽到哪句？','What were you hoping this would say?'],
    ['先试一个下午。','Give it an afternoon.'],
    ['这回就算了吧。','Maybe skip this one.'],
    ['不必凑齐所有人。','You don’t need the whole gang.'],
    ['把周三空出来。','Keep Wednesday free.'],
    ['先吃饭，吃完再看。','Have dinner first. See how you feel after.'],
    ['可以晚一点回消息。','The reply can wait.'],
    ['就按你第一遍写的发。','Send the first draft.'],
    ['去吧，记得查末班车。','Go. Check when the last bus leaves.'],
    ['带把伞。','Take an umbrella.'],
    ['这件事，明早再想。','Sleep on it.'],
    ['不用找个好日子。今天就行。','Today will do.'],
    ['这支签是空的。你填。','This slip is blank. You fill it in.'],
    ['去。坐靠窗的位子。','Go. Take the window seat.'],
    ['别替人家说不。','Let them say no for themselves.'],
    ['再玩一局就知道了。','One more game and you’ll know.'],
    ['今天宜偷懒。','A fine day for doing very little.'],
    ['还早呢。','There’s plenty of time.'],
    ['换你先开口了。','Your turn to speak first.'],
    ['不去也行。','It’s fine to sit this one out.'],
    ['拿张纸，算一算。','Get a pencil and do the math.'],
    ['趁茶还热。','While the tea’s still hot.'],
    ['有人在等你这句话。','Someone’s been waiting to hear you say that.'],
    ['删掉最后一句。','Cut the last sentence.'],
    ['约在老地方。','Meet at the usual place.'],
    ['这一次，选近的。','Take the closer one this time.'],
    ['等雨小一点。','Wait for the rain to ease.'],
    ['你已经说了三遍“可是”。','That’s your third “but.”'],
    ['不妨开个小差。','Let your mind wander a little.'],
    ['把日期定下来。','Put a date on it.'],
    ['先借一个用用。','Borrow one first.'],
    ['听听平时话最少的那个人怎么说。','Ask the quietest person in the room.'],
    ['不巧，今天不宜加班。','Bad news for overtime. Not today.'],
    ['试试反手。','Try a backhand.'],
    ['差一位搭档。','You’re one partner short.'],
    ['去图书馆坐一会儿。','Spend a little time at the library.'],
    ['你会想念它的。','You’ll miss it.'],
    ['这句话当面说。','Say it in person.'],
    ['等你笑完再决定。','Decide when you’ve finished laughing.'],
    ['就要那个小的。','Take the little one.'],
    ['留两把椅子。','Save two seats.'],
    ['找找上次没看完的那一页。','Find the page where you left off.'],
    ['这回听你的。','Your call this time.'],
    ['把“有空”换成“周六下午”。','Try “Saturday afternoon” instead of “sometime.”'],
    ['写下来，先别寄。','Write it down. Hold off on sending it.'],
    ['走有树荫的那条路。','Take the shady path.'],
    ['钥匙就在常放的地方。','The key’s in its usual spot.'],
    ['你可以改主意。','You can change your mind.'],
    ['少答应一件事。','Say yes to one less thing.'],
    ['让它空着。','Leave it blank.'],
    ['先翻到背面。','Turn it over first.'],
    ['问问那个会笑你的人。','Ask the friend who’ll tease you about it.'],
    ['今天的运气够用。','You’ve got enough luck for today.'],
    ['换一双好走路的鞋。','Wear shoes you can walk in.'],
    ['这一步，马走日。','Move the knight.'],
    ['到门口再决定进不进去。','Get to the door. Then decide whether to go in.'],
    ['别急着把沉默填满。','Let the silence last a little longer.'],
    ['先看看价签。','Check the price tag first.'],
    ['值得特意绕个弯。','Worth the detour.'],
    ['你俩说的可能是两件事。','You might be talking about two different things.'],
    ['把手机放远一点。','Put your phone just out of reach.'],
    ['答应吧，你都笑了。','Say yes. You’re already smiling.'],
    ['到这里，刚好。','This is a good place to stop.'],
    ['坐到对面去看看。','See how it looks from the other side of the table.'],
    ['你可以只去半天。','You could go for half a day.'],
    ['带上那个总说自己不上镜的人。','Bring the friend who hates being photographed.'],
    ['今天先不排名次。','No keeping score today.'],
    ['选那个你会讲给朋友听的。','Pick the one you’ll tell your friends about.'],
    ['信封里还可以放一张照片。','There’s room in the envelope for a photo.'],
    ['先试着说一声“不”。','Try saying no out loud.'],
    ['别拿周一的心情做决定。','Don’t let Monday decide for you.'],
    ['腾出一只手来。','Keep one hand free.'],
    ['有人愿意帮忙。','Someone would be glad to help.'],
    ['你没看错。','You saw that right.'],
    ['去楼下转一圈。','Take a walk around the block.'],
    ['从最舍不得删的那一段开始。','Start with the paragraph you couldn’t bear to cut.'],
    ['给对方留个台阶。','Give them an easy way out.'],
    ['换个时间，还是这个人。','Same person, different time.'],
    ['这事儿不用发朋友圈。','You can keep this one off social media.'],
    ['下次路过，进去看看。','Next time you pass by, step inside.'],
    ['先把那句谢谢说了。','Start with the thank-you.'],
    ['值得再读一遍。','Worth a second read.'],
    ['留一份给明天的自己。','Save some for tomorrow.'],
    ['你可以空手去。','You can show up empty-handed.'],
    ['这个问题，问小朋友试试。','Try asking a child.'],
    ['往前挪一排。','Move up a row.'],
    ['一人一半。','Split it down the middle.'],
    ['先问一句，能不能退。','Ask about the return policy first.'],
    ['开窗听一听。','Open the window and listen.'],
    ['把最好的那套餐具拿出来。','Bring out the good plates.'],
    ['就叫它原来的名字。','Keep the old name.'],
    ['留点时间迷路。','Allow a little time to get lost.'],
    ['约一场球吧。','How about a game of badminton?'],
    ['可以喜欢，也可以不买。','You can like it and leave it in the shop.'],
    ['把闹钟往后拨十分钟。','Give yourself ten more minutes.'],
    ['要是没人知道，你还想做吗？','Would you still do it if nobody knew?'],
    ['茶喝完了，答案也有了吧？','Tea’s gone. Got your answer?']
  ];
  let remaining=[], lastDraw=-1, drawTimer;
  function draw(){
    if(!remaining.length){
      remaining=answers.map((_,i)=>i);
      for(let i=remaining.length-1;i>0;i--){
        const j=Math.floor(Math.random()*(i+1));
        [remaining[i],remaining[j]]=[remaining[j],remaining[i]];
      }
      if(remaining.at(-1)===lastDraw)remaining.reverse();
    }
    lastDraw=remaining.pop();
    const [zh,english]=answers[lastDraw];
    const number=String(lastDraw+1).padStart(2,'0');
    sheet(t('答案之书','The Book of Answers'),`<div class="tea-slip" role="status">
      <small>${t('第 '+number+' 签','No. '+number)}</small>
      <p lang="zh">${zh}</p><p lang="en">${english}</p></div>`);
    action(t('再抽一签','Draw again'),shake).focus();
    action(t('去藏书阁','Visit the library'),()=>openStop(0));
  }
  function tea(){
    sheet(t('答案之书','The Book of Answers'),`
      <p>${t('在心里问件事。想好了，摇一摇。','Think of a question. Give the cup a shake.')}</p>
      <button type="button" class="tea-cup" aria-label="${t('摇签','Shake the cup')}">
        <svg viewBox="0 0 200 176" aria-hidden="true">
          <ellipse cx="99" cy="157" rx="66" ry="8" fill="#9e6734" opacity=".17"/>
          <g class="bamboo">
            <ellipse cx="100" cy="72" rx="40" ry="10" fill="#4b301f"/>
            ${[-23,-14,13,24,-6,5,0].map((angle,i)=>`<g transform="rotate(${angle} 100 100)">
              <g class="${i===6?'chosen-slip':''}"><rect x="94" y="${13+i%3*5}" width="12" height="95" rx="4" fill="#f6ca79" stroke="#a56a34"/>
              <path stroke="#ad4932" stroke-width="8" d="M100 ${17+i%3*5}v10"/></g></g>`).join('')}
            <path fill="#90432a" stroke="#69331d" stroke-width="2" d="M60 72Q100 90 140 72L132 151Q100 164 68 151Z"/>
            <path fill="none" stroke="#e3ae58" stroke-width="3" d="M62 81Q100 98 138 81M68 144Q100 157 132 144"/>
            <text x="100" y="129" fill="#ffe1a1" font-size="30" text-anchor="middle">茶</text>
          </g>
        </svg></button>`);
    article.querySelector('.tea-cup').onclick=shake;
    action(t('摇一摇','Shake'),shake);
  }
  function shake(){
    if(drawTimer)return;
    tea();
    if(reduced.matches){draw();return}
    article.classList.add('shaking');
    drawTimer=setTimeout(()=>{if(page.open)draw()},760);
  }
  function cancelDraw(){
    clearTimeout(drawTimer);
    drawTimer=null;
    article.classList.remove('shaking');
  }
  page.addEventListener('close',cancelDraw);
  const viewport = $('.garden-viewport');
  const room=$('.interior');
  let currentRoom=null, gardenScroll=0, drag=null;
  const rooms={
    study:{stop:0,center:.46}, tea:{stop:1,center:.51},
    ginkgo:{stop:2,center:.37}, chess:{stop:3,center:.56},
    workshop:{stop:4,center:.49}, court:{stop:5,center:.43},
    boat:{stop:6,center:.46}
  };
  function invite(){
    const chess=currentRoom==='chess';
    const line=chess
      ? t('我这匹马还没落下呢。九道残局，每一局都从跳马开始。你先来？','I’m still thinking about my knight move. All nine puzzles start with one. You first?')
      : t('我跳这么高，头上的橘子都没掉！换你和两只小鸟打了，能连续接两拍吗？','Even my orange stayed put! Your turn with the two birds. Can you return two shots in a row?');
    sheet(t('噜噜','Lulu'),'<p>'+line+'</p>');
    action(chess?t('试试残局','Play chess'):t('来一局','Play a rally'),()=>play(chess?'.chess-entry':'.signature'));
  }
  function greeting(line,label){
    sheet(t('噜噜','Lulu'),'<p>'+line+'</p>');
    action(label,story);
  }
  function roomSpots(){
    if(currentRoom==='boat'){
      const letter=t('拆开信封','Open the letter');
      return [
        [42,76,31,18,letter,story],
        [76,47,30,40,t('噜噜','Lulu'),()=>greeting(
          t('嘘，别晃。刚才有条小鱼躲到荷叶底下去了。','Shh, keep still. A little fish just slipped under that lotus leaf.'),letter)],
        [19,27,15,25,t('去茶室','Visit the tea room'),()=>enterRoom('tea')],
        [35,19,15,24,t('去银杏树下','Visit the ginkgo'),()=>enterRoom('ginkgo')],
        [51,35,20,14,t('回到园中','Back to the garden'),leaveRoom]
      ];
    }
    if(currentRoom==='ginkgo'){
      const name=t('马佳羽','Jiayu Ma');
      return [
        [32,49,27,30,name,story],
        [62,52,22,52,t('噜噜','Lulu'),()=>greeting(
          t('再高一点点……好啦！猜猜木牌上藏着哪两种爱好？','Just a little higher… There! Can you find two hobbies hidden in the name on the plaque?'),name)],
        [92,33,14,25,t('去棋亭','Visit the chess pavilion'),()=>enterRoom('chess')],
        [80,46,13,11,t('回到园中','Back to the garden'),leaveRoom]
      ];
    }
    if(currentRoom==='workshop'){
      const bird=t('发条鸟','Clockwork bird');
      const inspect=()=>greeting(t('翅膀会动了。可是它一张嘴，怎么还是滴答滴答？','The wings work now. But why does it still tick when it tries to sing?'),t('看看其他作品','See more projects'));
      return [
        [44,76,16,30,bird,inspect],
        [59,45,21,39,t('噜噜','Lulu'),()=>greeting(
          t('装完这颗小齿轮，就可以试试它会不会唱歌了。','One more gear and we can see if it sings.'),t('看看工作台','Explore the workbench'))],
        [18,68,25,28,'EasyOfficer',story],
        [17,37,15,15,t('上船','Board the boat'),()=>enterRoom('boat')],
        [32,36,10,9,t('回到园中','Back to the garden'),leaveRoom]
      ];
    }
    if(currentRoom==='chess')return [
      [50,76,75,39,t('试试残局','Play chess'),()=>play('.chess-entry')],
      [69,31,24,49,t('噜噜','Lulu'),invite],
      [24,24,17,30,t('去茶室','Visit the tea room'),()=>enterRoom('tea')],
      [48,34,14,9,t('回到园中','Back to the garden'),leaveRoom]
    ];
    if(currentRoom==='court')return [
      [36,24,11,37,t('来一局','Play a rally'),()=>play('.signature')],
      [49,42,15,55,t('噜噜','Lulu'),invite],
      [84,26,13,18,t('去棋亭','Visit the chess pavilion'),()=>enterRoom('chess')],
      [19,31,20,22,t('去茶室','Visit the tea room'),()=>enterRoom('tea')],
      [75,35,12,9,t('回到园中','Back to the garden'),leaveRoom]
    ];
    if(currentRoom==='tea')return [
      [51,65,11,53,t('摇签','Draw a fortune'),tea],
      [43,23,10,22,t('去藏书阁','Visit the library'),()=>enterRoom('study')],
      [68,29,10,21,t('去棋亭','Visit the chess pavilion'),()=>openStop(3)],
      [6,52,8,27,t('去羽球场','Visit the court'),()=>openStop(5)],
      [89,50,16,53,t('噜噜','Lulu'),()=>{
        sheet(t('噜噜','Lulu'),'<p>'+t('盘里三块点心。你一块，我一块，还有一块……等茶凉一点再分。','Three little cakes. One for you, one for me. Let’s split the last one when the tea cools.')+'</p>');
        action(t('抽一签','Draw a fortune'),tea);
      }],
      [64,52,13,19,t('回到园中','Back to the garden'),leaveRoom]
    ];
    return [
      [46,76,34,39,t('翻开一本书','Open the book'),read],
      [12,75,14,21,t('去茶室','Visit the tea room'),()=>enterRoom('tea')],
      [62,25,13,20,t('去棋亭','Visit the chess pavilion'),()=>openStop(3)],
      [87,37,15,40,t('噜噜在读什么？','What’s Lulu reading?'),()=>{
        sheet(t('噜噜','Lulu'),'<p>'+t('嘘，刚读到一半。你看，桌上那片银杏叶就是我的书签。','Just halfway through! See that ginkgo leaf on the desk? That’s my bookmark.')+'</p>');
        action(t('翻开书看看','Open the book'),read);
      }],
      [60,44,27,12,t('回到园中','Back to the garden'),leaveRoom]
    ];
  }
  // Only the spare shoes still use a sprite. Painted objects just need a hit area.
  function favorite(){
    switch(currentRoom){
      case 'tea': return [22.3,78,14.6,t('抹茶','Matcha'),
        t('她打抹茶的时候，我负责扶碗。','She whisks the matcha. I hold the bowl steady.')];
      case 'boat': return [74.2,88,11,t('阳光玫瑰','Shine Muscat'),
        t('她最喜欢阳光玫瑰。<br>这一串本来是留给你的。','Shine Muscats are her favorite.<br>This bunch was supposed to be yours.')];
      case 'workshop': return [67.5,87,15,t('芋圆和啵啵','Taro balls & boba'),
        t('她说只加一点小料。<br>现在已经看不见碗底了。','She said just a few toppings.<br>Now I can’t see the bottom of the bowl.')];
      case 'study': return [65.8,69,7.4,t('冰抹茶拿铁','Iced matcha latte'),
        t('刚才读到哪儿了？<br>我只记得冰块响了一下。','Where were we?<br>All I remember is the clink of the ice.')];
      case 'court': return [90.8,67.6,7.2,t('球鞋','Court shoes'),
        t('说好只打一小时的。<br>怎么又到闭馆时间了？','We said just an hour.<br>How is it closing time again?')];
    }
  }
  function drawRoom(){
    room.innerHTML='';
    for(const [x,y,w,h,label,click] of roomSpots()){
      const b=action(label,click,room);
      b.style.cssText='left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%';
      b.setAttribute('aria-label',label);
    }
    const item=favorite();
    if(item){
      const [x,y,width,label,line]=item;
      const reveal=()=>sheet(t('噜噜','Lulu'),'<p>'+line+'</p>');
      const prop=action(label,reveal,room);
      prop.setAttribute('aria-label',label);
      prop.classList.add('favorite');
      const ratio={boat:1.25,workshop:1.6,study:.51,tea:1.65}[currentRoom];
      if(!ratio)prop.classList.add('sprite');
      prop.style.cssText='left:'+x+'%;top:'+y+'%;width:'+width+'%;aspect-ratio:'+(ratio||1);
      if(currentRoom==='court'){
        const worn=action(label,reveal,room);
        worn.setAttribute('aria-label',t('噜噜的球鞋','Lulu’s shoes'));
        worn.classList.add('worn-shoes');
        worn.style.cssText='left:40%;top:75%;width:13%;height:22%';
      }
    }
    $('.leave').textContent=t('← 回到园中','← Back to garden');
    $('.pan-left').setAttribute('aria-label',t('向左看','Look left'));
    $('.pan-right').setAttribute('aria-label',t('向右看','Look right'));
  }
  function showArrows(){
    const end=viewport.scrollWidth-viewport.clientWidth;
    $('.pan-left').hidden=!currentRoom || viewport.scrollLeft<=1;
    $('.pan-right').hidden=!currentRoom || viewport.scrollLeft>=end-1;
  }
  function enterRoom(name){
    if(page.open)page.close();
    stop();
    if(!currentRoom)gardenScroll=viewport.scrollLeft;
    currentRoom=name;
    scene.hidden=true;
    room.setAttribute('data-room',name);
    room.hidden=false;
    drawRoom();
    viewport.scrollLeft=viewport.scrollWidth*rooms[name].center-viewport.clientWidth/2;
    showArrows();
    $('.leave').focus({preventScroll:true});
  }
  function leaveRoom(){
    const index=rooms[currentRoom].stop;
    currentRoom=null;
    room.hidden=true;
    scene.hidden=false;
    viewport.scrollLeft=gardenScroll;
    showArrows();
    $('.leave').textContent=t('返回主页 ↗','Back to profile ↗');
    $('.garden-stops').children[index].focus({preventScroll:true});
  }
  function pan(dir){
    viewport.scrollBy({left:dir*viewport.clientWidth*.65,behavior:reduced.matches?'instant':'smooth'});
  }
  $('.pan-left').onclick=()=>pan(-1);
  $('.pan-right').onclick=()=>pan(1);
  viewport.addEventListener('scroll',showArrows,{passive:true});
  window.addEventListener('resize',showArrows);
  garden.addEventListener('keydown',e=>{
    if(!currentRoom||page.open||!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();
    pan(e.key==='ArrowLeft'?-1:1);
  });
  // Touch scrolls natively. Capture the mouse only after a real drag.
  room.onpointerdown=e=>{
    if(e.pointerType==='mouse' && e.button===0 && viewport.scrollWidth>viewport.clientWidth)
      drag={x:e.clientX,left:viewport.scrollLeft,id:e.pointerId,moved:false};
  };
  room.onpointermove=e=>{
    if(!drag||e.pointerId!==drag.id)return;
    if(!e.buttons){release();return}
    const dx=e.clientX-drag.x;
    if(!drag.moved){
      if(Math.abs(dx)<6)return;
      room.setPointerCapture(e.pointerId);
      drag.moved=true;
      room.classList.add('dragging');
    }
    viewport.scrollLeft=drag.left-dx;
  };
  function release(){drag=null;room.classList.remove('dragging')}
  window.addEventListener('pointerup',release);
  window.addEventListener('pointercancel',release);
  window.addEventListener('blur',release);
  // Each row pairs the title, author, excerpt and prompt in Chinese and English.
  const books = [
    [
      ['小王子','The Little Prince'],
      ['圣埃克苏佩里','Antoine de Saint-Exupéry'],
      ['正是你为你的玫瑰花费的时间，才使你的玫瑰变得如此重要。','It is the time you have wasted for your rose that makes your rose so important.'],
      ['如果你也有一颗自己的小行星，你会在上面花时间照料些什么？','If you had a tiny asteroid of your own, what would you spend your time tending to?']
    ],
    [
      ['我与地坛','The Temple of Earth and I'],
      ['史铁生','Shi Tiesheng'],
      ['剩下的就是怎样活的问题了。这却不是在某一个瞬间就能完全想透的，不是能够一次性解决的事，怕是活多久就要想多久。','What remains is the question of how to live. It cannot be thought through in a single moment or settled once and for all. I suspect we ponder it for as long as we live.'],
      ['有没有一个地方，能让你暂时放下所有问题，只是安静地待着就很好？','Where can you set your questions aside and be content just to sit awhile?']
    ],
    [
      ['山茶文具店','Tsubaki Stationery Store'],
      ['小川糸','Ito Ogawa'],
      ['书信，就像是寄信人的分身。','A letter is like a second self of the person who sends it.'],
      ['如果今晚可以寄出一封信，不必等回音，你会写给谁？','If you could send a letter tonight without waiting for a reply, who would you write to?']
    ],
    [
      ['看不见的城市','Invisible Cities'],
      ['伊塔洛·卡尔维诺','Italo Calvino'],
      ['城市不会泄露自己的过去，只会把它像手纹一样藏起来……','The city does not tell its past, but contains it like the lines of a hand…'],
      ['如果只能用一种声音或气味记住你最喜欢的城市，那会是什么？','If you could remember your favorite city by just one sound or scent, what would it be?']
    ],
    [
      ['瓦尔登湖','Walden'],
      ['亨利·戴维·梭罗','Henry David Thoreau'],
      ['让我们像大自然一样从容不迫地度过每一天，不要被掉在铁轨上的坚果壳或者蚊蚋的翅膀弄得脱了轨。','Let us spend one day as deliberately as Nature, and not be thrown off the track by every nutshell and mosquito’s wing that falls on the rails.'],
      ['如果明天没有任何安排，你最希望在什么样的地方醒来？','If you had no plans tomorrow, where would you like to wake up?']
    ],
    [
      ['浮生六记','Six Records of a Floating Life'],
      ['沈复','Shen Fu'],
      ['夏蚊成雷，私拟作群鹤舞空。心之所向，则或千或百果然鹤也。','In summer when the mosquitoes hummed like thunder, I would imagine them to be a flock of cranes dancing in the sky. And once my mind was set on it, hundreds and thousands of them would indeed become cranes.'],
      ['最近有什么小事，换个角度看，竟让你高兴了很久？','What small thing recently delighted you just because you saw it from a different angle?']
    ],
    [
      ['献给阿尔吉侬的花束','Flowers for Algernon'],
      ['丹尼尔·凯斯','Daniel Keyes'],
      ['我这一辈子都想变聪明。','All my life I wanted to be smart.'],
      ['如果可以提前知道一个问题的答案，你还会享受寻找它的过程吗？','If you knew the answer in advance, would you still enjoy the search?']
    ],
    [
      ['从前慢','Slow Days of Old'],
      ['木心','Mu Xin'],
      ['从前的日色变得慢\n车，马，邮件都慢\n一生只够爱一个人','In the old days, daylight passed slowly.\nCarriages, horses, and mail were slow.\nA lifetime was only long enough to love one person.'],
      ['在这个什么都可以加速的时代，你愿意把生活中的哪件事留得慢一点？','In an age when almost anything can be sped up, what would you like to keep slow?']
    ],
    [
      ['宇宙的琴弦','The Elegant Universe'],
      ['布莱恩·格林','Brian Greene'],
      ['弦理论有望揭示，宇宙中种种奇妙的现象……都映照着一个宏大的物理原理，一个统摄一切的方程。','String theory has the potential to show that all of the wondrous happenings of the universe … are reflections of one grand physical principle, one master equation.'],
      ['如果宇宙愿意如实回答你一个问题，你会问什么？','If the universe promised you one truthful answer, what would you ask?']
    ],
    [
      ['发现的乐趣','The Pleasure of Finding Things Out'],
      ['理查德·费曼','Richard P. Feynman'],
      ['我可以带着怀疑、不确定和未知生活。','I can live with doubt and uncertainty and not knowing.'],
      ['小时候有什么问题，你至今没想明白，却依然觉得迷人？','What question from childhood still fascinates you even though you never figured it out?']
    ],
    [
      ['庄子','Zhuangzi'],
      ['庄周','Zhuang Zhou'],
      ['不知周之梦为胡蝶与，胡蝶之梦为周与？','Was it Zhuang Zhou who dreamed he was a butterfly, or a butterfly dreaming it was Zhuang Zhou?'],
      ['如果蝴蝶也会做梦，它会不会梦见自己是你？','If butterflies dream, might one dream of being you?']
    ],
    [
      ['人类简史','Sapiens: A Brief History of Humankind'],
      ['尤瓦尔·赫拉利','Yuval Noah Harari'],
      ['金钱是迄今人类发明的最普遍、最有效的互信体系。','Money is the most universal and most efficient system of mutual trust ever devised.'],
      ['如果一千年后的人类研究我们，他们会觉得什么事情最不可思议？','A thousand years from now, what would people studying us find hardest to believe?']
    ]
  ];
  let unread = [], currentBook;
  function read(){
    if(!unread.length) unread = books.slice();
    // Avoid repeating the previous round’s last book at the start of a new one.
    const choices = unread.filter(book=>book!==currentBook);
    currentBook = choices[Math.floor(Math.random()*choices.length)];
    unread.splice(unread.indexOf(currentBook),1);
    showBook();
  }
  function showBook(){
    const [title,author,excerpt,question] = currentBook.map(pair=>t(...pair));
    sheet(title,`<div class="reading">
      <div><p>“${excerpt}”</p><cite>—— ${author}</cite></div>
      <p class="margin-note">${question}</p></div>`);
    action(t('再翻一本','Another book'),read).focus({preventScroll:true});
    action(t('合上书','Close book'),()=>page.close());
  }
  const keeper = $('.keeper');
  keeper.innerHTML = lulu(true);
  const welcome = $('.welcome');
  const sign = ([x,y,zh,english]) => t(zh,english);
  function render(){
    garden.lang=en?'en':'zh-CN';
    page.lang=garden.lang;
    $('.language').textContent=t('EN','中文');
    $('.leave').textContent=t('返回主页 ↗','Back to profile ↗');
    $('.garden-stops').innerHTML=stops.map(([x,y,zh,english])=>
      `<button style="left:${x}%;top:${y}%"><span lang="zh">${zh}</span><small lang="en">${english}</small></button>`).join('');
    [...$('.garden-stops').children].forEach((b,i)=>b.onclick=()=>openStop(i));
    welcome.textContent=t('你来啦！我是噜噜。我正要去逛知园，一起走走？','Hi, I’m Lulu! I’m heading out for a stroll through the garden. Want to come along?');
    const hint=document.createElement('small');
    hint.textContent=t('点左岸石板路带我走，点我看游园图。','Tap the path on the left bank to lead me, or tap me for a map.');
    welcome.append(hint);
    keeper.setAttribute('aria-label',t('噜噜的游园图','Lulu’s garden map'));
    if(currentRoom)drawRoom();
    if(page.open && article.querySelector(".reading")) showBook();
  }
  function sheet(title,body){
    cancelDraw();
    article.innerHTML='<h2 id="garden-heading">'+title+'</h2>'+body;
    if(!page.open)page.showModal();
    page.scrollTop=0;
  }
  function action(text,fn,parent=article){
    const button=document.createElement('button');
    button.type='button';
    button.textContent=text;
    button.onclick=fn;
    parent.append(button);
    return button;
  }
  function link(text,url){
    const a=document.createElement('a');
    a.textContent=text+' ↗';
    a.href=url;
    article.append(a);
  }
  function play(selector){
    page.close();
    document.querySelector(selector).click();
  }
  function openStop(i){
    welcome.hidden=true;
    enterRoom(Object.keys(rooms).find(name=>rooms[name].stop===i));
  }
  function story(){
    const i=rooms[currentRoom].stop;
    const show = text => sheet(sign(stops[i]),'<p>'+text+'</p>');
    switch(i){
      case 2:
        show(t('我的名字里藏着两个爱好。姓氏「马」是棋盘上的骑士，名字里的「羽」是一颗羽毛球。一个让我坐下来想，另一个让我跑起来。','Two of my hobbies are hidden in my name. Ma means horse, the knight on a chessboard. Yu means feather, the first character in the Chinese word for badminton. One gets me thinking, the other gets me moving.'));
        action(t('去棋亭','Visit the chess pavilion'),()=>openStop(3));
        action(t('去球场','Visit the court'),()=>openStop(5));
        break;
      case 4:
        show(t('我喜欢把日常小麻烦做成工具。比如给 Word 调格式，我做了 EasyOfficer，能照着模板或一份参考文档来排版。这个园子也是我的小作品。','I like turning everyday annoyances into little tools. I made EasyOfficer to format Word documents from a template or a sample. This garden is another of my experiments.'));
        link('EasyOfficer','https://easyofficer.tech/en');
        break;
      case 6:
        sheet(t('见字如晤','Dear visitor,'),t(
          `<div class="boat-letter" lang="zh">
            <p>很高兴你逛到了这里。</p>
            <p>其实还有很多喜欢的东西，没来得及放进这座园子里。等下次见面的时候，也许这里又会有些不一样。</p>
            <p>如果你也有什么想和我分享的，欢迎来信。</p>
            <p>祝好，<br><span>佳羽</span></p>
          </div>`,
          `<div class="boat-letter" lang="en">
            <p>I’m glad you wandered this far.</p>
            <p>There are still so many things I love that I haven’t found a place for in this garden. Maybe you’ll spot something new the next time you visit.</p>
            <p>If there’s something you’d like to share, I’d love to hear from you.</p>
            <p>Warmly,<br><span>Jiayu</span></p>
          </div>`));
        link(t('回信','Write back'),document.querySelector('.contacts a[href^="mailto:"]').href);
        break;
    }
  }
  function map(){
    sheet(t('游园图','Garden map'),'<p>'+t('点路牌探访。手机上可以左右滑动看全园。','Tap a sign to visit. On a phone, swipe across the garden.')+'</p>');
    stops.forEach((s,i)=>action(sign(s),()=>openStop(i)));
  }
  keeper.onclick=()=>{
    welcome.hidden=true;
    map();
  };
  $('.language').onclick=()=>{en=!en;render()};
  page.onclick=e=>{if(e.target===page){
    const r=page.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)page.close();
  }};
  // Foot positions on the painted path, in percent. Each point links to its parent.
  const paths=[
    [39.5,81],[36,76,0],[37,72,1],[32,71,2],[25,69,3],[16,65,4],
    [12,77,4],[43,69,2],[46,67,7],[35,86,0],[44,91,0],[20,74,4]
  ];
  const scene=$('.garden-scene');
  let position=0, route=[], frame=0, lastTime=0, lightTimer;
  function locate(p){
    const i=Math.floor(p),[x,y,parent]=paths[i];
    const mix=p-i;
    if(!mix)return [x,y];
    const [a,b]=paths[parent];
    return [x+(a-x)*mix,y+(b-y)*mix];
  }
  const distance=([x,y],[u,v])=>Math.hypot(x-u,(y-v)*941/1672);
  function place(){
    const [x,y]=locate(position);
    keeper.style.left=x+'%';
    keeper.style.bottom=(100-y)+'%';
    keeper.style.width=(4.6+(y-56)*.096)+'%';
  }
  function syncLight(){
    const now=new Date();
    const hour=now.getHours();
    garden.classList.toggle('daylight',hour>=6 && hour<18);
    clearTimeout(lightTimer);
    if(garden.open)lightTimer=setTimeout(syncLight,60000-now.getSeconds()*1000-now.getMilliseconds());
  }
  document.addEventListener('visibilitychange',()=>{
    if(garden.open && !document.hidden)syncLight();
  });
  function stop(){
    cancelAnimationFrame(frame);
    keeper.classList.remove('strolling');
    lastTime=0;
  }
  function step(now){
    const dt=lastTime?Math.min(50,now-lastTime):0;
    lastTime=now;
    if(!page.open){
      const [from,to]=route[0];
      const length=distance(paths[from],paths[to]);
      const shift=dt*.009/length;
      const child=paths[from][2]===to?from:to;
      const progress=position===from?0:from===child?position-child:1-(position-child);
      keeper.style.setProperty('--facing',paths[to][0]<paths[from][0]?-1:1);
      if(progress+shift>=1){
        position=to;
        route.shift();
      }else if(shift){
        position=child+(from===child?progress+shift:1-progress-shift);
      }
      place();
    }
    if(route.length)frame=requestAnimationFrame(step);
    else stop();
  }
  function walkTo(dest){
    stop();
    welcome.hidden=true;
    if(reduced.matches){position=dest;place();return}
    const ancestors=i=>{
      const list=[];
      while(i!==undefined){list.push(i);i=paths[i][2]}
      return list;
    };
    const start=Math.floor(position);
    const a=ancestors(start), b=ancestors(dest);
    const common=a.find(i=>b.includes(i));
    const points=a.slice(0,a.indexOf(common)+1).concat(b.slice(0,b.indexOf(common)).reverse());
    if(position!==start && common===start)points.unshift(paths[start][2]);
    route=points.slice(1).map((to,i)=>[points[i],to]);
    if(!route.length){return}
    keeper.classList.add('strolling');
    frame=requestAnimationFrame(step);
  }
  scene.onclick=e=>{
    if(e.target.closest('button'))return;
    const rect=scene.getBoundingClientRect();
    const point=[100*(e.clientX-rect.left)/rect.width,100*(e.clientY-rect.top)/rect.height];
    // Only the paved foreground is walkable.
    if(point[0]>48 || point[1]<62)return;
    const nearest=paths.reduce((best,p,i)=>distance(p,point)<distance(paths[best],point)?i:best,0);
    if(distance(point,paths[nearest])<=5)walkTo(nearest);
  };
  $('.leave').onclick=()=>currentRoom?leaveRoom():garden.close();
  garden.addEventListener('cancel',e=>{
    if(currentRoom){e.preventDefault();leaveRoom()}
  });
  garden.onclose=()=>{
    if(currentRoom)leaveRoom();
    clearTimeout(lightTimer);
    stop();
    if(location.hash==='#garden')history.replaceState(null,'',location.href.split('#')[0]);
  };
  function enter(){
    if(garden.open)return;
    garden.showModal();
    position=0;
    place();
    syncLight();
    const width=viewport.clientWidth;
    viewport.scrollLeft=width<700 ? viewport.scrollWidth*.36-width*.15 : (viewport.scrollWidth-width)/2;
  }
  visit.onclick=e=>{
    note.classList.remove('visible');
    e.preventDefault();
    if(location.hash!=='#garden')location.hash='garden';
    enter();
  };
  window.addEventListener('hashchange',()=>{
    if(location.hash==='#garden')enter();
    else if(garden.open){
      [page,document.querySelector('#badminton'),document.querySelector('#chess'),garden].forEach(d=>{if(d.open)d.close()});
    }
  });
  $('.garden-lights').innerHTML=Array.from({length:36},(_,n)=>
    `<i style="left:${(n*37)%99}%;top:${26+(n*53)%66}%;animation-delay:-${n*.63}s"></i>`).join('');
  render();
  if(location.hash==='#garden')enter();
})();
