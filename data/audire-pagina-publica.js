(function(){
 'use strict';
 const API='https://audesc-events-api.onrender.com',$=id=>document.getElementById(id);
 async function carregar(){
  const id=new URLSearchParams(location.search).get('id');
  if(!id){$('status').textContent='Página não informada.';return;}
  try{
   const r=await fetch(API+'/audire/public/paginas/'+encodeURIComponent(id),{cache:'no-store'}),j=await r.json().catch(()=>({}));
   if(!r.ok)throw new Error(r.status===404?'Esta página não está disponível.':j.error||'Não foi possível carregar a página.');
   const p=j.pagina;$('titulo').textContent=p.titulo;document.title=p.titulo+' — Audire';
   $('corpo').replaceChildren();for(const texto of p.corpo.replace(/\r\n?/g,'\n').split(/\n[ \t]*\n+/).filter(t=>t.trim())){const par=document.createElement('p');par.textContent=texto;$('corpo').append(par);}
   $('links').replaceChildren();for(const l of p.links_adicionais||[]){let url;try{url=new URL(l.url);}catch{continue;}if(!['https:','http:'].includes(url.protocol))continue;const li=document.createElement('li'),a=document.createElement('a');a.textContent=l.nome;a.href=url.href;li.append(a);$('links').append(li);}
   $('links').hidden=!$('links').children.length;$('conteudo').hidden=false;$('status').hidden=true;
  }catch(e){$('status').textContent=e.message||'Não foi possível comunicar com o servidor. Tente novamente em alguns instantes.';}
 }
 carregar();
 fetch(API+'/audire/public/config',{cache:'no-store'}).then(r=>r.json()).then(j=>$('audireLema').textContent=j.config?.lema||'').catch(()=>{});
})();
