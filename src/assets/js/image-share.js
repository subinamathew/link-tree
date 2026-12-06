(()=>{const D='https://kirche-echo.de/',C=document,N=navigator,A='image-card__share-',F=new Map();
const prep=(i,ex)=>{if(!i||F.has(i)||!N.share||!N.canShare||typeof File!=='function')return;fetch(i,{mode:'cors'}).then(r=>r.ok?r.blob():null).then(bl=>{if(bl)F.set(i,new File([bl],'echo-kirche-bild.'+ex,{type:bl.type||'image/'+ex}))}).catch(()=>{})};
C.querySelectorAll?.('[data-image-share]').forEach(b=>{const i=b.getAttribute('data-share-image');if(i)prep(i,(i.split(/[?#]/)[0].match(/\.(png|jpe?g|svg|webp)$/i)||[,'webp'])[1].toLowerCase().replace('jpeg','jpg'))});
const u=s=>{try{const p=new URL((s||'').trim());return p.protocol==='https:'?p.toString():D}catch{return D}};
const st=(c,x)=>{const e=c.querySelector('.'+A+'status');if(e)e.textContent=x};
const fb=(c,d,msg,i)=>{
  let p=c.querySelector('.'+A+'fallback');
  if(!p){
    p=C.createElement('div');
    p.className=A+'fallback';
    const a=C.createElement('a');
    a.className=A+'action';
    a.setAttribute('href',i);
    a.setAttribute('download','');
    a.textContent='Bild speichern';
    const cp=C.createElement('button');
    cp.type='button';
    cp.className=A+'action';
    cp.setAttribute('data-copy-text',d.t+'\n'+d.x+'\n'+d.u);
    cp.setAttribute('data-copied-live','Text kopiert.');
    cp.setAttribute('data-copy-error-live','Kopieren fehlgeschlagen.');
    cp.textContent='Text kopieren';
    const t=C.createElement('button');
    t.type='button';
    t.className=A+'action';
    t.setAttribute('data-share-text-only','');
    t.hidden=true;
    t.textContent='Link teilen';
    const cl=C.createElement('button');
    cl.type='button';
    cl.className=A+'close';
    cl.setAttribute('data-share-close','');
    cl.setAttribute('aria-label','Teilen-Optionen schließen');
    cl.textContent='×';
    p.appendChild(a);p.appendChild(cp);p.appendChild(t);p.appendChild(cl);
    c.appendChild(p);
  }
  p.hidden=false;
  const t=p.querySelector('[data-share-text-only]');
  if(t&&N.share){t.hidden=false;if(!t._b){t._b=1;t.addEventListener('click',async()=>{try{await N.share({title:d.t,text:d.x,url:d.u})}catch(e){if(e?.name!=='AbortError')st(c,'Teilen fehlgeschlagen.')}})}}
  const cl=p.querySelector('[data-share-close]');
  if(cl&&!cl._b){cl._b=1;cl.addEventListener('click',()=>{p.hidden=true;c.querySelector('[data-image-share]')?.focus()})}
  st(c,msg);
};
const burst=b=>{if(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return;const s=C.createElement('span');s.className=A+'burst';s.setAttribute('aria-hidden','true');for(let i=0;i<8;i++){const f=C.createElement('span');f.className=A+'flake';s.appendChild(f)}b.appendChild(s);setTimeout(()=>s.remove(),800)};
C.addEventListener('click',async ev=>{const b=ev.target.closest('[data-image-share]');if(!b)return;ev.preventDefault();burst(b);const c=b.closest('.image-card'),i=b.getAttribute('data-share-image');if(!c||!i)return;const d={t:(b.getAttribute('data-share-title')||'Echo Kirche – Weihnachten').trim(),x:(b.getAttribute('data-share-text')||'Weihnachten mit Echo Kirche erleben!').trim(),u:u(b.getAttribute('data-share-url'))},ex=(i.split(/[?#]/)[0].match(/\.(png|jpe?g|svg|webp)$/i)||[,'webp'])[1].toLowerCase().replace('jpeg','jpg');if(!N.share)return fb(c,d,'Direktes Teilen nicht unterstützt.',i);try{if(N.canShare&&typeof File==='function'){let f=F.get(i);if(!f){const r=await fetch(i,{mode:'cors'});if(r.ok){const bl=await r.blob();f=new File([bl],'echo-kirche-bild.'+ex,{type:bl.type||'image/'+ex});F.set(i,f)}}if(f){const pl={files:[f],title:d.t,text:d.x,url:d.u};if(N.canShare(pl))return await N.share(pl);if(N.canShare({files:[f]}))return await N.share({files:[f]})}}return await N.share({title:d.t,text:d.x,url:d.u})}catch(e){if(e?.name==='AbortError')return;try{return await N.share({title:d.t,text:d.x,url:d.u})}catch(e2){if(e2?.name!=='AbortError')fb(c,d,'Bild konnte nicht geteilt werden.',i)}}})
})();
