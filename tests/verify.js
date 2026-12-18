// 在私有临时目录重建，确保待提交版本真实可复现。
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),assert=require('node:assert/strict')
const {execFileSync}=require('node:child_process')
const root=path.resolve(__dirname,'..')
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'wx333-'))
const games=fs.readdirSync(root).filter(n=>fs.existsSync(path.join(root,n,'project.config.json')))
function run(script,cwd=root){
 execFileSync(process.execPath,[script],{cwd,stdio:'inherit'})
}
function same(file){
 const src=fs.readFileSync(path.join(root,file))
 const out=fs.readFileSync(path.join(temp,file))
 assert(src.equals(out),'派生文件需要重新生成：'+file)
}
try{
 run('tests/preflight.js')
 for(const item of ['shared','tools','index.html','tests/preview.js',...games]){
   fs.cpSync(path.join(root,item),path.join(temp,item),{recursive:true})
 }
 run('tools/sync.js',temp)
 for(const dir of games){
  same(dir+'/client/game.js')
  const jpg=fs.readFileSync(path.join(root,dir,'client','scene.jpg'))
  assert(jpg.length>5000&&jpg.readUInt16BE(0)===0xffd8&&jpg.readUInt16BE(jpg.length-2)===0xffd9,dir+' 插画缺失或损坏')
 }
 run('tests/preview.js',temp)
 same('试玩.html')
 run('tests/home-onboarding.js')
 run('tests/check.js')
 run('tests/cloud.js')
 run('tests/rooms.js')
 run('tests/balance.js')
 run('tests/play-shell-social.js')
 run('tests/play-marquee.js')
 run('tests/secondary.js')
 run('tests/play-marquee-round2.js')
 run('tests/secondary-round2.js')
 run('tests/play-browser-resize.js')
 run('tests/play-native-audio.js')
 run('tests/cloud-races.js')
 run('tests/craft-round3.js')
 run('tests/mystery-round3.js')
 run('tests/story-round3.js')
 run('tests/social-round3.js')
 run('tests/craft-round4.js')
 run('tests/floor-round4.js')
 run('tests/future-round4.js')
 run('tests/time-round4.js')
 run('tests/story-round4.js')
 run('tests/social-round4.js')
 run('tests/art-shell.js')
 run('tests/art-craft-round5.js')
 run('tests/art-mystery-round5.js')
 run('tests/art-social-round5.js')
 run('tests/art-story-round5.js')
 run('tests/gameplay-craft-round6.js')
 run('tests/gameplay-mystery-round6.js')
 run('tests/gameplay-social-round6.js')
 run('tests/gameplay-story-round6.js')
 for(const lane of ['craft','mystery','story','social'])run('tests/r9-'+lane+'.js')
 console.log('十款独立包、插画、单文件和房间规则通过检查')
}finally{
 fs.rmSync(temp,{recursive:true,force:true})
}
