const title = "未来的我正在求救"
const accent = '#80d6ff',
    intro = '明天下午四点，你会从合照中消失。\n三条时间线，只有一人记得真相。',
    help = '切换发信人，交叉比对三条时间线的证词，选择能让因果闭合的行动。选项每局洗牌，别背位置。\n提示分两级：弱提示免费，只指方向；强提示消耗一点信号，直接点破。答错也会逐级给出提示，并损失一点信号。信号耗尽时通信中断。六次干预成功后决定保留哪段未来。\n第二卷会完整重置进度（保留结局收藏），信号只有三点。'
// 外壳新全局（sfx/buzz/floatText/track/shareCard）的安全包装：外壳升级 sync 前后都不崩
const fxSfx = k => { try { if (typeof sfx === 'function') sfx(k) } catch (e) {} },
    fxBuzz = () => { try { if (typeof buzz === 'function') buzz() } catch (e) {} },
    fxFloat = (t, col) => { try { if (typeof floatText === 'function') floatText(t, col || accent) } catch (e) {} },
    fxTrack = (ev, p) => { try { if (typeof track === 'function') track(ev, p || {}) } catch (e) {} },
    fxShare = (t, lines) => { try { if (typeof shareCard === 'function') shareCard(t, lines) } catch (e) {} }
const chapters = [
    ['哪家店是见面地点？', '旧照片里，店名是两个字。', '我还记得门口的钟，招牌里有个“光”。', '别管照片，去星河咖啡。', ['星河咖啡', '拾光', '灯塔'], 1, '两字店名，还要有光。'],
    ['几点抵达才安全？', '钟比标准时间快一小时。', '监控拍到事故时，墙上正好五点。', '必须比事故早到半小时。', ['15:30', '16:30', '17:30'], 0, '真实事故时间是下午四点。'],
    ['从哪扇门进去？', '北门外有积水，没有脚印。', '照片里只有一扇门向着落日。', '日记写着：跟着夕阳进去。', ['北门', '东门', '西门'], 2, '夕阳在西边。'],
    ['取出哪个信封？', '信封的编号是偶数。', '编号大于三，小于七。', '六号信封被水泡坏了，别拆。', ['三号', '四号', '六号'], 1, '完整、偶数、大于三。'],
    ['谁篡改了第一条消息？', '说去星河咖啡的人改过记录。', '我保留了那句话，来自灰线。', '不是我，第一封信我只提过灯塔。', ['蓝线', '白线', '灰线'], 2, '记录中第一站的谎言来自灰线。'],
    ['何时寄出最后一封信？', '信要在事故前一刻钟收到。', '跨时投递需要十分钟。', '真实事故时间是十六点整。', ['15:35', '15:45', '15:50'], 0, '十六点倒推二十五分钟。']
]

const station=[
 ['末班车从哪座车站发出？','车站名字里藏着颜色。','车票上有一个“桥”字。','老地图里那座红色拱桥已不通车。',['南桥','白桥','青山'],1,'找带颜色的桥。'],
 ['车票上的号码是多少？','三位数，首尾相同。','中间的数字比两侧各大一。','三位数之和为十三。',['454','565','445'],0,'四加五加四。'],
 ['应该在哪站下车？','车只在偶数站停。','我在第三站听到你的声音。','离第三站最近的下一次停车，别错过。',['第二站','第五站','第四站'],2,'第三站之后的第一个偶数站。'],
 ['哪一件行李属于我？','没有贴纸的箱子不要拿。','那张车票的号码也印在箱子上。','红箱子上的贴纸刚刚被撕走。',['红箱454','蓝箱454','绿箱565'],1,'看第一张票和颜色。'],
 ['站台广播什么时候响？','手表慢了六分钟。','列车员看表时显示零点零四分。','广播比真实的到达时刻早三分钟。',['00:07','00:01','23:55'],0,'真实到达时刻是零点十分。'],
 ['谁在替我发消息？','我的眼睛看不见车站的灯光。','发信人是车站的设备，只能听。','蓝线刚传来一段录音，只有它没传过照片。',['灰线','白线','蓝线'],2,'留意谁只传声音。']]
// 弱提示：只指核对方向，不点破答案；强提示用题面自带的 q[6]
const weak = [
    ['把店名长度和招牌里的字分开核对。', '先把墙上时间换算成真实时间。', '积水、落日、日记，三条里两条指向同一方向。', '偶数、范围、完好，三个条件逐个筛。', '回想第一题里那句假话是谁说的。', '从事故时刻往回倒推两段时间。'],
    ['颜色和桥，两个条件要同时满足。', '设两侧数字为 x，中间是 x+1。', '先标出所有偶数站，再看第三站之后。', '票号、贴纸、颜色，三样对齐的那件。', '先校准手表，再减广播的提前量。', '想想谁只能听、不能看。']
]

// 每局为六题各洗一次选项顺序，order[i][显示位] = 原始选项下标
function makeOrder() {
    return [0, 1, 2, 3, 4, 5].map(() => {
        let a = [0, 1, 2]
        for (let i = 2; i > 0; i--) {
            let j = rnd(i + 1);
            [a[i], a[j]] = [a[j], a[i]]
        }
        return a
    })
}

// 进第二卷：完整重置（fresh 新局 + 新洗牌），只保留结局收藏/局数/上局记录
function extras(){btn('第二卷  ·  没有终点的末班车',538,()=>{S={...fresh(),history:[],clears:S.clears||0,album:S.album||[],record:S.record||[],train:true,hp:3,active:true};log('一段二十年前的站台录音里，出现了明天的你。');fxTrack('start',{mode:'vol2'});save()})}
function fresh() {
    return {
        i: 0,
        hp: 4,
        k: 0,
        seen: 1,
        hint: '',
        hintLv: 0,
        hintsUsed: 0,
        order: makeOrder()
    }
}

function art() {
    for (let j = 0; j < 3; j++) {
        for (let i = 0; i < 80; i++) {
            let a = i / 9 + T * .6 + j * 2.09,
                r = i * .91;
            dot(180 + Math.sin(a) * r, 152 + Math.cos(a) * r, 1 + i / 60, [accent, ink, '#ac9cbf'][j])
        }
    }
}

function endGame(name, desc) {
    fxSfx(name === '信号中断' ? 'bad' : 'win')
    if (name === '信号中断') fxBuzz()
    fxTrack('finish', { ending: name, train: S.train ? 1 : 0, hp: S.hp, hints: S.hintsUsed || 0 })
    fxShare(title + ' · ' + name, [...desc.split('\n'), '信号剩余 ' + S.hp + ' · 使用提示 ' + (S.hintsUsed || 0) + ' 次', S.train ? '第二卷 · 没有终点的末班车' : '第一卷'])
    finish(name, desc)
}

function giveHint(q) {
    if (S.hintLv === 0) {
        S.hintLv = 1;
        S.hintsUsed = (S.hintsUsed || 0) + 1;
        S.hint = '弱提示：' + weak[S.train ? 1 : 0][S.i];
        fxSfx('click')
    } else if (S.hintLv === 1) {
        if (S.hp <= 1) return toast('信号太弱，不能再用强提示');
        S.hp--;
        S.hintLv = 2;
        S.hintsUsed = (S.hintsUsed || 0) + 1;
        S.hint = '强提示：' + q[6];
        fxSfx('click'); fxFloat('信号 -1', '#ff8a7a')
    } else return toast('强提示已经给出');
    fxTrack('hint', { lv: S.hintLv, i: S.i })
}

function reply(d) {
    let q = (S.train?station:chapters)[S.i];
    let j = S.order && S.order[S.i] ? S.order[S.i][d] : d; // 显示位映射回原始下标判分
    log('档案 ' + (S.i + 1) + ' · ' + q[0] + ' ' + q[4][j] + ' / ' + q[1] + ' ' + q[2] + ' ' + q[3])
    if (j !== q[5]) {
        // 答错逐级放提示：第一次弱提示，第二次起强提示
        if (S.hintLv < 1) { S.hintLv = 1; S.hint = '弱提示：' + weak[S.train ? 1 : 0][S.i] }
        else { S.hintLv = 2; S.hint = '强提示：' + q[6] }
        fxSfx('bad'); fxBuzz(); fxFloat('信号 -1', '#ff8a7a')
        if (!--S.hp) endGame('信号中断', '你留下的线索：' + q[6]);
        return
    }
    if(S.train)toast(['站牌上浮出旧字','检票机亮了','第四站的门打开了','箱底有一只录音笔','广播在空站台回响','蓝线传来最后的声音'][S.i]);else toast(['咖啡店的招牌重新亮起', '监控时间校准，事故尚未发生', '门后的合影多出一个人', '信封里是你自己的笔迹', '灰线撤回了第一条消息', '投递成功'][S.i]);
    fxSfx('good'); fxFloat('因果闭合 ' + (S.i + 1) + '/6')
    S.i++;
    S.seen = 1;
    S.k = 0;
    S.hint = '';
    S.hintLv = 0;
    if (S.i === 6&&!S.train) log('你回到了合影里，身旁却空了一把椅子。')
}

function play() {
    if (!S.order) S.order = makeOrder() // 旧存档兼容
    if (S.hintLv === undefined) S.hintLv = S.hint ? 2 : 0
    if (S.i === 6) {
        illustration();
        if(S.train){heading('留在站台的声音');paragraph('“我替你等了二十年。”\n广播说，“现在该你决定了。”',344)
 choices([['按下停止键',()=>endGame('末班车抵达','站台恢复寂静。车窗里，童年的你终于牵住了父亲的手。')],['将录音寄回过去',()=>endGame('无人月台','清晨的第一班车上，有人拾到一支温热的录音笔。')]],432);return}
 heading('最后一条消息');
        paragraph('你回到了合影里，我却消失了。\n可以再为我发一次消息吗？', 350);
        choices([
            ['寄出 · 接受新的循环', () => endGame('第七条时间线', '第二天，过去的你收到一条陌生消息。\n“我是十年后的你。”')],
            ['留下 · 记住消失的人', () => endGame('空椅子', '你把照片放进相册。每年这一天，你都会点两杯咖啡。')]
        ], 438);
        return
    }
    let q = (S.train?station:chapters)[S.i];
    stats(['卷宗 ' + (S.i + 1) + '/6', '信号 ' + S.hp, '提示 ' + (S.hintsUsed || 0)], 80)
    row(['蓝线', '白线', '灰线'].map((s, i) => [(S.k === i ? '◆ ' : S.seen & (1 << i) ? '✓ ' : '') + s, () => {
        S.k = i;
        S.seen |= 1 << i;
        fxSfx('click')
    }]), 115)
    box(18, 187, 324, 113, shade, 18);
    label('2036 / 12 / ' + (14 + S.i) + '    来信 ' + (S.k + 1), 40, 211, 13, accent, 'left');
    paragraph(q[S.k + 1], 247, 280, 16)
    heading(q[0], 339);
    label(S.hint || '切换上方三条时间线，核对线索', 180, 379, 14, dim)
    choices(S.order[S.i].map((orig, d) => [q[4][orig], () => reply(d)]), 415)
    btn(S.hintLv === 0 ? '弱提示 · 免费' : S.hintLv === 1 ? '强提示 · 消耗 1 信号' : '已给出强提示', 578, () => giveHint(q), 18, 324, false, 40)
}

// 独立微信小游戏 • 逻辑坐标 360 × 640
const cv = wx.createCanvas(),
    c = cv.getContext('2d'),
    info = wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync()
const W = info.windowWidth,
    H = info.windowHeight,
    d = Math.min(info.pixelRatio || 1, 3)
cv.width = W * d;
cv.height = H * d
const safeTop = Math.max((info.safeArea || {}).top || 0, wx.getMenuButtonBoundingClientRect?.().bottom || 50) + 4
const scale = Math.min(W / 360, (Math.min(H, info.safeArea?.bottom || H) - safeTop) / 628)
const ox = (W - 360 * scale) / 2,
    oy = safeTop + (H - safeTop - 628 * scale) / 3
c.scale(d, d);
c.translate(ox, oy);
c.scale(scale, scale)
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

function label(str, x, y, size = 15, color = ink, align = 'center', max = 322, bold = false) {
    c.font = (bold ? 'bold ' : '') + size + 'px sans-serif';
    c.fillStyle = color;
    c.textBaseline = 'middle';
    c.textAlign = align
    if (c.measureText(String(str)).width > max) c.font = (bold ? 'bold ' : '') + Math.floor(size * max / c.measureText(String(str)).width) + 'px sans-serif'
    c.fillText(String(str), x, y)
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
    wrap(str, max, size).forEach((l, i) => label(l, 180, y + i * (size + 8), size))
}

function hit(x, y, w, h, f) {
    buttons.push({
        x,
        y,
        w,
        h,
        f
    })
}
let pulse

function btn(str, y, f, x = 18, w = 324, primary = false, h = 46) {
    box(x, y, w, h, primary ? accent : shade, 14);
    label(str, x + w / 2, y + h / 2, 16, primary ? dark : ink, 'center', w - 14, true);
    hit(x, y, w, h, f)
    if (pulse && pulse.x >= x && pulse.x <= x + w && pulse.y >= y && pulse.y <= y + h && Date.now() - pulse.t < 220) {
        c.globalAlpha = .16 * (1 - (Date.now() - pulse.t) / 220);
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

function toast(s) {
    notice = s;
    until = Date.now() + 2000
}

function log(s) {
    S.history.unshift(s);
    S.history.length = Math.min(S.history.length, 120)
}

function save() {
    try {
        wx.setStorageSync(title + '@1', JSON.stringify(S))
    } catch (e) {
        toast('存档失败，请检查本机空间')
    }
}

function finish(s, desc) {
    S.end = [s, desc];
    sfx('win'); buzz(); track('finish', {end: s});
    try{let col=JSON.parse(wx.getStorageSync('collection@1')||'{}');col[title]=[...new Set([...(col[title]||[]),s])];col.__day=Math.floor(Date.now()/86400000);wx.setStorageSync('collection@1',JSON.stringify(col))}catch(e){}
    log(s);
    S.clears++
    S.album = [s, ...(S.album || []).filter(k => k !== s)].slice(0, 18)
    S.record = S.history.slice(0, 120);
    save()
}

function reset() {
    S = {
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
function sfx(name){
 try{
  const AC=typeof AudioContext!=='undefined'?AudioContext:(typeof webkitAudioContext!=='undefined'?webkitAudioContext:null)
  if(AC){audioCtx=audioCtx||new AC();const o=audioCtx.createOscillator(),g=audioCtx.createGain()
   const f={click:660,good:880,bad:220,win:1180}[name]||660
   o.frequency.value=f;o.type=name==='bad'?'sawtooth':'sine'
   g.gain.setValueAtTime(.08,audioCtx.currentTime);g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+.18)
   o.connect(g);g.connect(audioCtx.destination);o.start();o.stop(audioCtx.currentTime+.2);return}
  if(wx.createInnerAudioContext&&wx.sfxSrc&&wx.sfxSrc[name]){const a=wx.createInnerAudioContext();a.src=wx.sfxSrc[name];a.play()}
 }catch(e){}
}
function buzz(){try{wx.vibrateShort&&wx.vibrateShort({type:'light'})}catch(e){}}
let floats=[]
function floatText(text,color){floats.push({text:String(text),color:color||accent,t:Date.now()});floats=floats.slice(-4)}
function drawFloats(){floats=floats.filter(f=>Date.now()-f.t<1400);floats.forEach((f,i)=>{const a=1-(Date.now()-f.t)/1400;c.globalAlpha=a;label(f.text,180,120+i*26-(1-a)*24,17,f.color,'center',320,true);c.globalAlpha=1})}
function track(event,params){try{wx.reportEvent&&wx.reportEvent(event,Object.assign({game:title},params||{}))}catch(e){}}
function ad(slot,callback){track('ad_request',{slot:slot});try{
 if(wx.createRewardedVideoAd&&wx.adUnitId){const a=wx.createRewardedVideoAd({adUnitId:wx.adUnitId});a.onClose(r=>callback&&callback(!!(r&&r.isEnded)));a.show().catch(()=>callback&&callback(false));return}
}catch(e){} callback&&callback(true)}
function shareCard(cardTitle,lines,query){
 try{
  const oc=wx.createOffscreenCanvas?wx.createOffscreenCanvas({type:'2d',width:500,height:400}):null
  if(oc){const g=oc.getContext('2d');const gr=g.createLinearGradient(0,0,0,400);gr.addColorStop(0,shade);gr.addColorStop(1,dark);g.fillStyle=gr;g.fillRect(0,0,500,400)
   g.fillStyle=accent;g.beginPath();g.arc(430,60,90,0,7);g.fill();g.fillStyle=dark;g.beginPath();g.arc(430,60,70,0,7);g.fill()
   g.fillStyle=ink;g.textAlign='center';g.font='bold 34px sans-serif';g.fillText(String(cardTitle||title),250,90,460)
   g.font='22px sans-serif';(lines||[]).slice(0,6).forEach((l,i)=>g.fillText(String(l),250,150+i*38,460))
   g.fillStyle=accent;g.font='18px sans-serif';g.fillText(genre,250,372)
   const url=oc.toTempFilePathSync?oc.toTempFilePathSync({}):null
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
const genre='时间来信·逻辑推理'
const scene = wx.createImage?.()
let ready=false
if(scene){
 scene.onload=()=>{ready=true}
 scene.src=wx.sceneURL||'scene.jpg'
}
function illustration(y=57,h=190){
 if(!ready){sky();art();artLayer(y,h);return}
 const viewWidth=Math.min(553,272*360/h),viewHeight=Math.min(272,553*h/360)
 c.drawImage(scene,(553-viewWidth)/2,(272-viewHeight)/2,viewWidth,viewHeight,0,y,360,h)
 let fade=c.createLinearGradient(0,y,0,y+h)
 fade.addColorStop(0,dark);fade.addColorStop(.18,'rgba(0,0,0,0)');fade.addColorStop(.58,'rgba(0,0,0,0)');fade.addColorStop(1,dark)
 box(0,y,360,h,fade)
 for(let j=0;j<17;j++){
 let a=(T*(8+j%4)+j*31)%h;c.globalAlpha=Math.sin(a*Math.PI/h)*.72
 dot((j*137+45+6*Math.sin(T+j))%360,y+h-a,.55+j%3*.48,accent)
 }
 c.globalAlpha=1
 artLayer(y,h)
}
function home(){
 illustration(0,244)
 label(title,180,241,29,ink,'center',334,true)
 label(genre,180,282,13,accent)
 paragraph(intro,322)
 if(S.paused) label('已保存进度  ·  '+(S.history[0]||'旅程刚刚开始'),180,384,13,dim,'center',299)
 btn(S.paused?'继续本局':'开始游戏',413,()=>{if(!S.paused)S.time=Date.now();S.active=true;S.paused=false;track('start');save()},18,324,true,54)
 row([['玩法说明',()=>openPage('玩法说明')],['结局收藏  '+(S.album||[]).length,()=>openPage('结局收藏')]],480)
 if(S.paused)row([['本局记录',()=>openPage('本局记录')],['重新开始',()=>openPage('重新开始')]],538)
 else if(typeof extras==='function') extras()
 else btn('上局回顾',538,()=>openPage('结局收藏'))
 label('已完成 '+S.clears+' 局',180,607,13,dim)
}
function share() {
    wx.shareAppMessage({
        title: shareText(),
        query: S.room && !S.end ? 'room=' + S.room : ''
    })
}

function shareText() {
    return title + ' · ' + (S.room && !S.end ? '加入我的房间' : S.end?.[0] || intro.split('\n')[0])
}

function render() {
    buttons = [];
    box(-ox / scale - 2, -oy / scale - 2, W / scale + 6, H / scale + 6, dark)
    if(S.active) label(title, 18, 27, 19, ink, 'left', 226, true)
    if (S.active) {
        btn('菜单', 7, () => openPage('菜单'), 278, 64, false, 39)
    }
    if (S.active && S.invitation && typeof enter === 'function') enter();
    else if (!S.active) home()
    else if (S.end) {
        illustration();
        heading(S.end[0], 273);
        paragraph(S.end[1], 310, 302, 15)
        btn('查看本局记录', 468, () => openPage('本局记录'), 18, 324, true)
        row([
            ['分享结局', share],
            ['再来一局', reset]
        ], 524);
        label('已收集 ' + (S.album || []).length + ' 种结局', 180, 604, 14, accent)
    } else play()
    if (popup) {
        buttons = [];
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
            let lines = wrap(popup === '玩法说明' ? help : popup === '结局收藏' ? shelf() : S.history.join('\n') || '这一局还没有记录', 305, 16)
            lines.slice(page * 16, page * 16 + 16).forEach((s, i) => label(s, 26, 102 + i * 25, 16, ink, 'left', 310))
            row([
                ['上一页', () => page = Math.max(0, page - 1)],
                ['返回', () => popup = ''],
                ['下一页', () => page = Math.min(Math.ceil(lines.length / 16) - 1, page + 1)]
            ], 540)
            label((page + 1) + ' / ' + Math.ceil(lines.length / 16), 180, 606, 13, dim)
        }
    }
    drawFloats()
    if (Date.now() < until) {
        box(22, 65, 316, 44, ink, 14);
        label(notice, 180, 87, 15, dark)
    }
}
let S
try {
    S = JSON.parse(wx.getStorageSync(title + '@1'))
} catch (e) {}
if (!S || !Array.isArray(S.history)) {
    S = null;
    reset()
}

function xy(p) {
    return [(p.clientX - ox) / scale, (p.clientY - oy) / scale]
}
wx.onTouchStart(e => {
    if (paused || !e.touches.length) return
    let [x, y] = xy(e.touches[0]), b = buttons.slice().reverse().find(b => x >= b.x && y >= b.y && x <= b.x + b.w && y <= b.y + b.h)
    if (b) {
        pulse = {
            x,
            y,
            t: Date.now()
        };
        drag = null;
        sfx('click');
        b.f(x, y);
        save();
        render()
    }
})
wx.onTouchMove(e => {
    if (drag && e.touches.length) drag(...xy(e.touches[0]))
})
wx.onTouchEnd(() => {
    if (drag) save();
    drag = null
})
wx.onTouchCancel?.(() => drag = null)
wx.onHide(() => {
    paused = true;
    drag = null;
    save()
})
wx.onShow(o => {
    paused = false;
    last = Date.now();
    if (typeof invite === 'function') invite(o?.query?.room)
})
wx.showShareMenu?.({
    withShareTicket: false
});
wx.onShareAppMessage?.(() => ({
    title: shareText(),
    query: S.room && !S.end ? 'room=' + S.room : ''
}))
if (typeof invite === 'function') invite(wx.getLaunchOptionsSync?.().query?.room)

function frame() {
    let now = Date.now()
    if (!paused && now - last >= (drag || S.race ? 16 : popup ? 100 : 42)) {
        let dt = Math.min(.08, (now - last) / 1000);
        T += dt;
        last = now
        if (S.active && !S.end && !popup && typeof tick === 'function') tick(dt)
        render()
    }
    requestAnimationFrame(frame)
}
render();
frame()
