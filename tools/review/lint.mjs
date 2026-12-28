// Data checks for the dashboard. Prints problems and exits 1 if there are any.
import fs from "fs"; import path from "path"; import {fileURLToPath} from "url"; import {Ed} from "./ed.mjs";
const D=path.dirname(fileURLToPath(import.meta.url)); const F=path.join(D,"../../src/components/WorldConflictDebrief.jsx");
const src=fs.readFileSync(F,"utf8"), e=new Ed(src), bad=[], ok=(c,m)=>{if(!c)bad.push(m)};
const REPORT_NOW=new Date(src.match(/const REPORT_NOW\s*=\s*new Date\("([^"]+)"\)/)[1]);
const get=n=>{const d=e.all.find(v=>v.type==="VariableDeclarator"&&v.id.name===n&&v.init);if(!d){bad.push("missing "+n);return null}return new Function("REPORT_NOW","return "+e.t(d.init))(REPORT_NOW)};
const day=s=>Date.parse(String(s).replace(/(\w{3} \d+)[–-][^,]*,/,"$1,")+" 12:00 UTC");
const news=get("NEWS_ALL")||[], ids=news.map(n=>n.id);
ok(REPORT_NOW<=Date.now()+36e5,"REPORT_NOW is in the future");
ok(new Set(ids).size===ids.length,"duplicate news ids"); ok(news.filter(n=>n.lead).length===1,"there must be exactly one lead story");
for(const n of news){ok(!(day(n.publishedAt)>REPORT_NOW.getTime()+864e5),"future news date "+n.id);ok(["critical","major","watch","moderate"].includes(n.severity),"severity "+n.id);ok(n.bullets?.length&&n.bullets.every(b=>b.includes("—")),"bullet without a source "+n.id)}
for(const b of ["BRIEFING","UKRAINE_BRIEFING","IRAN_BRIEFING","ESCALATION_BRIEFING"]){const o=get(b);ok(o&&o.summaryShort&&o.summary&&o.watch&&Array.isArray(o.assessment)&&o.assessment.every(a=>a.cat&&a.text),b+" is missing a field")}
const L=get("LOSSES").ukraine, fig=get("FIGURES"), per=L.find(x=>x.id===1||/ersonnel/.test(x.category)), cas=get("CASUALTIES");
ok(per&&per.total===fig.ruPersonnelTotal,"FIGURES.ruPersonnelTotal differs from LOSSES"); ok(per&&per.todayChange===fig.ruPersonnelDaily,"FIGURES.ruPersonnelDaily differs from LOSSES");
ok(per&&+per.todayChange.replace(/\D/g,"")===cas.at(-1).value,"last CASUALTIES point differs from the personnel change");
const U=get("TAB_UPDATES"), S=get("SECTION_TAB_LISTS"); let tabs=0;
for(const s in S)for(const t of S[s]){tabs++;ok(U[s]?.[t.id]?.length,`no Latest items for ${s}/${t.id}`)}
for(const s in U)for(const t in U[s])ok(S[s]?.some(x=>x.id===t),`Latest items for a tab that does not exist: ${s}/${t}`);
const P=get("POLITICAL_CALENDAR")||[]; for(const p of P)if(/upcoming/i.test(p.status||"")&&day(p.date)<REPORT_NOW-864e5)bad.push("past calendar entry still marked Upcoming: "+p.label);
console.log(`build ${src.match(/BUILD_NUMBER=(\d+)/)[1]} · ${REPORT_NOW.toISOString()} · ${news.length} stories · ${tabs} tabs`); console.log(bad.length?"PROBLEMS\n- "+bad.join("\n- "):"data ok"); process.exit(bad.length?1:0);
