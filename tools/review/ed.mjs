import fs from 'fs'; import {parse} from '@babel/parser'; import MagicString from 'magic-string';
export class Ed{
 constructor(src){this.set(src)}
 set(src){this.src=src;this.ast=parse(src,{sourceType:'module',plugins:['jsx']});this.ms=new MagicString(src);this.par=new Map();this.all=[];
  const w=(n,p)=>{if(!n||typeof n.type!=='string')return;this.par.set(n,p);this.all.push(n);for(const k in n){if(k==='loc'||k==='tokens'||k==='comments'||k.endsWith('Comments')||k==='extra')continue;const v=n[k];if(Array.isArray(v))v.forEach(x=>x&&w(x,n));else if(v&&typeof v==='object')w(v,n)}};w(this.ast.program,null)}
 commit(){this.set(this.ms.toString())}
 t(n){return this.src.slice(n.start,n.end)}
 nm(n){return n.type==='JSXElement'?(n.openingElement.name.name||''):n.type==='JSXFragment'?'<>':''}
 scope(s){if(!s)return [0,this.src.length];const f=this.all.find(n=>(n.type==='FunctionDeclaration'&&n.id.name===s)||(n.type==='VariableDeclarator'&&n.id.name===s&&this.par.get(this.par.get(n)).type==='Program'));if(f)return[f.start,f.end];
   const [fn,tab]=s.split(':');const F=this.scope(fn);const l=this.all.filter(n=>n.type==='LogicalExpression'&&n.start>=F[0]&&n.end<=F[1]&&this.t(n.left).replace(/\s/g,'')===`tab==="${tab}"`);if(l.length!==1)throw Error('scope '+s+' '+l.length);return[l[0].start,l[0].end]}
 log(a,x){const y=x.replace(/style=\{\{(?:[^{}]|\{[^{}]*\})*\}\}/g,'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ');console.log(a,y.split(' ').length+'w',y.slice(0,110))}
 child(n){let p=this.par.get(n);while(p&&p.type!=='JSXElement'&&p.type!=='JSXFragment'){n=p;p=this.par.get(n)}return n}
 kids(p){return p.children}
 rm(n,why){this.log('  - '+why,this.t(n));this.ms.remove(n.start,n.end)}
 el(sc,m,names){const[a,b]=this.scope(sc);const c=this.all.filter(n=>n.type==='JSXElement'&&n.start>=a&&n.end<=b&&names.includes(this.nm(n))&&this.t(n).includes(m)).sort((x,y)=>(x.end-x.start)-(y.end-y.start))[0];if(!c)throw Error('el '+sc+' '+m);this.rm(this.child(c),`${sc}`);return c}
 sec(sc,m){const[a,b]=this.scope(sc);const h=this.all.find(n=>n.type==='JSXElement'&&n.start>=a&&n.end<=b&&this.nm(n)==='ST'&&this.t(n).toLowerCase().includes(m.toLowerCase()));if(!h)throw Error('sec '+sc+' '+m);const p=this.par.get(h);const ks=p.children;let i=ks.indexOf(h),j=i+1;while(j<ks.length&&!(ks[j].type==='JSXElement'&&['ST','CollapsibleSection','EventsTimeline','KeyTimeline','MoreButton'].includes(this.nm(ks[j]))))j++;const e=j<ks.length?ks[j].start:ks[ks.length-1].end;this.log('  - sec '+sc,this.src.slice(h.start,e));this.ms.remove(h.start,e)}
 obj(sc,m){const[a,b]=this.scope(sc);const c=this.all.filter(n=>n.type==='ObjectExpression'&&n.start>=a&&n.end<=b&&this.par.get(n)?.type==='ArrayExpression'&&this.t(n).includes(m)).sort((x,y)=>(x.end-x.start)-(y.end-y.start))[0];if(!c)throw Error('obj '+sc+' '+m);const A=this.par.get(c).elements,i=A.indexOf(c);this.log('  - item '+sc,this.t(c));if(i<A.length-1)this.ms.remove(c.start,A[i+1].start);else if(i>0)this.ms.remove(A[i-1].end,c.end);else this.ms.remove(c.start,c.end)}
 tab(fn,id){const[a,b]=this.scope(fn);const l=this.all.filter(n=>n.type==='LogicalExpression'&&n.start>=a&&n.end<=b&&['tab','sub'].some(v=>this.t(n.left).replace(/\s/g,'')===`${v}==="${id}"`));if(!l.length)throw Error('tab '+fn+' '+id);l.forEach(n=>this.rm(this.child(n),`TAB ${fn}/${id}`))}
 rep(a,b,n=1){const c=this.src.split(a).length-1;if(c!==n)throw Error('rep '+c+' '+a.slice(0,80));let i=-1;while((i=this.src.indexOf(a,i+1))>=0)this.ms.overwrite(i,i+a.length,b||' ')}
}
