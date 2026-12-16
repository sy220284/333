
async function check(name, load, assert) {
    const relay = '借我一分钟', party = '全群只有一个正常人'
    const now = 1800000000000, room = 'a'.repeat(32)
    const fixedRandom = value => Object.assign(Object.create(Math), {random:()=>value})
    const rulesFor = game => {
        const module = {exports:{}}
        Function('module', 'Math', load(game + '/client/rules.js'))(module, fixedRandom(0))
        return module.exports
    }
    function boot(game, state, collection, random=Math.random, roomReply) {
        let clock = now, frame, reads = 0, texts = []
        const ops = [], shares = [], handlers = {}, data = {}, location = {hash:'#5'}
        if (state) data[game+'@1'] = JSON.stringify({history:[],clears:0,active:true,...state})
        if (collection) data['collection@1'] = JSON.stringify(collection)
        const canvas = new Proxy({
            fillText:(s,x,y)=>texts.push({s:String(s),y,font:canvas.font}),
            measureText:s=>({width:Array.from(String(s)).length * Number(canvas.font?.match(/\d+px/)?.[0].slice(0,-2)||16)}),
            createLinearGradient:()=>({addColorStop(){}}),
            createRadialGradient:()=>({addColorStop(){}})
        }, {get:(c,k)=>c[k]??(()=>{})})
        const wx = {
            createCanvas:()=>({getContext:()=>canvas}),
            getWindowInfo:()=>({windowWidth:360,windowHeight:682,pixelRatio:1}),
            getMenuButtonBoundingClientRect:()=>({bottom:50}),
            getStorageSync:k=>{if(k==='collection@1')reads++;return data[k]},
            setStorageSync:(k,v)=>{data[k]=v},
            shareAppMessage:payload=>{shares.push(payload)},
            onShareAppMessage:cb=>{handlers.share=cb},
            cloud:{init(){},callFunction:({data})=>{ops.push(data.op);return Promise.resolve({result:roomReply?.(data) || {error:'stub ignores state changes'}})}}
        }
        for (const event of ['TouchStart','TouchMove','TouchEnd','Show','Hide']) wx['on'+event]=cb=>{handlers[event]=cb}
        const app=Function('wx','Date','Math','requestAnimationFrame','location','require',
            load(game+'/client/game.js')+'\nreturn {ox,oy,scale}'
        )(wx,class extends Date {static now(){return clock}},Object.assign(Object.create(Math),{random}),cb=>{frame=cb},location,()=>rulesFor(game))
        return {
            location, ops, shares, menuShare:()=>handlers.share(),
            reads:()=>reads,
            texts:()=>texts,
            saved:()=>JSON.parse(data[game+'@1']),
            step:(ms=60)=>{texts=[];clock+=ms;frame()},
            tap:(x,y)=>{texts=[];handlers.TouchStart({touches:[{clientX:app.ox+x*app.scale,clientY:app.oy+y*app.scale}]})}
        }
    }
    if(name==='recommendation') {
        const game='如果那天'
        const app=boot(game, {end:['同归','结局']}, {}, (()=>{let n=0;return ()=> n++%2 ? .95 : .01})())
        const text=()=>app.texts().find(({s})=>s.startsWith('› 另一个小世界'))?.s
        const initial = text()
        assert(initial,'结局应该推荐下一款')
        for(let i=0;i<12;i++) {app.step();assert.strictEqual(text(),initial,'同一结局推荐应保持不变')}
        assert.strictEqual(app.reads(),1,'结局绘制不应反复同步读取资料')
        app.tap(180,611)
        assert.strictEqual(app.location.hash,initial.includes('谁偷了我的时间')?'#2':'#10','点击目标应与展示的游戏对应')
    }
    if(name==='challenge') {
        const query='pet=0i340y381g3m20472j4o2h5g&times=1150.1234.1311'
        const app=boot('你画的它活了',{end:['三冠小怪兽','通关'],card:{query,action:'分享三段挑战'}})
        assert(app.texts().some(({s})=>s==='分享三段挑战'),'结局卡应展示专有分享入口')
        app.tap(96,544)
        assert.strictEqual(app.shares[0]?.query,query,'结局分享应保留合法挑战参数')
        assert.strictEqual(app.menuShare().query,query,'微信菜单分享也应保留挑战参数')
        const plain=boot('如果那天',{end:['同归','结局']})
        plain.tap(96,544)
        assert.strictEqual(plain.shares[0]?.query,'','普通结局照常分享')
    }
    if(name==='relay') {
        const rules=rulesFor(relay), state=rules.create(0)
        rules.act(state,1,{op:'join'},now)
        rules.act(state,0,{op:'claim',round:0},now)
        for(let step=0;step<2;step++) rules.act(state,0,{op:'move',round:0,step,v:0},now)
        const r=rules.view(state,0)
        const prediction={room,state:r,letter:{round:r.round,step:r.step,seat:r.i,v:0}}
        const edit=boot(relay,prediction)
        assert(edit.texts().some(({s})=>s==='返回修改选择'))
        edit.tap(180,593)
        assert.deepStrictEqual(edit.ops,[], '预测返回不应刷新或退房')
        assert(!edit.saved().letter,'预测返回应回到选择')

        const reload=boot(relay,prediction,undefined,undefined,()=>({room,now,state:r}))
        assert(reload.texts().some(({s})=>s==='刷新进度'))
        reload.tap(260,593)
        await new Promise(setImmediate)
        assert.deepStrictEqual(reload.ops,['read'],'刷新只能读取，不能离房或写入')
        assert.deepStrictEqual(reload.saved().letter,prediction.letter,'刷新后同一棒的草稿应该保留')
        const app=boot(relay,{room,state:r})
        app.tap(288,580)
        assert(!app.ops.includes('leave'), '首次点离房须先确认')
        assert(app.texts().some(({s})=>s==='确认离开房间'))
        app.tap(264,423)
        assert.deepStrictEqual(app.ops,['leave'],'二次确认才允许离房')
    }
    if(name==='party') {
        const rules=rulesFor(party), round=rules.create(0,'房主')
        for(let i=1;i<20;i++) rules.act(round,i,{op:'join',name:'席位'+(i+1)},now)
        rules.act(round,0,{op:'start'},now)
        assert(!rules.view(round,0).recap,'投票前不可公开秘密任务')
        for(let n=0;n<6;n++){
            for(let i=0;i<20;i++) rules.act(round,i,{op:'vote',round:n,v:0},now)
            if(n<5) rules.act(round,0,{op:'next',round:n},now)
        }
        const r=rules.view(round,0)
        assert.strictEqual(r.history.length,127)
        assert.strictEqual(r.recap?.length,20,'决胜轮也应提供 20 席结构化揭晓')
        const app=boot(party,{room,state:r,history:r.history})
        app.step(2100)
        assert(app.texts().some(({s})=>s==='终轮揭晓'),'冠军颁奖前应能查看终轮揭晓')
        for(let i=0;i<4;i++) app.tap(294,402)
        assert(app.texts().some(({s,font})=>s.includes('席位20')&&Number(font.match(/\d+px/)?.[0].slice(0,-2))>=12),'最后一名玩家详情仍可读')
        assert(app.texts().some(({s})=>s==='查看最终结果'),'保留前往冠军结局入口')
        app.tap(180,452)
        const save=app.saved()
        assert(save.end,'可进入结局')
        assert.strictEqual(save.record.length,128,'结局记录不能截断 20 人并列加赛')
        assert.strictEqual(save.record.at(-1),r.history.at(-1))
    }
}
const assert=require('node:assert/strict'), fs=require('node:fs'), path=require('node:path')
async function main() {
    for (const name of ['recommendation','challenge','relay','party']) {
        await check(name, p => fs.readFileSync(path.join(__dirname,'..',p),'utf8'), assert)
        console.log('通过：'+name)
    }
}
main().catch(e=>{console.error(e);process.exitCode=1})
