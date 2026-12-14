const title = "消失的第13层"
const accent = '#f8a483',
    intro = '请记住十二楼的样子。\n下一次开门，别相信自己的记忆。',
    help = '先记住原始房间。电梯每停一次，屋里至多有一处改变，也可能一切如常——第一站同样如此，如常的概率每站浮动。点中异常物件，或确认一切如常。\n每次误判或超时会消耗一格灯油。判断 12 次之前，灯油耗尽即迷失。错误越多的物件越可能回来。\n难度递增：第 5–8 站限时 20 秒，第 9–12 站限时 12 秒；回看原图总预算前期 2 次、中期 1 次、后期关闭。每 3 连对有奖励。每日挑战按日期种子固定 12 站序列，全员同题，成绩单独记录。'
// 外壳新全局（sfx/buzz/floatText/track/shareCard）的安全包装：外壳升级 sync 前后都不崩
const fxSfx = k => { try { if (typeof sfx === 'function') sfx(k) } catch (e) {} },
    fxBuzz = () => { try { if (typeof buzz === 'function') buzz() } catch (e) {} },
    fxFloat = (t, col) => { try { if (typeof floatText === 'function') floatText(t, col || accent) } catch (e) {} },
    fxTrack = (ev, p) => { try { if (typeof track === 'function') track(ev, p || {}) } catch (e) {} },
    fxShare = (t, lines) => { try { if (typeof shareCard === 'function') shareCard(t, lines) } catch (e) {} }
let keepDaily = null, // 每日成绩跨 reset 保留（外壳 reset 只保留 clears/album/record）
    lastTick = 0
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

function oldDaily() {
    try { return S.dailyBest || null } catch (e) { return null }
}

function fresh() {
    return {
        i: 0,
        hp: 3,
        bad: -1,
        peek: 2,
        peekUsed: 0,
        miss: [],
        view: true,
        started: false,
        streak: 0,
        bestStreak: 0,
        correct: 0,
        bonus: 0,
        deadline: 0,
        dailyBest: keepDaily || oldDaily(),
        last: '记住八件陈设的位置与颜色'
    }
}

// 完整重置开局（保留收藏/每日成绩），供模式入口用，避免沿用上一局残局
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

// 每日挑战：以东八区日期为种子，固定生成 12 站序列（与答题表现无关，全员同题）
function todayInfo() {
    let z = Math.floor((Date.now() + 8 * 3600000) / 86400000) + 719468,
        era = Math.floor(z / 146097),
        doe = z - era * 146097,
        yoe = Math.floor((doe - Math.floor(doe / 1460) + Math.floor(doe / 36524) - Math.floor(doe / 146096)) / 365),
        y = yoe + era * 400,
        doy = doe - (365 * yoe + Math.floor(yoe / 4) - Math.floor(yoe / 100)),
        mp = Math.floor((5 * doy + 2) / 153),
        d = doy - Math.floor((153 * mp + 2) / 5) + 1,
        m = mp < 10 ? mp + 3 : mp - 9
    if (m <= 2) y++
    return { key: y + '-' + m + '-' + d, label: m + '/' + d }
}

function dailySeq(ds) {
    let seed = 0
    for (let ch of ds) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0
    let rng = () => { // mulberry32
        seed = (seed + 0x6D2B79F5) >>> 0
        let t = seed
        t = Math.imul(t ^ (t >>> 15), t | 1)
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
    let seq = [], old = -9
    for (let s = 0; s < 12; s++) {
        let nw = 2 + Math.floor(rng() * 3), // 如常权重浮动 2–4
            opts = [...Array(nw).fill(-1), 0, 1, 2, 3, 4, 5, 6, 7],
            v
        do { v = opts[Math.floor(rng() * opts.length)] } while (old >= 0 && v === old)
        seq.push(v)
        old = v
    }
    return seq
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

// 回看总预算随进程减少：前 4 站 2 次，第 5–8 站 1 次，第 9 站起关闭
function peekBudget() {
    return S.i < 4 ? 2 : S.i < 8 ? 1 : 0
}

function peekLeft() {
    if (S.peekUsed === undefined) S.peekUsed = 2 - (S.peek === undefined ? 2 : S.peek) // 旧存档兼容
    return Math.max(0, peekBudget() - S.peekUsed)
}

function extras() {
    let t = todayInfo(), db = S.dailyBest
    row([
        ['双重异常 · 两处变化', () => { startMode({ twin: true, last: '两处变化都要找出' }); log('双重异常模式'); fxTrack('start', { mode: 'twin' }) }],
        ['每日挑战 ' + t.label + (db && db.date === t.key ? ' · 最佳' + db.score : ''), () => { startMode({ daily: t.key, seq: dailySeq(t.key), last: '每日挑战 · 记住原图' }); log('每日挑战 ' + t.key); fxTrack('start', { mode: 'daily' }) }]
    ], 538)
}

function next() {
    if (S.daily && S.seq) S.bad = S.seq[Math.min(S.i, 11)]
    else if (S.twin) { S.bad = rnd(8); S.second = (S.bad + 1 + rnd(7)) % 8 }
    else {
        // 如常权重每站浮动 2–4；只禁止同一异常连出，如常可连出、第一站也可如常
        let nw = 2 + rnd(3),
            options = [-1, -1, ...Array(nw - 2).fill(-1), ...objects.map((_, i) => i), ...S.miss],
            old = S.bad
        do {
            S.bad = pick(options)
        } while (old >= 0 && S.bad === old)
    }
    if (S.twin) S.first = -1
    S.view = false
    S.started = true
    let limit = S.i < 4 ? 0 : S.i < 8 ? 20 : 12 // 后期站倒计时
    if (S.twin && limit) limit += 6
    S.deadline = limit ? Date.now() + limit * 1000 : 0
    if (S.i === 4) toast('电梯加速：每站限时 ' + limit + ' 秒，回看预算减少')
    if (S.i === 8) toast('更深了：每站限时 ' + limit + ' 秒，不能再回看')
}

function endGame() {
    let correct = S.correct === undefined ? Math.max(0, S.i - (3 - S.hp)) : S.correct
    S.score = correct * 100 + S.hp * 50 + (S.bestStreak || 0) * 10 + (S.bonus || 0)
    let name = S.hp ? (S.twin ? '双重真相' : S.daily ? '每日挑战完成' : '天亮了，电梯到站') : '被困在第十三层'
    if (S.daily) {
        let prev = S.dailyBest
        if (!prev || prev.date !== S.daily || S.score > prev.score) S.dailyBest = { date: S.daily, score: S.score, correct }
        keepDaily = S.dailyBest
        log('每日挑战成绩 ' + S.score + ' 分，答对 ' + correct + '/12')
    }
    fxSfx(S.hp ? 'win' : 'bad')
    if (!S.hp) fxBuzz()
    fxTrack('finish', { score: S.score, correct, mode: S.daily ? 'daily' : S.twin ? 'twin' : 'normal' })
    fxShare(title + ' · ' + name, ['评分 ' + S.score + ' · 答对 ' + correct + '/12', '最高连对 ' + (S.bestStreak || 0) + ' · 灯油剩 ' + S.hp, S.daily ? '每日挑战 ' + S.daily : S.twin ? '双重异常模式' : '普通模式'])
    finish(name, '经过 ' + S.i + ' 站，判断正确 ' + correct + ' 次，评分 ' + S.score + '。\n' + S.last)
}

function resolve(ok, timedOut) {
    if (!ok) {
        S.hp--;
        S.miss.push(S.bad)
        S.streak = 0
        fxSfx('bad'); fxBuzz(); fxFloat(timedOut ? '超时' : '误判', '#ff8a7a')
    } else {
        S.correct = (S.correct || 0) + 1
        S.streak = (S.streak || 0) + 1
        S.bestStreak = Math.max(S.bestStreak || 0, S.streak)
        fxSfx('good')
        if (S.streak % 3 === 0) { // 连对奖励：优先补灯油，其次回看，最后加分
            if (S.hp < 3) { S.hp++; fxFloat(S.streak + ' 连对 · 灯油+1') }
            else if (S.i < 8 && S.peekUsed > 0) { S.peekUsed--; fxFloat(S.streak + ' 连对 · 回看+1') }
            else { S.bonus = (S.bonus || 0) + 50; fxFloat(S.streak + ' 连对 · +50分') }
        }
    }
    S.last = (timedOut ? '超时 · ' : ok ? '正确 · ' : '误判 · ') + (S.bad < 0 ? '房间如常' : objects[S.bad] + (S.twin ? '和' + objects[S.second] : '') + '变了')
    log('第' + (++S.i) + '站 ' + S.last)
    S.deadline = 0
    S.view = false
    if (!S.hp || S.i === 12) return endGame()
    S.reveal = S.bad;
    S.wait = Date.now() + 1100;
    S.bad = -2
}

function guess(i) {
    if (S.twin && i === S.first) return toast('请找出另一处')
    let ok = i === S.bad || (S.twin && S.second === i)
    if (S.twin && ok && S.first === -1) { S.first = i; S.last = '已找到' + objects[i] + '，还差一处'; fxSfx('click'); fxFloat('还差一处'); return }
    resolve(ok, false)
}

function tick() {
    let now = Date.now()
    if (lastTick && now - lastTick > 1500 && S.deadline) S.deadline += now - lastTick // 菜单/切后台期间不偷走倒计时
    lastTick = now
    if (S.bad === -2 && now >= S.wait) {
        S.bad = S.reveal;
        next();
        save()
    } else if (S.deadline && S.bad !== -2 && now >= S.deadline) {
        resolve(false, true)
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

    stats(['第 ' + Math.min(12, S.i + 1) + ' / 12 站', '灯油 ' + S.hp, '回看 ' + peekLeft(), '连对 ' + (S.streak || 0)], 511)
    if (S.view) btn(S.started || S.i ? '返回现场' : '记住了，进电梯', 533, () => {
        if (!S.started && !S.i) next();
        else S.view = false
    }, 18, 324, true)
    else {
        places.forEach(([x, y, w, h], i) => hit(x - w, y - h, w * 2, h * 2, () => guess(i)))
        row([
            [S.twin?'双异常 · '+(S.first>=0?1:0)+'/2':'一切如常', () => S.twin?toast('请直接点变化的物件'):guess(-1)],
            ['回看原图', () => {
                if (!peekLeft()) return toast(S.i >= 8 ? '后期站已不能回看' : '回看次数已用完');
                S.view = true;
                S.peekUsed++;
                S.peek = peekLeft()
                fxSfx('click')
            }]
        ], 533)
    }
    let remain = S.deadline ? Math.max(0, Math.ceil((S.deadline - Date.now()) / 1000)) : 0
    label(S.view ? '原始房间 · 请记住细节' + (remain ? ' · 剩余 ' + remain + ' 秒' : '') : S.last + '   /   点出异常' + (remain ? ' · 剩余 ' + remain + ' 秒' : ''), 180, 604, 14, remain && remain <= 5 ? '#ff8a7a' : dim)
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
const genre='记忆挑战·异常调查'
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
