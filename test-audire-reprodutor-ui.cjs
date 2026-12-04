'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),{parseHTML}=require('linkedom');
const html=fs.readFileSync(__dirname+'/roteiro.html','utf8'),script=[...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].at(-1)[1];
async function montar(automatico=false,bloqueado=false){
 const {window}=parseHTML(html),document=window.document;let playCalls=0;
 const ctx={window,document,URL,URLSearchParams,location:{href:'https://audire.pro/roteiro.html?id=teste',search:'?id=teste'},sessionStorage:{getItem:()=>null},navigator:{},AudireAudioTempo:require('./data/audire-audio-tempo'),fetch:async url=>({ok:true,json:async()=>url.endsWith('/config')?{config:{}}:{roteiro:{id:'teste',titulo:'Roteiro teste',audio_url:'https://example.org/audio.mp3',audio_duracao_segundos:255,roteiro_texto:'Texto.',reproducao_automatica_audio:automatico}}})};
 // Simulate media state on every audio created by render, including autoplay.
 Object.defineProperties(window.HTMLElement.prototype,{paused:{configurable:true,get(){return this._paused!==false}},ended:{configurable:true,get(){return !!this._ended}}});
 window.HTMLElement.prototype.play=function(){playCalls++;if(bloqueado)return Promise.reject(new Error('NotAllowedError'));this._paused=false;this.dispatchEvent(new window.Event('play'));return Promise.resolve();};
 window.HTMLElement.prototype.pause=function(){this._paused=true;this.dispatchEvent(new window.Event('pause'));};
 vm.createContext(ctx);vm.runInContext(script,ctx);await new Promise(resolve=>setImmediate(resolve));
 return{document,audio:document.getElementById('audio'),button:document.getElementById('play'),event:(name)=>document.getElementById('audio').dispatchEvent(new window.Event(name)),playCalls:()=>playCalls};
}
(async()=>{
 const p=await montar(),nomeOriginal=p.button.firstChild,conteudoOriginal=p.document.getElementById('conteudo');
 assert.equal(p.audio.getAttribute('aria-hidden'),'true','The internal audio is controlled through the public buttons');
 function verificarNos(){assert.equal(p.document.getElementById('play'),p.button,'Keep the same button');assert.equal(p.button.firstChild,nomeOriginal,'Keep the accessible label text node');assert.equal(p.document.getElementById('conteudo'),conteudoOriginal);assert.equal(p.button.disabled,false);}
 // No focus calls should be needed on initial playback or later state changes.
 const focoOriginal=p.button.focus;p.button.focus=()=>{assert.fail('Playback must not force focus');};
 assert.equal(p.button.textContent,'Reproduzir');await p.button.onclick();assert.equal(p.playCalls(),1);assert.equal(p.button.textContent,'Reproduzir','Requesting play does not mean audio has started');verificarNos();p.event('playing');assert.equal(p.button.textContent,'Pausar');verificarNos();p.event('playing');verificarNos();p.button.onclick();assert.equal(p.button.textContent,'Reproduzir');verificarNos();
 await p.button.onclick();p.event('playing');assert.equal(p.button.textContent,'Pausar');p.audio._ended=true;p.event('ended');assert.equal(p.button.textContent,'Reproduzir');p.audio._ended=false;p.audio._paused=true;p.event('playing');assert.equal(p.button.textContent,'Reproduzir','A late playing event must not override pause');
 p.audio._paused=false;p.event('playing');p.event('error');assert.equal(p.button.textContent,'Reproduzir');p.event('emptied');assert.equal(p.button.textContent,'Reproduzir');verificarNos();p.button.focus=focoOriginal;
 const timer=p.document.getElementById('tempo');assert.equal(timer.getAttribute('aria-live'),'off');assert.equal(timer.querySelector('[data-tempo-visual]').getAttribute('aria-hidden'),'true');assert.equal(timer.querySelector('[data-tempo-acessivel]').textContent,'Tempo decorrido: 0 segundos. Duração total: 4 minutos e 15 segundos.');assert.equal(timer.hasAttribute('tabindex'),false);assert.match(html,/\.sr-only\{position:absolute;width:1px;height:1px/);
 const a=await montar(true);assert.equal(a.playCalls(),1);assert.equal(a.button.textContent,'Reproduzir');a.event('playing');assert.equal(a.button.textContent,'Pausar');
 const b=await montar(true,true);assert.equal(b.button.textContent,'Reproduzir');assert.equal(b.document.getElementById('statusAutoplay').hidden,false);assert.match(b.document.getElementById('statusAutoplay').textContent,/Use o botão Reproduzir\./);
 const c=await montar(false,true);await assert.rejects(c.button.onclick());assert.equal(c.button.textContent,'Reproduzir');
 console.log('Reprodutor: início efetivo, pausa, término, erros e autoplay; tempo acessível sem região de anúncios: OK.');
})().catch(e=>{console.error(e);process.exitCode=1});
