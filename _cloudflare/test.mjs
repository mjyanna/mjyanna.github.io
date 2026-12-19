// node --test _cloudflare/test.mjs (Node 22.13+). No network or production data.
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
import worker from './worker.mjs';

test('visits, deduplication and public garden',async()=>{
 const db=new DatabaseSync(':memory:');
 db.exec(readFileSync(new URL('schema.sql',import.meta.url),'utf8'));
 const DB={
  prepare(query){
   const stmt=db.prepare(query);
   let params=[];
   return {bind(...args){params=args;return this},run:()=>stmt.run(...params),all:()=>({results:stmt.all(...params)})};
  },
  batch:list=>list.map(s=>s.all())
 };
 const call=(path,fields={},origin='https://mjyanna.github.io')=>worker.fetch(new Request('https://example.org/'+path,{
  headers:{Origin:origin,'Content-Type':'application/json'},
  ...(path==='health'?{}:{method:'POST',body:JSON.stringify({id:'a'.repeat(32),...fields})})
 }),{DB});
 assert.equal((await call('health')).status,200);
 assert.equal((await call('visit',{},'https://example.org')).status,403);
 for(const page of ['home','home','garden'])assert.equal((await call('visit',{page})).status,200);
 assert.equal(db.prepare("SELECT browsers FROM totals WHERE page='home'").get().browsers,1);
 assert.equal(db.prepare("SELECT pageviews FROM daily WHERE page='home'").get().pageviews,2);
 assert.equal((await call('plant',{kind:5})).status,400);
 assert.equal((await call('plant',{kind:1})).status,200);
 assert.deepEqual(await (await call('plant',{kind:3})).json(),{total:1,mine:{id:1,kind:1},others:[]});
 for(let i=0;i<45;i++)await call('plant',{id:String(i).padStart(32,'0'),kind:2});
 const data=await (await call('garden')).json();
 // Only flower counts are public. Page traffic stays in D1.
 assert.deepEqual(Object.keys(data).sort(),['mine','others','total']);
 assert.deepEqual(await (await call('visit',{page:'garden'})).json(),{ok:true});
 for(const route of ['stats','visits','daily','totals'])assert.equal((await call(route)).status,404);
 assert.equal(data.total,46);
 assert.equal(data.mine.id,1);
 assert.equal(data.others.length,39);
 assert.deepEqual(Object.keys(data.others[0]),['id','kind']);
 db.close();
});
