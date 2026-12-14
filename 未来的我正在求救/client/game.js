const title = "未来的我正在求救"
const accent = '#80d6ff',
    intro = '明天下午四点，你会从合照中消失。\n三条时间线，只有一人记得真相。',
    help = '切换发信人，交叉比对三条时间线的证词，选择能让因果闭合的行动。\n每次错误会损失一点信号，并留下纠错线索。信号耗尽时通信中断。六次干预成功后决定保留哪段未来。'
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
function extras(){btn('第二卷  ·  没有终点的末班车',538,()=>{S.train=true;S.active=true;S.hp=3;log('一段二十年前的站台录音里，出现了明天的你。')})}
function fresh() {
    return {
        i: 0,
        hp: 4,
        k: 0,
        seen: 1,
        hint: ''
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

function reply(j) {
    let q = (S.train?station:chapters)[S.i];
    log('档案 ' + (S.i + 1) + ' · ' + q[0] + ' ' + q[4][j] + ' / ' + q[1] + ' ' + q[2] + ' ' + q[3])
    if (j !== q[5]) {
        S.hint = q[6];
        if (!--S.hp) finish('信号中断', '你留下的线索：' + q[6]);
        return
    }
    if(S.train)toast(['站牌上浮出旧字','检票机亮了','第四站的门打开了','箱底有一只录音笔','广播在空站台回响','蓝线传来最后的声音'][S.i]);else toast(['咖啡店的招牌重新亮起', '监控时间校准，事故尚未发生', '门后的合影多出一个人', '信封里是你自己的笔迹', '灰线撤回了第一条消息', '投递成功'][S.i]);
    S.i++;
    S.seen = 1;
    S.k = 0;
    S.hint = '';
    if (S.i === 6&&!S.train) log('你回到了合影里，身旁却空了一把椅子。')
}

function play() {
    if (S.i === 6) {
        illustration();
        if(S.train){heading('留在站台的声音');paragraph('“我替你等了二十年。”\n广播说，“现在该你决定了。”',344)
 choices([['按下停止键',()=>finish('末班车抵达','站台恢复寂静。车窗里，童年的你终于牵住了父亲的手。')],['将录音寄回过去',()=>finish('无人月台','清晨的第一班车上，有人拾到一支温热的录音笔。')]],432);return}
 heading('最后一条消息');
        paragraph('你回到了合影里，我却消失了。\n可以再为我发一次消息吗？', 350);
        choices([
            ['寄出 · 接受新的循环', () => finish('第七条时间线', '第二天，过去的你收到一条陌生消息。\n“我是十年后的你。”')],
            ['留下 · 记住消失的人', () => finish('空椅子', '你把照片放进相册。每年这一天，你都会点两杯咖啡。')]
        ], 438);
        return
    }
    let q = (S.train?station:chapters)[S.i];
    stats(['卷宗 ' + (S.i + 1) + '/6', '信号 ' + S.hp], 80)
    row(['蓝线', '白线', '灰线'].map((s, i) => [(S.k === i ? '◆ ' : S.seen & (1 << i) ? '✓ ' : '') + s, () => {
        S.k = i;
        S.seen |= 1 << i
    }]), 115)
    box(18, 187, 324, 113, shade, 18);
    label('2036 / 12 / ' + (14 + S.i) + '    来信 ' + (S.k + 1), 40, 211, 13, accent, 'left');
    paragraph(q[S.k + 1], 247, 280, 16)
    heading(q[0], 339);
    label(S.hint || '切换上方三条时间线，核对线索', 180, 379, 14, dim)
    choices(q[4].map((s, i) => [s, () => reply(i)]), 415)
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

const genre='时间来信·逻辑推理'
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
 btn(S.paused?'继续本局':'开始游戏',413,()=>{S.active=true;S.paused=false;save()},18,324,true,54)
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
