import { PROXY_PREFIX } from "./url";

// Script injected at the top of every proxied HTML document. It keeps dynamic
// JS requests, navigation, cookies and client-side routing inside the proxy.
const RUNTIME = String.raw`(function(){
if(window.__pxy)return;window.__pxy=1;
var P=__PREFIX__,O=location.origin,FB=__TARGET__;
function parse(p){var r=p.slice(P.length);var m=r.match(/^(https?|wss?)\/([^\/?#]+)(.*)$/i);if(!m)return null;var t=m[3]||'/';if(t.charAt(0)!=='/')t='/'+t;try{return new URL(m[1]+'://'+m[2]+t)}catch(e){return null}}
function cur(){var l=location.pathname+location.search+location.hash;if(l.indexOf(P)===0){var u=parse(l);if(u){FB=u.href;return u.href}}return FB}
function toP(u){if(u==null)return u;var s=String(u);if(s.indexOf(P)===0||s.indexOf(O+P)===0)return u;if(!s||s.charAt(0)==='#'||/^(data|blob|javascript|about|mailto|tel|sms|chrome-extension):/i.test(s))return u;var a;try{a=new URL(s,cur())}catch(e){return u}
if(a.origin===O){if(a.pathname.indexOf(P)===0)return a.href;try{a=new URL(a.pathname+a.search+a.hash,cur())}catch(e){return u}}
var pr=a.protocol.slice(0,-1);if(!/^(https?|wss?)$/.test(pr))return u;return O+P+pr+'/'+a.host+a.pathname+a.search+a.hash}
window.__pxyToP=toP;
function toCSS(v){if(typeof v!=='string')return v;return v.replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/gi,function(_m,q,u){return 'url('+q+toP(u)+q+')'})}
function patchWin(w){
try{var OR=w.Request;var NR=function(u,o){if(!(u instanceof OR))u=toP(u);return new OR(u,o)};NR.prototype=OR.prototype;Object.defineProperty(NR,Symbol.hasInstance,{value:function(x){return x instanceof OR}});w.Request=NR;}catch(e){}
try{var of=w.fetch;w.fetch=function(i,o){var self=this;try{if(i instanceof OR){var n=toP(i.url);var q=i;if(n===i.url)return of.call(self,i,o);var init={method:q.method,headers:q.headers,mode:q.mode==='navigate'?'same-origin':q.mode,credentials:q.credentials,cache:q.cache,redirect:q.redirect,referrer:q.referrer,integrity:'',keepalive:q.keepalive,signal:q.signal};if(q.method==='GET'||q.method==='HEAD')return of.call(self,new OR(n,init),o);return q.arrayBuffer().then(function(b){if(b&&b.byteLength)init.body=b;return of.call(self,new OR(n,init),o)})}if(o&&o.body&&w.ReadableStream&&o.body instanceof w.ReadableStream){var oo2=o;return new w.Response(o.body).arrayBuffer().then(function(b){var c={};for(var k in oo2)c[k]=oo2[k];c.body=b;delete c.duplex;return of.call(self,toP(i),c)})}i=toP(i)}catch(e){}return of.call(self,i,o)}}catch(e){}
try{var oo=w.XMLHttpRequest.prototype.open;w.XMLHttpRequest.prototype.open=function(m,u){arguments[1]=toP(u);return oo.apply(this,arguments)}}catch(e){}
try{var OW=w.WebSocket;var W=function(u,p){var x=String(toP(u)).replace(/^http/,'ws');return p===undefined?new OW(x):new OW(x,p)};W.prototype=OW.prototype;['CONNECTING','OPEN','CLOSING','CLOSED'].forEach(function(k){W[k]=OW[k]});w.WebSocket=W}catch(e){}
try{var OE=w.EventSource;if(OE){var E=function(u,c){return new OE(toP(u),c)};E.prototype=OE.prototype;w.EventSource=E}}catch(e){}
try{var sb=w.navigator.sendBeacon&&w.navigator.sendBeacon.bind(w.navigator);if(sb)w.navigator.sendBeacon=function(u,d){return sb(toP(u),d)}}catch(e){}
try{['Worker','SharedWorker'].forEach(function(n){var OC=w[n];if(!OC)return;var NC=function(u,o){return new OC(toP(u),o)};NC.prototype=OC.prototype;w[n]=NC})}catch(e){}
}
patchWin(window);
try{var wo=window.open;window.open=function(u,t,f){return wo.call(window,u?toP(u):u,t,f)}}catch(e){}
try{if(navigator.serviceWorker&&navigator.serviceWorker.register){var sw=navigator.serviceWorker.register.bind(navigator.serviceWorker);navigator.serviceWorker.register=function(u,o){try{var cu=new URL(cur());var root=P+cu.protocol.slice(0,-1)+'/'+cu.host+'/';var oo3={};for(var k in (o||{}))oo3[k]=o[k];oo3.scope=root;return sw(toP(u),oo3)}catch(e){return sw(u,o)}}}}catch(e){}
try{var ca=window.caches&&window.caches.open;if(ca)window.caches.open=ca.bind(window.caches)}catch(e){}
try{var rd=Object.getOwnPropertyDescriptor(Document.prototype,'referrer');if(rd&&rd.get)Object.defineProperty(document,'referrer',{configurable:true,get:function(){var v=rd.get.call(document);try{if(v&&v.indexOf(O+P)===0){var u=parse(new URL(v).pathname);if(u)return u.href}}catch(e){}return v}})}catch(e){}
['click','auxclick','mousedown','contextmenu'].forEach(function(t){document.addEventListener(t,function(ev){try{var a=ev.target&&ev.target.closest&&ev.target.closest('a[href],area[href],a[*|href]');if(!a)return;var h=a.getAttribute('href')||a.getAttribute('xlink:href');if(!h)return;var n=toP(h);if(n!==h&&String(n).indexOf(O+P)===0)a.setAttribute(a.hasAttribute('href')?'href':'xlink:href',n)}catch(e){}},true)});
document.addEventListener('submit',function(ev){try{var f=ev.target;if(!f||!f.getAttribute)return;var a=f.getAttribute('action');if(a!=null){var n=toP(a);if(n!==a)f.setAttribute('action',n)}}catch(e){}},true);
var RS=History.prototype.replaceState;function fix(){try{if(location.pathname.indexOf(P)!==0){var b=new URL(FB);var d=new URL(location.pathname+location.search+location.hash,b.origin);RS.call(history,history.state,'',P+b.protocol.slice(0,-1)+'/'+b.host+d.pathname+d.search+d.hash)}}catch(e){}}
var LK='',NT=0;function notify(){if(NT)return;NT=setTimeout(function(){NT=0;fix();try{var u=cur(),ti=document.title,k=u+'\n'+ti;if(k===LK)return;LK=k;if(parent!==window)parent.postMessage({__proxy:1,type:'nav',url:u,title:ti},O)}catch(e){}},250)}
['pushState','replaceState'].forEach(function(k){var f=History.prototype[k];History.prototype[k]=function(s,t,u){if(u!=null)arguments[2]=toP(u);var r=f.apply(this,arguments);notify();return r}});
function toSS(v){if(typeof v!=='string')return v;return v.split(',').map(function(p){var s=p.trim();if(!s)return s;var i=s.search(/\s/);return i<0?toP(s):toP(s.slice(0,i))+s.slice(i)}).join(', ')}
function hook(C,p,f){try{if(!C)return;f=f||toP;var d=Object.getOwnPropertyDescriptor(C.prototype,p);if(!d||!d.set)return;Object.defineProperty(C.prototype,p,{configurable:true,enumerable:d.enumerable,get:d.get,set:function(v){d.set.call(this,f(v))}})}catch(e){}}
function rwCSS(n){try{var els=[];if(n.nodeType===1&&n.tagName==='STYLE')els.push(n);if(n.querySelectorAll)els=els.concat(Array.prototype.slice.call(n.querySelectorAll('style')));els.forEach(function(el){var v=el.textContent;if(v){var next=toCSS(v);if(next!==v)el.textContent=next}})}catch(e){}}
function rw(n){try{if(!n||!n.querySelectorAll&&n.nodeType!==1)return;rwCSS(n);var els=[];if(n.nodeType===1)els.push(n);if(n.querySelectorAll)els=els.concat(Array.prototype.slice.call(n.querySelectorAll('[src],[href],[poster],[srcset],[action],[data-src],[data-srcset],[data-bg],[style]')));els.forEach(function(el){['src','href','poster','action','data-src','data-href','data-bg','data-background','data-lazy-src'].forEach(function(k){var v=el.getAttribute(k);if(v){var p=toP(v);if(p!==v)el.setAttribute(k,p)}});['srcset','data-srcset'].forEach(function(k){var ss=el.getAttribute(k);if(ss){var q=toSS(ss);if(q!==ss)el.setAttribute(k,q)}});var st=el.getAttribute('style');if(st){var cs=toCSS(st);if(cs!==st)el.setAttribute('style',cs)}})}catch(e){}}
function frames(n){try{if(!n||n.nodeType!==1)return;if(n.tagName==='IFRAME')installFrame(n);else Array.prototype.forEach.call(n.querySelectorAll('iframe'),installFrame)}catch(e){}}
// Same-origin blank helper frames have their own unpatched globals (Firebase,
// Sentry and ad SDKs grab a "clean" fetch/XHR from them). Patch them fully.
function hookInsert(w){try{if(!w||w.__pxyInsert===toP)return;var fresh=!w.__pxyInsert;w.__pxyInsert=toP;if(w!==window&&fresh)patchWin(w);
['appendChild','insertBefore','replaceChild'].forEach(function(k){var original=w.Node.prototype[k];w.Node.prototype[k]=function(n){rw(n);var r=original.apply(this,arguments);frames(n);return r}});
['append','prepend','replaceChildren','before','after','replaceWith'].forEach(function(k){var original=w.Element.prototype[k];if(original)w.Element.prototype[k]=function(){for(var i=0;i<arguments.length;i++)rw(arguments[i]);var r=original.apply(this,arguments);for(var j=0;j<arguments.length;j++)frames(arguments[j]);return r}});
// HTML strings (innerHTML etc.) bypass setters; fix resource attributes before the browser fetches them.
['innerHTML','outerHTML'].forEach(function(p){try{var d=Object.getOwnPropertyDescriptor(w.Element.prototype,p);if(!d||!d.set)return;Object.defineProperty(w.Element.prototype,p,{configurable:true,enumerable:d.enumerable,get:d.get,set:function(v){var t=p==='outerHTML'&&this.parentNode?this.parentNode:this;d.set.call(this,v);rw(t);frames(t)}})}catch(e){}});
try{var ia=w.Element.prototype.insertAdjacentHTML;w.Element.prototype.insertAdjacentHTML=function(){var r=ia.apply(this,arguments);var t=this.parentNode&&this.parentNode.nodeType===1?this.parentNode:this;rw(t);frames(t);return r}}catch(e){}
[[w.HTMLImageElement,'src'],[w.HTMLScriptElement,'src'],[w.HTMLLinkElement,'href'],[w.HTMLMediaElement,'src'],[w.HTMLSourceElement,'src'],[w.HTMLIFrameElement,'src'],[w.HTMLAnchorElement,'href'],[w.HTMLFormElement,'action'],[w.HTMLEmbedElement,'src'],[w.HTMLObjectElement,'data'],[w.HTMLTrackElement,'src'],[w.HTMLInputElement,'src'],[w.HTMLVideoElement,'poster']].forEach(function(x){hook(x[0],x[1])});
hook(w.HTMLImageElement,'srcset',toSS);hook(w.HTMLSourceElement,'srcset',toSS);hook(w.HTMLLinkElement,'imageSrcset',toSS);
try{var sp=w.CSSStyleDeclaration.prototype.setProperty;w.CSSStyleDeclaration.prototype.setProperty=function(n,v,p){if(typeof v==='string')v=toCSS(v);return sp.call(this,n,v,p)}}catch(e){}
try{var ir=w.CSSStyleSheet.prototype.insertRule;w.CSSStyleSheet.prototype.insertRule=function(r,i){return ir.call(this,toCSS(r),i)}}catch(e){}
try{var rs=w.CSSStyleSheet.prototype.replaceSync;if(rs)w.CSSStyleSheet.prototype.replaceSync=function(t){return rs.call(this,toCSS(t))};var rp=w.CSSStyleSheet.prototype.replace;if(rp)w.CSSStyleSheet.prototype.replace=function(t){return rp.call(this,toCSS(t))}}catch(e){}
['background','backgroundImage','borderImage','borderImageSource','listStyle','listStyleImage','mask','maskImage','cursor','content','cssText'].forEach(function(p){hook(w.CSSStyleDeclaration,p,toCSS)});
try{var sa=w.Element.prototype.setAttribute;w.Element.prototype.setAttribute=function(n,v){var l=String(n).toLowerCase();if(l==='integrity'||l==='nonce')return;if((l==='src'||l==='href'||l==='action'||l==='poster'||l==='data'||l==='formaction'||l==='data-src'||l==='data-href'||l==='data-bg'||l==='data-background'||l==='data-lazy-src')&&typeof v==='string')v=toP(v);else if((l==='srcset'||l==='imagesrcset'||l==='data-srcset')&&typeof v==='string')v=toSS(v);else if(l==='style'&&typeof v==='string')v=toCSS(v);return sa.call(this,n,v)}}catch(e){}
try{var cwd=Object.getOwnPropertyDescriptor(w.HTMLIFrameElement.prototype,'contentWindow');if(cwd&&cwd.get)Object.defineProperty(w.HTMLIFrameElement.prototype,'contentWindow',{configurable:true,get:function(){var cw=cwd.get.call(this);try{if(cw&&!cw.__pxyInsert&&cw.location.href==='about:blank')hookInsert(cw)}catch(e){}return cw}})}catch(e){}
}catch(e){}}
function installFrame(f){try{var u=f.getAttribute('src');if(!u||u==='about:blank'||/^javascript:/i.test(u)){hookInsert(f.contentWindow);if(!f.__pxyLoad){f.__pxyLoad=1;f.addEventListener('load',function(){try{hookInsert(f.contentWindow)}catch(e){}})}}}catch(e){}}
hookInsert(window);
// SDKs derive their chunk host from an anchor pointing at currentScript.src.
// Expose that anchor's upstream origin, not the shared proxy origin.
try{var ad=Object.getOwnPropertyDescriptor(HTMLAnchorElement.prototype,'origin');if(ad&&ad.get)Object.defineProperty(HTMLAnchorElement.prototype,'origin',{configurable:true,enumerable:ad.enumerable,get:function(){var href=this.href;try{var u=new URL(href);if(u.origin===O&&u.pathname.indexOf(P)===0){var upstream=parse(u.pathname+u.search);if(upstream)return upstream.origin}}catch(e){}return ad.get.call(this)}})}catch(e){}
try{var cd=Object.getOwnPropertyDescriptor(Document.prototype,'cookie');if(cd&&cd.set){Object.defineProperty(document,'cookie',{configurable:true,get:function(){return cd.get.call(document)},set:function(v){try{var cu=new URL(cur());var parts=String(v).split(';').filter(function(x){return !/^\s*(domain|path)\s*=/i.test(x)});parts.push('path='+P+cu.protocol.slice(0,-1)+'/'+cu.host+'/');v=parts.join(';')}catch(e){}cd.set.call(document,v)}})}}catch(e){}
window.addEventListener('popstate',notify);window.addEventListener('hashchange',notify);document.addEventListener('DOMContentLoaded',notify);window.addEventListener('load',notify);
function wt(){try{var t=document.querySelector('head title');if(t)new MutationObserver(notify).observe(t,{childList:true,characterData:true,subtree:true})}catch(e){}}document.addEventListener('DOMContentLoaded',wt);
})();`;

export function buildRuntime(targetHref: string): string {
  const safe = (v: string) => JSON.stringify(v).replace(/</g, "\\u003c");
  return RUNTIME.replace("__PREFIX__", safe(PROXY_PREFIX)).replace("__TARGET__", safe(targetHref));
}
