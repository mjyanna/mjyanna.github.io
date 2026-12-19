(() => {
  const endpoint = 'https://zhiyuan-garden.2698255877.workers.dev';
  const live = location.origin === 'https://mjyanna.github.io';
  const key = 'zhiyuan.visitor.v1';
  let id;
  try {
    id = localStorage.getItem(key);
    if (!/^[0-9a-f]{32}$/.test(id)) {
      id = Array.from(crypto.getRandomValues(new Uint8Array(16)), b=>b.toString(16).padStart(2,'0')).join('');
      localStorage.setItem(key,id);
    }
  } catch { id = null; }
  async function request(path, fields={}) {
    if (!id) throw Error('Storage unavailable');
    if (!live) {
      const name = 'zhiyuan.preview.flower';
      if (path === '/plant' && localStorage.getItem(name) === null) localStorage.setItem(name,String(fields.kind));
      const kind = localStorage.getItem(name);
      return {total:Number(kind!==null),mine:kind===null?null:{id:1,kind:Number(kind)},others:[]};
    }
    const controller = new AbortController();
    const timeout = setTimeout(()=>controller.abort(),8000);
    try {
      const response = await fetch(endpoint + path,{
        method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({id,...fields}),
        signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer',keepalive:true
      });
      if (!response.ok) throw Error('Garden unavailable');
      return await response.json();
    } finally { clearTimeout(timeout); }
  }
  const page = document.currentScript.dataset.page;
  if (live && (page!=='home'||location.hash!=='#garden')) request('/visit',{page}).catch(()=>{});
  if (page==='garden') window.flowerService = {live,request,storage:!!id,reset:()=>{if(!live)localStorage.removeItem('zhiyuan.preview.flower')}};
})();
