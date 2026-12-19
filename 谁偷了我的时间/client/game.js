const title = "谁偷了我的时间"
const accent = '#99ead7',
    intro = '小镇的一季，只需一分钟。\n可每到第四季，钟楼的粮袋就少一角——有人在偷时间。',
    help = '经营 24 季，每过去一分钟自动结算一季。点钟面可立即推进，但消耗拨针：共 3 枚，每 20 秒恢复 1 枚，用完后点钟面校准发条，命中金色区即可补针，连中三次额外得两枚齿轮。\n麦田供粮，工坊产齿轮，书院吸引居民。每季每 3 人耗 1 粮，不足 3 人按 3 人算。双数季结余至少 3 粮，书院才增加人口。未破案时每四季失窃 3 粮。首次失窃会暂停自动结算，离线时间也只算到这里。你可以先追查，也可点钟面推进，稍后再查。失窃后才能追查新线索，普通听证需等三次失窃；两条已知证据能唯一匹配时，可提前听证。花两齿轮追查先查钥匙，第一条找回两粮、第二条返还两齿轮。也可在失窃当季用两枚拨针截查，先查锁孔，不领追查返还，每季最多一次。\n第二条线索到手时若已知锁孔和一把钥匙，可在线索簿排除一名清白者，答对补一枚拨针，满针改送一齿轮。锁屑与已知钥匙一致时，可直接提前听证，不必再查第三条。第12季仍按原日程结算失窃，之后归还6粮。\n嫌疑人有三位：粮仓管理员阿穗、巡夜人阿澈、钟表匠老温。期末留下至少 8 人且查清真相即可复原钟楼。回拨撤销上一季，普通限两次、漫长冬季三次。结算按人口、库存、线索与结局评分，并记录最佳成绩。第16季起，初案结案后可选查支钟停摆。对四份时刻记录，找出延误路段，再选择供粮或造齿轮；跳过也能照常完局。新开局第12季结案后，还可查冬粮账册：用发出、路损和实收对账，找出少计粮食的仓秤。查对后选择即刻追回六粮，或付两齿轮修秤，使后续每季保全一粮。两项只能选一项，均可跳过。'
// 外壳新全局（sfx/buzz/floatText/track/shareCard）的安全包装：外壳升级 sync 前后都不崩
const fxSfx = k => { try { if (!quiet && typeof sfx === 'function') sfx(k) } catch (e) {} },
    fxBuzz = () => { try { if (!quiet && typeof buzz === 'function') buzz() } catch (e) {} },
    fxFloat = (t, col) => { try { if (!quiet && typeof floatText === 'function') floatText(t, col || accent) } catch (e) {} },
    fxTrack = (ev, p) => { try { if (typeof track === 'function') track(ev, p || {}) } catch (e) {} },
    fxShare = (t, lines) => { try { S.card={title:t,lines} } catch (e) {} }
let quiet = false, // 离线批量结算时静音，避免音效/飘字刷屏
    keepBest = 0 // 最佳评分跨 reset 保留（外壳 reset 只保留 clears/album/record）

function oldBest() {
    try { return S.best || 0 } catch (e) { return 0 }
}

function fresh() {
    return {
        q: 0,
        food: 8,
        p: 4,
        g: 5,
        b: [1, 0, 0],
        time: Date.now(),
        back: 2,
        clue: 0, culprit:rnd(3),keyOwner:rnd(3),reverse:!!rnd(2),excluded:[],
        pins: 3, // 拨针：点钟面推进消耗，每 20 秒恢复 1 枚
        pinAt: Date.now(),
        factIds: [], interceptAt: 0, verified: null,
        thefts: 0, // 已发生的失窃次数，追查门控依据
        supplyVersion: 1, supplySeed:rnd(0x100000000),
        relayVersion: 1, // 旧档保留原案与结算节奏
        best: Math.max(keepBest, oldBest())
    }
}

// 完整重置开局（保留收藏/最佳），供挑战模式入口用，避免沿用上一局残局
function startMode(patch) {
    S = {
        ...fresh(),
        history: [],
        clears: S.clears || 0,
        album: S.album || [],
        record: S.record || [],
        ...patch
    }
    S.active = true
    save()
}

function regenPins() {
    if (S.pins === undefined) { S.pins = 3; S.pinAt = Date.now() } // 旧存档兼容
    if (S.thefts === undefined) S.thefts = S.clue || 0
    if (!Array.isArray(S.factIds) || S.factIds.length !== S.clue) S.factIds = [0,1,2].slice(0,S.clue)
    if (S.best) keepBest = Math.max(keepBest, S.best)
    let add = Math.floor((Date.now() - (S.pinAt || Date.now())) / 20000)
    if (add > 0) {
        S.pins = Math.min(3, S.pins + add)
        S.pinAt = S.pins >= 3 ? Date.now() : (S.pinAt || Date.now()) + add * 20000
    }
}

function pinWait() {
    return S.pins >= 3 ? 0 : clamp(Math.ceil(((S.pinAt || Date.now()) + 20000 - Date.now()) / 1000), 0, 20)
}

// —— 悬疑叙事层：嫌疑人/线索/偷窃夜（只改文案，不改规则数值）——
const SUSPECTS = [
    { name: '阿穗', role: '粮仓管理员', col: '#e8b64c', seed: 1, trait: '围裙总沾麦粉，账本比钟还准' },
    { name: '阿澈', role: '巡夜人', col: '#6ec3ff', seed: 4, trait: '提灯夜巡，哼歌永远走调' },
    { name: '老温', role: '钟表匠', col: '#c9a7eb', seed: 7, trait: '沉默寡言，袖口有机油香' }
]
const confessions = ['阿穗给荒年藏下了种粮，地窖长出了第一株麦苗。','阿澈把粮送往城外，失散的巡夜队跟着灯火回来了。','老温把居民遗失的回忆存进了停摆的钟里。']
function keyFacts() {
    const a = S.keyOwner ?? 0, dir = S.reverse ? 2 : 1
    return {owners:[a,(a+dir)%3,(a+2*dir)%3], metal: (((S.culprit ?? 2)-a+3)*dir)%3}
}
function evidence(){
    const {owners,metal} = keyFacts()
    return [SUSPECTS[owners[0]].name+'保管铜钥匙', SUSPECTS[owners[1]].name+'拿的是银钥匙',
        '锁孔里留下了'+['铜','银','铁'][metal]+'屑']
}
// 只在已取得材质与已取得钥匙匹配时开放提前听证；不拿未知钥匙来排除人。
function proofOwner() {
    if (S.clue !== 2 || !S.factIds.includes(2)) return null
    const known = S.factIds.find(id=>id===0||id===1)
    if (known === undefined) return null
    const {owners,metal}=keyFacts()
    return known === metal ? owners[known] : null
}
const caseClosed = () => S.clue === 3 || S.caseConfirmed === true
const canHearEarly = () => !S.caseDue && !caseClosed() && proofOwner() !== null

function canIntercept() {
    return S.q > 0 && S.q % 4 === 0 && S.q !== S.interceptAt && !S.caseDue && !caseClosed() && S.thefts > S.clue
}
function collect(intercept) {
    // 触摸与自动换季可能在同一帧：先结算，不能按旧画面扣资源。
    const q = S.q
    tick()
    if (S.end || q !== S.q || S.caseOpen || S.caseReceipt) return
    if (S.caseDue) return toast('证据已确认 · 第 12 季统一结算')
    if (caseClosed()) return toast('已经查清，粮仓已经封好')
    if (S.thefts <= S.clue) return toast('尚无新痕迹，每四季失窃一次')
    if (intercept) {
        if (!canIntercept()) return toast('只能在失窃当季截查一次，旧案可用齿轮')
        if (S.pins < 2) return toast('还需 ' + (2-S.pins) + ' 枚拨针，可等恢复或改用齿轮')
        if (S.pins === 3) S.pinAt = Date.now()
        S.pins -= 2
        S.interceptAt = q
    } else {
        if (S.g < 2) return toast('需要两枚齿轮开地窖锁')
        S.g -= 2
        if (S.clue === 0) S.food += 2
        if (S.clue === 1) S.g += 2
    }
    const id = (intercept ? [2,0,1] : [0,1,2]).find(id => !S.factIds.includes(id))
    S.factIds.push(id)
    S.clue++
    if (S.clue === 1 && S.q === 4) S.time = Date.now()
    if (S.clue === 3) {S.caseOpen=true;S.excluded=S.excluded||[];S.culprit=S.culprit??2}
    const s = evidence()[id]
    log('第' + q + '季 · ' + (intercept ? '截查' : '追查') + '：' + s)
    vBurst(180,112,'#ffd166',24)
    // 待听证时证词直接写到听证桌，其余时候在镇中回执展示。
    fxSfx('good')
    fxTrack('clue', {clue:S.clue, q, intercept:Number(intercept)})
}
function canInfer() {
    return !S.caseDue && !caseClosed() && S.clue === 2 && S.factIds.includes(2) && !S.verified
}
function clearWitness(person) {
    tick()
    if (S.end || !canInfer()) return
    // 仅用两条已公开事实推理；钥匙不匹配时，另两人的身份均未知。
    const known = S.factIds.find(id => id !== 2), {owners,metal} = keyFacts()
    const sameKey = known === metal
    const ok = sameKey ? person !== owners[known] : person === owners[known]
    let result = '未获奖励'
    if (ok) {
        if (S.pins < 3) {S.pins++; result = '拨针 +1'}
        else {S.g++; result = '齿轮 +1'}
    }
    S.verified = {ok, result, reason:sameKey ? '钥匙与锁屑相符，另两人都可排除。' : '钥匙与锁屑不同，只能排除已知的持钥人。'}
    log('推理：' + SUSPECTS[person].name + ' · ' + S.verified.reason + ' ' + result)
    fxSfx(ok ? 'good':'bad')
}
// 镇公所的账纸：压线、装订孔和页角。正文用墨色，尚未取得的证物不画材质。
const paperInk='#352c27', paperSepia='#6e482b', gilt='#f6d899'
function townPaper(y,h) {
    box(19,y+4,326,h,'#081921',8)
    const stock=c.createLinearGradient(0,y,0,y+h)
    stock.addColorStop(0,'#f7e9c4'); stock.addColorStop(.76,'#edd8ad');stock.addColorStop(1,'#e2c699')
    box(17,y,326,h,stock,6)
    for(let v=y+16;v<y+h-5;v+=18)line(34,v,334,v,'rgba(123,89,66,.10)',1)
    for(let v=y+18;v<y+h-5;v+=32) {
        dot(26,v,4,'#cfb280');dot(26,v,2.6,dark)
    }
    line(36,y+4,36,y+h-4,'#c88d6d',1.2)
    poly([320,y,343,y,343,y+23],dark)
    poly([320,y,320,y+23,343,y+23],'#bb9467')
}
function keyIcon(x,y,id) {
    if(id===undefined) {
        box(x-8,y-3,16,12,'#927957',2)
        c.beginPath();c.arc(x,y-3,5,Math.PI,Math.PI*2)
        c.strokeStyle='#927957';c.lineWidth=2.6;c.stroke()
    } else if(id===2) {
        dot(x,y,11,paperSepia);dot(x,y-2,4,gilt)
        poly([x-2,y,x+2,y,x+4,y+7,x-4,y+7],gilt)
    } else {
        const metal=id===0?'#9a4b28':'#466179'
        if(id===0){dot(x-7,y,7,metal);dot(x-7,y,3,'#f6e5bf')}
        else {box(x-13,y-6,12,12,metal,1);box(x-10,y-3,6,6,'#f6e5bf')}
        line(x-2,y,x+13,y,metal,4)
        for(const dx of [7,12])line(x+dx,y,x+dx,y+4,metal,3)
    }
}
function evidenceRows(ids,y) {
    const lines=evidence()
    for(let i=0;i<3;i++){
        const id=ids[i], cy=y+i*47
        line(45,cy-22,325,cy-22,'#b99a6a',1)
        label('0'+(i+1),60,cy,13,paperSepia,'center',30,true)
        keyIcon(99,cy,id)
        label(id===undefined?'未取得':lines[id],129,cy,16,id===undefined?paperSepia:paperInk,'left',194,true)
    }
}
// 收起浮层后，原位置会变成回拨、追查或扩建。只拦截原落点附近的连点，不冻结其他操作。
function returnToTown(close) {
    return (x,y) => {
        close()
        V.returnTap={x,y,at:Date.now()}
    }
}
function caseBook() {
    townPaper(63,218)
    label('钟楼线索簿 · '+(S.caseConfirmed?'已结案':S.clue+'/3'),180,102,20,paperInk,'center',274,true)
    evidenceRows(S.factIds,157)
    if (canInfer()) {
        label('铜、银、铁各一把。谁一定没开过锁？',180,306,16,ink,'center',320,true)
        label('选一位，仅一次 · 正确补 1 针，满针换 1 齿轮',180,340,14,accent)
        choices(SUSPECTS.map((s,i) => ['排除 ' + s.name, () => clearWitness(i)]),372)
        SUSPECTS.forEach((_,i)=>vFace(54,396+i*55,14,i))
    } else if (S.caseConfirmed) {
        paragraph(confessions[S.culprit??2],343)
    } else if (S.verified) {
        heading((S.verified.ok ? '推理成立' : '推理未成立') + ' · ' + S.verified.result,337)
        paragraph(S.verified.reason,392)
    } else if (caseClosed()) {
        paragraph(confessions[S.culprit ?? 2],343)
    } else if (S.caseDue) {
        paragraph(SUSPECTS[S.culprit].name+'已承认 · 第 12 季归还 6 粮',343)
    } else {
        paragraph('追查 · 花 2 齿轮，优先查钥匙。第一条找回 2 粮，第二条退 2 齿轮。\n截查 · 失窃当季花 2 拨针，先查锁孔，无返还。\n若前两条里有锁屑，可在这里排除一人，答对补针。',310,300,15)
    }
    if (canHearEarly() && S.thefts>S.clue && !canInfer()) {
        btn('继续取证 · 2 齿轮',481,()=>{S.caseBook=false;collect(false)},18,324,false,40)
    }
    label(firstTheftPending() ? '首次失窃 · 时钟暂停' : '查阅期间小镇照常计时',180,540,13,dim)
    btn('返回小镇',558,returnToTown(() => { S.caseBook = false }),18,324,true)
}
function openEarlyTrial() {
    tick()
    if (S.end || S.caseOpen || S.caseReceipt || !canHearEarly()) return
    S.caseOpen='early'
    S.earlyOpenedAt=Date.now()
    S.excluded=S.excluded||[]
}
function closeEarlyTrial() {
    S.time+=Math.max(0,Date.now()-S.earlyOpenedAt)
    delete S.earlyOpenedAt
    S.caseOpen=false
}
function payCase(i, proven=false) {
    if (proven) {
        delete S.caseDue
        S.caseConfirmed=true
    }
    S.caseOpen=false
    S.caseBook=S.market=S.winding=false
    S.caseReceipt=true
    S.food+=6
    log('听证结案 · '+SUSPECTS[i].name+'归还 6 粮')
    log(confessions[i])
    fxSfx('good')
}
function trial(){
    const early=S.caseOpen==='early'
    townPaper(66,239)
    label(early?'提前听证 · 两条证据相符':'钟楼听证会',180,96,21,paperInk,'center',245,true)
    label('三人各持一把钥匙 · 铜、银、铁各一把',183,130,14,paperSepia,'center',280,true)
    evidenceRows(early?S.factIds:[0,1,2],176)
    label('谁开了粮仓？误判扣 2 粮，可重新指认',180,331,15,ink,'center',316,true)
    choices(SUSPECTS.map((p,i)=>[S.excluded.includes(i)?p.name+' · 已排除':p.name+' · '+p.role,()=>{
        if(S.excluded.includes(i))return
        const answer=early?proofOwner():S.culprit
        if(answer===null)return
        if(i!==answer){
            S.excluded.push(i);S.food=Math.max(0,S.food-2)
            log(p.name+'出示了不在场证明');return toast('指认有误 · 损失口粮')
        }
        if(!early){payCase(i);return}
        closeEarlyTrial()
        if(S.q>=12){payCase(i,true);return}
        S.caseDue=12
        log('提前听证 · '+p.name+'承认开锁 · 第12季统一归还')
        toast('提前听证成立 · '+p.name+'已承认')
        fxSfx('good')
    }]))
    SUSPECTS.forEach((_,i)=>{
        const cy=403+i*55
        vFace(53,cy,15,i)
        if(S.excluded.includes(i)){
            box(18,cy-23,324,46,'rgba(5,16,18,.38)',14)
            line(294,cy-5,300,cy+2,accent,2.4)
            line(300,cy+2,312,cy-8,accent,2.4)
        }
    })
    label(early&&S.q<12?'确认后第 12 季归还 6 粮 · 现有 '+S.food+' 粮':'听证暂停结算 · 现有 '+S.food+' 粮',180,568,14,dim)
    if(early)btn('暂缓听证 · 返回小镇',589,returnToTown(closeEarlyTrial),18,324,false,39)
}

function caseReceipt() {
    const i=S.culprit??2, p=SUSPECTS[i], metal=['铜','银','铁'][keyFacts().metal]
    townPaper(61,218)
    label('钟楼听证 · 结案',180,92,20,paperInk,'center',246,true)
    for(const d of [-1,1]) {
        const x=180+d*86
        vGear(x,163,17,d*.18,'#b28e59')
        line(x,163,x-d*37,163,'#b28e59',2)
    }
    dot(180,163,42,paperSepia);dot(180,163,39,'#245362')
    vFace(180,165,28,i,1)
    label(p.name+'归还 6 粮',180,224,20,paperInk,'center',282,true)
    label('锁孔留下'+metal+'屑，与'+p.name+'的'+metal+'钥匙吻合',180,254,15,paperSepia,'center',282,true)
    // 返回键和听证选项、时钟、集市及扩建热区都错开，连点不会花掉资源。
    btn('确认结案 · 返回小镇',287,()=>{
        delete S.caseReceipt
        S.caseBook=false
        S.time=Date.now()
    },30,300,true,50)
    townPaper(349,176)
    label('归还记录 · 第 '+S.q+' 季',181,376,14,paperSepia,'center',260,true)
    wrap(confessions[i],270,16).forEach((str,k)=>label(str,187,406+23*k,16,paperInk,'center',270))
    line(47,465,326,465,'#bc966a',1.2)
    label('人口 '+S.p+' · 粮 '+S.food+' · 齿轮 '+S.g,188,493,16,paperInk,'center',267,true)
    label('结案回执已保存 · 返回小镇后恢复计时',180,552,13,dim)
}
// 原粮仓案结束后，另一组报时记录揭出支钟故障。结案是可选的，不增季数或胜利门槛。
const relayNodes = ['中央钟','水车','磨坊','城门']
const relayLinks = relayNodes.slice(1).map((name,i)=>relayNodes[i]+' → '+name)
const relayPlans = [
    {id:'food',label:'拨给灌渠',resource:'g',cost:3,text:'付 3 齿轮 · 每季 +2 粮'},
    {id:'gear',label:'拨给工坊',resource:'food',cost:6,text:'付 6 粮 · 每季 +1 齿轮'}
]
function relayAvailable() {
    return S.relayVersion===1 && S.q>=16 && S.q<24 && caseClosed() && !S.caseOpen && !S.caseReceipt
}
function relayTimes() {
    // 使用已有本局参数决定故障与起始分，不改原案的抽签或档案。
    const fault=((S.culprit??2)+(S.keyOwner??0)+(S.reverse?1:0))%3
    const start=5+3*(S.keyOwner??0)
    return relayNodes.map((_,i)=>start+i*4+(i>fault?3:0))
}
function closeRelay() {
    // 保留打开调查前已流逝的时间；不能靠反复查阅刷满一分钟。
    S.time+=Math.max(0,Date.now()-S.relayOpenedAt)
    delete S.relayOpenedAt
}
function diagnoseRelay(i) {
    if (!S.relayOpenedAt || !relayAvailable() || S.relayRight || S.relayResult) return
    const times=relayTimes()
    if (times[i+1]-times[i]===4) {
        if ((S.relayWrong||[]).includes(i)) return
        S.relayWrong=[...(S.relayWrong||[]),i]
        const cost=Math.min(1,S.g)
        S.g-=cost
        log('支钟诊断 · '+relayLinks[i]+'用时 4 分，线路正常'+(cost?'；试修消耗 1 齿轮':''))
        toast('此段用时 4 分，正常'+(cost?' · 损失 1 齿轮':''))
        fxSfx('bad')
    } else {
        S.relayRight=true
        log('支钟诊断 · '+relayLinks[i]+'用时 7 分，锁定延误段')
        fxSfx('good')
    }
}
function authorizeRelay(plan) {
    if (!S.relayOpenedAt || !relayAvailable() || !S.relayRight || S.relayResult) return
    if (S[plan.resource]<plan.cost) return toast('库存不足 · 可回小镇交易后再修')
    S[plan.resource]-=plan.cost
    S.relayResult=plan.id
    log('支钟修复 · '+plan.label+' · '+plan.text+'，从下季起生效')
    fxSfx('good')
}
function relayCase() {
    const times=relayTimes(), repair=relayPlans.find(p=>p.id===S.relayResult)
    if (!S.relayRight || repair)townPaper(61,247)
    if (repair) {
        label('钟楼卷二 · 修复回执',180,88,20,paperInk,'center',252,true)
        vGear(180,154,32,T*.4,'#946d41')
        label('传动已恢复 · '+repair.label,180,223,19,paperInk,'center',278,true)
        label(repair.text,180,263,15,paperSepia,'center',278)
        label('下季起至第24季结算，效果自动入账',180,375,15,accent,'center',310)
    } else if (S.relayRight) {
        townPaper(61,142)
        label('钟楼卷二 · 找到故障',180,95,20,paperInk,'center',252,true)
        label('一根传动轴，只能接给一处',180,145,16,paperSepia,'center',278)
        // 选项在故障段触区上方，连点不能误签扣库。
        choices(relayPlans.map(p=>[p.label+' · '+p.text,()=>authorizeRelay(p)]),218)
        label('现有 '+S.food+' 粮 · '+S.g+' 齿轮',180,343,16,accent,'center',320,true)
        label('未来 '+(24-S.q)+' 季生效，可先回镇筹料',180,388,15,dim)
    } else {
        label('钟楼卷二 · 支钟停摆',180,88,20,paperInk,'center',252,true)
        label('传递用时应为 4 分，只有一段延误',180,120,15,paperSepia,'center',282)
        relayNodes.forEach((name,i)=>{
            const y=149+i*43
            dot(51,y,10,'#a87544')
            label(String(i+1),51,y,12,ink,'center',16,true)
            if(i<3)line(51,y+11,51,y+31,'#b79760',2)
            label(name,81,y,16,paperInk,'left',120,true)
            label('06:'+String(times[i]).padStart(2,'0'),264,y,18,paperInk,'center',106,true)
        })
        label('哪段走得比规定更久？',180,330,16,ink,'center',300,true)
        choices(relayLinks.map((name,i)=>[
            (S.relayWrong||[]).includes(i)?name+' · 已排除':name,()=>diagnoseRelay(i)
        ]),356)
        label('误试至多扣 1 齿轮/段 · 可继续核对',180,526,13,dim)
    }
    btn(repair?'收好修复回执':'暂回小镇',544,returnToTown(closeRelay),18,324,true,45)
    label('查阅期间暂停结算 · 不占用季数',180,608,13,dim)
}

// 结案后的独立账案。只向 R9 新开局提供，不改变旧档的粮仓案和支钟案。
function supplyAvailable(){
    return S.supplyVersion===1 && S.q>=12 && S.q<24 && caseClosed() && !S.caseOpen && !S.caseReceipt
}
function supplyRecords(){
    let seed=(S.supplySeed??((S.culprit??2)+2*(S.keyOwner??0)))>>>0
    const draw=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)}
    const fault=draw(3)
    return ['河埠','南仓','坡顶'].map((name,i)=>{
        const sent=10+draw(12),loss=1+draw(4)
        return {name,sent,loss,received:sent-loss-(i===fault?3:0)}
    })
}
function openSupply(){
    tick()
    if(S.end||!supplyAvailable())return
    S.supplyOpenedAt=Date.now()
}
function closeSupply(){
    S.time+=Math.max(0,Date.now()-S.supplyOpenedAt)
    delete S.supplyOpenedAt
}
function auditSupply(id){
    if(!S.supplyOpenedAt||!supplyAvailable()||S.supplyRight||S.supplyResult)return
    const r=supplyRecords()[id]
    if(!r)return
    if(r.sent-r.loss===r.received){
        if((S.supplyWrong||[]).includes(id))return
        S.supplyWrong=[...(S.supplyWrong||[]),id]
        const cost=Math.min(1,S.g);S.g-=cost
        log('冬粮复核 · '+r.name+'：'+r.sent+'−'+r.loss+'='+r.received+'，收支相符'+(cost?'；复秤耗 1 齿轮':''))
        toast('此单相符 · '+(cost?'复秤耗 1 齿轮':'已排除'))
        return
    }
    S.supplyRight=true
    log('冬粮复核 · '+r.name+'：应收 '+(r.sent-r.loss)+'，实收 '+r.received+'，少了 3 粮')
    fxSfx('good')
}
function settleSupply(plan){
    if(!S.supplyOpenedAt||!supplyAvailable()||!S.supplyRight||S.supplyResult)return
    if(plan==='scale'){
        if(S.g<2)return toast('修秤需 2 齿轮，可回镇筹料后再来')
        S.g-=2
    }else if(plan==='food')S.food+=6
    else return
    S.supplyResult=plan
    log('冬粮处置 · '+(plan==='food'?'补偿和追回合计 6 粮，即刻入账':'付 2 齿轮校准仓秤，下季起每季保全 1 粮'))
    fxSfx('good')
}
function supplyCase(){
    if(S.supplyResult){
        townPaper(67,246)
        label('冬粮复核 · 处置回执',180,104,21,paperInk,'center',270,true)
        const scale=S.supplyResult==='scale'
        vWheat(179,206,52,paperSepia,0)
        label(scale?'仓秤已校准':'追回冬粮已入库',180,244,20,paperInk,'center',270,true)
        label(scale?'已付 2 齿轮 · 下季起每季 +1 粮':'一次性获得 6 粮 · 已计入库存',180,284,15,paperSepia,'center',284)
        paragraph(scale?'直至第24季，仓秤不再少计粮食。\n每季结算会自动入账。':'缺粮的镇民今晚就能吃饱。\n这次先保眼前，不增加每季产出。',366)
    }else if(S.supplyRight){
        townPaper(65,142)
        label('核对成立 · 仓秤少计了粮',180,100,20,paperInk,'center',274,true)
        label('同一份赔偿，选择立即补粮或长期修秤',180,152,14,paperSepia,'center',286)
        choices([
            ['追回冬粮 · 即刻 +6 粮',()=>settleSupply('food')],
            ['修好仓秤 · 付2齿轮，每季+1粮',()=>settleSupply('scale')]
        ],218)
        label('现有 '+S.food+' 粮 · '+S.g+' 齿轮',180,360,17,accent,'center',320,true)
        label('现在修秤，还可保全 '+(24-S.q)+' 粮',180,406,16,ink)
        label('粮仓已破案；此案可跳过，也可稍后决定',180,454,13,dim)
    }else{
        townPaper(65,237)
        label('钟楼卷三 · 冬粮复核',180,96,21,paperInk,'center',274,true)
        label('只有一单不符：发出 − 路损 = 应实收',180,134,14,paperSepia,'center',286)
        supplyRecords().forEach((r,i)=>{
            const y=180+i*43
            label(r.name,46,y,16,paperInk,'left',58,true)
            label('发出 '+r.sent+' · 路损 '+r.loss+' · 实收 '+r.received,117,y,15,paperInk,'left',211,true)
        })
        label('哪张运单需要复秤？',180,328,18,ink,'center',310,true)
        choices(supplyRecords().map((r,i)=>[(S.supplyWrong||[]).includes(i)?r.name+' · 账目相符':r.name+'运单',()=>auditSupply(i)]),356)
        label('误查每单至多耗 1 齿轮，重复点不再扣',180,527,13,dim)
    }
    btn(S.supplyResult?'收好冬粮回执':'暂回小镇',548,returnToTown(closeSupply),18,324,true,45)
    label('查阅暂停结算 · 不会占用经营季数',180,610,13,dim)
}

const THEFT_TXT = [
    '子夜钟声慢了半拍，粮袋上多了几道脚印',
    '巡夜的灯晃了三晃，库存又少了一角',
    '泥地里一串小脚印，通向钟楼地窖',
    '阿澈的歌声断在半句，钟针偷偷倒退'
]
const BUILD_TXT = [
    '麦田扩建，穗浪向钟楼行礼',
    '工坊扩建，齿轮咬合声惊起麻雀',
    '书院扩建，灯火里有人翻开新书'
]

// —— 动画状态（fx，不进存档、不改规则）——
const V = { buildAt: [0, 0, 0], theftAt: 0, seasonAt: 0, rewindAt: 0, parts: [] }
const vProg = (t, dur) => t ? clamp((Date.now() - t) / dur, 0, 1) : 1
const vEase = p => 1 - Math.pow(1 - p, 3)
const vBack = p => p <= 0 ? 0 : 1 + 2.2 * Math.pow(p - 1, 3) + 1.2 * Math.pow(p - 1, 2)
function vBurst(x, y, col, n = 16) {
    for (let i = 0; i < n; i++) V.parts.push({ x, y, vx: (Math.random() - .5) * 180, vy: -Math.random() * 160 - 30, t: Date.now(), col })
    V.parts = V.parts.slice(-140)
}
function vDrawParts() {
    V.parts = V.parts.filter(b => Date.now() - b.t < 900)
    if (reducedMotion) { c.globalAlpha = 1; return }
    V.parts.forEach(b => {
        const s = (Date.now() - b.t) / 1000
        c.globalAlpha = 1 - s / .9
        dot(b.x + b.vx * s, b.y + b.vy * s + 230 * s * s, 3.2, b.col)
    })
    c.globalAlpha = 1
}
function vFace(x, y, r, idx, mood = 0) {
    const su = SUSPECTS[idx], skins = ['#f6cfa5', '#e8b48c', '#c98a5e']
    dot(x, y, r, skins[su.seed % 3])
    if (idx === 0) { // 阿穗：发髻 + 麦穗簪
        c.save(); c.beginPath(); c.arc(x, y, r, Math.PI, 0); c.fillStyle = '#5a3a22'; c.fill(); c.restore()
        dot(x, y - r * 1.02, r * .34, '#5a3a22')
        line(x + r * .5, y - r * .8, x + r * .95, y - r * 1.25, '#e8b64c', 2.4)
        dot(x + r * .95, y - r * 1.25, r * .14, '#e8b64c')
    } else if (idx === 1) { // 阿澈：巡夜帽
        box(x - r, y - r * 1.02, r * 2, r * .5, '#33526e', r * .2)
        box(x - r * 1.08, y - r * .58, r * 2.16, r * .2, '#26405a', r * .1)
    } else { // 老温：灰发 + 胡须 + 眼镜
        c.save(); c.beginPath(); c.arc(x, y, r, Math.PI * 1.05, Math.PI * 1.95); c.fillStyle = '#c9c9c9'; c.fill(); c.restore()
        c.strokeStyle = '#e8e2d4'; c.lineWidth = r * .3; c.beginPath(); c.arc(x, y + r * .42, r * .62, .1 * Math.PI, .9 * Math.PI); c.stroke()
        c.strokeStyle = dark; c.lineWidth = 1.8
        c.beginPath(); c.arc(x - r * .34, y + r * .02, r * .26, 0, Math.PI * 2); c.stroke()
        c.beginPath(); c.arc(x + r * .34, y + r * .02, r * .26, 0, Math.PI * 2); c.stroke()
    }
    const blink = Math.sin(T * 2.2 + su.seed * 1.7) > .96
    if (blink) { line(x - r * .46, y + r * .06, x - r * .18, y + r * .06, dark, 2); line(x + r * .18, y + r * .06, x + r * .46, y + r * .06, dark, 2) }
    else { dot(x - r * .32, y + r * .04, r * .09, dark); dot(x + r * .32, y + r * .04, r * .09, dark) }
    if (idx !== 2) {
        c.strokeStyle = dark; c.lineWidth = 2; c.beginPath()
        if (mood > 0) c.arc(x, y + r * .3, r * .34, .15 * Math.PI, .85 * Math.PI)
        else if (mood < 0) c.arc(x, y + r * .72, r * .3, 1.15 * Math.PI, 1.85 * Math.PI)
        else { c.moveTo(x - r * .2, y + r * .48); c.lineTo(x + r * .2, y + r * .48) }
        c.stroke()
    }
    c.globalAlpha = .45; dot(x - r * .6, y + r * .32, r * .15, '#ff9d9d'); dot(x + r * .6, y + r * .32, r * .15, '#ff9d9d'); c.globalAlpha = 1
}
function vGear(x, y, r, ang, col) {
    c.save(); c.translate(x, y); c.rotate(ang)
    for (let j = 0; j < 8; j++) { c.save(); c.rotate(j * Math.PI / 4); box(-r * .18, -r * 1.22, r * .36, r * .42, col, 2); c.restore() }
    dot(0, 0, r, col); dot(0, 0, r * .42, dark)
    c.restore()
}
function vWheat(x, y, h, col, sway) {
    c.strokeStyle = col; c.lineWidth = 2.2; c.beginPath()
    c.moveTo(x, y); c.quadraticCurveTo(x + sway * .4, y - h * .6, x + sway, y - h); c.stroke()
    for (let j = 0; j < 4; j++) dot(x + sway + (j % 2 ? 3.4 : -3.4), y - h + j * 4.4, 2.6, col)
    dot(x + sway, y - h - 3, 2.8, col)
}
function vPerson(x, y, s, col, ph) {
    const bob = Math.abs(Math.sin(T * 6 + ph)) * 2, sw = Math.sin(T * 6 + ph) * 3 * s
    dot(x, y - 9 * s - bob, 3 * s, '#f6cfa5')
    line(x, y - 6 * s - bob, x, y - bob, col, 3 * s)
    line(x, y - bob, x - sw, y + 5 * s, col, 2.4 * s)
    line(x, y - bob, x + sw, y + 5 * s, col, 2.4 * s)
}
const SEASON_ART = [
    { sky: '#2e5a4a', hill: '#3d7a5c', ground: '#4a8a5f', wheat: '#8fd07a', name: '春' },
    { sky: '#7a5a2e', hill: '#8a7a3d', ground: '#a08a4a', wheat: '#e8b64c', name: '夏' },
    { sky: '#6e3f2a', hill: '#8a5a35', ground: '#9a6a3d', wheat: '#e07f3a', name: '秋' },
    { sky: '#33455e', hill: '#5a6e86', ground: '#dfe9f2', wheat: '#c9b18c', name: '冬' }
]

// 只投影公开状态。未知钥匙、嫌疑人身份及支案答案不进入镇景。
function townWorld(s) {
    const solved=!s.caseOpen&&(s.clue===3||s.caseConfirmed===true)
    return {people:Math.max(0,s.p||0),food:Math.max(0,s.food||0),gears:Math.max(0,s.g||0),
        buildings:(s.b||[1,0,0]).slice(),season:s.q||0,clues:s.clue||0,
        stolen:s.thefts||0,solved,due:!!s.caseDue,restored:solved&&(s.p||0)>=8,
        ended:!!s.end,scale:s.supplyResult==='scale',relay:s.relayResult||null}
}
const townPlaces=[
    {name:'麦田',x:53,y:176,kind:0}, {name:'工坊',x:291,y:164,kind:1},
    {name:'书院',x:111,y:213,kind:2}, {name:'粮仓',x:286,y:216,kind:3}
]
// 合并同一块已绘制内容的换行碎片；不从存档补充未公开的文字。
function townReadGroup(start,lines) {
    if(accessibleCapture)accessibleText.splice(start,accessibleText.length-start,...lines)
}
function townScene(x,y,w,h,summary=false) {
    const readStart=accessibleText.length
    const a=townWorld(S),si=a.season%4,pal=SEASON_ART[si]
    c.save();c.translate(x,y);c.scale(w/360,h/190)
    const skyFill=c.createLinearGradient(0,0,0,190)
    skyFill.addColorStop(0,'#0d2630');skyFill.addColorStop(1,si===3?'#5a6c79':'#406c66')
    box(0,0,360,190,skyFill)
    // 纸雕的远岸与河床；基础轮廓不随案件答案变化。
    poly([0,104,37,78,91,91,140,69,204,86,278,60,360,90,360,190,0,190],'#254849')
    poly([0,124,70,105,128,123,215,98,310,113,360,101,360,190,0,190],'#416361')
    poly([0,165,102,139,205,151,360,123,360,140,208,168,106,154,0,181],'#7db5ad')
    for(let i=0;i<9;i++)line(9+i*42,169-i*3,26+i*42,166-i*3,'#add7c7',1)
    // 同一座梯形地台容纳生产、居住与粮仓。低人口不会获得额外灯火。
    poly([18,125,180,78,343,129,321,169,180,188,39,163],'#25403d')
    poly([18,120,180,73,343,124,321,160,180,178,39,155],si===3?'#b4c7c5':'#88967a')
    poly([49,145,171,113,304,145,181,164],'#c4b38b')
    line(71,134,177,104,'#e0cda6',3);line(181,111,291,145,'#e0cda6',3)
    // 每块麦田是一条地垄；超出示意容量仍用数量牌准确标示。
    for(let k=0;k<Math.min(6,a.buildings[0]);k++){
        const yy=99+k*4;poly([20,yy+16,69,yy,100,yy+9,52,yy+26],'#5a5140')
        for(let j=0;j<6;j++)vWheat(28+j*10,yy+17-j*2,9+(j%2)*3,pal.wheat,Math.sin(T*1.5+j)*1.5)
    }
    function house(cx,base,width,height,roof,body,lights){
        box(cx-width/2+3,base-height+3,width,height,'#243f3c',2)
        box(cx-width/2,base-height,width,height,body,2)
        poly([cx-width/2-4,base-height,cx,base-height-13,cx+width/2+4,base-height],roof)
        line(cx-width/2-2,base-height,cx,base-height-12,'#e3cc9c',1.4)
        for(let j=0;j<Math.min(6,lights);j++)box(cx-width/2+6+(j%3)*10,base-height+7+Math.floor(j/3)*10,5,6,'#f5d38f',1)
        box(cx-4,base-13,8,13,'#2a4142',1)
    }
    if(a.buildings[1]){
        house(291,116,48,23+Math.min(3,a.buildings[1])*5,'#8e5940','#ba8b66',a.people?3:0)
        box(310,64,7,24,'#8e765d');vGear(280,102,9,a.people?T*.4:0,'#e1ba71')
        if(a.people)for(let j=0;j<3;j++){const t=(T*.25+j/3)%1;c.globalAlpha=.35*(1-t);dot(313+9*t,62-19*t,3+5*t,'#d1d5c6')}c.globalAlpha=1
    }else{line(266,113,316,113,'#748d83',2);label('工坊空地',291,106,12,'#f1ebd6','center',65)}
    if(a.buildings[2]){
        house(111,149,42,21+Math.min(3,a.buildings[2])*5,'#43676b','#d0b992',a.people?Math.min(6,a.buildings[2]*2):0)
        box(104,119,7,10,'#f0e6c9');box(112,119,7,10,'#b76f59')
    }else{line(88,147,133,147,'#647e74',2);label('书院空地',111,138,12,'#f1ebd6','center',62)}
    // 仓窗与地窖是同一个地方：封条只表示已经公开的结案状态。
    house(285,153,46,30,'#667163','#c6ab7e',0)
    for(let j=0;j<Math.min(6,a.food);j++)box(265+(j%3)*11,132+Math.floor(j/3)*9,8,8,'#9a7047',3)
    box(280,139,12,14,'#193139',2)
    if(a.solved){line(281,141,291,151,'#e5d3aa',3);line(291,141,281,151,'#e5d3aa',3)}
    else if(a.stolen){line(280,140,293,148,'#b6874d',2);dot(296,151,2,'#dac39a');dot(302,153,2,'#dac39a')}
    if(a.scale){line(315,137,315,151,'#f2d39b',2);line(307,141,323,141,'#f2d39b',2);line(308,141,306,146,'#f2d39b',1);line(322,141,324,146,'#f2d39b',1)}
    // 钟楼只在满足真实复原条件的结局亮灯；进行中沿季数报时。
    house(180,132,38,82,'#385766','#b9b3a0',0)
    box(171,94,18,25,a.restored?'#e9c77f':'#324a4b',3)
    for(let j=0;j<3;j++)line(161,83+j*15,199,83+j*15,'#8f9688',1)
    dot(180,50,36,'#203941');dot(180,50,32,'#ccaa6e');dot(180,50,28,'#f3e4bd')
    for(let j=0;j<12;j++){const z=j*Math.PI/6;line(180+23*Math.sin(z),50-23*Math.cos(z),180+26*Math.sin(z),50-26*Math.cos(z),'#544b3c',j%3?1:2)}
    const angle=a.season*Math.PI/2,minute=a.ended&&!a.restored?0:T*.3
    line(180,50,180+15*Math.sin(angle),50-15*Math.cos(angle),'#2b494b',4)
    line(180,50,180+22*Math.sin(minute),50-22*Math.cos(minute),'#a56649',2)
    dot(180,50,3,'#8d6844')
    // 居民点数与当前人口一致（多于24人时，牌面注明完整人数）。
    for(let j=0;j<Math.min(24,a.people);j++){
        const px=144+(j%8)*11,py=149+Math.floor(j/8)*9
        dot(px,py-3,2.1,'#ead7b4');line(px,py,px,py+4,['#294f58','#825949','#d6be88'][j%3],3)
    }
    if(!a.people)label('街道无人',182,151,13,'#354c4b','center',80,true)
    const plaque=(str,cx,cy,width)=>{box(cx-width/2,cy-9,width,18,'#15353b',4);label(str,cx,cy,12,'#f4e7c8','center',width-5,true)}
    const placeLabels=['麦田 '+a.buildings[0],'工坊 '+a.buildings[1],'书院 '+a.buildings[2],a.solved?'粮仓已封':a.due?'粮仓 · 待归还':a.stolen?'粮仓 · 待查':'粮仓']
    plaque(placeLabels[0],53,123,68);plaque(placeLabels[1],291,108,68)
    plaque(placeLabels[2],111,156,67);plaque(placeLabels[3],285,159,87)
    if(summary){
        box(17,168,326,20,'#0e2c33',4)
        label(a.people+' 人 · '+a.food+' 粮 · '+(a.solved?'已破案':a.due?'待归还':a.clues+'/3 条线索')+' · '+(a.ended?(a.restored?'钟楼复原':'尚未复原'):'第 '+a.season+' 季'),180,178,13,gilt,'center',318,true)
    }else{
        box(116,0,128,18,'#112d35',4);label('下季 · '+seasons[si],180,9,13,gilt,'center',120,true)
        label('点地标查看 · 点钟推进',180,182,12,'#f4e7c8','center',230)
    }
    c.restore()
    if(accessibleCapture)townReadGroup(readStart,['镇中地标 · '+placeLabels.join(' · '),
        ...(!a.people?['街道无人']:[]),...(summary?[accessibleText.at(-1)]:['下季 · '+seasons[si],'点地标查看 · 点钟推进'])])
}
function paintGameArt(part,{x,y,w,h}) {
    if(part!=='home'&&part!=='result')return
    townScene(x,y,w,h,true)
    return true
}
function art(){townScene(0,57,360,190);vDrawParts()}
// 选择建筑仅打开当地说明，扩建仍走原价钱与原奖励。视图状态不进存档。
function inspectTown(i){V.place=i;V.placeRun=S;fxSfx('click')}
function buildTown(i){
    const n=['麦田','工坊','书院'][i],cost=3+S.b[i]
    if(S.g<cost)return toast('齿轮不足，工坊师傅摊手')
    S.g-=cost;S.b[i]++;V.buildAt[i]=Date.now()
    vBurst(townPlaces[i].x,townPlaces[i].y,['#e8b64c','#ffb37a',accent][i],20)
    fxSfx('good');fxFloat(n+'扩建');log('第'+S.q+'季'+BUILD_TXT[i])
}
function townPlacePanel(i){
    townPaper(370,217)
    if(i<3){
        const n=['麦田','工坊','书院'][i],level=S.b[i],price=3+level
        label(n+' · '+['生产地块','齿轮机房','学徒书屋'][i],180,397,20,paperInk,'center',280,true)
        label('现有 '+level+' 处 · '+['每季共产 '+level*2+' 粮','每季建筑产 '+level+' 齿轮','双数季余粮≥3时，可来 '+level+' 人'][i],180,430,15,paperSepia,'center',285,true)
        label(['口粮每季需要 '+Math.ceil(S.p/3)+'，余粮留给冬季','钟楼每季另产 1 齿轮，不计入建筑产量','粮食不足时居民会离开，先顾温饱'][i],180,455,14,paperSepia,'center',282)
        btn('扩建'+n+' · '+price+' 齿轮',477,()=>buildTown(i),38,284,true,43)
    }else{
        label('粮仓 · 公开卷宗',180,397,20,paperInk,'center',280,true)
        const ids=S.factIds||[],lines=evidence()
        for(let j=0;j<3;j++)label(ids[j]===undefined?'证物 '+(j+1)+' · 未取得':lines[ids[j]],180,428+j*22,15,paperSepia,'center',276,true)
        btn('翻开线索簿',494,()=>{V.place=null;S.caseBook=true},38,284,true,40)
    }
    btn('回到全镇',539,returnToTown(()=>{V.place=null}),38,284,false,38)
}

const seasons=['春汛','晒谷','商会','严冬']
function extras(){btn('挑战  ·  漫长冬季',538,()=>{startMode({winter:true,g:8,food:12,back:3});log('漫长冬季：严冬每四季损失六粮，春汛获得三粮。镇民裹紧了围巾。');fxTrack('start',{mode:'winter'})})}

function endGame(name, desc) {
    const solved=caseClosed(), win = solved && S.p >= 8
    S.score = S.p * 10 + S.food * 2 + S.g * 3 + (solved?3:S.clue) * 50 + S.back * 10 + (win ? 200 : 0) + (win && S.winter ? 100 : 0)
    S.best = Math.max(S.best || 0, S.score)
    keepBest = S.best
    fxSfx(win ? 'win' : 'bad')
    if (!win) fxBuzz()
    fxTrack('finish', { score: S.score, win: win ? 1 : 0, winter: S.winter ? 1 : 0, q: S.q, clue: S.clue })
    fxShare(title + ' · ' + name, ['评分 ' + S.score + ' · 最佳 ' + S.best, '第 ' + S.q + ' 季 · 人口 ' + S.p + ' · ' + (solved?'已破案':'线索 ' + S.clue + '/3'), S.winter ? '漫长冬季挑战' : '普通小镇'])
    const report=S.relayResult==='food'?'\n灌渠支钟把最后一袋粮送进镇里。':S.relayResult==='gear'?'\n工坊支钟按点报时，机器整夜未停。':''
    finish(name, desc + report + '\n评分 ' + S.score + ' · 最佳 ' + S.best)
}

// 按最后绘制的位置判定，避免低帧率下画面与触摸时间不符。
const dialMarks=[-1.25,.6,2.5,-2.6,1.7,-.3]
function strikeDial(distance){
    if(!S.winding||S.pins>=3)return
    if(distance>.48-.07*S.hits){
        S.hits=0;S.mark=(S.mark+1)%6
        fxSfx('bad');return toast('偏了一点，已拿到的拨针保留')
    }
    S.pins++;S.hits++
    S.mark=(S.mark+2+rnd(3))%6
    fxSfx('good');vBurst(180,219,accent,18)
    if(S.pins===3){
        if(S.hits===3){S.g+=2;log('钟塔三连准 · 工匠送来两枚齿轮')}
        S.winding=false
        toast(S.hits===3?'三连准！拨针已满，齿轮 +2':'发条已上满')
    }
}
function windClock(){
    const angle=Date.now()/1000*2.35, center=dialMarks[S.mark]
    const gap=Math.acos(clamp(Math.cos(angle-center),-1,1))
    const width=.48-.07*S.hits
    heading('为钟楼上发条',96)
    dot(180,238,117,'#704d35'); dot(180,238,113,gilt)
    dot(180,238,109,'#18374a')
    for(const d of [-1,1]) {
        vGear(180+48*d,238,14,angle*.8,'#587682')
        vGear(180+31*d,201,12,angle,'#426371')
    }
    c.beginPath();c.arc(180,238,72,0,Math.PI*2)
    c.lineWidth=2;c.strokeStyle='#587682';c.stroke()
    for(let i=0;i<60;i++){
        const a=i*Math.PI/30,r=i%5?92:82
        line(180+r*Math.cos(a),238+r*Math.sin(a),180+99*Math.cos(a),238+99*Math.sin(a),i%5?dim:ink,i%5?1:3)
    }
    c.beginPath();c.arc(180,238,95,center-width,center+width)
    c.strokeStyle='#ffd166';c.lineWidth=18;c.lineCap='butt';c.stroke()
    c.lineCap='round'
    for(const a of [center-width,center+width])
        line(180+85*Math.cos(a),238+85*Math.sin(a),180+105*Math.cos(a),238+105*Math.sin(a),ink,2)
    vGear(180,238,29,-angle*.4,'#b7834a')
    line(180,238,180+96*Math.cos(angle),238+96*Math.sin(angle),gap<=width?'#8df6bb':ink,5)
    dot(180,238,8,accent)
    label('拨针 '+S.pins+'/3   ·   连中 '+S.hits+'/3',180,383,17,accent)
    label(gap<=width?'指针在金色区 · 可锁定':'指针在金色区外 · 等待进入',180,414,14)
    label('每20秒自动恢复1枚拨针 · 三连准加2齿轮',180,601,13,dim)
    hit(60,120,240,236,()=>strikeDial(gap)) // same action also has the named 锁定指针 button
    btn('锁定指针',445,()=>strikeDial(gap),18,324,true,56)
    btn('带着已拿到的拨针回镇',518,returnToTown(()=>{S.winding=false}))
}
function season() {
    const {
        history,
        prev,
        ...rest
    } = S;
    S.prev = JSON.stringify({...rest,winding:false});
    S.q++;
    if (!quiet) V.seasonAt = Date.now()
    let [f, w, b] = S.b
    S.food += 2 * f - Math.ceil(S.p / 3) + (S.relayResult==='food'?2:0) + (S.supplyResult==='scale'?1:0);
    S.g += w + 1 + (S.relayResult==='gear'?1:0)
    if(S.winter){
     if(S.q%4===1)S.food+=3
     if(S.q%4===0)S.food-=6
     if(S.q%4===3)S.g+=w
    }
    if(S.q%6===0&&S.b[2]){let found=S.b[2]+1;S.g+=found;log('第'+S.q+'季，书院学徒在钟楼夹层修复了 '+found+' 枚齿轮')}
    if (!(S.q % 4) && !caseClosed()) {
        S.food -= 3;
        S.thefts = (S.thefts || 0) + 1;
        log('第' + S.q + '季 · ' + THEFT_TXT[(S.thefts - 1) % THEFT_TXT.length] + (S.caseDue?'，等待听证结算':'，可追查新线索'))
        if (!quiet) V.theftAt = Date.now()
        fxSfx('bad'); fxBuzz()
    }
    if (S.food < 0) {
        S.food = 0;
        S.p--;
        log('饥荒中一户居民离开了小镇，门牌还挂着')
    } else if (S.food >= 3 && S.q % 2 === 0) S.p += b
    if (S.caseDue && S.q>=S.caseDue && S.p>0) payCase(S.culprit,true)
    if (S.q === 24 || !S.p) endGame(caseClosed() && S.p >= 8 ? (S.winter?'长夜尽头':['地下麦田','远方的灯火','钟表匠归来'][S.culprit??2]) : '空荡的钟楼', '第 ' + S.q + ' 季，镇上有 ' + S.p + ' 人。\n' + (caseClosed() ? confessions[S.culprit??2] : '旧齿轮里还有没解开的秘密，地窖脚印在子夜里渐渐淡去。'))
}

// 由季数和证词推导暂停，读档和回拨都可还原；手动推进代表稍后追查。
function firstTheftPending() {
    return S.q === 4 && S.thefts === 1 && S.clue === 0
}

function tick() {
    if(S.caseOpen||S.caseReceipt||S.relayOpenedAt||S.supplyOpenedAt)return
    regenPins()
    if (firstTheftPending()) return
    if (Date.now() < S.time) S.time = Date.now();
    if (Date.now() - S.time >= 60000) {
        let q = S.q;
        quiet = true
        while (!S.end && !S.caseReceipt && !firstTheftPending() && Date.now() - S.time >= 60000) {
            S.time += 60000;
            season()
        }
        quiet = false
        if (firstTheftPending()) {
            // 消化掉离线积压；追查完成后重新计满一分钟，避免瞬间结算。
            S.time = Date.now()
            S.market = S.winding = false
            toast('粮仓失窃 · 钟已暂停，可追查')
        } else if(!S.caseReceipt) toast('离线过去了 ' + (S.q - q) + ' 季')
        save()
        return firstTheftPending() || !!S.caseReceipt
    }
}

// 把人口、粮、齿轮与它们各自的单位放到同一栏。资源没有容量上限，不画假满格。
function ledger() {
    const readStart=accessibleText.length
    box(15,253,330,41,'#1a3941',6)
    for(const x of [125,235])line(x,261,x,286,'#426068',1)
    dot(35,269,5,gilt);box(28,276,14,6,gilt,3)
    vWheat(142,283,18,gilt,2)
    vGear(253,273,8,T*.28,gilt)
    ;['人口 '+S.p,'粮 '+S.food,'齿轮 '+S.g].forEach((s,i)=>label(s,50+i*110,274,15,ink,'left',72,true))
    townReadGroup(readStart,[accessibleText.slice(readStart).join(' · ')])
    const objectiveStart=accessibleText.length
    label('已过 '+S.q+' / 24 季',20,312,16,ink,'left',152,true)
    label('期末 8 人 + 破案',340,312,14,accent,'right',164,true)
    townReadGroup(objectiveStart,[accessibleText.slice(objectiveStart).join(' · ')])
    if(firstTheftPending()) {
        label('失窃 −3 粮 · 自动暂停 · 拨针 '+S.pins+'/3',180,336,15,gilt,'center',318,true)
    } else {
        const action=S.pins?'点钟推进':'点钟上发条'
        const pin=S.pins===3?'满针':pinWait()+' 秒补针'
        const left=clamp(Math.ceil((S.time+60000-Date.now())/1000),0,60)
        label(action+' · '+S.pins+'/3 针 · '+pin+' · 自动 '+left+' 秒',180,336,14,dim,'center',320,false,
            action+' · 拨针 '+S.pins+'/3 · 每20秒补1针，每60秒自动结算一季')
    }
    const info=S.relayResult?'支钟供给 · '+(S.relayResult==='food'?'每季另 +2 粮':'每季另 +1 齿轮'):
        relayAvailable()?'左上可调查支钟 · 自选，不占季数':
        firstTheftPending()&&!S.pins?'点钟上发条，或花齿轮追查':
        S.caseDue?'第 12 季仍有失窃，随后归还 6 粮':canHearEarly()?'证据已相符 · 可提前听证'+(canInfer()?'，或查簿推理补针':''):
        canInfer()?'左上线索簿可推理补针 · 第三条前有效':
        canIntercept()?['追查找回 2 粮 · 截查先验锁孔，仅限本季','失窃 −3 粮 · 追查返 2 齿轮 · 当季可截查','失窃 −3 粮 · 最后一次查证 · 当季可截查'][S.clue]:
        firstTheftPending()?'点钟继续，稍后仍可追查':
        S.winter?['下季春汛 +3 粮','下季晒谷 · 备足口粮','下季商会 · 工坊加产',!caseClosed()?'下季严冬 −6 粮，另计失窃':'下季严冬 −6 粮'][S.q%4]:
        '每 3 人耗 1 粮，不足 3 人按 3 人计'
    label(info,180,357,13,canIntercept()||canInfer()||canHearEarly()?gilt:dim,'center',320)
}

function suspectBoard() {
    box(15,597,330,34,'#edd9ad',4)
    for (const x of [24,336])dot(x,614,3,paperSepia)
    const id=S.factIds[S.clue-1]
    if(!S.clue) {
        const tip=firstTheftPending()?'可查案或点钟继续 · 旧案可用齿轮':
            S.thefts?'有待查证据 · 每次追查花 2 齿轮':'每四季失窃 · 留 2 齿轮追查或 2 拨针截查'
        label(tip,180,614,13,paperInk,'center',292,true)
    } else if(S.caseDue) {
        vFace(51,615,11,S.culprit,1)
        label(SUSPECTS[S.culprit].name+'已承认 · 第 12 季归还 6 粮',194,614,14,paperInk,'center',265,true)
    } else if(!caseClosed()) {
        keyIcon(51,614,id)
        label('证词 '+S.clue+'/3',83,614,14,paperSepia,'left',85,true)
        label(evidence()[id],162,614,15,paperInk,'left',163,true)
    } else {
        vFace(51,615,11,S.culprit??2,1)
        label('已结案 · '+SUSPECTS[S.culprit??2].name+'归还 6 粮'+(relayAvailable()?' · 查旧案 ›':' · 期末留 8 人'),194,614,14,paperInk,'center',265,true)
        if(relayAvailable())hit(15,590,330,44,()=>S.caseBook=true,'查阅已结案件的线索簿')
    }
}

function play() {
    if(S.caseReceipt)return caseReceipt()
    if(S.supplyOpenedAt && supplyAvailable())return supplyCase()
    if(S.caseOpen)return trial()
    if(S.relayOpenedAt && relayAvailable())return relayCase()
    regenPins()
    if (S.caseBook) return caseBook()
    if(S.winding&&S.pins<3)return windClock()
    S.winding=false
    sky(SEASON_ART[S.q % 4].sky);
    art();
    hit(140, 69, 80, 85, () => {
        if (tick() || S.end || S.market) return
        if (S.pins < 1) {
            S.winding=true;S.mark=rnd(6);S.hits=0;
            fxBuzz();
            return
        }
        S.pins--;
        if (S.pins === 2) S.pinAt = Date.now(); // 离开满格才开始计恢复冷却
        S.time = Date.now();
        fxSfx('click')
        season()
    }, S.market?'':S.pins?'钟面 · 推进一季，消耗1枚拨针':'钟面 · 上发条补拨针');
    if(V.placeRun!==S)V.place=null
    if(!S.market)townPlaces.forEach((p,i)=>hit(p.x-35,p.y-22,70,44,()=>inspectTown(i),'查看'+p.name))
    if (!S.market) ledger()
    btn('集市',100,()=>{S.market=true;fxSfx('click')},249,80,false,42)
    if (!S.market) {
        if (relayAvailable()) btn(S.relayResult?'支钟回执':'支钟停摆',100,()=>{
            tick()
            if (!S.end && relayAvailable())S.relayOpenedAt=Date.now()
        },14,89,!S.relayResult,42)
        else btn(canInfer() ? '推理奖针' : S.caseConfirmed?'结案线索簿':'线索簿 '+S.clue+'/3',100,() => {S.caseBook=true},14,89,canInfer(),42)
    }
    if(S.market){
      box(8,252,344,356,dark)
      townPaper(253,118)
      for (let j = 0; j < 12; j++) box(17 + j * 27,252,27,15,j % 2 ? '#c66a48' : '#42736f',4)
      label('钟楼下的集市',182,287,19,paperInk,'center',276,true)
      label('齿轮 '+S.g+'    粮食 '+S.food+'    人口 '+S.p,182,318,16,paperInk,'center',275,true)
      label('阿穗：「余粮换齿轮，过冬不慌。」',184,348,14,paperSepia,'center',276)
      choices([['买入 5 粮  ·  花费 3 齿轮',()=>trade(3,5)],['卖出 6 粮  ·  换取 2 齿轮',()=>trade(-2,-6)],['返回小镇',returnToTown(()=>S.market=false)]])
      ;[403, 458, 513].forEach((cy, i) => {
        if (i === 0) { box(40, cy - 8, 18, 16, '#c9a35e', 5); poly([40, cy - 6, 49, cy - 14, 58, cy - 6], '#a87f3d') }
        else if (i === 1) vGear(49, cy, 10, T * 2, '#e8b64c')
        else { poly([58, cy - 9, 42, cy, 58, cy + 9], accent) }
      })
      label(firstTheftPending()?'首次失窃 · 自动暂停':'集市交易期间照常计时',180,566,14,dim)
      return
    }
    if(V.place!==null&&V.place!==undefined){townPlacePanel(V.place);return}
    function trade(price,grain){if(S.g<price||S.food+grain<0)return toast('库存不足，阿穗摇头');S.g-=price;S.food+=grain;fxSfx('good');fxFloat(grain>0?'粮 +'+grain:'齿轮 +'+(-price));log('第'+S.q+'季集市交易，粮食变化 '+grain)}
    ;['麦田','工坊','书院'].forEach((n,i)=>{
        const readStart=accessibleText.length
        const cy=392+i*55, price=3+S.b[i]
        box(18,cy-23,324,46,shade,9)
        label(n+' × '+S.b[i],71,cy-8,16,ink,'left',115,true)
        label(['每季 +2 粮','每季 +1 齿轮','双数季余粮 ≥3 时 +1 人'][i],71,cy+11,12,dim,'left',146)
        box(219,cy-16,114,32,S.g>=price?'#315855':'#152f37',6)
        label('扩建 '+price+' 齿轮',276,cy,14,S.g>=price?gilt:dim,'center',108,true)
        townReadGroup(readStart,[accessibleText.slice(readStart).join(' · ')])
        hit(18,cy-23,324,46,()=>buildTown(i),'扩建'+n+' · '+price+' 齿轮')
    })
    // 建筑按钮图标（只画不改点击区）
    ;[392, 447, 502].forEach((cy, i) => {
        if (i === 0) { vWheat(44, cy + 12, 22, '#e8b64c', 4 * Math.sin(T * 2.4)); vWheat(56, cy + 12, 18, '#c9a35e', 4 * Math.sin(T * 2.4 + 1)) }
        else if (i === 1) vGear(50, cy, 11, T * 1.8, '#e8b64c')
        else { box(38, cy - 10, 11, 20, '#33526e', 2); box(50, cy - 10, 11, 20, '#7a4a5e', 2); line(49, cy - 10, 49, cy + 10, ink, 2) }
    })
    const pending = !caseClosed() && S.thefts > S.clue, early=canHearEarly()
    row([
        [supplyAvailable() ? (S.supplyResult?'冬粮回执':'冬粮复核') : caseClosed() ? '真相已明' : S.caseDue ? '等待归还' : early ? '提前听证 ›' : pending ? '追查·2齿轮' : '等待失窃', () => supplyAvailable()?openSupply():early?openEarlyTrial():collect(false)],
        [canIntercept() ? '截查·2拨针' : caseClosed() || S.caseDue || S.q >= 20 ? '截查结束' : '截查·第' + (Math.floor(S.q/4)*4+4) + '季', () => collect(true)],
        ['回拨 × ' + S.back, () => {
            if (!S.prev || !S.back) return toast('没有可以回拨的时间');
            let b = S.back;
            // 清掉上一季快照里没有的新字段，防止截查/推理奖励穿越回拨。
            S = {...JSON.parse(S.prev), history:S.history, market:false, caseBook:false, time:Date.now(), back:b-1};
            V.rewindAt = Date.now()
            fxSfx('click')
            log('钟针逆转了一季，阿澈揉了揉眼睛')
        }]
    ], 544)
    suspectBoard()
    const lastReturn=V.returnTap
    if (lastReturn) {
        const elapsed=Date.now()-lastReturn.at
        if (elapsed>=0 && elapsed<350) hit(lastReturn.x-28,lastReturn.y-28,56,56,()=>{})
    }
}


// 只接入本帧已绘制内容和同一触控处理器，不序列化案件答案或未来回执。
// 经营主屏的秒数使用不随秒跳动的等义说明；图形端仍保留实时倒计时。
function keyboardScreen() {
    const layer=S.caseReceipt?'receipt':S.supplyOpenedAt&&supplyAvailable()?'supply':
        S.caseOpen?'trial':S.relayOpenedAt&&relayAvailable()?'relay':S.caseBook?'casebook':
        S.winding&&S.pins<3?'winding':S.market?'market':
        V.placeRun===S&&V.place!=null?'place'+V.place:'town'
    // 季数是会自行变化的数据，不是导航；自动结算不重置当前按钮焦点。
    return 'town:'+layer
}
function keyboardHeading() {
    const layer=keyboardScreen().split(':').pop()
    return layer==='receipt'?'钟楼听证 · 结案回执':layer==='supply'?'钟楼卷三 · 冬粮复核':
        layer==='trial'?(S.caseOpen==='early'?'提前听证':'钟楼听证会'):
        layer==='relay'?'钟楼卷二 · 支钟停摆':layer==='casebook'?'钟楼线索簿':
        layer==='winding'?'为钟楼上发条':layer==='market'?'钟楼下的集市':
        layer.startsWith('place')?townPlaces[V.place].name+' · 地标详情':'第'+S.q+'季 · 钟楼小镇'
}

// 独立微信小游戏 • 逻辑坐标 360 × 640
const cv = wx.createCanvas(),
    c = cv.getContext('2d')
let W, H, scale, ox, oy
function resizeCanvas() {
    const info = wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync()
    W = info.windowWidth;
    H = info.windowHeight;
    const d = Math.min(info.pixelRatio || 1, 3);
    // 先容纳完整的 360×640，包括贴近底边的说明与操作；坐标按同一安全区回算。
    const safeTop = Math.min(H - 1, Math.max(info.safeArea?.top || 0, wx.getMenuButtonBoundingClientRect?.().bottom || 50) + 4)
    const safeBottom = Math.max(safeTop + 1, Math.min(H, info.safeArea?.bottom ?? H))
    const available = safeBottom - safeTop
    scale = Math.min(W / 360, available / 640)
    ox = (W - 360 * scale) / 2
    oy = safeTop + (available - 640 * scale) / 3
    cv.width = Math.round(W * d);
    cv.height = Math.round(H * d)
    c.setTransform?.(1, 0, 0, 1, 0, 0)
    c.scale(d, d)
    c.translate(ox, oy)
    c.scale(scale, scale)
}
resizeCanvas()
const themes = {
    '如果那天': ['#201c30', '#3c314b'],
    '谁偷了我的时间': ['#0d242d', '#1c414a'],
    '全群只有一个正常人': ['#20182d', '#393051'],
    '我死后成了祖宗': ['#271e21', '#493235'],
    '借我一分钟': ['#241e2b', '#443141'],
    '消失的第13层': ['#171523', '#36304a'],
    '万物有价': ['#221d25', '#44353a'],
    '今天轮到你当神': ['#11272a', '#244544'],
    '未来的我正在求救': ['#111e31', '#203858'],
    '你画的它活了': ['#151f31', '#263957']
}
const ink = '#fff9ec',
    dim = '#b9c8d5',
    dark = themes[title][0],
    shade = themes[title][1]
// Opt-in browser pilot: only text actually painted in the current visible layer is exported.
let accessibleText = [], accessibleTitles = [], accessibleCapture = false
const accessiblePilot = typeof keyboardScreen === 'function' && typeof wx.presentAccessibleFrame === 'function'
let buttons = [],
    T = 0,
    popup = '',
    page = 0,
    notice = '',
    until = 0,
    paused = false,
    drag = null,
    last = Date.now(),
    clock = 0
// T is decoration only. Rules use tick(dt), their own clocks and anim() lifetimes.
// Keep the media query on the browser side; independent wx packages have no window.
let motionQuery = null, reducedMotion = false
try {
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function')
        motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
} catch (_) {}
function syncMotionPreference() {
    try { reducedMotion = motionQuery?.matches === true } catch (_) { reducedMotion = false }
    if (reducedMotion) T = 0
}
syncMotionPreference()
// Only opt visual interpolation into this helper. Never use it for expiry/visibility or rule gates.
const motionProgress = p => reducedMotion ? 1 : p
const pick = a => a[Math.floor(Math.random() * a.length)],
    clamp = (x, l = 0, h = 100) => Math.min(h, Math.max(l, x)),
    rnd = n => Math.floor(Math.random() * n)

function box(x, y, w, h, color, r = 0) {
    r = Math.min(r, w / 2, h / 2);
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.fill()
}

function dot(x, y, r, color) {
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fillStyle = color;
    c.fill()
}

function line(x, y, a, b, color, width = 2) {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(a, b);
    c.strokeStyle = color;
    c.lineWidth = width;
    c.lineCap = 'round';
    c.stroke()
}

function poly(points, color) {
    c.beginPath();
    for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
    c.closePath();
    c.fillStyle = color;
    c.fill()
}

function label(str, x, y, size = 15, color = ink, align = 'center', max = 322, bold = false, accessibleLabel = str) {
    c.font = (bold ? 'bold ' : '') + size + 'px sans-serif';
    c.fillStyle = color;
    c.textBaseline = 'middle';
    c.textAlign = align
    if (c.measureText(String(str)).width > max) c.font = (bold ? 'bold ' : '') + Math.floor(size * max / c.measureText(String(str)).width) + 'px sans-serif'
    c.fillText(String(str), x, y)
    if (accessibleCapture && String(str).trim()) accessibleText.push(String(accessibleLabel))
}

function wrap(str, max = 300, size = 15) {
    c.font = size + 'px sans-serif';
    let a = [],
        s = ''
    for (let v of str) {
        if (v === '\n' || c.measureText(s + v).width > max) {
            a.push(s);
            s = ''
        }
        if (v !== '\n') s += v
    }
    a.push(s);
    return a
}

function paragraph(str, y, max = 300, size = 15) {
    const start = accessibleText.length
    wrap(str, max, size).forEach((l, i) => label(l, 180, y + i * (size + 8), size))
    // All lines above are painted. Reflow only this full paragraph, never paged/sliced labels.
    if (accessibleCapture) accessibleText.splice(start, accessibleText.length-start, ...String(str).split("\n").filter(s=>s.trim()))
}

function hit(x, y, w, h, f, name = '') {
    buttons.push({
        x,
        y,
        w,
        h,
        f,
        ...(accessiblePilot ? {name} : {})
    })
}
let pulse

function btn(str, y, f, x = 18, w = 324, primary = false, h = 46, accessibleName = str) {
    box(x, y, w, h, primary ? accent : shade, 14);
    label(str, x + w / 2, y + h / 2, 16, primary ? dark : ink, 'center', w - 14, true);
    hit(x, y, w, h, f, accessibleName)
    if (pulse && pulse.x >= x && pulse.x <= x + w && pulse.y >= y && pulse.y <= y + h && Date.now() - pulse.t < 220) {
        c.globalAlpha = reducedMotion ? .16 : .16 * (1 - (Date.now() - pulse.t) / 220);
        box(x, y, w, h, ink, 14);
        c.globalAlpha = 1
    }
}

function row(a, y) {
    let w = 332 / a.length;
    a.forEach(([s, f], i) => btn(s, y, f, 18 + w * i, w - 8, false))
}

function choices(a, y = 380, gap = 55) {
    a.forEach(([s, f], i) => btn(s, y + i * gap, f, 18, 324, false))
}

function stats(a, y = 270) {
    a.forEach((s, i) => label(s, (i + .5) * 360 / a.length, y, 15, accent, 'center', 350 / a.length - 8, true))
}

function heading(str, y = 308) {
    label(str, 180, y, 21, ink, 'center', 322, true)
    if (accessibleCapture) accessibleTitles.push(String(str))
}

function sky(col = '#293654', start = 60, h = 186) {
    let g = c.createLinearGradient(0, start, 0, start + h);
    g.addColorStop(0, col);
    g.addColorStop(1, dark);
    box(12, start, 336, h, g, 22)
    for (let i = 1; i < 30; i++) {
        c.globalAlpha = .48 + .35 * Math.sin(T * 2 + i);
        dot(24 + i * 79 % 310, start + 9 + i * 113 % (h - 25), i % 3 ? 1 : 1.8, ink)
    }
    c.globalAlpha = 1
}

function house(x, y, z, roof) {
    box(x - z, y - z, z * 2, z, '#efd9b1');
    poly([x - z * 1.4, y - z, x, y - 2 * z, x + z * 1.4, y - z], roof);
    box(x - z * .22, y - z * .65, z * .44, z * .65, dark);
    box(x - z * .75, y - z * .7, z * .32, z * .32, '#ffa949')
}

function tree(x, y, z, col) {
    line(x, y, x, y - z, '#b38369', z / 6);
    dot(x, y - z * 1.2, z * .68, col);
    dot(x + z * .33, y - z, z * .36, col)
}

// —— 可视化交互辅助：动画时钟/缓动/头像/进度条/翻牌/粒子 ——
const fx = {}
function setFx(k) { fx[k] = Date.now() }
function anim(k, dur = 600) {
    const elapsed = Date.now() - fx[k]
    return fx[k] && elapsed >= 0 ? Math.min(1, elapsed / dur) : 1
}
const easeOut = p => 1 - Math.pow(1 - p, 3)
// 首帧显式归零，避免浮点尾差令头像半径为负，保留后续回弹。
const easeBack = p => p <= 0 ? 0 : 1 + 2.2 * Math.pow(p - 1, 3) + 1.2 * Math.pow(p - 1, 2)
function avatar(x, y, r, seed = 0, mood = 0) {
    const skins = ['#f6cfa5', '#e8b48c', '#c98a5e', '#f9dcbc'], hairs = ['#2b2118', '#5a3a22', '#8c8c8c', '#b03a2e', '#33526e', '#3a6e4f']
    dot(x, y, r, skins[seed % 4])
    c.save(); c.beginPath(); c.arc(x, y, r, Math.PI, 0); c.fillStyle = hairs[seed % 6]; c.fill(); c.restore()
    box(x - r, y - r * .28, r * 2, r * .3, hairs[seed % 6], r * .14)
    const blink = Math.sin(T * 2.2 + seed * 1.7) > .96
    if (blink) { line(x - r * .42, y + r * .08, x - r * .14, y + r * .08, dark, 2); line(x + r * .14, y + r * .08, x + r * .42, y + r * .08, dark, 2) }
    else { dot(x - r * .3, y + r * .06, r * .09, dark); dot(x + r * .3, y + r * .06, r * .09, dark) }
    c.strokeStyle = dark; c.lineWidth = 2; c.beginPath()
    if (mood > 0) c.arc(x, y + r * .34, r * .34, .15 * Math.PI, .85 * Math.PI)
    else if (mood < 0) c.arc(x, y + r * .72, r * .3, 1.15 * Math.PI, 1.85 * Math.PI)
    else { c.moveTo(x - r * .22, y + r * .48); c.lineTo(x + r * .22, y + r * .48) }
    c.stroke()
    c.globalAlpha = .5; dot(x - r * .58, y + r * .34, r * .16, '#ff9d9d'); dot(x + r * .58, y + r * .34, r * .16, '#ff9d9d'); c.globalAlpha = 1
}
function bar(x, y, w, h, frac, color) {
    box(x, y, w, h, 'rgba(0,0,0,.4)', h / 2)
    if (frac > 0) box(x, y, Math.max(h, w * clamp(frac, 0, 1)), h, color, h / 2)
}
function flipCard(x, y, w, h, p, color) { // p:0..1 翻牌进度，返回是否已翻到正面
    const s = Math.abs(Math.cos(p * Math.PI))
    box(x + w * (1 - s) / 2, y, w * s, h, color, 12)
    return p > .5
}
let bursts = []
function burst(x, y, color, n = 16) {
    for (let i = 0; i < n; i++) bursts.push({ x, y, vx: (Math.random() - .5) * 190, vy: -Math.random() * 170 - 30, t: Date.now(), color })
    bursts = bursts.slice(-140)
}
function drawBursts() {
    bursts = bursts.filter(b => Date.now() - b.t < 900)
    // Generation still consumes the same RNG; hiding decoration must not reroll the game.
    if (reducedMotion) { c.globalAlpha = 1; return }
    bursts.forEach(b => {
        const s = (Date.now() - b.t) / 1000
        c.globalAlpha = 1 - s / .9
        dot(b.x + b.vx * s, b.y + b.vy * s + 230 * s * s, 3.2, b.color)
    })
    c.globalAlpha = 1
}
function toast(s) {
    notice = s;
    until = Date.now() + 2000
}

// 合集导流数据：十个小世界 + 一句话钩子（结局页推荐用）
const WORLDS = [['如果那天', '双线人生，日记交换'], ['谁偷了我的时间', '四季钟楼，查贼指认'], ['全群只有一个正常人', '五轮暗投，谁是显眼包'], ['我死后成了祖宗', '托梦十二代，香火传家'], ['借我一分钟', '六十秒接棒过一生'], ['消失的第13层', '别相信你的记忆'], ['万物有价', '用寿命拍下十件人生'], ['今天轮到你当神', '两岸祈愿，一念百年'], ['未来的我正在求救', '三条时间线，一句假话'], ['你画的它活了', '随手一笔，它活过来赛跑']]
function resultWorld() {
    const previous = WORLDS.find(([name]) => name === S.resultWorld && name !== title)
    if (previous) return previous
    let col = {}
    try { col = JSON.parse(wx.getStorageSync('collection@1') || '{}') || {} } catch (e) {}
    let pool = WORLDS.filter(([n]) => n !== title && !(col[n] || []).length)
    if (!pool.length) pool = WORLDS.filter(([n]) => n !== title)
    const world = pool[rnd(pool.length)];
    S.resultWorld = world[0];
    save()
    return world
}

// 20 席 × 6 轮 + 加赛标记和结语共 128 行。
const RECORD_LIMIT = 160
function log(s) {
    S.history.unshift(s);
    S.history.length = Math.min(S.history.length, RECORD_LIMIT)
}

// 失败只留在内存中；不删旧档、不改存档结构，也不以临时 toast 代替状态。
let savePending = false
let pendingCollection = []
function save() {
    const wasPending = savePending
    try {
        wx.setStorageSync(title + '@1', JSON.stringify(S))
        if (pendingCollection.length) {
            // 每次重试重新读收藏，只合并本页已产生的结局，不用旧快照覆盖其他条目。
            const col = JSON.parse(wx.getStorageSync('collection@1') || '{}')
            if (!col || typeof col !== 'object' || Array.isArray(col)) throw Error('Invalid collection')
            if (col[title] != null && !Array.isArray(col[title])) throw Error('Invalid collection entries')
            col[title] = [...new Set([...(col[title] || []), ...pendingCollection.map(item => item.ending)])]
            const today = new Date(Date.now()).toDateString()
            if (pendingCollection.some(item => item.day === today)) {
                if (col.__day !== today) col.__today = []
                col.__day = today
                col.__today = [...new Set([...(Array.isArray(col.__today) ? col.__today : []), title])]
            }
            wx.setStorageSync('collection@1', JSON.stringify(col))
            pendingCollection = []
        }
        savePending = false
    } catch (e) {
        savePending = true
    }
    // 网页适配层提供离开保护；微信继续使用原同步存档与生命周期回调。
    wx.setSaveState?.(savePending, save)
    if (wasPending && !savePending) toast('进度已保存')
    return !savePending
}

function finish(s, desc) {
    S.end = [s, desc];
    sfx('win'); buzz(); track('finish', {end: s});
    pendingCollection.push({ending: s, day: new Date(Date.now()).toDateString()})
    log(s);
    S.clears++
    S.album = [s, ...(S.album || []).filter(k => k !== s)].slice(0, 18)
    S.record = S.history.slice(0, RECORD_LIMIT);
    save()
}

function reset() {
    S = {
        ...(S?.nextRival?{rival:S.nextRival}:{}),
        ...(S?.seenPet?{seenPet:S.seenPet}:{}),
        ...fresh(),
        history: [],
        clears: S?.clears || 0,
        album: S?.album || [],
        record: S?.record || []
    };
    popup = '';
    drag = null;
    save()
}

function openPage(p) {
    if (typeof gamePauseClock === 'function') gamePauseClock()
    popup = p;
    page = 0;
    drag = null
}

function shelf() {
    let items = S.album || []
    return items.length ? '已收集 ' + items.length + ' 种结局\n' + items.join('  ·  ') + '\n\n最近一次通关\n' + (S.record || []).join('\n') : '完成第一局即可解锁结局收藏。'
}


// ---- 批次0 外壳统一服务：音效/震动/飘字/埋点/广告/分享图（十款共用）----
let audioCtx=null
const nativeVoices = {
    click: [.065, 575, 470],
    good: [.115, 490, 725],
    bad: [.105, 340, 220],
    win: [.165, 590, 880]
}
const nativeClips = Object.create(null)

function voiceWav([seconds, from, to]) {
    // 原创数学合成：单声道 22.05 kHz 16 位 PCM，短促淡入淡出，不依赖下载或第三方素材。
    const rate = 22050, samples = Math.floor(seconds * rate)
    const view = new DataView(new ArrayBuffer(44 + samples * 2))
    const tag = (offset, name) => {
        for (let i = 0; i < name.length; i++) view.setUint8(offset + i, name.charCodeAt(i))
    }
    tag(0, 'RIFF'); view.setUint32(4, view.byteLength - 8, true); tag(8, 'WAVE')
    tag(12, 'fmt '); view.setUint32(16, 16, true)
    view.setUint16(20, 1, true); view.setUint16(22, 1, true)
    view.setUint32(24, rate, true); view.setUint32(28, rate * 2, true)
    view.setUint16(32, 2, true); view.setUint16(34, 16, true)
    tag(36, 'data'); view.setUint32(40, samples * 2, true)
    let phase = 0
    for (let i = 0; i < samples; i++) {
        const p = i / (samples - 1)
        const envelope = Math.min(1, i / (rate * .008)) * (1 - p) ** 2
        phase += 2 * Math.PI * (from + (to - from) * p) / rate
        view.setInt16(44 + i * 2, Math.round(3600 * envelope * Math.sin(phase)), true)
    }
    return view.buffer
}
function playNativeVoice(name) {
    if (!Object.prototype.hasOwnProperty.call(nativeVoices, name) || !wx.createInnerAudioContext) return
    const reused = name in nativeClips
    if (!reused) {
        let clip
        try {
            let src = wx.sfxSrc?.[name]
            if (!src) {
                const dir = wx.env?.USER_DATA_PATH
                const fs = wx.getFileSystemManager?.()
                if (!dir || !fs) { nativeClips[name] = null; return }
                src = dir + '/tenth-world-sfx-v1-' + name + '.wav'
                fs.writeFileSync(src, voiceWav(nativeVoices[name]))
            }
            clip = wx.createInnerAudioContext()
            clip.volume = .55
            nativeClips[name] = clip
            clip.onError?.(() => {
                nativeClips[name] = null
                try { clip.destroy?.() } catch (e) {}
            })
            clip.src = src
        } catch (e) {
            nativeClips[name] = null
            try { clip?.destroy?.() } catch (ignored) {}
            return
        }
    }
    const clip = nativeClips[name]
    if (clip) { if (reused) clip.stop?.(); clip.play() }
}

function sfx(name){
 try{
  const AC=typeof AudioContext!=='undefined'?AudioContext:(typeof webkitAudioContext!=='undefined'?webkitAudioContext:null)
  if(AC){audioCtx=audioCtx||new AC();const o=audioCtx.createOscillator(),g=audioCtx.createGain()
   const f={click:660,good:880,bad:220,win:1180}[name]||660
   o.frequency.value=f;o.type=name==='bad'?'sawtooth':'sine'
   g.gain.setValueAtTime(.08,audioCtx.currentTime);g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+.18)
   o.connect(g);g.connect(audioCtx.destination);o.start();o.stop(audioCtx.currentTime+.2);return}
  playNativeVoice(name)
 }catch(e){}
}
function buzz(){try{wx.vibrateShort&&wx.vibrateShort({type:'light'})}catch(e){}}
let floats=[]
function floatText(text,color){floats.push({text:String(text),color:color||accent,t:Date.now()});floats=floats.slice(-4)}
function drawFloats(){floats=floats.filter(f=>Date.now()-f.t<1400);floats.forEach((f,i)=>{const a=reducedMotion?1:1-(Date.now()-f.t)/1400;c.globalAlpha=a;label(f.text,180,120+i*26-(1-a)*24,17,f.color,'center',320,true);c.globalAlpha=1})}
function track(event,params){try{wx.reportEvent&&wx.reportEvent(event,Object.assign({game:title},params||{}))}catch(e){}}
function ad(slot,callback){track('ad_request',{slot:slot});try{
 if(wx.createRewardedVideoAd&&wx.adUnitId){const a=wx.createRewardedVideoAd({adUnitId:wx.adUnitId});a.onClose(r=>callback&&callback(!!(r&&r.isEnded)));a.show().catch(()=>callback&&callback(false));return}
}catch(e){} callback&&callback(false)}
function shareCard(cardTitle,lines,query){
 try{
  const oc=wx.createOffscreenCanvas?wx.createOffscreenCanvas({type:'2d',width:500,height:400}):null
  if(oc){const g=oc.getContext('2d');const gr=g.createLinearGradient(0,0,0,400);gr.addColorStop(0,shade);gr.addColorStop(1,dark);g.fillStyle=gr;g.fillRect(0,0,500,400)
   g.fillStyle=accent;g.beginPath();g.arc(430,60,90,0,7);g.fill();g.fillStyle=dark;g.beginPath();g.arc(430,60,70,0,7);g.fill()
   // 十款专属装饰带（底部 y340-400 与左下角，避开文字区）——分享卡就是小世界的脸面
   g.save()
   if(title==='万物有价'){ // 金币带+木槌
    for(let j=0;j<9;j++){g.fillStyle='#e8b64c';g.beginPath();g.arc(30+j*55,382,9,0,7);g.fill();g.fillStyle='#f6d488';g.beginPath();g.arc(30+j*55,382,6,0,7);g.fill()}
    g.save();g.translate(60,352);g.rotate(-.5);g.fillStyle='#8a5a33';g.fillRect(-26,-7,52,14);g.fillStyle='#6e4525';g.fillRect(-4,7,8,30);g.restore()
   }else if(title==='你画的它活了'){ // 蜡笔波浪+星星
    g.strokeStyle='#f9d262';g.lineWidth=4;g.setLineDash&&g.setLineDash([10,8]);g.beginPath();g.moveTo(10,378)
    for(let x=10;x<=490;x+=20)g.lineTo(x,378-Math.abs(Math.sin(x*.03))*26);g.stroke();g.setLineDash&&g.setLineDash([])
    g.strokeStyle='#79ccca';g.lineWidth=3;g.beginPath();g.moveTo(440,352);g.lineTo(470,352);g.moveTo(455,337);g.lineTo(455,367);g.stroke()
   }else if(title==='全群只有一个正常人'){ // 三只聊天气泡
    ;[[130,362,'#8ecae6'],[250,352,'#ff8fab'],[370,362,'#ffd166']].forEach(([bx,by,bc])=>{g.fillStyle=bc;g.beginPath();g.arc(bx,by,22,0,7);g.fill();g.beginPath();g.moveTo(bx-6,by+20);g.lineTo(bx+6,by+20);g.lineTo(bx,by+34);g.fill()})
   }else if(title==='我死后成了祖宗'){ // 远山+印章
    g.fillStyle='rgba(20,16,14,.5)';g.beginPath();g.moveTo(0,400);g.lineTo(110,330);g.lineTo(230,400);g.fill();g.beginPath();g.moveTo(180,400);g.lineTo(310,318);g.lineTo(460,400);g.fill()
    g.fillStyle='#b03a2e';g.fillRect(432,330,44,44);g.fillStyle=ink;g.font='bold 26px serif';g.textAlign='center';g.fillText('祖',454,362)
   }else if(title==='借我一分钟'){ // 胶片齿孔
    g.fillStyle='rgba(246,212,136,.4)';for(let j=0;j<12;j++){g.fillRect(14+j*42,6,18,10);g.fillRect(14+j*42,384,18,10)}
   }else if(title==='如果那天'){ // 日日月双线
    g.fillStyle='#ffd166';g.beginPath();g.arc(70,368,16,0,7);g.fill();g.fillStyle='#8ecae6';g.beginPath();g.arc(430,368,16,0,7);g.fill()
    g.strokeStyle='rgba(255,249,236,.35)';g.lineWidth=2;g.beginPath();g.moveTo(250,340);g.lineTo(250,396);g.stroke()
   }else if(title==='今天轮到你当神'){ // 星球弧+两岸篝火
    g.strokeStyle='#7fd8c8';g.lineWidth=5;g.beginPath();g.arc(250,470,110,Math.PI*1.15,Math.PI*1.85);g.stroke()
    g.fillStyle='#ffb37a';g.beginPath();g.arc(150,366,5,0,7);g.fill();g.beginPath();g.arc(350,366,5,0,7);g.fill()
   }else if(title==='谁偷了我的时间'){ // 钟面
    g.strokeStyle='#e8b64c';g.lineWidth=4;g.beginPath();g.arc(430,360,26,0,7);g.stroke();g.lineWidth=3;g.beginPath();g.moveTo(430,360);g.lineTo(430,342);g.moveTo(430,360);g.lineTo(444,366);g.stroke()
   }else if(title==='消失的第13层'){ // 电梯门缝
    g.fillStyle='rgba(126,232,216,.5)';g.fillRect(238,338,4,54);g.fillStyle='rgba(255,249,236,.25)';g.fillRect(214,338,12,54);g.fillRect(254,338,12,54)
   }else if(title==='未来的我正在求救'){ // 三色时间线波形
    ;[['#8ecae6',352],['#fff9ec',368],['9aa7bd',384]].forEach(([wc,wy])=>{g.strokeStyle=wc;g.lineWidth=2.5;g.beginPath();g.moveTo(20,wy)
     for(let x=20;x<=480;x+=8)g.lineTo(x,wy+Math.sin(x*.045+(wy%30))*8);g.stroke()})
   }
   g.restore()
   g.fillStyle=ink;g.textAlign='center';g.font='bold 34px sans-serif';g.fillText(String(cardTitle||title),250,90,460)
   g.font='22px sans-serif';(lines||[]).slice(0,6).forEach((l,i)=>g.fillText(String(l),250,150+i*38,460))
   g.fillStyle=accent;g.font='18px sans-serif';g.fillText(genre,250,372)
   const url=oc.toTempFilePathSync?oc.toTempFilePathSync({}):undefined
   wx.shareAppMessage({title:shareText(),imageUrl:url||undefined,query:query||(S.room&&!S.end?'room='+S.room:'')});track('share_card');return}
 }catch(e){}
 wx.shareAppMessage({title:shareText(),query:query||(S.room&&!S.end?'room='+S.room:'')})
}
// 程序化美术层：每款按自身题材独立设计（不统一模子），叠加 scene.jpg 或替代之
function artLayer(y,h){
 const cx=180,cy=y+h/2
 if(title==='万物有价'){ // 暗拍拍卖行：聚光灯+木槌+金币
  let g=c.createRadialGradient(cx,y+30,10,cx,cy,h);g.addColorStop(0,'rgba(255,214,140,.35)');g.addColorStop(1,'rgba(0,0,0,.45)');box(0,y,360,h,g)
  poly([cx-70,y,cx+70,y,cx+120,y+h,cx-120,y+h],'rgba(255,220,150,.10)')
  c.save();c.translate(cx+58,y+h-52);c.rotate(-.6);box(-34,-10,68,20,'#8a5a33',6);box(-6,8,12,44,'#6e4525',5);c.restore()
  for(let j=0;j<8;j++)dot(40+j*38,y+h-16-(j%3)*7,7,'#e8b64c')
 }else if(title==='你画的它活了'){ // 涂鸦手绘：蜡笔线条+星星涂鸦
  c.lineWidth=3;c.strokeStyle=accent;c.setLineDash&&c.setLineDash([7,6]);c.beginPath();c.moveTo(20,y+h-30)
  for(let x=20;x<=340;x+=16)c.lineTo(x,y+h-30-Math.abs(Math.sin(x*.05+T))*36);c.stroke();c.setLineDash&&c.setLineDash([])
  for(let j=0;j<7;j++){const sx=36+j*48,sy=y+30+(j%3)*22;c.strokeStyle=j%2?ink:accent;c.beginPath();c.moveTo(sx-8,sy);c.lineTo(sx+8,sy);c.moveTo(sx,sy-8);c.lineTo(sx,sy+8);c.stroke()}
 }else if(title==='全群只有一个正常人'){ // 社交派对：气泡+彩带
  for(let j=0;j<6;j++){const bx=48+(j%3)*120,by=y+36+Math.floor(j/3)*64+6*Math.sin(T*2+j);box(bx-34,by-18,68,36,j%2?shade:accent,16);poly([bx-6,by+18,bx+8,by+18,bx,by+30],j%2?shade:accent);dot(bx-14,by,3.4,dark);dot(bx,by,3.4,dark);dot(bx+14,by,3.4,dark)}
  for(let j=0;j<26;j++){c.globalAlpha=.8;box((j*53)%360,y+(j*37+T*26)%h,5,9,['#ff8fab','#ffd166','#8ecae6','#b8f1cc'][j%4],2)}c.globalAlpha=1
 }else if(title==='我死后成了祖宗'){ // 中式族谱水墨：远山+印章+香烟
  poly([0,y+h,90,y+h-70,180,y+h],'rgba(20,16,14,.55)');poly([120,y+h,230,y+h-92,360,y+h],'rgba(20,16,14,.4)')
  box(292,y+18,40,40,'#b03a2e',5);label('祖',312,y+39,24,ink,'center',36,true)
  for(let j=0;j<3;j++){c.strokeStyle='rgba(255,249,236,.5)';c.lineWidth=2;c.beginPath();c.moveTo(60+j*16,y+h-24);c.bezierCurveTo(50+j*16,y+h-60,76+j*16,y+h-86,62+j*16,y+h-118);c.stroke()}
 }else if(title==='借我一分钟'){ // 人生胶片：胶片孔+时间轴
  box(0,y,360,20,'rgba(0,0,0,.55)');box(0,y+h-20,360,20,'rgba(0,0,0,.55)')
  for(let j=0;j<12;j++){box(10+j*30,y+5,16,10,ink,2);box(10+j*30,y+h-15,16,10,ink,2)}
  line(30,cy,330,cy,accent,3);for(let j=0;j<6;j++){dot(40+j*56,cy,7,j===2?accent:ink);label(String(6+j*15),40+j*56,cy-20,12,dim)}
 }else if(title==='如果那天'){ // 双线日记：两条分岔线+纸页
  box(38,y+16,284,h-32,'rgba(255,249,236,.08)',8)
  c.lineWidth=3;c.strokeStyle=accent;c.beginPath();c.moveTo(60,y+h-30);c.bezierCurveTo(150,y+h-40,190,y+70,300,y+34);c.stroke()
  c.strokeStyle=dim;c.beginPath();c.moveTo(60,y+h-30);c.bezierCurveTo(150,y+h-16,210,y+h-70,300,y+h-52);c.stroke()
  dot(60,y+h-30,6,ink);dot(300,y+34,6,accent);dot(300,y+h-52,6,dim)
 }else if(title==='今天轮到你当神'){ // 文明星球：星球弧面+双岸灯火
  let g=c.createRadialGradient(cx,y+h+150,60,cx,y+h+150,260);g.addColorStop(0,'#3f7d74');g.addColorStop(1,'rgba(0,0,0,0)');dot(cx,y+h+150,250,g)
  for(let j=0;j<24;j++)dot(20+(j*67)%320,y+14+(j*41)%(h-70),j%4?1.2:2.2,ink)
  dot(96,y+h-34,4,'#ffd166');dot(264,y+h-34,4,'#ffd166');dot(cx,y+34,13,ink);dot(cx-4,y+30,3,dark)
 }else if(title==='谁偷了我的时间'){ // 小镇钟楼：钟面+屋顶剪影
  dot(cx,y+62,44,'rgba(255,249,236,.92)');dot(cx,y+62,38,shade)
  line(cx,y+62,cx,y+34,ink,4);const a=T*.5;line(cx,y+62,cx+26*Math.sin(a),y+62-26*Math.cos(a),accent,3)
  for(let j=0;j<5;j++)house(42+j*70,y+h-8,20,['#7a4a3a','#5d6e8c','#8c6a4a','#4a6e5d','#6e4a5d'][j])
 }else if(title==='消失的第13层'){ // 恐怖电梯：门缝光+楼层数字
  box(cx-52,y+8,104,h-16,'rgba(0,0,0,.6)',4);box(cx-3,y+8,6,h-16,'rgba(255,214,140,.85)')
  label('13',cx,y+34,30,'#ff5a4e','center',80,true)
  for(let j=0;j<14;j++){c.globalAlpha=.25+.4*Math.abs(Math.sin(T*3+j));dot(30+(j*83)%300,y+20+(j*59)%(h-40),1.6,ink)}c.globalAlpha=1
 }else if(title==='未来的我正在求救'){ // 时间线科幻：三线波形+节点
  const cols=['#6ec3ff',ink,'#9aa7bd']
  cols.forEach((col,k)=>{c.lineWidth=2.4;c.strokeStyle=col;c.beginPath();for(let x=24;x<=336;x+=8){const yy=y+34+k*(h-68)/2+Math.sin(x*.045+T*2+k*2)*11;x===24?c.moveTo(x,yy):c.lineTo(x,yy)}c.stroke();dot(60+((T*40+k*90)%240),y+34+k*(h-68)/2,5,col)})
 }
}
const genre='时钟小镇·离线经营'
const scene = wx.createImage?.()
let ready=false
if(scene){
 scene.onload=()=>{ready=true}
 scene.src=wx.sceneURL||'scene.jpg'
}
// 可选的单款美术钩子：只绘制，不增加触区、改变存档或判断玩法。
function paintArtSlot(part, x, y, w, h) {
    if (typeof paintGameArt !== 'function') return false
    c.save()
    try {
        c.beginPath()
        c.rect(x, y, w, h)
        c.clip()
        return paintGameArt(part, {x, y, w, h}) === true
    } finally {
        c.restore()
    }
}

function illustration(y=57,h=190,part='scene'){
 if(!ready){
  sky();art()
  if(!paintArtSlot(part,0,y,360,h))artLayer(y,h)
  return
 }
 const viewWidth=Math.min(553,272*360/h),viewHeight=Math.min(272,553*h/360)
 c.drawImage(scene,(553-viewWidth)/2,(272-viewHeight)/2,viewWidth,viewHeight,0,y,360,h)
 let fade=c.createLinearGradient(0,y,0,y+h)
 fade.addColorStop(0,dark);fade.addColorStop(.18,'rgba(0,0,0,0)');fade.addColorStop(.58,'rgba(0,0,0,0)');fade.addColorStop(1,dark)
 box(0,y,360,h,fade)
 // 单款接管此层时不再叠加粒子和旧装饰，原图与过渡渐变仍保留。
 if(paintArtSlot(part,0,y,360,h))return
 for(let j=0;j<17;j++){
 let a=(T*(8+j%4)+j*31)%h;c.globalAlpha=Math.sin(a*Math.PI/h)*.72
 dot((j*137+45+6*Math.sin(T+j))%360,y+h-a,.55+j%3*.48,accent)
 }
 c.globalAlpha=1
 artLayer(y,h)
}
// 首屏只交代当前这一局和第一步；详细规则仍按需查看，不插入教学弹窗。
const homeGuides = {
 '如果那天':['翻开第一篇日记','用选择写出两种人生','读这一页，选一个你想走的方向'],
 '谁偷了我的时间':['接管钟楼小镇','养活小镇，查出时间窃贼','先看粮食，再点麦田安排生产'],
 '全群只有一个正常人':['选择人数与玩法','按秘密任务投票，五轮争分','准备三人，选同机传递试一局'],
 '我死后成了祖宗':['挑选第一代继承人','守住旧宅，传承十二代','先看志向，再点一位继承人'],
 '借我一分钟':['选择接力方式','接力做选择，共写一个人生','一个人就选单人接力'],
 '消失的第13层':['先记住这间展厅','找出异常，平安走过十二站','先记住陈设，再开门找变化'],
 '万物有价':['查看第一件拍品','用寿命换取值得的人生','先看收益，再调报价或放弃'],
 '今天轮到你当神':['照看两岸部族','让两族一起活过二十世纪','点一岸选部族，再选下方神迹'],
 '未来的我正在求救':['接通第一条求救','交叉核对证词，改写未来','依次接通蓝、白、灰三条线'],
 '你画的它活了':['画出你的选手','让你的涂鸦跑完三条赛道','在纸上按住画一笔，松手看它醒来']
}
function home(){
 const guide=homeGuides[title]
 illustration(0,190,'home')
 label(title,180,208,28,ink,'center',328,true)
 label(genre,180,240,14,accent)
 if(S.paused){
  box(18,266,324,126,shade,18)
  label('上次停在这里',36,290,14,accent,'left',288,true)
  wrap(S.history[0]||'旅程刚刚开始',286,17).slice(0,3).forEach((l,i)=>label(l,36,319+i*23,17,ink,'left',288))
 }else{
  label('这一局的目标',180,269,13,dim)
  label(guide[1],180,294,18,ink,'center',324,true)
  box(18,313,324,53,shade,12)
  box(18,326,3,27,accent,1)
  label('先做这一步',33,328,12,accent,'left',294,true)
  label(guide[2],33,350,15,ink,'left',294)
 }
 btn(S.paused?'继续本局':guide[0],413,()=>{if(!S.paused&&title==='谁偷了我的时间')S.time=Date.now();S.active=true;S.paused=false;track('start');save()},18,324,true,54)
 row([['玩法说明',()=>openPage('玩法说明')],['结局收藏  '+(S.album||[]).length,()=>openPage('结局收藏')]],480)
 if(S.paused)row([['本局记录',()=>openPage('本局记录')],['重新开始',()=>openPage('重新开始')]],538)
 else if(typeof extras==='function') extras()
 else btn('上局回顾',538,()=>openPage('结局收藏'))
 label('已完成 '+S.clears+' 局',180,607,13,dim)
}
function shareQuery() {
    return S.end ? S.card?.query || '' : S.room ? 'room=' + S.room : ''
}

function share() {
    if (S.end) return shareCard(S.card?.title || S.end[0], S.card?.lines || wrap(S.end[1], 270, 15).slice(0, 5), shareQuery())
    wx.shareAppMessage({title: shareText(), query: shareQuery()})
}

function shareText() {
    return title + ' · ' + (S.room && !S.end ? '加入我的房间' : S.end?.[0] || intro.split('\n')[0])
}

function render() {
    buttons = [];
    accessibleText = []; accessibleTitles = []; accessibleCapture = accessiblePilot;
    // 个别玩法的小屏结局可选更大的字号，默认排版和按钮位置不变。
    const endLayout = S.active && S.end && typeof resultTextLayout === 'function' ? resultTextLayout() : undefined
    box(-ox / scale - 2, -oy / scale - 2, W / scale + 6, H / scale + 6, dark)
    if(S.active) label(title, 18, 27, 19, ink, 'left', 226, true)
    if (S.active&&!S.pendingPet) {
        btn('菜单', 7, () => openPage('菜单'), 278, 64, false, 39)
    }
    if(typeof challengePrompt==='function'&&S.pendingPet)challengePrompt();else if (S.active && S.invitation && typeof enter === 'function') enter();
    else if (!S.active) home()
    else if (S.end) {
        illustration(57,190,'result');
        paintArtSlot('resultBody',14,254,332,210);
        heading(S.end[0], 273);
        const size = endLayout?.size ?? 15
        const maxLines = endLayout?.maxLines ?? 7
        const lines = wrap(S.end[1], 302, size)
        const longEnding = lines.length > maxLines
        const lineHeight = endLayout?.lineHeight ?? (longEnding ? 19 : 21)
        lines.slice(0, maxLines).forEach((l,i)=>label(l,180,303+i*lineHeight,size))
        if(longEnding)btn('展开完整结局',430,()=>openPage('完整结局'),88,184,false,34)
        btn('查看本局记录', 468, () => openPage('本局记录'), 18, 324, true)
        row([
            [S.card?.action || '分享结局', share],
            ['再来一局', reset]
        ], 524);
        label('已收集 ' + (S.album || []).length + ' 种结局', 180, 590, 13, accent)
        // 合集导流：结局即广告位——推荐一款还没收集过结局的小世界
        const nw = resultWorld();
        // 网页合集可以直达；独立小程序在配置正式 AppID 前只展示推荐。
        const inWebCollection = typeof location !== 'undefined' && /^#(?:[1-9]|10)$/.test(location.hash || '')
        if (inWebCollection) hit(14, 598, 332, 26, () => {
            location.hash = '#' + (WORLDS.findIndex(w => w[0] === nw[0]) + 1)
        }, '另一个小世界：' + nw[0]);
        label((inWebCollection ? '› 另一个小世界' : '推荐下一款') + '：「' + nw[0] + '」· ' + nw[1], 180, 611, 12.5, accent, 'center', 330, true)
    } else play()
    if (popup) {
        buttons = [];
        accessibleText = []; accessibleTitles = []; // Covered gameplay/evidence is not part of the active modal.
        box(0, 0, 360, 630, 'rgba(11,16,28,.94)');
        heading(popup, 54)
        if (popup === '菜单') choices([
            ['继续游戏', () => popup = ''],
            ['玩法说明', () => openPage('玩法说明')],
            ['本局记录', () => openPage('本局记录')],
            ['分享给好友', share],
            ['返回首页', () => {
                S.active = false; S.paused=true;
                popup = ''
            }],
            ['重新开始', () => openPage('重新开始')]
        ], 120)
        else if (popup === '重新开始') {
            paragraph('当前进度会被清除，确认重新开始？', 222);
            row([
                ['保留进度', () => popup = ''],
                ['确定重开', reset]
            ], 345)
        } else {
            const size = popup === '完整结局' ? (endLayout?.size ?? 16) : 16
            let lines = wrap(popup==='完整结局'?S.end[1]:popup === '玩法说明' ? help : popup === '结局收藏' ? shelf() : S.history.join('\n') || '这一局还没有记录', 305, size)
            lines.slice(page * 16, page * 16 + 16).forEach((s, i) => label(s, 26, 102 + i * 25, size, ink, 'left', 310))
            row([
                ['上一页', () => page = Math.max(0, page - 1)],
                ['返回', () => popup = ''],
                ['下一页', () => page = Math.min(Math.ceil(lines.length / 16) - 1, page + 1)]
            ], 540)
            label((page + 1) + ' / ' + Math.ceil(lines.length / 16), 180, 606, 13, dim)
        }
    }
    accessibleCapture = false; // Decorative particles and transient floating numbers are not a second reading stream.
    drawBursts()
    drawFloats()
    if (savePending) {
        // 独立于教程/奖励 toast，持续到真正写入成功；按钮位于最上层。
        box(14, 5, 251, 44, '#ffe1ba', 11)
        label('尚未保存 · 点此重试', 26, 18, 14, dark, 'left', 227, true)
        label('先留在本页，检查本机存储', 26, 36, 12, dark, 'left', 227)
        hit(14, 5, 251, 44, save, '尚未保存 · 点此重试')
    } else if (Date.now() < until) {
        // 临时占顶部标题栏，避开菜单和各款 y=57 起的观察/对话内容。
        box(14, 5, 251, 44, ink, 11)
        box(20, 14, 3, 26, accent, 1.5)
        const [first, ...more] = wrap(notice, 227, 14)
        label(first, 31, more.length ? 18 : 27, 14, dark, 'left', 226, true)
        if (more.length) label(more.join(''), 31, 36, 14, dark, 'left', 226, true)
    }
    if (accessiblePilot) {
        const controls = buttons.filter(b => b.name).map(b => ({id:[b.x,b.y,b.w,b.h].join(':'), name:String(b.name)}))
        wx.presentAccessibleFrame({screen:popup ? 'popup:'+popup+':'+page : !S.active ? 'home' : S.end ? 'result' : keyboardScreen(),
            heading:popup || (!S.active ? title : S.end ? S.end[0] : typeof keyboardHeading === 'function' ? keyboardHeading() : title === '万物有价' ? '拍卖操作' : title),
            texts:accessibleText, titles:accessibleTitles, controls,
            status:savePending ? '尚未保存，请留在本页，检查本机存储后重试。' : Date.now()<until ? notice : '',
            activate:(id,name)=>{
                if(paused)return
                const b=buttons.find(b=>[b.x,b.y,b.w,b.h].join(':')===id&&String(b.name)===name)
                if(b)activateButton(b,b.x+b.w/2,b.y+b.h/2)
            }})
    }
}
let S
try {
    S = JSON.parse(wx.getStorageSync(title + '@1'))
} catch (e) {}
if (!S || !Array.isArray(S.history)) {
    S = null;
    reset()
} else {
    // 延用 @1 存档，只归整外壳字段，不覆盖单款玩法自己的存档和兼容逻辑。
    const strings = (items, limit) => Array.isArray(items) ? items.filter(v => typeof v === 'string').slice(0, limit) : []
    S.history = strings(S.history, RECORD_LIMIT)
    S.record = strings(S.record, RECORD_LIMIT)
    S.album = strings(S.album, 18)
    if (!Number.isSafeInteger(S.clears) || S.clears < 0) S.clears = 0
    if (S.end != null && (!Array.isArray(S.end) || typeof S.end[0] !== 'string' || typeof S.end[1] !== 'string')) {
        delete S.end
        delete S.card
    }
}

function xy(p) {
    return [(p.clientX - ox) / scale, (p.clientY - oy) / scale]
}
wx.onTouchStart(e => {
    if (paused || !e.touches.length) return
    let [x, y] = xy(e.touches[0]), b = buttons.slice().reverse().find(b => x >= b.x && y >= b.y && x <= b.x + b.w && y <= b.y + b.h)
    if (b) activateButton(b,x,y)
})
// Native keyboard controls and touch share one activation/save/render path.
function activateButton(b,x,y) {
    pulse = {x,y,t:Date.now()}; drag=null; sfx('click');
    b.f(x,y); save(); render()
}
wx.onTouchMove(e => {
    if (drag && e.touches.length) drag(...xy(e.touches[0]))
})
function settlePointer() {
    if (drag) save();
    drag = null
}
wx.onTouchEnd(settlePointer)
wx.onTouchCancel?.(settlePointer)
wx.onWindowResize?.(() => {
    settlePointer()
    resizeCanvas()
    render()
})
wx.onHide(() => {
    if (typeof gamePauseClock === 'function') gamePauseClock()
    paused = true;
    drag = null;
    save()
})
// 设备校时后，不能等墙上时钟追上旧帧才继续绘制。只处理外壳的瞬时效果，
// 对局剩余时间、离线收益和好友房时限仍由各自的规则结算。
function frameTime() {
    const now = Date.now()
    if (now < last) {
        last = now
        pulse = null
        bursts = []
        floats = []
        until = 0
    }
    return now
}
wx.onShow(o => {
    paused = false;
    last = frameTime();
    if (typeof invite === 'function') invite(o?.query?.room,o?.query)
    if (savePending) save()
})
wx.showShareMenu?.({
    withShareTicket: false
});
wx.onShareAppMessage?.(() => ({
    title: shareText(),
    query: shareQuery()
}))
if (typeof invite === 'function') invite(wx.getLaunchOptionsSync?.().query?.room,wx.getLaunchOptionsSync?.().query)

function frame() {
    // Reading matches also follows live system changes without accumulating listeners on navigation.
    syncMotionPreference()
    const now = frameTime()
    if (!paused && now - last >= (drag || S.race ? 16 : popup ? 100 : 42)) {
        let dt = Math.min(.08, (now - last) / 1000);
        if (!reducedMotion) T += dt;
        last = now
        if (S.active && !S.pendingPet && !S.end && !popup && typeof tick === 'function') tick(dt)
        render()
    }
    requestAnimationFrame(frame)
}
render();
frame()
