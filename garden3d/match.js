(()=>{
 const tr=GardenText.t;
 const $=id=>document.getElementById(id),panel=$('match'),grid=$('squares'),side=$('side'),level=$('strength');
 const game=new GardenChess(),glyph={p:'♟',n:'♞',k:'♚',q:'♛',r:'♜',b:'♝'};
 const names={p:'兵',n:'马',k:'王',q:'后',r:'车',b:'象'};
 let selected='',promotion=null,worker,timer,revision=0;
 function stop(){
  ++revision;clearTimeout(timer);worker?.terminate();worker=null;
 }
 function render(){
  grid.replaceChildren();
  const moves=selected?game.moves({square:selected,verbose:true}):[],last=game.history({verbose:true}).at(-1);
  const check=game.isCheck(),mine=game.turn()===side.value;
  $('undo').disabled=game.history().length<=(side.value==='b'?1:0);
  $('promote').hidden=!promotion;
  for(let i=0;i<64;i++){
   const n=side.value==='w'?i:63-i,file=n%8,rank=8-Math.floor(n/8),sq='abcdefgh'[file]+rank;
   const p=game.get(sq),button=document.createElement('button');
   button.setAttribute('aria-label',sq+(p?(GardenText.zh?(p.color==='w'?' 白':' 黑'):(p.color==='w'?' white ':' black '))+tr(names[p.type]):''));
   button.classList.toggle('walnut',(file+rank)%2===1);
   if(last&&(sq===last.from||sq===last.to))button.classList.add('last');
   if(selected===sq)button.classList.add('chosen');
   if(moves.some(m=>m.to===sq))button.classList.add('possible');
   if(p){
    if(check&&p.type==='k'&&p.color===game.turn())button.classList.add('check');
    const icon=document.createElement('span');icon.textContent=glyph[p.type];
    if(p.color==='w')icon.className='white';
    button.append(icon);
   }
   if(i%8===0||i>=56){
    const coord=document.createElement('small');coord.textContent=i===56?sq:i>=56?sq[0]:rank;button.append(coord);
   }
   button.onclick=()=>choose(sq);grid.append(button);
  }
  let text=mine?tr('轮到你了'):tr('噜噜在思考…');
  if(check)text=tr('将军')+' · '+text;
  if(game.isCheckmate())text=mine?tr('将死，噜噜获胜'):tr('将死，你赢了！');
  else if(game.isDraw())text=tr('和棋')+' · '+(game.isStalemate()?tr('无子可动'):game.isThreefoldRepetition()?tr('三次重复'):game.isInsufficientMaterial()?tr('子力不足'):tr('五十回合规则'));
  $('turn').textContent=(last?last.san+'　':'')+text;
 }
 function advance(){
  stop();selected='';promotion=null;render();
  if(game.isGameOver()||game.turn()===side.value||!panel.open)return;
  const token=revision,fen=game.fen(),strength=Number(level.value);
  function reply(move){
   if(revision!==token||!panel.open)return;
   game.move(move);advance();
  }
  function fallback(){
   if(revision!==token)return;
   worker?.terminate();worker=null;
   reply(gardenMove(fen,strength));
  }
  timer=setTimeout(()=>{
   if(revision!==token)return;
   try{
    if(location.protocol==='file:'){fallback();return}
    worker=new Worker('opponent.js');
    worker.onmessage=e=>reply(e.data);
    worker.onerror=e=>{e.preventDefault();fallback()};
    worker.postMessage({fen,level:strength});
   }catch{fallback()}
  },325);
 }
 function choose(sq){
  if(game.turn()!==side.value||game.isGameOver())return;
  promotion=null;
  if(selected){
   const move=game.moves({square:selected,verbose:true}).find(m=>m.to===sq);
   if(move){
    if(move.promotion){promotion={from:selected,to:sq};render();return}
    game.move(move);advance();return;
   }
  }
  selected=game.get(sq)?.color===side.value&&selected!==sq?sq:'';render();
 }
 $('promote').onclick=e=>{
  if(!promotion||!e.target.dataset.piece)return;
  game.move({...promotion,promotion:e.target.dataset.piece});advance();
 };
 $('fresh').onclick=()=>{game.reset();advance()};
 side.onchange=level.onchange=advance;
 $('undo').onclick=()=>{
  game.undo();if(game.turn()!==side.value)game.undo();advance();
 };
 $('dismiss').onclick=()=>panel.close();

 panel.addEventListener('close',stop);
 panel.addEventListener('keydown',e=>e.stopPropagation());
 new MutationObserver(()=>{if(panel.open)advance();else stop()}).observe(panel,{attributes:true,attributeFilter:['open']});
})();
