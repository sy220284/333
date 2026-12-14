const title = "消失的第13层"
const accent = '#f8a483',
    intro = '请记住十二楼的样子。\n下一次开门，别相信自己的记忆。',
    help = '先记住原始房间。电梯每停一次，屋里至多有一处改变。点中异常物件，或确认一切如常。\n每次误判会消耗一格灯油。判断 12 次之前，灯油耗尽即迷失。错误越多的物件越可能回来。可以回看两次原图。'
const objects = ['挂钟', '盆栽', '门牌', '灯罩', '画框', '行李箱', '地毯', '窗户'],
    places = [
        [61, 140, 38, 38],
        [55, 342, 42, 59],
        [184, 202, 30, 31],
        [182, 113, 38, 34],
        [289, 250, 43, 40],
        [272, 369, 51, 52],
        [162, 449, 99, 33],
        [286, 140, 42, 47]
    ]

function fresh() {
    return {
        i: 0,
        hp: 3,
        bad: -1,
        peek: 2,
        miss: [],
        view: true,
        last: '记住八件陈设的位置与颜色'
    }
}

function art() {
    c.save();
    c.translate(60, 28);
    c.scale(.66, .45);
    room(-1);
    c.restore()
}

function room(b) {
    const changed=id=>b===id||(S.twin&&!S.view&&b>=0&&id===S.second)

    box(15, 65, 330, 422, '#434053', 18);
    poly([15, 370, 345, 370, 345, 475, 15, 475], '#29283d')
    for (let i = 0; i < 7; i++) line(65 + i * 38, 371, 17 + i * 54, 480, '#413c50', 1)
    box(124, 158, 118, 212, '#201f33', 6);
    box(132, 165, 102, 205, '#814b46');
    box(139, 171, 88, 189, '#995953');
    dot(213, 285, 6, accent)
    box(159, 187, 47, 27, dark, 6);
    label(changed(2) ? '13' : '12', 182, 201, 17, accent)
    line(182, 65, 182, 104, ink);
    dot(182, 119, 14, '#fff2ab');
    poly([151, 121, 165, 92, 199, 92, 213, 121], changed(3) ? '#86d4cb' : accent)
    dot(61, 140, 32, dark);
    dot(61, 140, 28, ink);
    line(61, 140, 61, 118, dark, 3);
    line(61, 140, changed(0) ? 44 : 78, 140, dark, 4)
    box(251, 95, 69, 86, dark);
    box(256, 100, 59, 76, '#557495');
    dot(changed(7) ? 269 : 303, 120, 9, '#fff4c2');
    line(285, 96, 285, 178, dark, 5);
    line(254, 140, 318, 140, dark, 5)
    box(253, 219, 68, 61, '#e8c49a');
    box(258, 224, 58, 51, '#594971');
    dot(298, 239, 8, accent);
    poly([258, 274, changed(4) ? 298 : 276, 236, 316, 274], '#89c4c6')
    for (let i = -1; i <= 1; i++) {
        if (changed(1) && i === 1) continue;
        line(56, 360, 56 + i * 19, 312 + Math.abs(i) * 12, '#a2cf8b', 4);
        dot(56 + i * 19, 309 + Math.abs(i) * 12, 12, '#79af84')
    }
    poly([32, 344, 80, 344, 73, 384, 39, 384], '#e19765')
    box(258, 327, 28, 42, ink, 6);
    box(262, 331, 20, 37, dark);
    box(232, 345, 81, 54, changed(5) ? '#c8a855' : '#68979a', 9)
    for (let x of [247, 298]) {
        box(x, 345, 5, 54, dark);
        dot(x, 401, 4, dark)
    }
    box(65, 425, 195, 49, '#b45455', 24);
    box(74, 432, 177, 34, '#ecaa77', 17)
    for (let i = 0; i < (changed(6) ? 4 : 5); i++) dot(98 + i * 32, 449, 8, '#984650')
}

function extras(){btn('双重异常  ·  每站找出两处变化',538,()=>{S.twin=true;S.active=true;S.last='两处变化都要找出'})}
function next() {
    let options = [-1, -1, -1, ...objects.map((_, i) => i), ...S.miss];
    let old = S.bad;
    do {
        S.bad = pick(options)
    } while (old === S.bad);
    if(S.twin){S.bad=rnd(8);S.second=(S.bad+1+rnd(7))%8;S.first=-1}
    S.view = false
}

function guess(i) {
    if(S.twin&&i===S.first)return toast('请找出另一处')
    let ok = i === S.bad || (S.twin&&S.second===i)
    if(S.twin&&ok&&S.first===-1){S.first=i;S.last='已找到'+objects[i]+'，还差一处';return}
    if (!ok) {
        S.hp--;
        S.miss.push(S.bad)
    }
    S.last = (ok ? '正确 · ' : '误判 · ') + (S.bad < 0 ? '房间如常' : objects[S.bad]+(S.twin?'和'+objects[S.second]:'')+'变了')
    log('第' + (++S.i) + '站 ' + S.last)
    if (!S.hp || S.i === 12) return finish(S.hp ? (S.twin?'双重真相':'天亮了，电梯到站') : '被困在第十三层', '经过 ' + S.i + ' 站，判断正确 ' + (S.i + S.hp - 3) + ' 次。\n' + S.last)
    S.reveal = S.bad;
    S.wait = Date.now() + 1100;
    S.bad = -2
}

function tick() {
    if (S.bad === -2 && Date.now() >= S.wait) {
        S.bad = S.reveal;
        next();
        save()
    }
}

function play() {
    if (S.bad === -2) {
        room(S.reveal);
        if (S.reveal >= 0) {
            let [x, y, w, h] = places[S.reveal];
            c.beginPath();
            c.arc(x, y, Math.min(w, h) + 3, 0, 2 * Math.PI);
            c.strokeStyle = accent;
            c.lineWidth = 4;
            c.stroke()
        }
        heading(S.last, 539);
        return
    }
    room(S.view ? -1 : S.bad);
    if(!S.view&&S.twin&&S.first>=0){let [x,y]=places[S.first];dot(x,y,12,accent);label('✓',x,y,16,dark)}

    stats(['第 ' + Math.min(12, S.i + 1) + ' / 12 站', '灯油 ' + S.hp, '回看 ' + S.peek], 511)
    if (S.view) btn(S.i || S.peek !== 2 ? '返回现场' : '记住了，进电梯', 533, () => {
        if (!S.i && S.peek === 2) next();
        else S.view = false
    }, 18, 324, true)
    else {
        places.forEach(([x, y, w, h], i) => hit(x - w, y - h, w * 2, h * 2, () => guess(i)))
        row([
            [S.twin?'双异常 · '+(S.first>=0?1:0)+'/2':'一切如常', () => S.twin?toast('请直接点变化的物件'):guess(-1)],
            ['回看原图', () => {
                if (!S.peek) return toast('回看次数已用完');
                S.view = true;
                S.peek--
            }]
        ], 533)
    }
    label(S.view ? '原始房间 · 请记住细节' : S.last + '   /   点出异常', 180, 604, 14, dim)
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

const genre='记忆挑战·异常调查'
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
