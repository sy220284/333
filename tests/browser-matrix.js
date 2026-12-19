// Test-only gate: every maintained browser suite is reachable from the opt-in full plan.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const dir=path.join(__dirname,'browser');
assert(fs.existsSync(path.join(dir,'ci-matrix.cjs')),'R18 CI matrix entry is missing');
const {plan,parseArgs,taskEnvironment}=require('./browser/ci-matrix.cjs');
const {widths}=require('./browser/matrix-widths.cjs');
const {transportAdapter}=require('./browser/http-suite.cjs');
const full=plan({profile:'full'}),quick=plan({profile:'quick'});
const expected=fs.readdirSync(dir).filter(n=>n.endsWith('.cjs')&&!['http-suite.cjs','ci-matrix.cjs','matrix-widths.cjs'].includes(n)).map(n=>n.slice(0,-4)).sort();
assert.deepEqual([...new Set(full.map(t=>t.suite))].sort(),expected,'full plan must register every browser suite');
assert.equal(new Set(full.map(t=>t.id)).size,full.length,'task IDs must be unique');
assert.equal(quick.length,8,'quick must remain the approved eight representative tasks');
assert(quick.length<full.length/2,'default must stay a bounded representative gate');
for(const suite of ['smoke','r15-independent','r16-independent','r17-independent'])assert(quick.some(t=>t.suite===suite));
for(const profile of ['quick','full'])for(const n of [1,2,4,8]){
 const all=plan({profile}),parts=Array.from({length:n},(_,i)=>plan({profile,shard:`${i+1}/${n}`}));
 assert.deepEqual(parts.flat().map(t=>t.id).sort(),all.map(t=>t.id).sort(),'shards must form an exact partition');
 assert.equal(new Set(parts.flat().map(t=>t.id)).size,all.length,'shards must not repeat matrices');
}
assert.deepEqual(widths({}),[320,390]);assert.deepEqual(widths({BROWSER_WIDTH:'320'}),[320]);assert.deepEqual(widths({BROWSER_WIDTH:'390'}),[390]);
for(const v of ['0','abc','320,390','320.0','-1'])assert.throws(()=>widths({BROWSER_WIDTH:v}),/BROWSER_WIDTH/);
for(const v of ['0/2','3/2','1/0','x','1/2/3'])assert.throws(()=>plan({shard:v}),/shard/);
assert.throws(()=>plan({profile:'unknown'}),/profile/);assert.throws(()=>parseArgs(['--unknown']),/Unknown/);
assert.throws(()=>parseArgs(['--profile']),/value/);assert.throws(()=>plan({tasks:['misspelled-task']}),/Unknown task/);
assert.deepEqual(parseArgs([]),{profile:'quick'});
const env=taskEnvironment(quick[0],{PATH:'/bin',CHROMIUM_PATH:'/tmp/engine',R17_RED:'1',R15_ROOT:'/old/tree',R9_GAMES:'partial',HTTP_SUITE_OUT:'/old/out',BROWSER_WIDTH:'111'});
assert.equal(env.PATH,'/bin');assert.equal(env.CHROMIUM_PATH,'/tmp/engine');for(const k of ['R17_RED','R15_ROOT','R9_GAMES','HTTP_SUITE_OUT'])assert(!Object.hasOwn(env,k),'stale test environment leaked '+k);
assert.equal(env.BROWSER_WIDTH,quick[0].env.BROWSER_WIDTH);
for(const task of full){
 const file=path.join(dir,task.suite+'.cjs'),source=fs.readFileSync(file,'utf8'),adapted=transportAdapter(source,file).text;
 // Existing assertion lines and numerical waits are byte-preserved by transport adaptation.
 const waits=s=>s.match(/setDefault(?:Navigation)?Timeout\(\d+\)|waitForTimeout\(\d+\)/g)||[];
 assert.deepEqual(waits(adapted),waits(source),task.suite+' changed a timeout');
 const assertions=s=>s.replace(/process\.env\.CHROMIUM_PATH\s*\|\|\s*(['\"])\/tmp\/chromium\1/g,'process.env.CHROMIUM_PATH').split('\n').filter(l=>/\bassert(?:\.|\()/.test(l)&&!/__dirname|node:url/.test(l));
 assert.deepEqual(assertions(adapted),assertions(source),task.suite+' changed assertions');
 assert(!adapted.includes("process.env.CHROMIUM_PATH||'/tmp/chromium'"),'CI must not require a workstation browser');
}
console.log(`Browser matrix: ${expected.length} suites, ${full.length} full tasks, ${quick.length} quick tasks; shard partition, width/env validation and transport invariants passed`);
