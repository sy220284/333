// The reading mirror may group painted paragraphs, never fetch new game content.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const shell=fs.readFileSync('shared/shell.js','utf8'),names=['label','wrap','paragraph','heading'];
const source=names.map(n=>{const m=shell.match(new RegExp('function '+n+'\\([^]*?\\n}'));assert(m,n);return m[0]}).join('\n');
const draws=[],c={measureText:t=>({width:[...t].length*10}),fillText:(...x)=>draws.push(x)};
const ctx=vm.createContext({c,ink:'#fff',accessibleCapture:true,accessibleText:['已显示标题'],accessibleTitles:[]});vm.runInContext(source,ctx);
const prose='这是当前正在阅读的证词，宽度再窄也应完整连读。\n第二段是已显示补充。';ctx.prose=prose;
vm.runInContext('paragraph(prose,100,80,15)',ctx);
assert.deepEqual(Array.from(ctx.accessibleText),['已显示标题',...prose.split('\n')],'Canvas soft-wrap lines must become coherent reading paragraphs');
assert.equal(draws.map(d=>d[0]).join(''),prose.replace(/\n/g,''),'every captured character was painted');
assert(draws.length>2,'fixture actually soft-wraps');
const before=JSON.stringify(ctx.accessibleText);ctx.accessibleCapture=false;vm.runInContext('paragraph("装饰而非正文",150)',ctx);assert.equal(JSON.stringify(ctx.accessibleText),before);
ctx.accessibleCapture=true;vm.runInContext('heading("当前展品",200)',ctx);assert(ctx.accessibleTitles.includes('当前展品'),'painted heading preserves its hierarchy');
assert.equal(ctx.accessibleText.at(-1),'当前展品');
console.log('R17 reading: painted-only paragraph reflow, explicit line breaks, heading role and inactive capture passed');
