const title = "今天轮到你当神"
const accent = '#9fe9af',
    intro = '山海初开，两支小小的部族隔海相望。\n西岸拜青芦，东岸敬燧石——而你，是他们头顶唯一的神。',
    help = '第三至第十七世纪可点海路装船：每局轻载或满载船成本3或4。树种船花出发岸森林，到另一岸降雨接应（该岸林+4或6、人+2，出发岸知+1）；学者船花出发岸知识，到另一岸赐火（该岸知+4或6，出发岸知+2或3），装船页明示本局价钱与收益。三世纪内未接应退回1份资源，每种船每局一次。\n点沙盘或下方两岸数值卡选中部族：西岸芦汀族以青芦为图腾，东岸燧原族以赤燧为图腾。赐下甘霖、火种或白鸭，每次神迹推进一百年。\n甘霖唤回森林，火种点亮知识却吞食林木，白鸭带来信仰与食物——鸭先知的话，听一半就好。每个神迹下的箭头显示本世纪结算后的两岸人口、森林和总知识、信仰。人口达 14 会耗林 1，未达则回林 1。生长时森林不足 3 会饿死 6 人；一族信仰远胜另一族时，会有人渡海朝圣。\n让两族共同活过 20 个世纪，每四世纪有一份祈愿，按顺序在指定岸施展两次神迹，守约奖励两岸森林和 1 枚盟印（最多存 2 枚），失约损失森林。五份至少完成三份，知识合计达到 15，神话才算写完。信仰不是通关条件。\n点「联祷」后，下一次神迹花 1 印，额外连续两世纪影响两岸：雨护林（林+2 信−1）、火烧陶（知+2 林−1）、鸭朝圣（信+2 知−1）。第二世纪仍可自由施法。最后一世纪无法新启。第三次议会额外立一项备选盟约；只有盟印联祷、选对应神迹且两岸付得起才生效，每局限一次。\n通关时三种联祷都完成且两岸各有 6 森林，优先解锁「两岸长青」；否则信仰达 24 解锁「白羽神国」；其余知识达 55 解锁「群星航路」。'

function fresh() {
    return {
        i: 0,
        k: 0,
        tribes: [
            [12, 7, 1, 0],
            [12, 7, 1, 0]
        ],
        event: '神谕未至：点沙盘左侧或右侧，选中一族',
        storySeed: rnd(1000000),
        seed: Math.floor(Date.now()/86400000)
    }
}

// —— 神话叙事层：部族名号/图腾/神迹台词（只改文案，不改规则数值）——
const TRIBES = [
    { name: '西岸 · 芦汀族', short: '芦汀族', totem: '青芦', col: '#7fd8b0' },
    { name: '东岸 · 燧原族', short: '燧原族', totem: '赤燧', col: '#ffb37a' }
]
const MIRACLE_TXT = [
    ['雨幕垂落，干裂的大地张口饮水', '圣湖涨起，芦苇向天空行礼', '甘霖敲打屋顶，像神在数人头', '溪流改道，鱼群游进祭坛'],
    ['第一簇火在陶窑里睁开眼睛', '火光爬上山脊，夜晚退后一步', '燧石相击，星星落进人间', '窑火不熄，孩子学会了数数'],
    ['白鸭振翅而降，嘎声如雷', '鸭先知巡游圣湖，众人屏息', '白羽飘落，被供上祭坛', '鸭掌印留在泥里，是神的签名']
]
const COUNCIL_TXT = [
    '芦汀长老说：「水往低处走，人往活处走。」',
    '燧原长老说：「火要分着用，才不会烧到自己。」',
    '鸭先知嘎了一声，长老们点头如捣蒜。'
]

// —— 动画状态（fx，不进存档、不改规则）——
const G = { t: 0, type: -1, tribe: 0, mig: 0, migFrom: 0, cent: 0, sel: 0, parts: [] }
const gProg = (t, dur) => t ? clamp((Date.now() - t) / dur, 0, 1) : 1
const gEase = p => 1 - Math.pow(1 - motionProgress(p), 3)
const gBack = p => 1 + 2.2 * Math.pow(p - 1, 3) + 1.2 * Math.pow(p - 1, 2)
function gBurst(x, y, col, n = 16) {
    for (let i = 0; i < n; i++) G.parts.push({ x, y, vx: (Math.random() - .5) * 180, vy: -Math.random() * 160 - 30, t: Date.now(), col })
    G.parts = G.parts.slice(-140)
}
function gDrawParts() {
    G.parts = G.parts.filter(b => Date.now() - b.t < 900)
    if (reducedMotion) { c.globalAlpha = 1; return }
    G.parts.forEach(b => {
        const s = (Date.now() - b.t) / 1000
        c.globalAlpha = 1 - s / .9
        dot(b.x + b.vx * s, b.y + b.vy * s + 230 * s * s, 3.2, b.col)
    })
    c.globalAlpha = 1
}
function gPerson(x, y, s, col, ph) {
    const bob = Math.abs(Math.sin(T * 6 + ph)) * 2, sw = Math.sin(T * 6 + ph) * 3 * s
    dot(x, y - 9 * s - bob, 3 * s, '#f6cfa5')
    line(x, y - 6 * s - bob, x, y - bob, col, 3 * s)
    line(x, y - bob, x - sw, y + 5 * s, col, 2.4 * s)
    line(x, y - bob, x + sw, y + 5 * s, col, 2.4 * s)
    line(x, y - 4 * s - bob, x + sw, y - 1 * s - bob, col, 2 * s)
}
function gDuck(x, y, s, flap, dir = 1) {
    c.save(); c.translate(x, y); c.scale(dir * s, s)
    c.fillStyle = '#fff9ec'; c.beginPath(); c.ellipse(0, 0, 13, 8, 0, 0, Math.PI * 2); c.fill()
    poly([-12, -2, -19, -8, -11, 3], '#f1e6cf')
    dot(11, -8, 6, '#fff9ec')
    dot(13, -9, 1.4, dark)
    poly([16, -9, 23, -7, 16, -5], '#ee8834')
    const w = Math.sin(flap) * 9
    c.fillStyle = '#efe3c8'; c.beginPath(); c.ellipse(-2, -3 - Math.max(0, w) * .5, 9, 4.4, -.5 - w * .05, 0, Math.PI * 2); c.fill()
    c.restore()
}
function gBar(x, y, w, frac, col) {
    box(x, y, w, 7, 'rgba(0,0,0,.42)', 3.5)
    if (frac > 0) box(x, y, Math.max(7, w * clamp(frac, 0, 1)), 7, col, 3.5)
}

const monuments = ['梯田','渡口','灯塔','星图','神庙','粮仓']
const coastName = ['芦汀湿地','燧原台地']
// 只投影已有世界。固定地块意味着同一棵树不会因重绘或换页瞬移；一株对应一林。
function godWorld(state) {
    return {
        shores:state.tribes.map(([p,f,k,b],side)=>({side,trees:clamp(f,0,15),stumps:15-clamp(f,0,15),
            houses:p>0?Math.min(5,1+Math.floor(p/22)+Math.floor(k/12)):0,
            people:p>0?Math.min(7,Math.ceil(p/7)):0,ruined:p<=0,knowledge:k,faith:b,forest:f,population:p})),
        monuments:(state.tech||[]).filter(id=>id>=0&&id<6),
        voyage:state.voyage?{...state.voyage}:null
    }
}
const groveSites = [[36,115],[50,103],[64,116],[78,101],[93,109],[111,112],[127,127],
    [26,136],[44,132],[61,137],[81,128],[99,137],[117,143],[33,154],[55,151]]
function godTree(x,y,side,living,progress=1) {
    c.save();c.translate(x,y)
    c.fillStyle=living?'rgba(48,72,52,.17)':'rgba(82,70,45,.12)';c.beginPath();c.ellipse(3,2,living?7:3,2,-.2,0,7);c.fill()
    // 始终保留相同的树桩位置；失林留下切面，而不是整座岸屿换颜色。
    line(0,1,0,living?-12:-4,'#805c40',living?2.7:4)
    if(!living){c.fillStyle='#dac199';c.beginPath();c.ellipse(0,-4,2.5,1,0,0,7);c.fill();line(4,2,8,3,'#ac8d64',1);c.restore();return}
    c.scale(progress,progress)
    if(side){
        poly([-7,-6,0,-23,7,-6],'#346755');poly([-6,-11,0,-25,2,-11],'#82aa6d')
        poly([-8,-4,0,-16,8,-4],'#487c58');line(0,-22,0,-4,'#d0ca8b',.7)
    }else{
        dot(-3,-13,6,'#396d55');dot(4,-14,6,'#4d865e');dot(0,-19,6,'#7ca86d')
        dot(-1,-21,3,'#a0bd7c');line(-1,-9,-4,-13,'#b4b17e',.7)
    }
    c.restore()
}
function godHouse(x,y,side,knowledge,ruin=false) {
    const roof=side?'#a45c45':'#4e7769'
    poly([x-6,y,x+13,y-4,x+20,y+2,x+2,y+6],'rgba(61,73,52,.17)')
    // 有居民才亮灯；消亡后留下倒塌墙基，不再让住户在遗迹间行走。
    if(ruin){
        poly([x-8,y,x-8,y-8,x-3,y-10,x-3,y-4,x+4,y-7,x+8,y-3,x+8,y], '#a29b7b')
        line(x-8,y,x+8,y,'#656f62',2);return
    }
    poly([x-8,y-11,x+7,y-11,x+7,y,x-8,y],'#ead3a4')
    poly([x+7,y-11,x+12,y-14,x+12,y-3,x+7,y],'#ad8b67')
    poly([x-11,y-11,x-1,y-20,x+10,y-11],roof)
    poly([x-1,y-20,x+5,y-22,x+14,y-14,x+10,y-11],side?'#cf8861':'#73937b')
    box(x-2,y-7,4,7,'#705a46',1);box(x-6,y-8,3,3,'#fff1bd',1)
    if(knowledge>=8){line(x+8,y-16,x+8,y-25,'#a99875',3);line(x+7,y-25,x+11,y-25,'#e6c58c',2)}
}
function drawMonument(x,y,id) {
    if(id===0){
        for(let j=0;j<4;j++){
            poly([x-16+j*2,y-10+j*4,x+11+j*2,y-16+j*4,x+15+j*2,y-12+j*4,x-13+j*2,y-6+j*4],j%2?'#8ea56a':'#c3b576')
            line(x-13+j*2,y-6+j*4,x+15+j*2,y-12+j*4,'#e2ce99',1)
        }
    }else if(id===1){
        poly([x-17,y-4,x+17,y-4,x+20,y+2,x-20,y+2],'#c39969')
        for(let j=-2;j<=2;j++){line(x+j*7,y-5,x+j*7,y+2,'#eed4a0',1);line(x+j*7,y+1,x+j*7,y+7,'#756045',1.5)}
    }else if(id===2){
        poly([x-6,y+5,x-4,y-22,x+4,y-22,x+6,y+5],'#e6dab4')
        poly([x+1,y+5,x+2,y-22,x+4,y-22,x+6,y+5],'#ad9e80')
        box(x-5,y-28,10,7,'#506f6c',1);poly([x-8,y-28,x,y-34,x+8,y-28],'#bd7654')
        dot(x,y-25,2.2,'#fff4bb')
        c.globalAlpha=.13;poly([x,y-25,x+39,y-36,x+39,y-16],'#fff6c9');c.globalAlpha=1
    }else if(id===3){
        poly([x-11,y+5,x-8,y-12,x+8,y-12,x+11,y+5],'#c8bf9a')
        c.fillStyle='#294955';c.beginPath();c.ellipse(x,y-13,11,6,0,0,7);c.fill()
        line(x-7,y-13,x+1,y-17,'#e3d69e',1);line(x+1,y-17,x+7,y-11,'#e3d69e',1)
        dot(x-7,y-13,1.8,'#fff5c2');dot(x+1,y-17,1.8,'#fff5c2');dot(x+7,y-11,1.8,'#fff5c2')
    }else if(id===4){
        box(x-12,y-14,24,20,'#d6bd90',1)
        poly([x-16,y-14,x,y-27,x+16,y-14],'#a7644e')
        for(const dx of [-8,8])line(x+dx,y-12,x+dx,y+4,'#f4dfb8',3)
        box(x-3,y-9,6,14,'#52665b',2)
        gDuck(x,y-23,.25,0)
    }else{
        box(x-12,y-13,24,16,'#d9b57b',3)
        poly([x-15,y-12,x,y-24,x+15,y-12],'#9c7651')
        for(const dx of [-8,8])line(x+dx,y+3,x+dx,y+8,'#78664a',2)
        for(let j=0;j<4;j++)line(x-8+j*5,y-9,x-8+j*5,y+1,'#f2d7a5',1)
    }
}
function godBoat(x,y,dir,kind,scale=1){
    c.save();c.translate(x,y);c.scale(dir*scale,scale)
    poly([-14,0,14,0,9,6,-9,6],'#9c6a45');line(-13,0,13,0,'#e6c69a',2)
    line(0,0,0,-22,'#aa8962',1.3);poly([1,-21,12,-6,1,-6],kind?'#d8c5a2':'#e7e9bd')
    if(!kind){godTree(-6,-1,0,true,.35)}else{box(-8,-3,5,4,'#bd795b',1);line(-7,-1,-4,-1,'#e9d7b9',1)}
    c.restore()
}
function godSpellGlyph(x,y,j,scale=1){
    c.save();c.translate(x,y);c.scale(scale,scale)
    if(j===0){dot(-3,-3,5,'#b8d8e2');dot(3,-2,4,'#d7e5e7');for(let n=0;n<3;n++)line(-5+n*5,4,-7+n*5,8,'#86bbd1',1.4)}
    else if(j===1){poly([0,-11,6,5,0,8,-6,5],'#df9564');poly([0,-5,3,5,-3,5],'#ffe3a7')}
    else gDuck(0,1,.48,0)
    c.restore()
}
function godMap(r,mode='play') {
    const world=godWorld(S), live=mode==='play', end=mode==='result'
    c.save();c.translate(r.x,r.y);c.scale(r.w/360,r.h/212)
    box(0,0,360,212,'#e8d7af')
    // 纸上地形的远山与海色。大块轮廓、明暗层级而非散点装饰。
    const air=c.createLinearGradient(0,0,0,212);air.addColorStop(0,'#eadcba');air.addColorStop(.6,'#d3d7bc');air.addColorStop(1,'#90b4ad')
    box(0,0,360,212,air)
    poly([0,84,38,57,70,68,113,42,142,68,181,61,221,83,264,46,301,67,332,50,360,75,360,132,0,132],'#a8b9a2')
    poly([0,105,55,79,105,96,151,71,188,95,233,82,289,96,328,76,360,94,360,143,0,143],'#7e9f92')
    const water=c.createLinearGradient(0,85,0,212);water.addColorStop(0,'#537e82');water.addColorStop(1,'#284e60')
    box(0,112,360,100,water)
    for(let j=0;j<13;j++){
        const x=(j*73+19)%348,y=126+(j*17)%82
        line(x,y,x+12+(j%3)*7,y,'rgba(220,232,206,.20)',.8)
    }
    // 海湾呈两块有体积的高台；西岸水田与东岸层岩有不同地貌，不靠文字辨认。
    world.shores.forEach((shore,side)=>{
        c.save();if(side){c.translate(360,0);c.scale(-1,1)}
        const edge=side?[9,103,30,87,45,85,50,70,86,67,103,78,125,80,139,103,152,112,159,155,137,183,22,187,6,168]:
            [8,116,24,93,45,82,70,76,100,80,119,90,140,108,151,132,160,162,136,184,36,190,9,171]
        c.save();c.translate(0,13);poly(edge,side?'#7f6655':'#697968');c.restore()
        c.save();c.translate(0,6);poly(edge,side?'#aa8a68':'#9c9e75');c.restore()
        poly(edge,shore.forest<3?'#b8a57b':side?'#b7af7d':'#b9bd85')
        // 真实林地退化时出现裸露沟壑，但岸形和建筑历史不被重绘成另一个地方。
        for(let j=0;j<3;j++)line(24+j*12,177+j*4,113+j*10,177-j*3,side?'#d7bc8e':'#dfcea0',1.2)
        if(!side){
            poly([66,80,71,81,69,101,83,113,92,136,126,151,151,156,158,165,121,158,86,141,77,119,61,105],shore.forest<3?'#a08f6b':'#89b3a2')
            if(shore.forest>=3)line(67,83,64,102,'#d4dabb',1.2)
        }else for(let j=0;j<4;j++){
            line(47,91+j*8,97+j*7,90+j*9,'#ddc597',2)
        }
        if(shore.forest<3)for(const [x,y]of [[52,121],[97,149],[72,169]]){
            line(x,y,x+12,y-2,'#927c59',1);line(x+5,y-1,x+7,y+6,'#927c59',1)
        }
        c.restore()
        const sx=x=>side?360-x:x
        // 林木按固定格生长。施法增林由小苗长大，砍伐保留截桩；只播实际净变化。
        const before=G.run===S&&G.before?.[side], growing=live&&gProg(G.t,1100)<1, p=gEase(gProg(G.t,1100))
        groveSites.forEach(([x,y],j)=>{
            const living=j<shore.trees, newly=growing&&before&&j>=before[1]&&living
            godTree(sx(x),y,side,living,newly?.18+.82*p:1)
        })
        const village=[[88,159],[113,164],[132,154],[74,176],[119,179]]
        if(shore.ruined){for(const [x,y]of village.slice(0,3))godHouse(sx(x),y,side,0,true)}
        else village.slice(0,shore.houses).forEach(([x,y])=>godHouse(sx(x),y,side,shore.knowledge))
        for(let j=0;j<shore.people;j++){
            const x=sx(62+(j*19)%79),y=176+(j%3)*7
            // 居民沿聚落路径散布，而非全岸无目标地抖动。
            gPerson(x+Math.sin(T*.7+j)*1.6,y,.55,side?'#b76a4e':'#385b50',j+side)
        }
        if(shore.faith>=3&&!shore.ruined)gDuck(sx(143),178,.48,T*.8,side?-1:1)
        const x=side?270:90
        if(live&&S.k===side){
            c.strokeStyle='#fff0bd';c.lineWidth=2;c.beginPath();c.ellipse(x,169,67,20,0,0,7);c.stroke()
        }
        box(x-65,9,130,24,live&&S.k===side?'#254e50':'#657e6c',6)
        label(coastName[side],x,21,13,'#fff5d8','center',120,true)
        if(end) {
            label('西东'[side]+'岸林 '+shore.forest+' · '+(shore.ruined?'无人':shore.population+'人'),x,202,13,'#f3e6c5','center',164,true)
        } else if(live){
            if(G.run===S&&G.before&&gProg(G.t,2200)<1){
                const old=G.before[side],delta=shore.forest-old[1],people=shore.population-old[0]
                const signed=n=>(n>0?'+':'')+n
                // 这行是定时淡出的装饰回执；持续阅读使用下方完整结算，避免倒计时抢读。
                const capture=accessibleCapture; accessibleCapture=false
                label('林 '+signed(delta)+' · 人 '+signed(people),x,82,12,'#284b48','center',122,true)
                accessibleCapture=capture
            }
            const queue=prayer(),done=S.promised||0
            queue.forEach(([k,j],order)=>{if(k!==side)return
                const gx=x-20+order*38,completed=order<done,next=order===done
                box(gx-15,39,30,29,completed?'#55785d':next?'#fff2cb':'#d2c9a9',8)
                godSpellGlyph(gx,53,j,.8)
                dot(gx+12,40,7,completed?'#466a4d':'#3c5c5c')
                // 徽记的顺序/完成状态已由下方祈愿整句说明，不逐个朗读装饰数字。
                const capture=accessibleCapture; accessibleCapture=false
                label(completed?'✓':String(order+1),gx+12,40,10,'#fff5cf','center',13,true)
                accessibleCapture=capture
            })
        }
    })
    const sites=[[22,164],[170,177],[26,98],[316,115],[284,145],[269,177]]
    world.monuments.forEach(id=>drawMonument(...sites[id],id))
    if(world.monuments.length)label(monuments[world.monuments[world.monuments.length-1]]+'落成',180,47,11,'#294b4b','center',73,true)
    if(world.voyage){const v=world.voyage;godBoat(180,155,v.target?1:-1,v.kind,.95)}
    if(live&&G.run===S&&gProg(G.mig,2400)<1){
        const p=gEase(gProg(G.mig,2400)), x=G.migFrom?267-174*p:93+174*p
        godBoat(x,179,-(G.migFrom*2-1),1,.7)
    }
    if(live&&G.run===S&&G.type>=0&&gProg(G.t,1600)<1){
        const x=G.tribe?270:90,p=gProg(G.t,1600)
        if(reducedMotion){
            // Same visible receipt duration, a stationary spell instead of rain/fire/flight.
            godSpellGlyph(x,144,G.type,1)
        }else if(G.type===0){
            c.globalAlpha=1-p;for(let j=0;j<17;j++){
                const xx=x-55+(j*29)%110, yy=80+((T*110+j*11)%80)
                line(xx,yy,xx-3,yy+8,'#dcf2e8',1.6)
            }c.globalAlpha=1
        }else if(G.type===1){
            c.globalAlpha=1-p;for(let j=0;j<9;j++)dot(x-24+(j*19)%57,152-p*58-j%3*9,1.8,'#ffe0a0');c.globalAlpha=1
            godSpellGlyph(x,144,1,1.4*(1-p)+.4)
        }else gDuck(180+(x-180)*gEase(p),61+103*gEase(p),.9,T*14,x>180?1:-1)
    }
    if(!live&&!end)label('青芦与燧石之间，下一百年由你决定',180,202,12,'#f3e6c5','center',336)
    c.restore()
}
function paintGameArt(part,r) {
    if(part==='resultBody'){
        box(r.x,r.y+1,r.w,r.h-13,'#173337',12)
        line(r.x+8,r.y+10,r.x+8,r.y+r.h-26,'#71a58e',2)
        return true
    }
    if(part==='home'||part==='result') {godMap(r,part);return true}
}
function art(){
    // 图片未加载时，公共外壳先画旧天空；清除槽外残影，再由首页/结局槽画同一沙盘。
    if(!S.active||S.end){box(0,0,360,264,dark);return}
    godMap({x:12,y:60,w:336,h:202})
}


const events=[['旱灾','大地龟裂·两岸森林-2',t=>t[1]-=2],['丰年','穗浪金黄·两岸人口+3',t=>t[0]+=3],['瘟疫','咳声过海·人口-4',t=>t[0]=Math.max(0,t[0]-4)],['陨石','天火坠林·知识+2森林-1',t=>{t[2]+=2;t[1]--}],['潮汐','海神还礼·森林+2',t=>t[1]+=2],['流星雨','群星垂泪·信仰+2',t=>t[3]+=2],['商队','驼铃过桥·知识+1',t=>t[2]++],['野火','山火夜行·森林-3',t=>t[1]-=3],['甘泉','石缝涌泉·人口+2森林+1',t=>{t[0]+=2;t[1]++}],['极光','天幕织锦·信仰+3',t=>t[3]+=3],['渔汛','银鳞满湾·人口+2',t=>t[0]+=2],['地动','大地翻身·森林-1人口-2',t=>{t[1]--;t[0]=Math.max(0,t[0]-2)}]]
function seedRnd(n){let x=(S.seed||1)+n*7919;x=(x*9301+49297)%233280;return x/233280}
const CHARTERS = {
    4:{name:'献林祈愿',action:2,resource:'林',index:1,delta:[0,-4,1,5],effects:'林−4 知+1 信+5'},
    5:{name:'献学育林',action:0,resource:'知',index:2,delta:[2,4,-4,0],effects:'知−4 林+4 人+2'}
}
function council(){
 const stage=S.i/5-1
 const projects=[['梯田 · 大地之阶（每回合两岸森林 +1）','渡口 · 立得一印，每四世纪两岸知识+1'],['灯塔 · 归航之眼（降雨带来移民）','星图 · 群星之书（赐火传授对岸知识）'],['神庙 · 白羽之殿（白鸭赐予额外智慧）','粮仓 · 丰年之腹（免于森林枯竭饥荒）']]
 box(12,310,336,300,dark)
 heading('两岸议会 · 长老们的梦',345)
 // 两位长老头像（程序化）分坐两侧
 ;[0,1].forEach(i=>{
   const ex=i?312:48, ey=352+2*Math.sin(T*2+i*2)
   dot(ex,ey,17,'#f6cfa5')
   c.save();c.beginPath();c.arc(ex,ey,17,Math.PI,0);c.fillStyle=i?'#8c8c8c':'#5a3a22';c.fill();c.restore()
   dot(ex-6,ey+2,2,dark);dot(ex+6,ey+2,2,dark)
   c.strokeStyle='#e8e2d4';c.lineWidth=4;c.beginPath();c.arc(ex,ey+9,8,.15*Math.PI,.85*Math.PI);c.stroke()
   label(TRIBES[i].short+'长老',ex,378,11,TRIBES[i].col,'center',90,true)
 })
 paragraph(COUNCIL_TXT[stage]+'\n选择一项永久工程，每次只能建一项。',398,300,14)
 const build = (k,s)=>{
    const id = stage*2+k
    S.tech = (S.tech || []).concat(id)
    if (id === 1) earnSeal()
    if (stage === 2) S.charter = id
    S.council = false
    log('两岸合建'+s)
    gBurst(180,123,'rgba(159,233,175,.45)',22)
 }
 if (stage === 2) {
    projects[stage].forEach((s,k)=>{
        const y=440+k*55, book=CHARTERS[4+k], base=['白鸭照常加知','粮仓照常保底'][k]
        btn('',y,()=>build(k,s),18,324,false,46,
            s+'；备选盟约 '+book.name+'：'+(k?'甘霖':'白鸭')+'联祷，两岸各 '+book.effects+'；每局一次')
        label(s.split(' · ')[0]+' · '+book.name,34,y+14,15,ink,'left',169,true)
        label(base,325,y+14,12,dim,'right',120)
        label((k?'甘霖':'白鸭')+'联祷 · 两岸各 '+book.effects,34,y+33,13,accent,'left',291)
    })
    label('盟约可选，达成指定联祷才生效 · 每局一次',180,566,13,dim)
 } else {
    choices(projects[stage].map((s,k)=>[s,()=>build(k,s)]),440)
    label('工程将写进两族共同的神话',180,566,13,dim)
 }
}
function prayer(){
    let x=Math.imul((S.seed||1)+Math.floor(S.i/4)*7919,0x45d9f3b)
    x=Math.imul(x^(x>>>16),0x45d9f3b)>>>0
    const a=x%3, b=(a+1+((x>>>4)%2))%3
    return [[(x>>>8)%2,a],[(x>>>10)%2,b]]
}
// 结约所得只在主动联祷时支出。联祷持续两个世纪，第二次随下个神迹触发，不占行动。
const RITES = [
    ['护林', '林+2 信−1', [2,0,-1]],
    ['烧陶', '知+2 林−1', [-1,2,0]],
    ['朝圣', '信+2 知−1', [0,-1,2]]
]
function earnSeal(state = S) {
    state.seals = Math.min(2, (state.seals || 0) + 1)
}
function canPray(state = S) {
    return state.seals > 0 && !state.ritual && state.i <= 18 && state.tribes.every(t => t[0])
}
function chant(state,j) {
    if (state.pledge && canPray(state)) {
        state.seals--
        state.ritual = {kind:j, left:2}
    }
    state.pledge = undefined
    if (!state.ritual) return
    const {kind, left} = state.ritual
    const [name, benefit, delta] = RITES[kind]
    for (const t of state.tribes) if (t[0]) {
        delta.forEach((n,i) => { t[i+1] = Math.max(0,t[i+1]+n) })
    }
    const note = '第' + (state.i + 1) + '世纪 · ' + name + '联祷 ' + (3-left) + '/2 · 两岸各' + benefit
    if (--state.ritual.left === 0) {
        state.rites = state.rites || []
        if (!state.rites.includes(kind)) state.rites.push(kind)
        state.ritual = undefined
    }
    return note
}
function prayerBar() {
    const stamps = RITES.map(([name],i) => S.rites?.includes(i) ? '✓' + name : name).join(' ')
    if (S.ritual) {
        const [name, benefit] = RITES[S.ritual.kind]
        label(name + '联祷继续 · 本世纪两岸各' + benefit, 180, 607, 14, accent, 'center', 322, true)
    } else if (canPray()) {
        btn(S.pledge ? '取消联祷 · 两岸生效两世纪' : '联祷 · 用 1 印    盟印 ' + S.seals + '/2', 598, () => {
            S.pledge = !S.pledge
        }, 18, 324, !!S.pledge, 40)
        return
    } else label(S.i === 19 ? '最后一世纪 · 无法新启联祷' : '守约得盟印，可让神迹影响两岸两个世纪',
        180, 607, 13, accent)
    label(stamps + ' · 三祷齐、两岸林各达 6 有新结局', 180, 627, 12, dim)
}
function finishMyth(a,b) {
    const know = a[2] + b[2], faith = a[3] + b[3]
    const alive = a[0] && b[0]
    const win = alive && know >= 15 && S.kept >= 3
    const grove = S.rites?.length === 3 && Math.min(a[1], b[1]) >= 6
    const end = !win ? '海上遗迹' : grove ? '两岸长青' : faith >= 24 ? '白羽神国' : know >= 55 ? '群星航路' : '双星文明'
    const story = {
        '海上遗迹': alive ? '两岸各自守望，跨海的桥终未建成。' : '潮水漫过祭坛，鸭羽沉入海底。神话没有写完，只剩遗迹替他们开口。',
        '两岸长青': '陶窑不再烧尽林子。朝圣的人带着树种过海，青芦和赤燧在同一片树荫下过节。',
        '白羽神国': '船队循着白羽渡海，每年第一窝雏鸭出生，两岸就同时鸣钟。',
        '群星航路': '最后一把火点亮了观星台。他们终于在星图上找到了彼此的家。',
        '双星文明': '两千年后，两岸灯火在海峡上连成一串星。芦汀的芦苇与燧原的火，写进了同一部神话。'
    }
    const kept = S.kept || 0, lands = a[1]+'/'+b[1]
    const missed = [!alive?'两族未共同存活':'',kept<3?'守约 '+kept+'/3':'',know<15?'知识 '+know+'/15':''].filter(Boolean)
    const reason = {
        '海上遗迹': '未达成：'+missed.join('、'),
        '两岸长青': '联祷 3/3 · 两岸林 '+lands+'（各需 6）',
        '白羽神国': '信仰 '+faith+'/24 · 白羽结盟',
        '群星航路': '知识 '+know+'/55 · 星路开启',
        '双星文明': '两族存活 · 守约 '+kept+'/3 · 知识 '+know+'/15'
    }
    until = 0
    finish(end, reason[end] + '。\n' + story[end] +
        '\n人口 ' + (a[0] + b[0]) + '，信仰 ' + faith + '，两岸林 ' + S.tribes.map(t=>t[1]).join('/') +
        '。\n海路通航 '+(S.voyages||[]).filter(v=>v.result==='arrived').length+'/2。\n完成联祷 ' + (S.rites?.length || 0) + '/3 种。\n' + S.event)
}
// 只试算眼前一世纪。复制所有会被施法写入的数组和联祷对象，动画、记录、音效只在落子时触发。
function charterFor(state) {
    return !state.charterUsed && state.i>=15 && CHARTERS[state.charter]
}
function canPay(state,book) {
    return state.tribes.every(t=>t[book.index]>=4)
}
function charterLine() {
    const book=charterFor(S)
    if (!book || S.i===19) return ''
    const spell=book.action===2?'白鸭':'甘霖'
    if (!S.pledge || !canPray()) return '可选 · '+book.name+'需'+spell+'联祷，各岸'+book.resource+'至少 4'
    return canPay(S,book) ? book.name+' · '+spell+'联祷，两岸各 '+book.effects :
        book.name+'：有岸'+book.resource+'不足 4，本次照常联祷'
}
// 海路由玩家接通：装船岸付费，另一岸用指定神迹接应；三世纪未到就返航。
let voyageRead=null
const cargoes=[
    {name:'树种船',resource:1,spell:0},
    {name:'学者船',resource:2,spell:1}
]
function voyageTerms(kind,variant=(S.storySeed||0)%2) {
    const gain=variant?6:4
    return {variant,cost:variant?4:3,gain,returnKnow:kind?(variant?3:2):1,
        arrival:kind?'目的岸知+'+gain+'；出发岸知+'+(variant?3:2):'目的岸林+'+gain+'、人+2；出发岸知+1'}
}
function canLaunchVoyage(kind) {
    const cargo=cargoes[kind]
    return !!cargo && S.i>=2 && S.i<=16 && !S.voyage && !S.voyages?.some(v=>v.kind===kind) &&
        S.tribes.every(t=>t[0]>0) && S.tribes[S.k][cargo.resource]>=voyageTerms(kind).cost
}
function launchVoyage(kind) {
    if(!canLaunchVoyage(kind))return toast('航行条件未齐，先回去照顾两岸')
    const cargo=cargoes[kind],terms=voyageTerms(kind)
    S.tribes[S.k][cargo.resource]-=terms.cost
    S.voyage={kind,variant:terms.variant,source:S.k,target:1-S.k,due:S.i+3}
    log(cargo.name+'从'+'西东'[S.k]+'岸出发 · '+(kind?'知识':'森林')+'−'+terms.cost+'；第'+S.voyage.due+'世纪结束前在'+'西东'[1-S.k]+'岸施'+(kind?'火':'雨')+'接应。')
    voyageRead=null
}
function resolveVoyage(state,spell) {
    const v=state.voyage
    if(!v)return ''
    const cargo=cargoes[v.kind],terms=voyageTerms(v.kind,v.variant||0), target=state.tribes[v.target],source=state.tribes[v.source]
    const arrived=target[0]>0 && state.k===v.target && spell===cargo.spell
    if(!arrived && state.i+1<v.due && target[0]>0 && source[0]>0)return ''
    const result=arrived?'arrived':'returned'
    if(arrived){
        if(v.kind===0){target[1]+=terms.gain;target[0]+=2;if(source[0])source[2]++}
        else{target[2]+=terms.gain;if(source[0])source[2]+=terms.returnKnow}
    } else if(source[0]) source[cargo.resource]++
    state.voyages=(state.voyages||[]).concat({kind:v.kind,result})
    state.voyage=null
    return cargo.name+(arrived?'抵岸 · '+terms.arrival:source[0]?'返航 · 出发岸退回1'+(v.kind?'知识':'森林'):'失散 · 两岸失去这条航线')
}
function drawVoyage() {
    box(16,72,328,548,'#173337',14)
    heading('两岸海路 · '+(S.k?'东岸':'西岸')+'装船',112)
    paragraph((S.storySeed%2?'本局是满载船，成本与收获较高。':'本局是轻载船，成本与收获较低。')+'航行三世纪以内，在另一岸施展对应神迹接应。施法仍推进世纪，也能同时回应祈愿。每种船每局只发一次。',151,294,15)
    if(S.voyage){
        const v=S.voyage,cargo=cargoes[v.kind],terms=voyageTerms(v.kind,v.variant||0)
        heading(cargo.name+'正在过海',290)
        paragraph('第'+v.due+'世纪结束前，切到'+'西东'[v.target]+'岸，'+(v.kind?'赐予火种':'降下甘霖')+'。\n'+terms.arrival+'。\n未接应则返航，原岸退回1份资源。',327,290,15)
    } else {
        label('装船会立即扣资源；未接应只退回 1 份',180,278,13,accent)
        cargoes.forEach((cargo,kind)=>{
            const y=436+kind*55,ready=canLaunchVoyage(kind),terms=voyageTerms(kind)
            const used=S.voyages?.find(v=>v.kind===kind)
            const reason=used?(used.result==='arrived'?'已通航':'已返航'):S.i<2?'第三世纪开放':S.i>16?'已过发船期':!S.tribes.every(t=>t[0])?'有岸消亡':ready?'出发':'资源不足'
            label(cargo.name+'：'+terms.arrival,180,318+kind*35,13,ink,'center',302)
            if(ready)btn(cargo.name+' · '+(kind?'知':'林')+'−'+terms.cost+' · '+reason,y,()=>launchVoyage(kind))
            else {box(18,y,324,46,'#293d40',13);label(cargo.name+' · '+reason,180,y+23,15,dim)}
        })
    }
    btn('回到两岸 · 继续施法',577,()=>{voyageRead=null},18,324,false,42)
}
function century(j) {
    const state = {...S, tribes:S.tribes.map(t=>t.slice()), rites:S.rites?.slice(),
        ritual:S.ritual && {...S.ritual}}
    const hungry = []
    let migrated = false
    let a = state.tribes[state.k],
        b = state.tribes[1 - state.k];
    if (!a[0]) return
    const book=charterFor(state)
    const charter=state.pledge&&canPray(state)&&book&&book.action===j&&canPay(state,book) ? book : null
    if(charter){
        for(const t of state.tribes) charter.delta.forEach((v,i)=>{t[i]+=v})
        state.charterUsed=true
    }
    const next = prayer()[state.promised||0]
    const matched = next && next[0]===state.k && next[1]===j
    if (matched) state.promised = (state.promised||0)+1
    a[1] += [6, -2, 1][j];
    a[2] += [0, 3, 0][j];
    a[3] += [0, 0, 3][j]
    const note = chant(state,j)
    const has=id=>(state.tech||[]).includes(id)
    if(has(0))for(let t of state.tribes)if(t[0])t[1]++
    if(has(1)&&state.i%4===3&&b[0]){a[2]++;b[2]++}
    if(has(2)&&j===0)a[0]+=3
    if(has(3)&&j===1&&b[0])b[2]+=2
    if(has(4)&&j===2)a[2]+=3
    if(has(5))for(let t of state.tribes)if(t[0])t[1]=Math.max(4,t[1])
    let msg = MIRACLE_TXT[j][(state.i + j) % MIRACLE_TXT[j].length]
    if (j === 2 && a[3] >= 6) msg = '鸭羽成了货币，嘎声定价天下'
    if (a[2] > 8 && a[3] > 3) msg = '学者以鸭羽为笔，绘制星图'
    if (a[3] - b[3] > 4 && b[0] > 4) {
        b[0] -= 3;
        a[0] += 3;
        msg = '三人抱羽渡海：「神在对岸睁眼」'
        migrated = true
    }
    const voyageNote=resolveVoyage(state,j)
    if(voyageNote)msg+='；'+voyageNote
    for (let t of state.tribes) {
        if (!t[0]) continue;
        t[1] = clamp(t[1] + (t[0] < 14 ? 1 : -1), 0, 15);
        if (t[1] < 3) hungry.push(t===state.tribes[0]?'西':'东')
        t[0] = clamp(t[0] + (t[1] < 3 ? -6 : 1 + Math.floor(t[2] / 5) + Math.floor(t[3] / 5)), 0, 99)
    }
    if (++state.i % 4 === 0 && a[0] && b[0]) {
        b[2]++;
        msg += '，商旅带走新知识'
    }
    if(state.i%4===0){
        const ok=state.promised===2
        state.kept=(state.kept||0)+Number(ok)
        if (ok && state.i < 20) earnSeal(state)
        state.promised=0
        for(const tribe of state.tribes)if(tribe[0])tribe[1]=clamp(tribe[1]+(ok?2:-2),0,15)
        msg=(ok?'守约 · 两岸森林 +2':'失约 · 两岸森林 −2')+'，'+msg
    }
    if (state.i % 3 === 0 && state.i < 20) {
        const ev = events[Math.floor(seedRnd(state.i) * events.length)]
        for (const t of state.tribes) if (t[0]) {
            ev[2](t)
            t[0] = clamp(t[0],0,99)
            t[1] = clamp(t[1],0,15)
        }
        msg += '；' + ev[0] + '：' + ev[1]
    }
    if (state.i % 5 === 0 && state.i < 20 && a[0] && b[0]) state.council = true
    state.event = TRIBES[state.k].short + ' · ' + msg;
    const extinct = state.tribes.map((t,i) => !t[0] && S.tribes[i][0] ? '西东'[i] : '').join('')
    const status = extinct ? (extinct.length===2?'两岸':extinct+'岸')+'将灭' :
        hungry.length ? (hungry.length===2?'两岸':hungry[0]+'岸')+'饥荒' :
        state.i%4===0 ? (state.kept>(S.kept||0)?'守约':'失约') :
        state.i%4===3 && !state.promised ? '将失约' : matched ? '应愿' : migrated ? '迁徙' : ''
    return {state,note,charter,migrated,status,danger:!!(extinct || hungry.length)}
}
function age(j) {
    const plan = century(j)
    if (!plan) return toast('此地只剩遗迹，请选择另一族')
    G.run = S
    G.before = S.tribes.map(t=>t.slice())
    Object.assign(S,plan.state)
    const [a,b] = S.tribes
    if (plan.migrated) { G.mig = Date.now(); G.migFrom = 1-S.k }
    if (plan.note) log(plan.note)
    if (plan.charter) {
        log(plan.charter.name+' · 两岸各 '+plan.charter.effects+'（盟约已兑现）')
        toast(plan.charter.name+' · 盟约已兑现')
    }
    log('第' + S.i + '世纪（' + S.i * 100 + '年）' + S.event +
        '\n西岸 '+a[0]+'人 林'+a[1]+' · 东岸 '+b[0]+'人 林'+b[1]+' · 知'+(a[2]+b[2])+' 信'+(a[3]+b[3]))
    G.t = Date.now(); G.type = j; G.tribe = S.k; G.cent = Date.now()
    sfx(j === 1 ? 'good' : 'click'); if (j === 1) buzz()
    gBurst(S.k ? 264 : 96, 186, ['rgba(168,220,255,.55)','rgba(255,179,122,.55)','rgba(255,249,236,.42)'][j], 20)
    if (S.i === 20 || !a[0] && !b[0]) finishMyth(a,b)
}

// 旧档也有整条神谕。画面先给出守约和灾害的数值，完整叙事保留在记录里。
function omen() {
    const turn = S.i+1
    if (turn%3===0 && turn<20) {
        const [name,detail] = events[Math.floor(seedRnd(turn)*events.length)]
        return '本世纪有'+name+' · '+detail
    }
    const event = S.event || ''
    const vow = event.includes('守约 ·') ? '守约 林+2' : event.includes('失约 ·') ? '失约 林−2' : ''
    const disaster = event.split('；')[1]
    if (vow || disaster) {
        const effect = disaster && disaster.split('：')[0]+' '+disaster.split('·').pop()
        return '上世纪 · '+[vow,effect].filter(Boolean).join(' · ')
    }
    return S.i ? event : '点沙盘或数值卡切岸 · 箭头后是施法结果'
}
function miracleRow(j,y) {
    const plan = century(j)
    const name = ['降下甘霖','赐予火种','放飞白鸭'][j]
    const effect = plan?.charter ? plan.charter.name : S.pledge ? RITES[j][1] : ['森林+6','知识+3 林−2','信仰+3 林+1'][j]
    const action = S.pledge ? name.slice(-2)+'·'+RITES[j][0]+(S.rites?.includes(j)?'✓':'') : name
    if (!plan) {
        box(18,y,324,46,'rgba(0,0,0,.25)',14)
        label('点另一岸再'+name,180,y+23,14,dim)
        return
    }
    const [a,b] = plan.state.tribes
    const prediction='西'+a[0]+'人 林'+a[1]+'；东'+b[0]+'人 林'+b[1]+'；知识'+(a[2]+b[2])+' 信仰'+(a[3]+b[3])
    btn('',y,()=>age(j),18,324,false,46,'施法'+'西东'[S.k]+'岸 · '+name+' · '+effect+
        (S.pledge?'；用1盟印':'')+'；施法后预计结算：'+prediction+(plan.status?'；'+plan.status:''))
    label(action,74,y+13,15,ink,'left',92,true)
    label(effect,172,y+13,12.5,S.pledge?accent:dim,'left',92)
    const col = plan.danger || plan.status.endsWith('失约') ? '#ffb39a' : accent
    if (plan.status) label(plan.status,331,y+13,13,col,'right',62,true)
    label('→ 西'+a[0]+'人 林'+a[1]+'   东'+b[0]+'人 林'+b[1]+'   知'+(a[2]+b[2])+' 信'+(a[3]+b[3]),
        74,y+33,13,plan.danger?col:ink,'left',257)
}
// 祈愿只看顺序和余下的世纪数。给出紧迫程度，不代施法、不改变进度。
function prayerCue(compact) {
    const queue = prayer(), done = S.promised || 0
    const steps = 4-S.i%4, need = queue.length-done
    const marks = queue.map(([k,j],i)=>(i<done?'✓':'')+'西东'[k]+'岸'+'雨火鸭'[j]).join(' → ')
    const lost = queue.slice(done).find(([shore])=>!S.tribes[shore][0])
    let cue = '', urgent = false
    if (!need) cue = '已应齐'
    else if (lost) {
        cue = '西东'[lost[0]]+'岸已消亡 · 本轮无法守约'
        urgent = true
    } else if (need>steps) {
        cue = '已赶不上 · 失约林−2'
        urgent = true
    } else if (need===steps) {
        urgent = true
        const shore = queue[done][0]
        cue = S.k===shore ? '步步必应' : '先切'+'西东'[shore]+'岸'
    }
    const detail = lost || need>steps ? cue : marks+(cue?' · '+cue:'')
    if (compact && urgent) {
        box(18,371,324,23,'#57392f',6)
        label(lost || need>steps ? cue : cue+' · '+marks,180,382,16,'#ffe3c4','center',308,true)
    } else {
        label('祈愿剩 '+steps+' 步 · '+detail,180,382,14,urgent?'#ffb39a':accent,'center',326,true)
    }
}
function play() {
    if(voyageRead?.run===S) return drawVoyage()
    const compact = W <= 350
    sky(['#2b4a6b', '#3a5a7a', '#54486e', '#1d2f4a'][S.i % 4]);
    art();
    S.tribes.forEach((t, i) => {
        const select = () => { S.k = i; G.sel = Date.now() }
        // 沙盘和数值卡是同一切岸操作；文字桥只列下方命名卡片一次。
        hit(18 + i * 162, 64, 162, 198, select)
        hit(18 + i * 168, 266, 156, 50, select, '切换到'+'西东'[i]+'岸 · '+TRIBES[i].short)
        const px = 18 + i * 168, tr = TRIBES[i], sel = S.k === i
        box(px, 266, 156, 50, sel ? shade : 'rgba(0,0,0,.28)', 8)
        if(sel)line(px+2,273,px+2,309,accent,3)
        label(tr.name,px+9,280,13,sel?accent:dim,'left',96,true)
        label(t[0]+'人',px+147,280,13,ink,'right',43,true)
        label('林 '+t[1]+'   知 '+t[2]+'   信 '+t[3],px+9,302,13,t[0]&&t[1]<3?'#ffbf9b':ink,'left',139,true)

    })
    if (S.council) return council()
    const side = S.k ? '东岸' : '西岸'
    heading(S.pledge ? side+'联祷 · 选神迹用 1 印' : '第 '+(S.i+1)+' / 20 世纪 · 施法'+side,336)
    label(omen(),180,361,13,(S.i+1)%3===0?accent:dim,'center',328)
    prayerCue(compact)
    let know=S.tribes[0][2]+S.tribes[1][2],faith=S.tribes[0][3]+S.tribes[1][3]
    const both = S.tribes.every(t => t[0] > 0)
    label('通关 · ' + (both ? '两族存活' : '已有部族消亡') + ' · 守约 ' + (S.kept || 0) + '/3 · 知识 ' + know + '/15',
        180, 403, 13, both ? ink : '#ffb198', 'center', 326, true)
    const charter = charterLine()
    const lowForest = compact && !S.pledge ? S.tribes.map(([people,forest],i)=>people&&forest<3?'西东'[i]+'岸林 '+forest:'').filter(Boolean) : []
    if (lowForest.length) label(lowForest.join('、')+' · 饥荒风险',180,423,15,'#ffccb2','center',326,true)
    else label(charter || (S.pledge ? '可选 · 集齐三祷且两岸林各达 6 → 两岸长青' :
        '可选 · 白羽神国 信仰 ' + faith + '/24 · 群星航路 知识 ' + know + '/55'),
        180,422,12,charter?accent:dim,'center',326)
    ;[459, 514, 569].forEach((cy, i) => {
        miracleRow(i,cy-23)
        if (i === 0) {
            dot(46, cy - 5, 10, '#a8dcff'); dot(58, cy - 3, 8, '#a8dcff')
            for (let j = 0; j < 3; j++) line(42 + j * 8, cy + 6 + 3 * Math.sin(T * 6 + j), 40 + j * 8, cy + 13 + 3 * Math.sin(T * 6 + j), '#a8dcff', 2.4)
        } else if (i === 1) {
            const fh = 15 + 4 * Math.sin(T * 10)
            poly([52, cy - fh, 62, cy + 11, 42, cy + 11], '#ff8a5c')
            poly([52, cy - fh * .55, 58, cy + 11, 46, cy + 11], '#ffe29a')
        } else {
            gDuck(52, cy + 2 * Math.sin(T * 3), .85, T * 14, 1)
        }
    })
    btn(S.voyage?'海路 · 待接应':'海路 · 互通',218,()=>{voyageRead={run:S}},128,104,false,36)
    if (both) prayerBar()
    else btn('为遗迹合上神话',598,()=>finishMyth(...S.tribes),74,212,false,40)
}


// 只映射当前公开层。切岸留在同层以保留焦点；世纪推进、议会和海路各有独立位置。
// 不枚举未来祈愿/灾害，不把动画时间、粒子或完整存档传给原生文字桥。
function keyboardScreen() {
    return 'god:'+S.i+':'+(voyageRead?.run===S?'voyage':S.council?'council':'shores')
}
function keyboardHeading() {
    const side='西东'[S.k]+'岸'
    if(voyageRead?.run===S)return '两岸海路 · '+side+'装船'
    if(S.council)return '两岸议会 · 长老们的梦'
    return S.pledge?side+'联祷 · 选神迹用 1 印':'第 '+(S.i+1)+' / 20 世纪 · 施法'+side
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
const genre='双生部落·文明演化'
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
