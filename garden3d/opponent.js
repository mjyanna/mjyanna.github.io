// Local opponent. Only the search uses chess.js 1.4.0's numeric 0x88 board
// and reversible internal moves to avoid generating SAN at every node.
function gardenMove(fen,level){
 const game=new GardenChess(fen),value={p:100,n:315,b:330,r:500,q:910,k:0};
 const square=n=>'abcdefgh'[n%16]+(8-(n>>4));
 const stop=performance.now()+[80,320,1150][level];
 let nodes=0;
 function evaluate(){
  let score=0;
  for(let i=0;i<128;i++){
   if(i&8){i+=7;continue}
   const p=game._board[i];if(!p)continue;
   const rank=i>>4,file=i%8,dist=Math.abs(file-3.5)+Math.abs(rank-3.5);
   let bonus=(6-dist)*({n:7,b:4,q:1,r:1,p:2,k:0}[p.type]);
   if(p.type==='p')bonus+=6*(p.color==='w'?6-rank:rank-1);
   if(p.type==='k'&&(file===2||file===6))bonus+=28;
   score+=(value[p.type]+bonus)*(game.turn()===p.color?1:-1);
  }
  return score;
 }
 const order=m=>(value[m.captured]||0)*10+(value[m.promotion]||0)-value[m.piece];
 function search(depth,alpha,beta,ply){
  if((++nodes&127)===0&&performance.now()>stop)throw 'timeout';
  const moves=game._moves();
  if(!moves.length)return game.isCheck()?ply-100000:0;
  if(game.isDrawByFiftyMoves()||game.isInsufficientMaterial())return 0;
  if(depth<=0){
   const stand=evaluate();
   if(level===0||depth<=-2)return stand;
   if(!game.isCheck()){
    if(stand>=beta)return stand;
    alpha=Math.max(alpha,stand);
    if(!moves.some(m=>m.captured||m.promotion))return stand;
   }
  }
  const check=game.isCheck();
  moves.sort((a,b)=>order(b)-order(a));
  for(const move of moves){
   if(depth<=0&&!check&&!move.captured&&!move.promotion)continue;
   game._makeMove(move);
   try{alpha=Math.max(alpha,-search(depth-1,-beta,-alpha,ply+1))}
   finally{game._undoMove()}
   if(alpha>=beta)break;
  }
  return alpha;
 }
 const options=game._moves().map(move=>({move,score:0}));
 if(!options.length)return null;
 let best=options[0].move;
 for(let d=1;d<=[1,2,4][level];d++){
  try{
   let alpha=-Infinity;
   for(const option of options){
    game._makeMove(option.move);
    try{option.score=-search(d-1,-Infinity,-alpha,1)}
    finally{game._undoMove()}
    if(level===0)option.score+=Math.random()*84;
    alpha=Math.max(alpha,option.score);
   }
   options.sort((a,b)=>b.score-a.score);
   best=options[0].move;
  }catch(e){if(e!=='timeout')throw e;break}
 }
 return {from:square(best.from),to:square(best.to),promotion:best.promotion};
}
if(typeof importScripts==='function'){
 importScripts('chess-rules.js');
 onmessage=({data})=>postMessage(gardenMove(data.fen,data.level));
}
