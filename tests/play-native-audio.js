
function verifyAudio(read, assert, runInNewContext) {
    const source=read('如果那天/client/game.js'), title='如果那天'
    function boot({throwFs=false,web=false}={}) {
        const calls=[], files=new Map(), handlers={}, stored=new Map()
        let clock=1800000000000, webPlayed=0
        const canvas=new Proxy({
            createLinearGradient:()=>({addColorStop(){}}),
            createRadialGradient:()=>({addColorStop(){}}),
            measureText:s=>({width:[...String(s)].length*15})
        },{get:(o,k)=>o[k]??(()=>{})})
        const wx={
            env:{USER_DATA_PATH:'wxfile://usr'},
            getWindowInfo:()=>({windowWidth:360,windowHeight:694,pixelRatio:1}),
            createCanvas:()=>({getContext:()=>canvas}),
            getStorageSync:k=>stored.get(k),
            setStorageSync:(k,v)=>stored.set(k,v),
            onTouchStart:f=>{handlers.tap=f},onTouchMove(){},onTouchEnd(){},onHide(){},onShow(){},
            getFileSystemManager:()=>({writeFileSync(path,data){
                calls.push(['write',path])
                if(throwFs)throw Error('用户目录暂不可用')
                files.set(path,data)
            }}),
            createInnerAudioContext:()=>{
                calls.push(['create'])
                return {src:'',volume:1,stop(){},onError(){},play(){calls.push(['play',this.src,this.volume])}}
            }
        }
        const globals={wx,requestAnimationFrame(){},Date:class extends Date {static now(){return clock}}}
        if(web)globals.AudioContext=class {
            currentTime=0
            createOscillator(){return {frequency:{},connect(){},start(){webPlayed++},stop(){}}}
            createGain(){return {gain:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){}}}
        }
        runInNewContext(source+'\nthis.tapAt=(x,y)=>wxFire(x*scale+ox,y*scale+oy);this.sound=sfx;',Object.assign(globals,{
            wxFire:(x,y)=>{clock+=150;handlers.tap({touches:[{clientX:x,clientY:y}]})}
        }))
        return {tap:globals.tapAt,sound:globals.sound,calls,files,webPlayed:()=>webPlayed,state:()=>JSON.parse(stored.get(title+'@1'))}
    }
    const native=boot()
    native.tap(180,435)
    assert(native.state().active,'按钮应进入游戏')
    const writes=()=>native.calls.filter(x=>x[0]==='write')
    assert.strictEqual(writes().length,1,'真按钮触摸应合成并写入原生音效')
    const [path,data]=[...native.files][0]
    const dv=new DataView(data), chunk=(off,len)=>Array.from({length:len},(_,j)=>String.fromCharCode(dv.getUint8(off+j))).join('')
    assert.strictEqual(chunk(0,4),'RIFF')
    assert.strictEqual(chunk(8,4),'WAVE')
    assert.strictEqual(chunk(12,4),'fmt ')
    assert.strictEqual(dv.getUint32(4,true),data.byteLength-8)
    assert.strictEqual(dv.getUint16(20,true),1,'标准 PCM')
    assert.strictEqual(dv.getUint16(22,true),1,'单声道')
    assert.strictEqual(dv.getUint16(34,true),16)
    assert.strictEqual(chunk(36,4),'data')
    assert.strictEqual(dv.getUint32(40,true),data.byteLength-44)
    let peak=0
    for(let i=44;i<data.byteLength;i+=2)peak=Math.max(peak,Math.abs(dv.getInt16(i,true)))
    assert(peak>100&&peak<5000,'有实际波形且不响亮')
    assert(path.startsWith('wxfile://usr/')&&path.endsWith('.wav'),'只读取应用专用本地文件')
    const play=()=>native.calls.filter(x=>x[0]==='play')
    assert.strictEqual(play()[0][1],path)
    native.tap(300,26)
    assert.strictEqual(writes().length,1,'同一提示音不应反复写文件')
    assert.strictEqual(native.calls.filter(x=>x[0]==='create').length,1,'应复用音频实例')
    assert.strictEqual(play().length,2,'重复操作仍可播放')
    const blocked=boot({throwFs:true})
    blocked.tap(180,435)
    blocked.tap(300,26)
    assert(blocked.state().active,'声音不可用时仍可玩')
    assert.strictEqual(blocked.calls.filter(x=>x[0]==='write').length,1,'失败不应反复阻塞点击')
    const web=boot({web:true})
    web.tap(180,435)
    assert.strictEqual(web.webPlayed(),1,'H5 保留原 Web Audio 分支')
    assert.strictEqual(web.calls.length,0,'H5 不走微信本地写入')
}

const {readFileSync}=require('node:fs'), assert=require('node:assert/strict'), {runInNewContext}=require('node:vm')
verifyAudio(p=>readFileSync(p,'utf8'),assert,runInNewContext)
console.log('通过：原生 WAV、本地缓存、实例复用、错误隔离与 H5 分支')
