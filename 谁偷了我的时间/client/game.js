const title = "谁偷了我的时间"
const accent = '#99ead7',
    intro = '小镇的一季，只需一分钟。\n拨回钟针，找出是谁偷走了时间。',
    help = '经营 24 季，每过去一分钟自动结算一季。点钟面可立即推进，但消耗拨针：共 3 枚，每 20 秒恢复 1 枚，连点推不完一整年。\n麦田供粮，工坊产齿轮，书院吸引居民。居民每季消耗粮食；每四季钟楼失窃一份库存，失窃后才能追查新线索，查清三次须跨过三次失窃。消耗两枚齿轮追查一次。\n期末留下至少 8 人且查清真相即可复原钟楼。回拨撤销上一季，限两次。结算按人口、库存、线索与结局评分，并记录最佳成绩。'
// 外壳新全局（sfx/buzz/floatText/track/shareCard）的安全包装：外壳升级 sync 前后都不崩
const fxSfx = k => { try { if (!quiet && typeof sfx === 'function') sfx(k) } catch (e) {} },
    fxBuzz = () => { try { if (!quiet && typeof buzz === 'function') buzz() } catch (e) {} },
    fxFloat = (t, col) => { try { if (!quiet && typeof floatText === 'function') floatText(t, col || accent) } catch (e) {} },
    fxTrack = (ev, p) => { try { if (typeof track === 'function') track(ev, p || {}) } catch (e) {} },
    fxShare = (t, lines) => { try { if (typeof shareCard === 'function') shareCard(t, lines) } catch (e) {} }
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
        clue: 0,
        pins: 3, // 拨针：点钟面推进消耗，每 20 秒恢复 1 枚
        pinAt: Date.now(),
        thefts: 0, // 已发生的失窃次数，追查门控依据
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

function art() {
    for (let i = 0; i < 7; i++) house(44 + i * 45, 227, 14 + i % 3 * 4, i % 2 ? accent : '#ec9976')
    dot(180, 137, 69, '#405369');
    dot(180, 137, 63, dark)
    for (let i = 0; i < 12; i++) dot(180 + 54 * Math.cos(i * .5236), 137 + 54 * Math.sin(i * .5236), 2, ink)
    for (let [a, r, col] of [
            [T / 4, 48, accent],
            [S.q * .524, 31, ink]
        ]) line(180, 137, 180 + r * Math.sin(a), 137 - r * Math.cos(a), col, 4);
    dot(180, 137, 6, accent)
}

const seasons=['春汛','晒谷','商会','严冬']
function extras(){btn('挑战  ·  漫长冬季',538,()=>{startMode({winter:true,g:8,food:12,back:3});log('严冬每四季损失六粮，春汛获得三粮。');fxTrack('start',{mode:'winter'})})}

function endGame(name, desc) {
    let win = S.clue === 3 && S.p >= 8
    S.score = S.p * 10 + S.food * 2 + S.g * 3 + S.clue * 50 + S.back * 10 + (win ? 200 : 0) + (win && S.winter ? 100 : 0)
    S.best = Math.max(S.best || 0, S.score)
    keepBest = S.best
    fxSfx(win ? 'win' : 'bad')
    if (!win) fxBuzz()
    fxTrack('finish', { score: S.score, win: win ? 1 : 0, winter: S.winter ? 1 : 0, q: S.q, clue: S.clue })
    fxShare(title + ' · ' + name, ['评分 ' + S.score + ' · 最佳 ' + S.best, '第 ' + S.q + ' 季 · 人口 ' + S.p + ' · 线索 ' + S.clue + '/3', S.winter ? '漫长冬季挑战' : '普通小镇'])
    finish(name, desc + '\n评分 ' + S.score + ' · 最佳 ' + S.best)
}

function season() {
    const {
        history,
        prev,
        ...rest
    } = S;
    S.prev = JSON.stringify(rest);
    S.q++;
    let [f, w, b] = S.b
    S.food += 2 * f - Math.ceil(S.p / 3);
    S.g += w + 1
    if(S.winter){
     if(S.q%4===1)S.food+=3
     if(S.q%4===0)S.food-=6
     if(S.q%4===3)S.g+=w
    }
    if(S.q%6===0&&S.b[2]){let found=S.b[2]+1;S.g+=found;log('第'+S.q+'季，学徒修复了 '+found+' 枚齿轮')}
    if (!(S.q % 4) && S.clue < 3) {
        S.food -= 3;
        S.thefts = (S.thefts || 0) + 1;
        log('第' + S.q + '季 · 粮袋上留下黄铜脚印，可追查新线索')
        fxSfx('bad'); fxBuzz(); fxFloat('失窃 -3 粮', '#ff8a7a')
    }
    if (S.food < 0) {
        S.food = 0;
        S.p--;
        log('饥荒中一户居民离开了')
    } else if (S.food >= 3 && S.q % 2 === 0) S.p += b
    if (S.q === 24 || !S.p) endGame(S.clue === 3 && S.p >= 8 ? (S.winter?'长夜尽头':'钟表匠归来') : '空荡的钟楼', '第 ' + S.q + ' 季，镇上有 ' + S.p + ' 人。\n' + (S.clue === 3 ? '钟表匠一直在替居民保存遗失的回忆。' : '旧齿轮里还有没解开的秘密。'))
}

function tick() {
    regenPins()
    if (Date.now() < S.time) S.time = Date.now();
    if (Date.now() - S.time >= 60000) {
        let q = S.q;
        quiet = true
        while (!S.end && Date.now() - S.time >= 60000) {
            S.time += 60000;
            season()
        }
        quiet = false
        toast('离线过去了 ' + (S.q - q) + ' 季');
        save()
    }
}

function play() {
    regenPins()
    sky();
    art();
    hit(104, 65, 152, 152, () => {
        tick();
        if (S.end||S.market) return;
        if (S.pins < 1) {
            toast('拨针恢复中，还需 ' + pinWait() + ' 秒');
            fxBuzz();
            return
        }
        S.pins--;
        if (S.pins === 2) S.pinAt = Date.now(); // 离开满格才开始计恢复冷却
        S.time = Date.now();
        fxSfx('click')
        season()
    });
    stats(['人口 ' + S.p, '粮 ' + S.food, '齿轮 ' + S.g]);
    heading('第 ' + S.q + ' / 24 季');
    if (S.best) label('最佳评分 ' + S.best, 180, 326, 13, dim)
    btn('集市',100,()=>{S.market=true;fxSfx('click')},249,80,false,42)
    if(S.market){
      box(8,252,344,356,dark)
      stats(['齿轮 '+S.g,'粮食 '+S.food,'人口 '+S.p])
      heading('钟楼下的集市',316)
      paragraph('用余粮换齿轮，或补齐过冬的口粮。',350)
      choices([['买入 5 粮  ·  花费 3 齿轮',()=>trade(3,5)],['卖出 6 粮  ·  换取 2 齿轮',()=>trade(-2,-6)],['返回小镇',()=>S.market=false]])
      return
    }
    if(S.winter)label('下一季 · '+['春汛 +3粮','晒谷','商会 工坊加产','严冬 −6粮'][S.q%4],180,608,13,accent)
    function trade(price,grain){if(S.g<price||S.food+grain<0)return toast('库存不足');S.g-=price;S.food+=grain;fxSfx('good');log('第'+S.q+'季交易，粮食变化 '+grain)}
    label('点钟面推进 · 拨针 ' + '●'.repeat(S.pins) + '○'.repeat(3 - S.pins) + (S.pins < 3 ? ' · ' + pinWait() + ' 秒恢复' : '') + ' · 自动 ' + clamp(Math.ceil((S.time + 60000 - Date.now()) / 1000), 0, 60) + ' 秒', 180, 343, 14, dim)
    choices(['麦田', '工坊', '书院'].map((n, i) => [n + ' × ' + S.b[i] + '     扩建需 ' + (3 + S.b[i]) + ' 齿轮', () => {
        let cost = 3 + S.b[i];
        if (S.g < cost) return toast('齿轮不足');
        S.g -= cost;
        S.b[i]++;
        fxSfx('good'); fxFloat(n + '扩建')
        log('第' + S.q + '季扩建' + n)
    }]), 369)
    row([
        [S.clue === 3 ? '真相已查清' : S.thefts > S.clue ? '追查 ' + S.clue + '/3 · 有新线索' : '追查 ' + S.clue + '/3 · 等失窃', () => {
            if (S.clue === 3) return toast('已经查清，偷窃停止了');
            if (S.thefts <= S.clue) {
                toast('还没有新的失窃痕迹，每四季失窃后才能追查');
                fxBuzz();
                return
            }
            if (S.g < 2) return toast('需要两枚齿轮');
            S.g -= 2;
            let s = ['地窖里有一封旧信', '信封画着倒走的钟', '找到了钟表匠，偷窃停止'][S.clue++];
            if (S.clue === 1) { S.food += 2; s += '，附带两袋麦子' }
            if (S.clue === 2) { S.g += 2; s += '，夹着两枚齿轮' }
            if (S.clue === 3) { S.food += 6; s += '，地窖里有六袋麦子' }
            log(s);
            toast(s)
            fxSfx('good'); fxFloat('线索 ' + S.clue + '/3')
            fxTrack('clue', { clue: S.clue, q: S.q })
        }],
        ['回拨 × ' + S.back, () => {
            if (!S.prev || !S.back) return toast('没有可以回拨的时间');
            let b = S.back;
            Object.assign(S, JSON.parse(S.prev));
            S.market=false;S.back = b - 1;
            S.time = Date.now();
            delete S.prev;
            fxSfx('click')
            log('钟针逆转了一季')
        }]
    ], 544)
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
const genre='时钟小镇·离线经营'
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
