const homeActions = require('./home-actions')

function verifyBrowser(entry, read, assert) {
    const store = new Map()
    function open(hash, w=320, h=568, safeBottom=0) {
        const events={}, nodes={}, presents=[]
        let reloads=0, context, frame, now=Date.now()
        function element(tag) {
            const listeners={}
            const classes=new Set()
            const el={tag, style:{},children:[],hidden:false,dataset:{},
                get tagName(){return tag.toUpperCase()},
                replaceWith(node){const p=this.parentNode;if(p){p.insertBefore(node,this);this.remove()}},
                classList:{add:v=>classes.add(v),contains:v=>classes.has(v),toggle(v,on){if(on===undefined)on=!classes.has(v);if(on)classes.add(v);else classes.delete(v)}},
                focus(){context.document.activeElement=this},
                querySelector(selector){return this.children.find(n=>'#'+n.id===selector)||this.children.map(n=>n.querySelector(selector)).find(Boolean)},
                set innerHTML(value){for(const m of value.matchAll(/<(button|input)[^>]*id="([^"]+)"[^>]*>/g)){const n=element(m[1]);n.id=m[2];this.appendChild(n)}},
                get clientHeight(){return context.innerHeight},
                get scrollHeight(){return this.children.reduce((h,n)=>Math.max(h,parseFloat(n.style.height)||0),this.clientHeight)},
                get scrollTop(){return this._scrollTop||0},
                set scrollTop(v){this._scrollTop=Math.max(0,Math.min(Number(v)||0,this.scrollHeight-this.clientHeight))},
                append(...items){for(const node of items)this.appendChild(node)},
                appendChild(node){node.remove();this.children.push(node);node.parentNode=this;if(node.tag==='canvas')nodes.canvas=node},
                insertBefore(node,before){node.remove();const i=this.children.indexOf(before);this.children.splice(i<0?this.children.length:i,0,node);node.parentNode=this},
                remove(){if(this.parentNode){const a=this.parentNode.children;a.splice(a.indexOf(this),1);this.parentNode=null}this.removed=true},
                contains(node){return this===node||this.children.some(n=>n.contains(node))},
                get lastElementChild(){return this.children.at(-1)},
                addEventListener(type,cb){listeners[type]=cb},
                setAttribute(k,v){this[k]=String(v)},
                fire(type,event){listeners[type]?.(event)},
                setPointerCapture(){},
                getBoundingClientRect(){
                    if(tag==='back')return {bottom:36}
                    if(tag==='canvas'&&context.document.body.classList.contains('landscape-play'))return {left:0,top:-(this.parentNode?.scrollTop||0)}
                    return {left:(context.innerWidth-parseFloat(this.style.width))/2,top:(context.innerHeight-parseFloat(this.style.height))/2}
                }
            }
            Object.defineProperty(el,'parentNode',{value:null,writable:true})
            if(tag==='canvas') {
                let sc=1,offX=0,offY=0
                const stack=[]
                el.getContext=()=>new Proxy({
                    scale(x){sc*=x},
                    save(){stack.push([sc,offX,offY])},
                    restore(){[sc,offX,offY]=stack.pop()||[sc,offX,offY]},
                    translate(x,y){offX+=sc*x;offY+=sc*y},
                    setTransform(a,b,c,d,x,y){sc=a;offX=x;offY=y},
                    fillText(s,x,y){presents.push({s:String(s),x:sc*x+offX,y:sc*y+offY})},
                    measureText(s){return {width:[...String(s)].length*12}},
                    createLinearGradient(){return {addColorStop(){}}},
                    createRadialGradient(){return {addColorStop(){}}}
                },{get:(o,k)=>o[k]??(()=>{})})
            }
            return el
        }
        for(const key of ['main','#back','#all','#playing','#daily','#wall','#msg'])nodes[key]=element(key==='#back'?'back':key)
        nodes['#back'].href=read(entry).match(/id="back"\s+href="([^"]+)"/)[1]
        const body=element('body');body.append=function(e){
            if(e.tag==='canvas')nodes.canvas=e
            if(e.tag==='script') {context.eval(e.textContent||read(decodeURIComponent(e.src.slice(2))));e.onload?.()}
        }
        const location={hash,search:'',reload(){reloads++}}
        context={location,innerWidth:w,innerHeight:h,devicePixelRatio:1,URLSearchParams,requestAnimationFrame:f=>{frame=f},
            Date:class extends Date {static now(){return now}},
            Image:class{}, navigator:{}, setTimeout(fn){fn()}, clearTimeout(){},
            getComputedStyle:()=>({getPropertyValue:k=>(k==='--safe-bottom'?safeBottom:0)+'px'}),
            localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>{store.set(k,v)}},
            addEventListener:(k,cb)=>{events[k]=cb},
            document:{querySelector:k=>nodes[k],createElement:element,documentElement:{},body,addEventListener:(k,cb)=>{events[k]=cb}}
        }
        context.window=context
        context.eval=code=>require('node:vm').runInNewContext(code,context)
        context.eval(read(entry).split('<script>')[1].split('</script>')[0])
        return {
            back:nodes['#back'], cards:nodes.main.children,
            filter:key=>nodes['#'+key].fire('click'),button:key=>nodes['#'+key],
            visible:()=>nodes.main.children.filter(card=>!card.hidden).map(c=>c.textContent),
            canvas:nodes.canvas,
            title:context.document.title,
            state:()=>JSON.parse(store.get(context.document.title+'@1')),
            resize:(width,height)=>{presents.length=0;context.innerWidth=width;context.innerHeight=height;events.resize?.()},
            fire:type=>events[type]?.(),
            advance(ms){presents.length=0;now+=ms;frame()},
            reloads:()=>reloads,
            shown:s=>presents.some(p=>p.s===s),
            tap(s){
                const hit=presents.findLast(p=>p.s===s)
                assert(hit,'找不到可点文本：'+s)
                const {left,top}=nodes.canvas.getBoundingClientRect(), touch={isPrimary:true,pointerId:1,clientX:hit.x+left,clientY:hit.y+top}
                presents.length=0
                nodes.canvas.fire('pointerdown',touch)
                nodes.canvas.fire('pointerup',touch)
            }
        }
    }
    const menu=open('')
    assert.strictEqual(menu.cards.length,10,'合集应有 10 个入口')
    assert(menu.cards.every(card=>card.children.some(child=>child.tag==='p'&&child.textContent.length>8)),'每款游戏必须有直接解释玩法的卡片文案')
    // 从实际生成的合集卡片出发，核对跳转、存档键、重入及菜单，不只检查第一款。
    const names=new Set(menu.cards.map(card=>card.textContent))
    assert.equal(names.size,10,'合集有重复名称')
    const [firstName, secondName, thirdName, fourthName, fifthName] = names
    assert.equal(menu.button('playing').disabled,true,'没有进行中的游戏时，不显示空列表')
    menu.filter('daily')
    assert.equal(menu.visible().length,3,'今日任务应能直接选到三款游戏')
    const picked=menu.visible()[0]
    store.set('collection@1',JSON.stringify({__day:new Date().toDateString(),__today:[picked], [picked]:['已完成的结局']}))
    store.set(firstName+'@1',JSON.stringify({active:true,history:['勿在大厅展示任务内容']}))
    store.set(secondName+'@1',JSON.stringify({paused:true,history:[]}))
    store.set(thirdName+'@1',JSON.stringify({active:true,history:[],end:['已完成的结局','描述']}))
    store.set(fourthName+'@1','{')
    store.set(fifthName+'@1',JSON.stringify({paused:true,history:null}))
    const filtered=open('')
    assert(filtered.button('daily').textContent.includes('1/3'))
    assert(filtered.button('wall').textContent.includes('1/10'))
    filtered.filter('playing')
    assert.deepEqual(filtered.visible(),[firstName,secondName],'只收录进行中或首页暂停的游戏')
    assert.equal(filtered.button('playing')['aria-pressed'],'true')
    assert(!JSON.stringify(filtered.cards).includes('勿在大厅展示任务内容'))
    filtered.filter('all')
    assert.equal(filtered.visible().length,10)
    assert.equal(filtered.button('playing')['aria-pressed'],'false')
    assert.equal(store.get(fourthName+'@1'),'{','浏览列表不应覆盖存档')
    store.clear()
    for(const card of menu.cards){
        const name=card.textContent
        const first=open(card.href)
        assert.equal(first.title,name,'路由与卡片名称不符：'+name)
        assert(first.shown(name),'标题与卡片名称不符：'+name)
        first.tap(homeActions[name])
        assert(first.state().active,'开局未保存：'+name)
        first.advance(-3600000)
        first.advance(100)
        assert(first.shown('菜单'),'本机时钟回调后仍应持续绘制：'+name)
        first.fire('pagehide')
        const again=open(card.href)
        assert(again.shown('菜单'),'重进未继续：'+name)
        again.tap('菜单')
        again.tap('继续游戏')
        assert(again.shown('菜单')&&!again.shown('继续游戏'),'未回到游戏：'+name)
        store.clear()
    }
    const game=open(menu.cards[0].href)
    assert.strictEqual(game.canvas.style.width,'320px')
    game.tap(homeActions[game.title])
    assert(game.state().active,'窄屏点击应该进入对局')
    game.tap('菜单')
    assert(game.shown('继续游戏'),'打开的暂停菜单应可见')
    game.resize(568,320)
    assert.strictEqual(game.canvas.style.width,'420px','横屏应为独立浏览条保留148px，不能缩小整个640逻辑画面')
    assert.strictEqual(game.canvas.style.height,'755px','可读横屏画布在专用容器内纵向滚动，不压缩到320px')
    assert(game.shown('继续游戏'),'重排后菜单必须保留')
    game.fire('orientationchange')
    assert.strictEqual(game.reloads(),0,'横竖屏转动不应重新加载游戏')
    game.tap('继续游戏')
    game.resize(320,568)
    game.tap('菜单')
    game.tap('返回首页')
    assert(game.shown('继续本局'),'从对局返回首页必须保留进度')
    game.fire('pagehide')
    // 点击页面的合集链接、再打开同一项，走同源存档引导。
    const collection=open(game.back.href)
    const resumed=open(collection.cards[0].href)
    assert(resumed.shown('继续本局'),'回到合集再进入能够继续此前对局')
    resumed.tap('继续本局')
    resumed.tap('菜单')
    resumed.tap('重新开始')
    resumed.tap('保留进度')
    assert(resumed.state().active,'取消重开不应丢存档')
    resumed.tap('菜单')
    resumed.tap('重新开始')
    resumed.tap('确定重开')
    assert(resumed.shown(homeActions[resumed.title]),'确认重开后回到新局入口')

    // 兼容旧键和部分损坏的公共字段，不重置仍然可玩的游戏数据。
    const old={...resumed.state(),clears:null,album:['旧结局',null,2],record:5,end:'中断的结局',history:['保留的旧选择',{}]}
    store.set('如果那天@1',JSON.stringify(old))
    const recovered=open(collection.cards[0].href)
    assert(recovered.shown(homeActions[recovered.title]),'坏掉的结局字段不应阻止读档')
    recovered.tap(homeActions[recovered.title])
    const repaired=recovered.state()
    assert(JSON.stringify(repaired.album)===JSON.stringify(['旧结局']),'合法收藏仍然可用')
    assert(JSON.stringify(repaired.history)===JSON.stringify(['保留的旧选择']),'合法操作记录仍然可用')
    assert(Array.isArray(repaired.record)&&repaired.record.length===0,'损坏的公共记录局部修复')
    assert.strictEqual(repaired.clears,0)
}
const {readFileSync}=require('node:fs'), assert=require('node:assert/strict')
for (const entry of ['index.html','试玩.html']) {
    verifyBrowser(entry,p=>readFileSync(p,'utf8'),assert)
    console.log('通过：'+entry+' 十款入口与读档，横竖屏、触控、继续和重开')
}
