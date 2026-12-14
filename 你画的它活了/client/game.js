const title = "你画的它活了"
const accent = '#f9d262',
    intro = '随手画一只小怪兽，送它去越野。\n脚长、重心和轮廓，都会改变它的步态。',
    help = '在画布里连续描一笔。低处接触地面的位置形成足点，重心太偏容易打滑。圆形适合平地，长腿适合陡坡。\n三条赛道都要跑赢幽灵选手。比赛中轻触跳跃，落地后才能再跳。越过红色路障，否则会减速。可以在赛后重新绘制。'

function fresh() {
    return {
        pts: [],
        stage: 0,
        x: 0,
        race: false,
        vy: 0,
        h: 0,
        time: 0,
        best: [],
        retry: false
    }
}

function art() {
    for (let i = 0; i < 3; i++) {
        let x = 79 + i * 100,
            y = 148 + Math.sin(T * 3 + i) * 7;
        for (let a of [-1, 1]) line(x + a * 15, y, x + a * 26 + Math.sin(T * 7) * 6, 204, ink, 6);
        dot(x, y, 32, [accent, '#ef8e86', '#79ccca'][i]);
        dot(x + 11, y - 6, 11, ink);
        dot(x + 15, y - 5, 5, dark)
    }
}

function shape() {
    let p = S.pts,
        xs = p.map(q => q[0]),
        ys = p.map(q => q[1]),
        l = Math.min(...xs),
        r = Math.max(...xs),
        u = Math.min(...ys),
        b = Math.max(...ys),
        w = r - l,
        h = b - u
    if (w < 14 || h < 14 || p.length < 6) return null
    let sum = 0,
        mass = 0,
        feet = new Set()
    for (let i = 1; i < p.length; i++) {
        let [x, y] = p[i], len = Math.hypot(p[i - 1][0] - x, p[i - 1][1] - y);
        sum += len;
        mass += len * (x + p[i - 1][0]) / 2;
        if (y > b - h * .16) feet.add(Math.floor(5 * (x - l) / w))
    }
    let balance = 1 - Math.abs((mass / sum - l) / w - .5) * 2
    return {
        l,
        u,
        w,
        h,
        feet: feet.size,
        balance,
        speed: 53 + balance * 23 + Math.min(4, feet.size) * 4 - Math.min(14, sum / (w + h)),
        leap: clamp(175 + 60 * h / w, 190, 295)
    }
}

function pet(x, y, z, col) {
    let m = S.m,
        p = S.pts;
    c.save();
    c.translate(x, y);
    c.rotate(Math.sin(S.x / 18) * .11);
    c.scale(z, z);
    c.beginPath()
    for (let [a, b] of p) c.lineTo((a - m.l - m.w / 2) * 56 / Math.max(m.w, m.h), (b - m.u - m.h) * 56 / Math.max(m.w, m.h))
    c.lineJoin = 'round';
    c.lineWidth = 5;
    c.strokeStyle = col;
    c.stroke();
    let ey = -m.h * 33 / Math.max(m.w, m.h)
    dot(6, ey, 6, ink);
    dot(8, ey, 3, dark);
    c.restore()
}
const lanes = ['风车草地', '潮汐湾', '月球环道']

function start() {
    S.m = shape();
    if (!S.m) return toast('请画大一点，至少一圈或几条折线')
    Object.assign(S, {
        x: 0,
        vy: 0,
        h: 0,
        time: 0,
        race: true,
        retry: false,
        slow: 0,
        passed: 0
    })
}

function ground(x) {
    return 330 + Math.sin(x / 65) * (6 + S.stage * 9)
}

function tick(dt) {
    if (!S.race) return;
    S.time += dt;
    S.vy -= (530 - S.stage * 40) * dt;
    S.h = Math.max(0, S.h + dt * S.vy);
    if (!S.h) S.vy = 0
    S.slow = Math.max(0, S.slow - dt);
    S.x += dt * (S.m.speed - (S.slow ? 49 : 0) - Math.max(0, -Math.cos(S.x / 65)) * S.stage * 4)
    if (S.x >= 160 + S.passed * 176) {
        if (S.h < 23 + S.stage * 4) S.slow = 1.15;
        S.passed++
    }
    if (S.x >= 1020 || S.time >= 1020 / (70 + S.stage * 4)) {
        let won = S.x >= 1020 && S.time <= 1020 / (70 + S.stage * 4);
        S.race = false;
        S.retry = true;
        log(lanes[S.stage] + ' · ' + S.time.toFixed(2) + ' 秒 ' + (won ? '胜出' : '落后'));
        if (won) {
            S.best.push(S.time);
            if (++S.stage === 3) return finish('三冠小怪兽', '三场总用时 ' + S.best.reduce((a, b) => a + b, 0).toFixed(2) + ' 秒。\n这条线跑出了自己的生命。');
            S.retry = false
        }
        save()
    }
}

function play() {
    stats([lanes[S.stage], (S.stage + 1) + ' / 3'], 78)
    if (!S.race) {
        box(17, 110, 326, 319, shade, 20);
        for (let i = 0; i < 14; i++)
            for (let j = 0; j < 14; j++) dot(37 + i * 22, 127 + j * 22, 1, '#51627c')
        if (!S.pts.length) label('按住画一笔，松手后试跑', 180, 260, 16, dim)
        hit(18, 110, 324, 319, (x, y) => {
            S.pts = [
                [x, y]
            ];
            drag = (a, b) => {
                let p = S.pts[S.pts.length - 1];
                if (S.pts.length < 600 && Math.hypot(a - p[0], b - p[1]) > 3) S.pts.push([clamp(a, 21, 339), clamp(b, 114, 426)])
            }
        })
        for (let i = 1; i < S.pts.length; i++) line(...S.pts[i - 1], ...S.pts[i], accent, 5)
        let m = shape();
        label(m ? '足点 ' + m.feet + '   平衡 ' + Math.round(m.balance * 100) + '%   速度 ' + Math.round(m.speed) : '试试圆滚滚的身体和两条腿', 180, 463, 15, accent)
        row([
            [S.retry ? '再战一次' : '起跑', start],
            ['擦掉重画', () => S.pts = []]
        ], 500)
        label(S.retry ? '落后了！提前半秒起跳，避开红色路障' : '开跑后点屏幕跳过红色路障', 180, 585, 14, dim);
        return
    }
    sky('#37496b', 113, 275);
    let cam = S.x - 82
    for (let i = 0; i < 360; i += 4) box(i, ground(cam + i), 4.5, 65, '#4c937e')
    for (let i = 0; i < 5; i++) {
        let p = 160 + i * 176,
            h = 23 + 4 * S.stage;
        box(p - cam - 6, ground(p) - h, 12, h, '#fb7365', 4)
    }
    line(1020 - cam, 200, 1020 - cam, 355, ink, 4)
    let ghost = S.time * (70 + S.stage * 4);
    dot(ghost - cam, ground(ghost) - 15, 14, '#9baec7')
    pet(82, ground(S.x) - S.h + Math.sin(S.x / 6) * 2, 1, S.slow ? '#ff7463' : accent)
    box(23, 424, 314, 7, shade, 4);
    box(23, 424, S.x / 1020 * 314, 7, accent, 3);
    stats([S.time.toFixed(1) + ' 秒', Math.floor(S.x) + ' / 1020 米'], 465)

    function jump() {
        if (S.h === 0) {
            S.vy = S.m.leap;
            S.h = .1
        }
    }
    hit(0, 58, 360, 555, jump);
    btn('跳 跃', 506, jump, 18, 324, true, 64)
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

const genre='一笔成形·物理竞速'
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
