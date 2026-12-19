// Cloudflare Worker, D1 binding name: DB. No API keys in the website.
const origin = 'https://mjyanna.github.io';
const headers = {
  'Access-Control-Allow-Origin': origin,
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Max-Age': '86400',
  'Cache-Control': 'no-store'
};
const reply = (body, status=200) => Response.json(body,{status,headers});

export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname;
    try {
      if (path === '/health' && request.method === 'GET') {
        await env.DB.prepare('SELECT id FROM flowers LIMIT 1').all();
        await env.DB.prepare('SELECT day FROM visits LIMIT 1').all();
        return reply({ok:true});
      }
      if (request.headers.get('Origin') !== origin) return reply({},403);
      if (request.method === 'OPTIONS') return new Response(null,{status:204,headers});
      if (request.method !== 'POST' || !['/visit','/garden','/plant'].includes(path)) return reply({},404);
      if (!request.headers.get('Content-Type')?.startsWith('application/json') ||
          Number(request.headers.get('Content-Length')) > 512) return reply({},400);
      const data = await request.json().catch(()=>null);
      if (typeof data?.id !== 'string' || !/^[0-9a-f]{32}$/.test(data.id)) return reply({},400);
      const digest = await crypto.subtle.digest('SHA-256',new TextEncoder().encode(data.id));
      const visitor = Array.from(new Uint8Array(digest), b=>b.toString(16).padStart(2,'0')).join('');
      const sql = (query,...args) => env.DB.prepare(query).bind(...args);
      if (path === '/visit') {
        if (!['home','garden'].includes(data.page)) return reply({},400);
        await sql(`INSERT INTO visits(day,page,visitor) VALUES(date('now','+8 hours'),?,?)
          ON CONFLICT(day,page,visitor) DO UPDATE SET views=views+1`,data.page,visitor).run();
        return reply({ok:true});
      }
      const batch = [];
      if (path === '/plant') {
        if (!Number.isInteger(data.kind) || data.kind<0 || data.kind>4) return reply({},400);
        batch.push(sql('INSERT INTO flowers(visitor,kind) VALUES(?,?) ON CONFLICT(visitor) DO NOTHING',visitor,data.kind));
      }
      batch.push(env.DB.prepare('SELECT COUNT(*) AS total FROM flowers'),
        sql('SELECT id,kind FROM flowers WHERE visitor=?',visitor),
        sql('SELECT id,kind FROM flowers WHERE visitor<>? ORDER BY id DESC LIMIT 39',visitor));
      const [count,own,others] = (await env.DB.batch(batch)).slice(-3);
      return reply({total:count.results[0].total,mine:own.results[0]??null,others:others.results});
    } catch {
      return reply({ok:false},503);
    }
  }
};
