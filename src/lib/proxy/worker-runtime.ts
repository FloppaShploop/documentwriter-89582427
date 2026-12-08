import { PROXY_PREFIX } from "./url";

/** Workers have no window/document, so they need their own request hooks. */
export function buildWorkerRuntime(targetHref: string): string {
  const safe = (value: string) => JSON.stringify(value).replace(/</g, "\\u003c");
  return `;(function(){
if(self.__pxyWorker)return;self.__pxyWorker=1;
var P=${safe(PROXY_PREFIX)},B=${safe(targetHref)},O=self.location.origin;
function route(value){
var s=String(value);if(!s||/^(data|blob):/i.test(s))return value;
try{var u=new URL(s,B);if(u.origin===O&&u.pathname.indexOf(P)===0)return u.href;
if(u.origin===O)u=new URL(u.pathname+u.search+u.hash,B);
if(!/^https?:$/.test(u.protocol))return value;
return O+P+u.protocol.slice(0,-1)+'/'+u.host+u.pathname+u.search+u.hash;
}catch(e){return value}}
var R=self.Request,F=self.fetch;
self.fetch=function(input,init){
if(input instanceof R){var dest=route(input.url);if(dest!==input.url)input=new R(dest,input);}
else input=route(input);return F.call(self,input,init)};
var N=function(input,init){return new R(input instanceof R?input:route(input),init)};
N.prototype=R.prototype;Object.setPrototypeOf(N,R);self.Request=N;
if(self.importScripts){var original=self.importScripts;self.importScripts=function(){return original.apply(self,Array.prototype.map.call(arguments,route))}};
if(self.XMLHttpRequest){var open=self.XMLHttpRequest.prototype.open;self.XMLHttpRequest.prototype.open=function(method,url){arguments[1]=route(url);return open.apply(this,arguments)}};
})();\n`;
}