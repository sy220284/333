// Run existing player-journey suites over loopback HTTP without changing their assertions.
// Usage: NODE_PATH=... CHROMIUM_PATH=... node tests/browser/http-suite.cjs smoke r9 ...
// Sequential suites only. HTTP_SUITE_OUT optionally preserves private logs; no uploads or CI edits.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),http=require('node:http');
const assert=require('node:assert/strict'),{spawn,execFileSync}=require('node:child_process'),{createHash}=require('node:crypto');
const root=fs.realpathSync(path.resolve(__dirname,'../..'));
const defaultNames=['smoke','r9','r10-social','r12-auction','r12-draw','r12-floor','r13-family','r13-future','r13-god','r14-save','r14-diary','r14-town'];
const hash=s=>createHash('sha256').update(s).digest('hex');
function git(...args){return execFileSync('git',args,{cwd:root,encoding:'utf8'}).trim()}
function transportAdapter(original,file){
 let text=original;const changes=[];
 function change(re,replacement,label){let count=0;text=text.replace(re,(...args)=>{count++;return typeof replacement==='function'?replacement(...args):replacement});if(count)changes.push({label,count})}
 change(/__dirname/g,JSON.stringify(path.dirname(file)),'original module directory');
 change(/require\((['"])(\.[^'"]+)\1\)/g,(_,q,value)=>'require('+JSON.stringify(path.resolve(path.dirname(file),value))+')','original relative dependencies');
 // The helpers are lexical-only transport adapters. All assertion expressions and timeouts stay intact.
 change(/require\((['"])node:url\1\)/g,"({...require('node:url'),pathToFileURL:p=>{const rel=path.relative(process.env.HTTP_SUITE_ROOT,p);if(rel.startsWith('..')||path.isAbsolute(rel))throw Error('HTTP fixture outside candidate: '+p);return new URL(rel.split(path.sep).map(encodeURIComponent).join('/'),process.env.HTTP_SUITE_ORIGIN)}})",'candidate files over HTTP');
 change(/offline:\s*true/g,'offline:false','allow loopback transport');
 change(/process\.env\.CHROMIUM_PATH\s*\|\|\s*(['\"])\/tmp\/chromium\1/g,'process.env.CHROMIUM_PATH','use explicit browser or installed Playwright');
 change(/'file:\/\/'\+root\+'\/'\+entry/g,'new URL(entry,process.env.HTTP_SUITE_ORIGIN).href','literal entry URL over HTTP');
 if(!changes.some(c=>/over HTTP/.test(c.label))){
  if(original.includes('http.createServer(')||(/require\(['"]\.\/r20-draw-browser\.cjs['"]\)/.test(original)&&fs.readFileSync(path.join(path.dirname(file),'r20-draw-browser.cjs'),'utf8').includes('http.createServer(')))changes.push({label:'suite owns loopback HTTP',count:1});
  else throw Error('No known transport entry in '+file);
 }
 return{text,changes};
}
async function main(){
 const names=process.argv.slice(2);if(!names.length)names.push(...defaultNames);
 for(const n of names)assert(/^[a-z0-9-]+$/.test(n)&&n!=='http-suite','Invalid suite name '+n);
 const before={head:git('rev-parse','HEAD'),tree:git('rev-parse','HEAD^{tree}'),status:git('status','--porcelain=v1')};
 const out=process.env.HTTP_SUITE_OUT?path.resolve(process.env.HTTP_SUITE_OUT):fs.mkdtempSync(path.join(os.tmpdir(),'333-http-suite-'));
 assert(!out.startsWith(root+path.sep),'Keep evidence outside candidate');fs.mkdirSync(out,{recursive:true});
 const server=http.createServer((req,res)=>{try{
  const pathname=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);
  if(pathname==='/favicon.ico'){res.writeHead(204).end();return}
  const f=fs.realpathSync(path.resolve(root,'.'+pathname));assert(f.startsWith(root+path.sep)&&fs.statSync(f).isFile());
  res.writeHead(200,{'Content-Type':({'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.jpg':'image/jpeg','.png':'image/png','.json':'application/json'}[path.extname(f)]||'application/octet-stream'),'Cache-Control':'no-store'});fs.createReadStream(f).pipe(res);
 }catch{res.writeHead(404).end()}});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const origin='http://127.0.0.1:'+server.address().port+'/';
 const result={before,node:process.version,origin,suites:[]};let failed=false;
 try{for(const name of names){
  const file=path.join(root,'tests/browser',name+'.cjs'),original=fs.readFileSync(file,'utf8'),adapted=transportAdapter(original,file),dest=path.join(out,name+'.http.cjs');
  fs.writeFileSync(dest,adapted.text);const started=Date.now();const fd=fs.openSync(path.join(out,name+'.log'),'w');console.log('RUN',name,new Date().toISOString());
  const code=await new Promise((resolve,reject)=>{const child=spawn(process.execPath,[dest],{cwd:root,stdio:['ignore',fd,fd],env:{...process.env,NODE_PATH:[path.join(root,'tests/browser/node_modules'),process.env.NODE_PATH].filter(Boolean).join(path.delimiter),HTTP_SUITE_ROOT:root,HTTP_SUITE_ORIGIN:origin,R12_ROOT:root,R13_GOD_MODES:process.env.R13_GOD_MODES||'success,failure,scarred'}});child.on('error',reject);child.on('exit',resolve)});fs.closeSync(fd);
  const row={name,source:path.relative(root,file),sourceSha256:hash(original),adaptedSha256:hash(adapted.text),changes:adapted.changes,exit:code,elapsedMs:Date.now()-started};result.suites.push(row);console.log(code===0?'PASS':'FAIL',name,'exit='+code);if(code!==0){failed=true;console.error(fs.readFileSync(path.join(out,name+'.log'),'utf8').split('\n').slice(-24).join('\n'))}
  assert.equal(hash(fs.readFileSync(file,'utf8')),row.sourceSha256,'Suite source changed during run');
 }}finally{await new Promise(resolve=>server.close(resolve));result.after={head:git('rev-parse','HEAD'),tree:git('rev-parse','HEAD^{tree}'),status:git('status','--porcelain=v1')};result.unchanged=JSON.stringify(result.before)===JSON.stringify(result.after);fs.writeFileSync(path.join(out,'result.json'),JSON.stringify(result,null,2));console.log('EVIDENCE',out);}
 assert(result.unchanged,'Candidate changed during suite');if(failed)process.exitCode=1;
}
module.exports={transportAdapter};if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1});
