import {build} from "esbuild"; import fs from "fs"; import path from "path"; import {fileURLToPath} from "url";
const D=path.dirname(fileURLToPath(import.meta.url)); process.chdir(D); fs.mkdirSync("out",{recursive:true});
const r=await build({entryPoints:["entry.jsx"],bundle:true,minify:true,format:"iife",write:false,charset:"ascii",jsx:"transform",tsconfigRaw:{compilerOptions:{jsx:"react"}},nodePaths:[path.join(D,"node_modules")],alias:{react:path.join(D,"shim/react.cjs")},inject:[path.join(D,"inject.js")],define:{"process.env.NODE_ENV":'"production"'},loader:{".jpg":"dataurl"},logLevel:"info"});
const js=r.outputFiles[0].text.replaceAll("</script","<\\/script");
const head=`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>World Conflict Debrief</title>
<meta name="claude:search" content="Interactive open-source dashboard of active and simmering conflicts, updated daily. Browse a daily front page, theater cards and deep-dive tabs for Ukraine, Iran and Hormuz, Israel and the Levant, Taiwan and the South China Sea, the Americas, Africa, South Asia and great-power rivalry. Dark and light themes, search, timelines, maps and charts.">
<style>
:root{--bg:#0d0f12;--fg:#f1efe9;--sub:#9a958d;color-scheme:dark;box-sizing:border-box;padding-top:env(safe-area-inset-top,0px)}
html,body{margin:0;background:var(--bg);color:var(--fg)}img{max-width:100%}#root{min-height:100vh}
#boot{padding:48px 16px;font:500 12px/1.5 "IBM Plex Mono",monospace;color:var(--sub)}
</style></head><body><div id="root"><div id="boot">Loading World Conflict Debrief…</div></div>
<script src="https://cdnjs.cloudflare.com/ajax/libs/react/18.3.1/umd/react.production.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/react-dom/18.3.1/umd/react-dom.production.min.js"></script>
<script>
`;
fs.writeFileSync("out/index.html",head+js+"\n</script></body></html>");console.log("bytes",fs.statSync("out/index.html").size);
