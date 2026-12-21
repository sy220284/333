// Sequential, loopback-HTTP test orchestration. Does not edit or dispatch CI workflows.
// Default is a representative gate, not a claim of full regression coverage.
// Examples: npm run test:ci -- --list; npm run test:ci -- --shard 1/4
// Opt-in heavy gate: npm run test:ci -- --profile full --list
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {spawn}=require('node:child_process');
function catalog(){
 const rows=[];
 const add=(suite,env={},suffix='')=>rows.push({id:suite+(suffix?'-'+suffix:''),suite,env});
 const split=(suite,key,env={},suffix='')=>{for(const width of[320,390])add(suite,{...env,[key]:String(width)},[suffix,width].filter(Boolean).join('-'))};
 split('smoke','BROWSER_WIDTH');split('r9','R9_WIDTH');add('r10-social');
 add('r12-auction');split('r12-draw','R12_WIDTHS');add('r12-floor');
 split('r13-family','R13_WIDTH');split('r13-future','R13_WIDTH');split('r13-god','R13_GOD_WIDTH',{R13_GOD_MODES:'success,failure,scarred'});
 add('r14-save');split('r14-diary','R14_WIDTH');split('r14-town','R14_TOWN_WIDTH');
 add('r15-party');add('r15-party',{R15_PARTY_MODE:'fixtures'},'fixtures');
 add('r15-relay'); // Includes the original one real-minute timeout route, once.
 add('r15-relay',{R15_CHAPTER:'station',R15_SKIP_TIMEOUT:'1'},'station');
 add('r15-keyboard');split('r15-independent','BROWSER_WIDTH');
 add('r16-motion',{R16_PHASE:'idle'},'idle');
 for(const game of[2,8,10])add('r16-motion',{R16_PHASE:'journey',R16_GAME:String(game)},'journey-'+game);
 for(const route of['rescue','books','legacy'])split('r16-evidence','R16_WIDTHS',{R16_CASES:route},route);
 add('r16-landscape');split('r16-independent','BROWSER_WIDTH');
 split('r17-diarykeys','R17_WIDTHS');split('r17-familykeys','R17_WIDTHS');add('r17-reading');split('r17-independent','R17_WIDTHS');
 split('r18-godkeys','R18_WIDTHS');split('r18-townkeys','R18_WIDTHS');
 split('r18-independent','R18_WIDTHS');add('r18-independent',{R18_CASES:'resilience',R18_ENTRIES:'index.html',R18_WIDTHS:'320'},'resilience');
 split('r19-party','R19_WIDTHS');split('r19-relaykeys','R19_WIDTHS');
 split('r20-floorkeys','R20_WIDTHS');split('r20-draw-browser','R20_WIDTHS');split('r20-draw-storage','R20_WIDTHS');add('r20-draw-actions');
 return rows;
}
function plan({profile='quick',shard,tasks}={}){
 assert(['quick','full'].includes(profile),'Unknown profile '+profile);
 let rows=catalog();
 if(profile==='quick')rows=rows.filter(r=>['smoke','r15-independent','r16-independent','r17-independent'].includes(r.suite)).map(r=>r.suite==='r15-independent'?{...r,env:{...r.env,R15_QA_CASES:'quota'}}:r);
 if(tasks){assert(Array.isArray(tasks)&&tasks.length,'tasks must be nonempty');for(const id of tasks)assert(rows.some(r=>r.id===id),'Unknown task '+id);rows=rows.filter(r=>tasks.includes(r.id))}
 if(shard){assert(/^[1-9]\d*\/[1-9]\d*$/.test(shard),'shard must be INDEX/COUNT');const[index,count]=shard.split('/').map(Number);assert(index<=count&&count<=64,'shard must be within 1..COUNT and COUNT<=64');rows=rows.filter((_,i)=>i%count===index-1)}
 return rows;
}
function parseArgs(args){
 const opts={profile:'quick'};
 for(let i=0;i<args.length;i++){
  const arg=args[i];if(arg==='--list'){opts.list=true;continue}
  assert(['--profile','--shard','--task'].includes(arg),'Unknown option '+arg);
  const value=args[++i];assert(value&&!value.startsWith('--'),'Missing value for '+arg);
  if(arg==='--task')(opts.tasks||=[]).push(value);else opts[arg.slice(2)]=value;
 }
 return opts;
}
function taskEnvironment(task,input=process.env){
 const env={...input};
 // A leftover RED flag, old worktree or case filter must never silently shrink the gate.
 for(const key of Object.keys(env))if(/^(R\d+_|BROWSER_WIDTH|HTTP_SUITE_)/.test(key))delete env[key];
 return{...env,...task.env};
}
async function main(){
 const opts=parseArgs(process.argv.slice(2)),tasks=plan(opts);
 if(opts.list){console.log(JSON.stringify({profile:opts.profile,shard:opts.shard||'all',tasks},null,2));return}
 assert(tasks.length,'Selected shard is empty; inspect --list before choosing a shard count');
 const out=process.env.BROWSER_MATRIX_OUT?path.resolve(process.env.BROWSER_MATRIX_OUT):fs.mkdtempSync(path.join(os.tmpdir(),'333-browser-matrix-'));
 const root=fs.realpathSync(path.resolve(__dirname,'../..'));
 assert(out!==root&&!out.startsWith(root+path.sep),'Keep evidence outside candidate');fs.mkdirSync(out,{recursive:true});
 const report={profile:opts.profile,shard:opts.shard||'all',startedAt:new Date().toISOString(),tasks:[]},start=Date.now();let failed=false;
 try{for(const task of tasks){
  const begin=Date.now(),target=path.join(out,task.id),env=taskEnvironment(task);fs.mkdirSync(target,{recursive:true});env.HTTP_SUITE_OUT=target;
  // Existing optional artifacts stay private and separated by task.
  for(const key of['R15_PARTY_OUT','R15_RELAY_EVIDENCE','R16_MOTION_OUT','R16_QA_OUT','R17_QA_OUT','R20_OUT'])env[key]=path.join(target,'artifacts');
  console.log('TASK',task.id,'profile='+opts.profile);
  const code=await new Promise((resolve,reject)=>{const child=spawn(process.execPath,[path.join(__dirname,'http-suite.cjs'),task.suite],{cwd:root,env,stdio:'inherit'});child.on('error',reject);child.on('exit',(code,signal)=>resolve(signal?'signal:'+signal:code))});
  report.tasks.push({...task,exit:code,elapsedMs:Date.now()-begin});if(code!==0)failed=true;
  fs.writeFileSync(path.join(out,'matrix-result.json'),JSON.stringify({...report,elapsedMs:Date.now()-start},null,2));
 }}catch(error){failed=true;report.error=String(error);throw error}finally{report.elapsedMs=Date.now()-start;fs.writeFileSync(path.join(out,'matrix-result.json'),JSON.stringify(report,null,2));console.log('MATRIX',failed?'FAIL':'PASS',report.elapsedMs+'ms',out)}
 if(failed)process.exitCode=1;
}
module.exports={catalog,plan,parseArgs,taskEnvironment};
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1});
