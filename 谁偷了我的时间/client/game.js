const title = "谁偷了我的时间"
const accent = '#99ead7',
    intro = '小镇的一季，只需一分钟。\n拨回钟针，找出是谁偷走了时间。',
    help = '经营 24 季，每过去一分钟自动结算一季。点钟面也能立即推进。\n麦田供粮，工坊产齿轮，书院吸引居民。居民每季消耗粮食，每四季钟楼偷走一份库存。\n消耗两枚齿轮追查一次。查清三次并在期末留下至少 8 人即可复原钟楼。回拨会撤销上一季和之后的建设，限两次。'

function fresh() {
    return {
        q: 0,
        food: 8,
        p: 4,
        g: 5,
        b: [1, 0, 0],
        time: Date.now(),
        back: 2,
        clue: 0
    }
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
function extras(){btn('挑战  ·  漫长冬季',538,()=>{S.active=true;S.winter=true;S.time=Date.now();S.g=8;S.food=12;S.back=3;log('严冬每四季损失六粮，春汛获得三粮。')})}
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
    if(S.q===12&&S.clue===3){S.food+=6;log('钟表匠在旧地窖找到了六袋麦子')}
    if (!(S.q % 4) && S.clue < 3) {
        S.food -= 3;
        log('第' + S.q + '季 · 粮袋上留下黄铜脚印')
    }
    if (S.food < 0) {
        S.food = 0;
        S.p--;
        log('饥荒中一户居民离开了')
    } else if (S.food >= 3 && S.q % 2 === 0) S.p += b
    if (S.q === 24 || !S.p) finish(S.clue === 3 && S.p >= 8 ? (S.winter?'长夜尽头':'钟表匠归来') : '空荡的钟楼', '第 ' + S.q + ' 季，镇上有 ' + S.p + ' 人。\n' + (S.clue === 3 ? '钟表匠一直在替居民保存遗失的回忆。' : '旧齿轮里还有没解开的秘密。'))
}

function tick() {
    if (Date.now() < S.time) S.time = Date.now();
    if (Date.now() - S.time >= 60000) {
        let q = S.q;
        while (!S.end && Date.now() - S.time >= 60000) {
            S.time += 60000;
            season()
        }
        toast('离线过去了 ' + (S.q - q) + ' 季');
        save()
    }
}

function play() {
    sky();
    art();
    hit(104, 65, 152, 152, () => {
        tick();
        if (S.end||S.market) return;
        S.time = Date.now();
        season()
    });
    stats(['人口 ' + S.p, '粮 ' + S.food, '齿轮 ' + S.g]);
    heading('第 ' + S.q + ' / 24 季');
    btn('集市',100,()=>S.market=true,249,80,false,42)
    if(S.market){
      box(8,252,344,356,dark)
      stats(['齿轮 '+S.g,'粮食 '+S.food,'人口 '+S.p])
      heading('钟楼下的集市',316)
      paragraph('用余粮换齿轮，或补齐过冬的口粮。',350)
      choices([['买入 5 粮  ·  花费 3 齿轮',()=>trade(3,5)],['卖出 6 粮  ·  换取 2 齿轮',()=>trade(-2,-6)],['返回小镇',()=>S.market=false]])
      return
    }
    if(S.winter)label('下一季 · '+['春汛 +3粮','晒谷','商会 工坊加产','严冬 −6粮'][S.q%4],180,608,13,accent)
    function trade(price,grain){if(S.g<price||S.food+grain<0)return toast('库存不足');S.g-=price;S.food+=grain;log('第'+S.q+'季交易，粮食变化 '+grain)}
    label('点钟面推进一季 · 自动推进 ' + clamp(Math.ceil((S.time + 60000 - Date.now()) / 1000), 0, 60) + ' 秒', 180, 343, 14, dim)
    choices(['麦田', '工坊', '书院'].map((n, i) => [n + ' × ' + S.b[i] + '     扩建需 ' + (3 + S.b[i]) + ' 齿轮', () => {
        let cost = 3 + S.b[i];
        if (S.g < cost) return toast('齿轮不足');
        S.g -= cost;
        S.b[i]++;
        log('第' + S.q + '季扩建' + n)
    }]), 369)
    row([
        ['追查 ' + S.clue + '/3', () => {
            if (S.g < 2 || S.clue === 3) return toast('需要两枚齿轮或已查清');
            S.g -= 2;
            let s = ['地窖里有一封旧信', '信封画着倒走的钟', '找到了钟表匠，偷窃停止'][S.clue++];
            log(s);
            toast(s)
        }],
        ['回拨 × ' + S.back, () => {
            if (!S.prev || !S.back) return toast('没有可以回拨的时间');
            let b = S.back;
            Object.assign(S, JSON.parse(S.prev));
            S.market=false;S.back = b - 1;
            S.time = Date.now();
            delete S.prev;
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
    a.forEach(([s, f], i) => btn(s, y, f, 18 + w * i, w - 8, i === 0))
}

function choices(a, y = 380, gap = 55) {
    a.forEach(([s, f], i) => btn(s, y + i * gap, f, 18, 324, !i))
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

const genre='时钟小镇·离线经营'
const scene = wx.createImage?.()
let ready=false
if(scene){
 scene.onload=()=>{ready=true}
 scene.src=wx.sceneURL||'scene.jpg'
}
function illustration(y=57,h=190){
 if(!ready){sky();art();return}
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
}
function home(){
 illustration(0,244)
 label(title,180,241,29,ink,'center',334,true)
 label(genre,180,282,13,accent)
 paragraph(intro,322)
 if(S.paused) label('已保存进度  ·  '+(S.history[0]||'旅程刚刚开始'),180,384,13,dim,'center',299)
 btn(S.paused?'继续本局':'开始游戏',413,()=>{if(!S.paused)S.time=Date.now();S.active=true;S.paused=false;save()},18,324,true,54)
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
