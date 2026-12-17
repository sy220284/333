const title = "未来的我正在求救"
const accent = '#80d6ff',
    intro = '明天下午四点，你会从合照中消失。\n三条时间线的你，同时发来求救。',
    help = '蓝线是十年后第一次求救的你，白线是留下记录的你，灰线……信号最旧，谁也不知道它循环了多久。切换发信人，交叉比对三条时间线。三线接通后，点「推演台」试算任何选项，不扣信号。有两种排法时，记得换一种再核对。选项每局洗牌，别背位置。\n随机案《午夜失城》每轮恰有一句假话，接通三线才能答题。误判后会排除该选项；完成一题后可在「已解卷宗」翻看之前的证词。横条中的已知事实可信，逐轮解开街巷、到店顺序、信物和船期。提示分两级：弱提示免费，只指方向；强提示消耗一点信号，直接点破。答错也会逐级给出提示，并损失一点信号。信号耗尽时通信中断，那条时间线就再也联系不上了。六次干预成功后，决定保留哪段未来。\n第二卷《没有终点的末班车》会完整重置进度（保留结局收藏），信号只有三点——二十年前的站台录音里，有明天的你。'
// 外壳新全局（sfx/buzz/floatText/track/shareCard）的安全包装：外壳升级 sync 前后都不崩
const fxSfx = k => { try { if (typeof sfx === 'function') sfx(k) } catch (e) {} },
    fxBuzz = () => { try { if (typeof buzz === 'function') buzz() } catch (e) {} },
    fxFloat = (t, col) => { try { if (typeof floatText === 'function') floatText(t, col || accent) } catch (e) {} },
    fxTrack = (ev, p) => { try { if (typeof track === 'function') track(ev, p || {}) } catch (e) {} },
    fxShare = (t, lines) => { try { S.card={title:t,lines} } catch (e) {} }
// 可视化辅助安全包装（外壳 sync 前后都不崩）：动画只走 fx，不改规则状态
const vFx = k => { try { if (typeof setFx === 'function') setFx(k) } catch (e) {} },
    vAnim = (k, d) => { try { return typeof anim === 'function' ? anim(k, d || 600) : 1 } catch (e) { return 1 } },
    vEase = p => { try { return typeof easeOut === 'function' ? easeOut(p) : 1 - Math.pow(1 - p, 3) } catch (e) { return 1 - Math.pow(1 - p, 3) } },
    vBack = p => { try { return typeof easeBack === 'function' ? easeBack(p) : 1 } catch (e) { return 1 } },
    vBurst = (x, y, col, n) => { try { if (typeof burst === 'function') burst(x, y, col, n || 16) } catch (e) {} },
    vBar = (x, y, w, h, f, col) => { try { if (typeof bar === 'function') return bar(x, y, w, h, f, col) } catch (e) {} box(x, y, w, h, 'rgba(0,0,0,.4)', h / 2); if (f > 0) box(x, y, Math.max(h, w * Math.min(1, f)), h, col, h / 2) },
    vFlip = (x, y, w, h, p, col) => { try { if (typeof flipCard === 'function') return flipCard(x, y, w, h, p, col) } catch (e) {} box(x, y, w, h, col, 12); return p > .5 },
    vAvatar = (x, y, r, seed, mood) => { try { if (typeof avatar === 'function') return avatar(x, y, r, seed, mood) } catch (e) {} dot(x, y, r, '#f6cfa5'); dot(x - r * .3, y, r * .1, dark); dot(x + r * .3, y, r * .1, dark) }
function ring(x, y, r, col, w, a) {
    c.save(); c.globalAlpha = a === undefined ? 1 : a
    c.beginPath(); c.arc(x, y, Math.max(1, r), 0, Math.PI * 2)
    c.strokeStyle = col; c.lineWidth = w || 3; c.stroke(); c.restore()
}
// 三条时间线：蓝=十年后首次求救，白=留下记录，灰=信号最旧（身份伏笔，卷末揭晓）
const lineMeta = [
    ['蓝线', '十年后的我', '#6ec3ff'],
    ['白线', '留下记录的我', '#fff9ec'],
    ['灰线', '信号最旧的我', '#9aa7bd']
]
// 信号台词：随剩余信号变化的通信氛围
const sigLines = [
    '信号只剩一格——别让这条线断掉。',
    '干扰在加重，有人在对面屏住呼吸。',
    '三条线都在看着你，等你做决定。',
    '信号稳定。未来的你还在线。',
    '信号满格。因果正在对齐。'
]
const chapters = [
    ['哪家店是见面地点？', '旧照片褪色了——店名只有两个字。', '我还记得门口的钟，招牌里有个“光”字。', '别管照片了，去星河咖啡，听我的。', ['星河咖啡', '拾光', '灯塔'], 1, '两个字，还要有光。'],
    ['几点抵达才安全？', '那面钟比标准时间快整整一小时。', '监控拍到事故时，墙上的钟正好五点。', '记住，必须比事故早到半小时。', ['15:30', '16:30', '17:30'], 0, '真实事故时间是下午四点。'],
    ['从哪扇门进去？', '北门外有积水，水面没有一个脚印。', '照片里只有一扇门，正对着落日。', '日记里写着：跟着夕阳进去。', ['北门', '东门', '西门'], 2, '夕阳在西边。'],
    ['取出哪个信封？', '要取的信封，编号是偶数。', '编号大于三，又小于七。', '六号信封被水泡坏了，千万别拆。', ['三号', '四号', '六号'], 1, '完整、偶数、大于三。'],
    ['谁篡改了第一条消息？', '说“去星河咖啡”的人，改过记录。', '我保留了原话——那句话来自灰线。', '不是我。第一封信里，我只提过灯塔。', ['蓝线', '白线', '灰线'], 2, '第一题的谎言，来自灰线。'],
    ['何时寄出最后一封信？', '信必须在事故前一刻钟送到他手里。', '跨时投递需要十分钟，一秒都不能少。', '真实事故时间，是十六点整。这次我没撒谎。', ['15:35', '15:45', '15:50'], 0, '十六点倒推二十五分钟。']
]

const station = [
    ['末班车从哪座车站发出？', '车站的名字里，藏着一种颜色。', '泛黄的车票上，有一个“桥”字。', '老地图里那座红色拱桥，早就已不通车。', ['南桥', '白桥', '青山'], 1, '找带颜色的桥。'],
    ['车票上的号码是多少？', '三位数，首尾两个数字相同。', '中间的数字，比两侧各大一。', '三位数加起来，正好是十三。', ['454', '565', '445'], 0, '四加五加四。'],
    ['应该在哪站下车？', '这趟车只在偶数站停靠。', '我在第三站，听到了你的声音。', '离第三站最近的下一次停车，别错过。', ['第二站', '第五站', '第四站'], 2, '第三站之后的第一个偶数站。'],
    ['哪一件行李属于我？', '没有贴纸的箱子，不要拿。', '那张车票的号码，也印在箱子上。', '红箱的贴纸被撕了，只有蓝箱和绿箱有贴纸。', ['红箱454', '蓝箱454', '绿箱565'], 1, '看第一张票和颜色。'],
    ['站台广播什么时候响？', '那块手表，慢了整整六分钟。', '列车员看表时，显示零点零四分。', '广播比真实的到达时刻，早三分钟。', ['00:07', '00:01', '23:55'], 0, '真实到达时刻是零点十分。'],
    ['谁在替我发消息？', '我的眼睛，看不见车站的灯光。', '发信的是车站的设备——它只能听。', '蓝线刚传来一段录音，只有它没传过照片。', ['灰线', '白线', '蓝线'], 2, '留意谁只传声音。']
]
// 弱提示：只指核对方向，不点破答案；强提示用题面自带的 q[6]
const weak = [
    ['弱信号：把店名长度和招牌里的字，分开核对。', '弱信号：先把墙上的时间，换算成真实时间。', '弱信号：积水、落日、日记——两条指向同一方向。', '弱信号：偶数、范围、完好，三个条件逐个筛。', '弱信号：回想第一题，那句假话是谁说的。', '弱信号：从事故时刻，往回倒推两段时间。'],
    ['弱信号：颜色和桥，两个条件要同时满足。', '弱信号：设两侧数字为 x，中间就是 x+1。', '弱信号：先标出所有偶数站，再看第三站之后。', '弱信号：票号、贴纸、颜色，三样对齐的那件。', '弱信号：先校准手表，再减广播的提前量。', '弱信号：想想谁只能听、不能看。']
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

// 午夜失城：第 0~6 格沿用旧存档的题面、证词、选项、答案和解析；第 7/8 格是提示和已知事实。
// 各轮只对当前三份证词计算真假，上一轮确认过的事实可信。
function lostCity(seed = rnd(0x100000000)) {
    // 不受画面特效消耗的随机数影响；同一个种子生成完全相同的六份卷宗。
    function draw(n) {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
        return Math.floor(seed / 0x100000000 * n)
    }
    function shuffle(items) {
        const a = items.slice()
        for (let i = a.length - 1; i > 0; i--) {
            const j = draw(i + 1)
            ;[a[i], a[j]] = [a[j], a[i]]
        }
        return a
    }

    const rounds = []
    const ranks = [0, 1, 2]
    const orders = [[0,1,2], [0,2,1], [1,0,2], [1,2,0], [2,0,1], [2,1,0]]
    function add(question, fact, options, worlds, clues, select, hint, why, describe) {
        // 枚举三选一或三项全排列，验证唯一解；答案由证词求出，不单独抽签。
        const valid = worlds.filter(w => clues.filter(([, test]) => test(w)).length === 2)
        if (valid.length !== 1) throw Error('失城卷宗无唯一解：' + question)
        const answer = select(valid[0])
        // 证词只洗一次，排法与真值列共用实际显示顺序。保存纯数据，读档不运行求解器。
        const shown = shuffle(clues)
        const trials = worlds.map(w => ({
            choice: select(w), scene: describe ? describe(w) : options[select(w)],
            matches: shown.map(([,test]) => test(w))
        }))
        rounds.push([question, ...shown.map(([line]) => line), options, answer,
            why + '：' + options[answer], hint, fact, trials])
        return options[answer]
    }

    const streets = shuffle(['白塔街', '槐树街', '井南街'])
    const street = add('哪条街会在午夜消失？', '市政警报 · 只有一条街会消失', streets, ranks, [
        [streets[1] + '会消失。', i => i === 1],
        [streets[1] + '不会消失。', i => i !== 1],
        ['要消失的是' + streets[0] + '。', i => i === 0]
    ], i => i, '相反两句必有一假，核对剩下那句', '排除矛盾对后剩下')

    const shops = shuffle(['旧书铺', '钟表行', '照相馆'])
    const map = shuffle(streets)
    const shop = add(street + '上是哪间店？', '三店各占一街 · ' + map.join('、'), shops, orders, [
        [shops[0] + '在' + map[1] + '。', p => p[0] === 1],
        [shops[1] + '不在' + map[1] + '。', p => p[1] !== 1],
        [shops[2] + '在' + map[2] + '。', p => p[2] === 2]
    ], p => p.indexOf(map.indexOf(street)), '把三店分给三街，同一条街不能有两店', shops[2] + '在' + map[0],
        p => shops.map((s,i) => s + '在' + map[p[i]]).join('、'))

    const people = shuffle(['快递员', '店主', '钢琴师'])
    const rank = draw(3), arrival = '第' + '一二三'[rank] + '个到店'
    const guide = add('谁' + arrival + '？', shop + '目击记录 · 三人先后到达', people, orders, [
        [people[0] + '比' + people[1] + '早。', p => p[0] < p[1]],
        [people[0] + '比' + people[2] + '早。', p => p[0] < p[2]],
        [people[2] + '不是最早的。', p => p[2] !== 0]
    ], p => p.indexOf(rank), '若两句「早」都为真，会有几句真话？',
        [people[1], people[0], people[2]].join('→'),
        p => ranks.map(rank => people[p.indexOf(rank)]).join(' → '))

    const items = shuffle(['蓝雨衣', '红围巾', '白手套'])
    const fakeGuide = people.filter(n => n !== guide)[draw(2)]
    const item = add(guide + '带走哪件信物？', '已核实 · ' + guide + arrival, items, ranks, [
        [fakeGuide + arrival + '。', () => fakeGuide === guide],
        ['没带走' + items[0] + '。', i => i !== 0],
        ['没带走' + items[2] + '。', i => i !== 2]
    ], i => i, '先用上一份卷宗核对到店顺序', '到店证词是假，两项排除后剩')

    const tokens = shuffle(items)
    const gates = shuffle(['北门', '西门', '南门'])
    const gate = add(item + '送到了哪一门？', '一门一物 · ' + [...gates, gates[0]].join('→'), gates, orders, [
        [tokens[0] + '的下一门是' + tokens[1] + '。', p => (p[0] + 1) % 3 === p[1]],
        [tokens[0] + '不在' + gates[0] + '。', p => p[0] !== 0],
        [tokens[1] + '不在' + gates[1] + '。', p => p[1] !== 1]
    ], p => p[tokens.indexOf(item)], '沿箭头试排两件信物，第三件补空门', '前两门依次是' + tokens[1] + '、' + tokens[0],
        p => gates.map((g,i) => g + '放' + tokens[p.indexOf(i)]).join('、'))

    const docks = shuffle(gates)
    const minute = [40, 50, 55], late = draw(2)
    add(gate + '的救援船几点离岸？', '每门一船 · 三班各开一次', minute.map(m => '23:' + m), orders, [
        [docks[0] + '比' + docks[1] + '早5分。', p => minute[p[1]] - minute[p[0]] === 5],
        [docks[0] + '比' + docks[2] + '早10分。', p => minute[p[2]] - minute[p[0]] === 10],
        late ? [docks[0] + '晚于23:40。', p => p[0] > 0]
             : [docks[0] + '早于23:50。', p => p[0] < 1]
    ], p => p[docks.indexOf(gate)], '同一班船能既早 5 分又早 10 分吗？',
        docks[0] + (late ? '开 23:50' : '开 23:40'),
        p => docks.map((g,i) => g + ' 23:' + minute[p[i]]).join('、'))
    return rounds
}

function weakHint(q) {
    if (!S.city) return weak[S.train ? 1 : 0][S.i]
    return q[7] || '相反两句必有一假，核对剩下那句'
}
function extras(){
    function startBook(city){
        S={...fresh(),history:[],clears:S.clears||0,album:S.album||[],record:S.record||[],train:!city,hp:3,active:true}
        if (city) {
            S.citySeed = rnd(0x100000000)
            S.city = lostCity(S.citySeed)
        }
        log(city?'失城：每轮恰有一句假话。街巷、到店顺序、信物、船期，找出能让另两句成立的答案。':'第二卷：二十年前的站台录音里，出现了明天的你。蓝线这次只发声音。')
        fxTrack('start',{mode:city?'city':'vol2'});vFx('flip');save()
    }
    row([['第二卷 · 末班车',()=>startBook(false)],['随机案 · 午夜失城',()=>startBook(true)]],538)
}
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

function art() { // 三线螺旋汇聚到同一个人
    for (let j = 0; j < 3; j++) {
        for (let i = 0; i < 80; i++) {
            let a = i / 9 + T * .6 + j * 2.09,
                r = i * .91;
            dot(180 + Math.sin(a) * r, 152 + Math.cos(a) * r, 1 + i / 60, lineMeta[j][2])
        }
        ring(180, 152, 34 + j * 13 + Math.sin(T * 2 + j) * 2, lineMeta[j][2], 1.6, .5)
    }
    vAvatar(180, 152, 25, 3, 0)
}

// 三条时间线波形：蓝/白/灰流动，当前线高亮加粗，六个节点随进度点亮
function waveStrip(y, h, boost) {
    box(18, y, 324, h, 'rgba(8,14,28,.72)', 10)
    lineMeta.forEach((m, k) => {
        const cy = y + h * (k + .5) / 3,
            cur = S.k === k,
            amp = (cur ? 3.6 : 2) * (1 + (boost || 0) * 1.6)
        c.save()
        c.globalAlpha = cur ? 1 : .42
        c.strokeStyle = m[2]; c.lineWidth = cur ? 2.8 : 1.6; c.beginPath()
        for (let x = 26; x <= 334; x += 6) {
            const yy = cy + Math.sin(x * .055 + T * (cur ? 4.4 : 2.2) + k * 2.1) * amp
            x === 26 ? c.moveTo(x, yy) : c.lineTo(x, yy)
        }
        c.stroke(); c.restore()
        const px = 26 + ((T * (cur ? 66 : 34) + k * 103) % 308)
        dot(px, cy + Math.sin(px * .055 + T * (cur ? 4.4 : 2.2) + k * 2.1) * amp, cur ? 3.6 : 2.2, m[2])
    })
    for (let i = 0; i < 6; i++) { // 卷宗节点
        const nx = 52 + i * 51.2
        if (i < S.i) dot(nx, y + h / 2, 3.4, accent)
        else if (i === S.i) { ring(nx, y + h / 2, 5 + Math.sin(T * 5) * 1.6, accent, 2); dot(nx, y + h / 2, 2.6, ink) }
        else dot(nx, y + h / 2, 2.2, 'rgba(185,200,213,.4)')
    }
}

// 信号干扰：雪花噪点 + 扫描撕裂，信号越弱越严重
function interference(strength) {
    if (strength <= 0) return
    const seed = Math.floor(T * 14)
    c.save()
    for (let i = 0; i < 90 * strength; i++) {
        c.globalAlpha = .10 + ((i * 37 + seed * 13) % 10) / 38
        box((i * 73 + seed * 41) % 356, 58 + (i * 97 + seed * 29) % 552, 2.4, 1.8, i % 3 ? ink : accent)
    }
    if (Math.sin(T * 17) > .86) { // 画面撕裂带
        const ty = 120 + (seed * 67) % 420
        c.globalAlpha = .20; box(0, ty, 360, 7, accent)
        c.globalAlpha = .14; box(0, ty + 10, 360, 3, '#ff5a4e')
    }
    c.restore()
}

function selectLine(k) {
    if (S.k !== k) vFx('flip')
    S.k = k
    S.seen |= 1 << k
}

// 摘要卡和顶部线路标签打开同一份证词；点击读卡不消耗信号。
function board(q) {
    lineMeta.forEach((m, k) => {
        const x = 18 + k * 110, seen = S.seen & (1 << k), cur = S.k === k
        hit(x, 268, 102, 62, () => selectLine(k))
        if (cur) box(x - 2, 266, 106, 66, m[2], 12)
        box(x, 268, 102, 62, cur ? '#27436e' : shade, 11)
        dot(x + 12, 281, 4, m[2])
        label(m[0] + ' · ' + (cur ? '正读' : seen ? '已读' : '未读'), x + 21, 281, 12, cur ? ink : dim, 'left', 76, true)
        if (seen) wrap(q[k + 1], 90, 11).slice(0, 3).forEach((s, i) => label(s, x + 8, 299 + i * 13.5, 11, dim, 'left', 90))
        else {
            line(x + 12, 294, x + 90, 294, 'rgba(185,200,213,.28)', 1)
            label('点读证词 ›', x + 51, 311, 13, m[2], 'center', 94, true)
        }
    })
}

// 卷末双结局画面（选项坐标不变，画面在插图与标题之间）
function endScene() {
    const p = vAnim('finale', 1600), e = vEase(p)
    box(18, 250, 324, 52, 'rgba(8,14,28,.78)', 12)
    if (S.train) { // 站台：列车 + 时钟 + 录音笔
        box(38, 262, 104, 30, '#27436e', 8)
        for (let i = 0; i < 4; i++) box(46 + i * 24, 268, 17, 12, '#ffca7a', 3)
        line(30, 296, 150, 296, dim, 2.4)
        for (let i = 0; i < 6; i++) line(38 + i * 20, 293, 38 + i * 20, 299, dim, 2)
        label('末班车', 90, 259, 11, dim)
        dot(212, 276, 17, ink); dot(212, 276, 14, shade)
        line(212, 276, 212, 265, ink, 2.4)
        line(212, 276, 212 + Math.sin(T * .8) * 10, 276 - Math.cos(T * .8) * 10, accent, 2)
        c.save(); c.translate(292, 278); c.rotate(-.5)
        box(-6, -20, 12, 40, '#3a3f52', 5); dot(0, -13, 3.4, Math.sin(T * 5) > 0 ? '#ff5a4e' : '#7a2e2e')
        c.restore()
        label('录音笔', 292, 259, 11, dim)
        for (let i = 0; i < 3; i++) ring(292, 278, 12 + ((T * 26 + i * 13) % 26), accent, 1.6, .5 * (1 - ((T * 26 + i * 13) % 26) / 26))
    } else { // 合影：两个人 + 空椅子 + 两杯咖啡，三线汇成一条
        box(42, 258, 96, 38, 'rgba(255,249,236,.92)', 4)
        vAvatar(72, 274, 13, 3, 1); vAvatar(108, 274, 13, 8, 0)
        c.save(); c.globalAlpha = .25 + .55 * e; vAvatar(108, 274, 13, 8, 0); c.restore()
        label('合影', 90, 259, 11, dim)
        line(196, 268, 196, 292, '#8c8578', 3.4); line(196, 280, 222, 280, '#8c8578', 3.4)
        line(222, 280, 222, 292, '#8c8578', 3.4); line(200, 280, 200, 292, '#8c8578', 3)
        label('空椅子', 209, 259, 11, dim)
        ;[262, 302].forEach((x, i) => {
            poly([x - 11, 278, x + 11, 278, x + 8, 294, x - 8, 294], i ? '#c98a6a' : accent)
            box(x - 12, 274, 24, 5, ink, 2)
            c.save(); c.globalAlpha = .55; c.strokeStyle = ink; c.lineWidth = 1.6; c.beginPath()
            c.moveTo(x, 270); c.bezierCurveTo(x - 4, 264, x + 4, 260, x + Math.sin(T * 3 + i) * 3, 254); c.stroke(); c.restore()
        })
        label('两杯咖啡', 282, 259, 11, dim)
    }
    // 三线在画面底部汇合
    lineMeta.forEach((m, k) => {
        c.save(); c.globalAlpha = .8; c.strokeStyle = m[2]; c.lineWidth = 1.8; c.beginPath()
        for (let x = 26; x <= 334; x += 8) {
            const yy = 298 - Math.abs(x - 180) / 154 * (k - 1) * 4 * (1 - e * .7) + Math.sin(x * .05 + T * 3 + k * 2) * 1.6
            x === 26 ? c.moveTo(x, yy) : c.lineTo(x, yy)
        }
        c.stroke(); c.restore()
    })
}

function endGame(name, desc) {
    fxSfx(name === '信号中断' ? 'bad' : 'win')
    if (name === '信号中断') { fxBuzz(); vFx('badfx') } else vBurst(180, 276, accent, 28)
    fxTrack('finish', { ending: name, train: S.train ? 1 : 0, hp: S.hp, hints: S.hintsUsed || 0 })
    fxShare(title + ' · ' + name, [...desc.split('\n'), '信号剩余 ' + S.hp + ' · 使用提示 ' + (S.hintsUsed || 0) + ' 次', S.city?'午夜失城':S.train ? '第二卷 · 没有终点的末班车' : '第一卷'])
    finish(name, desc)
}

function giveHint(q) {
    if (S.hintLv === 0) {
        S.hintLv = 1;
        S.hintsUsed = (S.hintsUsed || 0) + 1;
        S.hint = weakHint(q);
        fxSfx('click'); vFx('hintfx')
    } else if (S.hintLv === 1) {
        if (S.hp <= 1) return toast('信号太弱，再抽走一点就会断线');
        S.hp--;
        S.hintLv = 2;
        S.hintsUsed = (S.hintsUsed || 0) + 1;
        S.hint = '强信号：' + q[6];
        fxSfx('click'); fxFloat('信号 -1', '#ff8a7a'); vFx('hintfx')
    } else return toast('强信号已经传到了');
    fxTrack('hint', { lv: S.hintLv, i: S.i })
}

// 前两卷不套用「恰一假」：逐项投影可核对的事实，不给选项打对错标签。
const checks = [
    [
        name => name.length + ' 个字，' + (name.includes('光') ? '含' : '不含') + '“光”',
        time => '晚半小时出事，快钟会显示 ' + (Number(time.slice(0,2))+2) + ':00',
        (_,i) => ['积水里没有脚印','太阳升起的一侧','太阳落下的一侧'][i],
        (_,i) => ['奇数，等于下限','偶数，在范围内','偶数，信封泡坏了'][i],
        (_,i) => '第一封信提到' + ['照片与字数','钟和招牌','星河咖啡'][i],
        (_,i) => '十分钟后送达，' + ['距事故 15 分','距事故 5 分','正逢事故'][i]
    ], [
        name => (/[白青]/.test(name) ? '有颜色' : '无颜色') + (name.includes('桥') ? '，有桥' : '，没有桥'),
        code => (code[0] === code[2] ? '首尾相同' : '首尾不同') + '，和为 ' + [...code].reduce((n,d) => n + Number(d),0),
        (_,i) => ['偶数站，在第三站之前','奇数站，在第三站之后','偶数站，在第三站之后'][i],
        box => box.slice(-3) + (box.startsWith('红') ? '，贴纸已撕' : '，有贴纸'),
        (_,i) => '广播后三分到站，慢表显示 ' + ['00:04','23:58','23:52'][i],
        (_,i) => ['没照片，只传过声音','按灰线说法传过照片','自己说只有蓝线没传过照片'][i]
    ]
]

function openLab(q) {
    if (S.seen !== 7) {
        selectLine([0,1,2].find(i => !(S.seen & (1 << i))))
        return
    }
    // 旧案卷仅在种子和旧题面完全对得上时补演算表；更早的案卷保留手动对照。
    if (S.city && !q[9] && Number.isInteger(S.citySeed)) {
        const rebuilt = lostCity(S.citySeed)[S.i]
        if (JSON.stringify(q.slice(0,9)) === JSON.stringify(rebuilt.slice(0,9))) q[9] = rebuilt[9]
    }
    S.lab = S.lab || {choice:-1, way:0}
    S.lab.open = true
}

function showLab(q) {
    const lab = S.lab, choice = lab.choice, selected = choice >= 0
    const possible = S.city && q[9] ? q[9].filter(t => t.choice === choice) : []
    const trial = possible[lab.way]
    heading('推演台 · 卷宗 ' + (S.i+1), 74)
    label(q[0], 180, 109, 17, ink, 'center', 318, true)
    S.order[S.i].forEach((id, pos) => {
        btn(q[4][id], 139, () => {lab.choice = id; lab.way = 0}, 18+110*pos, 104, id === choice)
    })
    const note = !selected ? '选一个假设，看看三条线怎么说。' :
        trial ? '假设：' + trial.scene : S.city ? '假设：' + q[4][choice] :
        '试算：' + checks[S.train ? 1 : 0][S.i](q[4][choice], choice)
    const wide = possible.length < 2, w = wide ? 310 : 200
    wrap(note, w, 14).slice(0,3).forEach((s,i) => label(s,24,212+i*20,14,ink,'left',w,true))
    if (!wide) btn('换排法 ' + (lab.way+1) + '/2', 209, () => {lab.way = 1-lab.way}, 235,107,false,50)
    q.slice(1,4).forEach((line,i) => {
        const y = 276 + i*72, m = lineMeta[i]
        box(18,y,324,66,shade,11)
        label(m[0] + (!trial ? '' : trial.matches[i] ? ' · 符合' : ' · 冲突'),
            32,y+15,13,trial && !trial.matches[i] ? '#ffb29c' : m[2],'left',276,true)
        wrap(line,296,14).slice(0,2).forEach((s,j) => label(s,32,y+35+18*j,14,ink,'left',296))
    })
    label(S.city ? q[8] || '用已确认的线索逐句核对' : '证词可以同时成立，留意事件先后',180,511,14,accent)
    label(S.city ? '每轮仅一句假话 · 换排法和试算不扣信号' : '对照证词再作答 · 试算不扣信号',180,540,13,dim)
    btn('返回作答',562,() => {lab.open=false},18,324,true)
}

function showDossiers() {
    const i = clamp(S.dossier, 0, S.i - 1)
    const q = (S.city || (S.train ? station : chapters))[i]
    const proof = S.city && q[9] && q[9].find(t => t.matches.filter(Boolean).length === 2)
    heading('已解卷宗 · ' + (i + 1) + ' / ' + S.i, 92)
    label(q[0], 180, 133, 18, ink, 'center', 322, true)
    if (S.city && q[8]) label(q[8], 180, 164, 13, accent)
    q.slice(1, 4).forEach((line, n) => {
        const y = 193 + 76 * n, m = lineMeta[n]
        box(18, y, 324, 66, shade, 11)
        label(m[0] + (!proof ? '' : proof.matches[n] ? ' · 属实' : ' · 假话'), 34, y + 17, 12.5, m[2], 'left', 140, true)
        wrap(line, 290, 15).slice(0, 2).forEach((s, j) => label(s, 34, y + 37 + 18 * j, 15, ink, 'left', 290))
    })
    label('已确认 · ' + q[4][q[5]], 180, 428, 17, accent, 'center', 322, true)
    wrap(proof ? proof.scene : q[6], 308, 14).slice(0, 3).forEach((s, j) => label(s, 180, 456 + 18 * j, 14, dim))
    row([
        [i > 0 ? '上一题' : '已到首题', () => { S.dossier = Math.max(0, i - 1) }],
        [i < S.i - 1 ? '下一题' : '已到最新', () => { S.dossier = Math.min(S.i - 1, i + 1) }]
    ], 525)
    btn(S.i === 6 ? '回到最后的选择' : '返回当前卷宗', 575, () => { delete S.dossier }, 18, 324, true, 42)
}

function reply(d) {
    let q = (S.city||(S.train?station:chapters))[S.i];
    if(S.city&&S.seen!==7)return toast("先接通三线，核对全部证词")
    let j = S.order && S.order[S.i] ? S.order[S.i][d] : d; // 显示位映射回原始下标判分
    if ((S.rejected || []).includes(j)) return
    log('档案 ' + (S.i + 1) + ' · ' + q[0] + ' ' + q[4][j] + ' / ' + q[1] + ' ' + q[2] + ' ' + q[3])
    if (j !== q[5]) {
        S.rejected = [...(S.rejected || []), j]
        // 答错逐级放提示：第一次弱提示，第二次起强提示
        if (S.hintLv < 1) { S.hintLv = 1; S.hint = weakHint(q) }
        else { S.hintLv = 2; S.hint = '强信号：' + q[6] }
        fxSfx('bad'); fxBuzz(); fxFloat('信号 -1', '#ff8a7a'); vFx('badfx') // 干扰雪花 + 震屏
        if (!--S.hp) endGame('信号中断', '最后一条消息停在半句：“别去——”\n你留下的线索：' + q[6] + '\n三条时间线，一条接一条暗了下去。');
        return
    }
    if(S.city)toast("已确认 · "+q[4][j])
    else if (S.train) toast(['站牌上浮出旧字：白桥', '检票机“嘀”地亮了', '第四站的门，在黑暗里打开', '箱底躺着一只录音笔', '广播在空站台里回响', '蓝线传来最后的声音'][S.i]);
    else toast(['“拾光”的招牌重新亮起', '监控时间校准，事故尚未发生', '门后的合影里，多出一个人', '信封里是你自己的笔迹', '灰线撤回了第一条消息', '投递成功，时间开始对齐'][S.i]);
    fxSfx('good'); fxFloat('因果闭合 ' + (S.i + 1) + '/6')
    vFx('goodfx'); vFx('flip') // 信号增强波 + 新证词卡翻入
    vBurst(52 + S.i * 51.2, 100, lineMeta[S.k][2], 18)
    if (!S.city && !S.train && S.i === 4) log('揭晓：灰线不是敌人——它是已经循环过很多次的你。每次循环它都想改一个细节，每次都让事情更糟；它撒谎，是怕你重蹈它的覆辙。')
    if (S.train && S.i === 5) log('揭晓：蓝线从来不是人，是站台广播设备把你的声音存了二十年，一遍遍替你求救。')
    S.i++;
    delete S.rejected
    delete S.lab
    S.seen = 1;
    S.k = 0;
    S.hint = '';
    S.hintLv = 0;
    if (S.i === 6) vFx('finale')
    if (S.i === 6 && !S.city && !S.train) log('你回到了合影里，身旁却空了一把椅子。灰线的位置，空了。')
}

function play() {
    if (Number.isInteger(S.dossier) && S.i > 0) return showDossiers()
    if (!S.order) S.order = makeOrder() // 旧存档兼容
    if (S.hintLv === undefined) S.hintLv = S.hint ? 2 : 0
    if (S.lab?.open && S.i < 6) return showLab((S.city || (S.train ? station : chapters))[S.i])
    const badP = vAnim('badfx', 520),
        shake = badP < 1 ? Math.sin(badP * 46) * (1 - badP) * 5 : 0
    c.save()
    if (shake) c.translate(shake, Math.sin(badP * 38) * (1 - badP) * 2)
    if (S.i === 6) { // —— 卷末：双结局画面 + 叙事收束（选项坐标不变）——
        illustration();
        endScene()
        if(S.city){
            const [street,shop,guide,item,gate,time]=S.city.map(q=>q[4][q[5]])
            heading('船上还剩最后一个位置')
            paragraph(time+'，'+guide+'带着'+item+'赶到'+gate+'。你认出了那张脸，和镜子里的一模一样。',342)
            choices([
                ['让过去的我登船',()=>endGame('午夜渡口',street+'消失了。十年前的你活了下来，手里攥着一张写有「'+shop+'」的船票。')],
                ['一起回到街上',()=>endGame('永不靠岸',shop+'的灯重新亮了。你们在'+street+'的每一扇门上都写下了明天的日期。')]
            ],432)
        }else if (S.train) {
            heading('留在站台的声音')
            paragraph('“我替你等了二十年。”\n广播说，“现在，该你决定了。”', 344)
            choices([
                ['按下停止键', () => endGame('末班车抵达', '站台恢复寂静。车窗里，童年的你终于牵住了父亲的手。\n广播最后说了一句：“这次，不用再等了。”')],
                ['将录音寄回过去', () => endGame('无人月台', '清晨的第一班车上，有人拾到一支温热的录音笔。\n按下播放，是一个陌生人的声音：“别在白桥下车——除非你想救我。”')]
            ], 432)
        } else {
            heading('最后一条消息')
            paragraph('灰线消失前留下一句：“这次，换你记住我。”\n你回到了合影里，身旁却空了一把椅子。', 350)
            choices([
                ['寄出 · 接受新的循环', () => endGame('第七条时间线', '第二天，过去的你收到一条陌生消息：“我是十年后的你。”\n这一次，你决定把灰线的故事也写进去——让循环里的人，彼此记得。')],
                ['留下 · 记住消失的人', () => endGame('空椅子', '你把照片放进相册。每年这一天，你都会点两杯咖啡。\n店员问另一杯给谁，你说：“给一个替我循环了很多次的人。”')]
            ], 438)
        }
        btn('已解卷宗', 555, () => { S.dossier = S.i - 1 }, 18, 324, false, 42)
        interference(S.hp <= 1 ? .5 : .18)
        c.restore()
        return
    }
    let q = (S.city||(S.train ? station : chapters))[S.i],
        maxHp = S.city||S.train ? 3 : 4,
        goodP = vAnim('goodfx', 900)
    // HUD：卷宗 / 信号条 / 提示（答对时信号条闪光增强）
    label('卷宗 ' + (S.i + 1) + '/6', 52, 80, 15, accent, 'center', 92, true)
    for (let i = 0; i < 4; i++) // 信号格
        box(116 + i * 13, 86 - i * 4, 9, 6 + i * 4, i < S.hp ? (goodP < 1 && Math.sin(T * 16) > 0 ? ink : accent) : 'rgba(185,200,213,.25)', 2)
    vBar(176, 76, 66, 8, S.hp / maxHp, S.hp <= 1 ? '#ff5a4e' : accent)
    label('信号 ' + S.hp, 262, 80, 13, S.hp <= 1 ? '#ff8a7a' : dim)
    label('提示 ' + (S.hintsUsed || 0), 322, 80, 13, dim)
    waveStrip(90, 21, goodP < 1 ? Math.sin(goodP * Math.PI) : 0) // 三线波形带
    row(lineMeta.map((m, i) => [(S.k === i ? '◆ ' : S.seen & (1 << i) ? '✓ ' : '') + m[0], () => {
        selectLine(i)
    }]), 115)
    lineMeta.forEach((m, i) => { // 按钮上的线路色点，当前线脉冲
        const bx = 69.3 + i * 110.7
        if (S.k === i) ring(bx, 124, 6 + Math.sin(T * 5) * 1.6, m[2], 2)
        dot(bx, 124, 3.6, m[2])
    })
    if (S.city && q[8]) label(q[8], 180, 173, 12.5, accent, 'center', 322, true)
    // 证词卡：翻牌切换 + 发信人头像 + 线路色边
    const fp = vAnim('flip', 460),
        m = lineMeta[S.k]
    if (goodP < 1) ring(180, 224, 60 + goodP * 130, accent, 2.4, .5 * (1 - goodP)) // 答对信号波扩散
    box(16, 185, 328, 78, m[2], 18)
    vFlip(18, 187, 324, 74, fp, shade)
    if (fp > .5) {
        c.save()
        c.translate(180, 0); c.scale(Math.max(.12, Math.abs(Math.cos(fp * Math.PI))), 1); c.translate(-180, 0)
        ring(56, 224, 24, m[2], 2.4)
        vAvatar(56, 224, 21, S.k * 3 + 2, S.k === 2 ? -1 : 0)
        label((S.train ? '2016' : '2036') + ' / 12 / ' + (14 + S.i) + ' · ' + m[0] + ' · ' + m[1], 90, 205, 12.5, m[2], 'left', 238, true)
        wrap(q[S.k + 1], 232, 16).slice(0, 2).forEach((s, i) => label(s, 90, 230 + i * 22, 16, ink, 'left', 238))
        for (let i = 0; i < 4; i++) dot(306 + i * 8, 248, 2, i < S.hp ? m[2] : 'rgba(185,200,213,.3)')
        c.restore()
    } else label('接收中…', 180, 224, 14, dim)
    board(q)
    label(q[0], 18, 356, 18, ink, 'left', 224, true)
    btn(S.seen === 7 ? '推演台' : '接下一线', 336, () => openLab(q), 249, 93, S.seen === 7, 40)
    const hintP = vAnim('hintfx', 700)
    if (S.hint && hintP < 1) box(28, 381, 304, 26, 'rgba(128,214,255,' + (.16 * (1 - hintP)) + ')', 12)
    label(S.hint || (S.city?(S.seen === 7 ? '仅一句假话 · 选出符合其余两句的答案' : '每轮恰有一句假话 · 先接通三线'):sigLines[Math.min(4, S.hp)] + ' 切换三线核对证词'), 180, 395, 13.5,
        S.hint ? '#ffe9b0' : S.hp <= 1 ? '#ff8a7a' : dim)
    S.order[S.i].forEach((orig, d) => {
        const y = 415 + d * 55
        if ((S.rejected || []).includes(orig)) {
            box(18, y, 324, 46, shade, 11)
            label(q[4][orig] + ' · 已排除', 180, y + 23, 15, dim)
        } else btn(q[4][orig], y, () => reply(d))
    })
    btn(S.hintLv === 0 ? '弱信号 · 免费' : S.hintLv === 1 ? '强信号 · 消耗 1 信号' : '强信号已传到',
        578, () => giveHint(q), 18, S.i ? 198 : 324, false, 40)
    if (S.i) btn('已解卷宗', 578, () => { S.dossier = S.i - 1 }, 224, 118, false, 40)
    interference((maxHp - S.hp) / maxHp * .9 + (badP < 1 ? .8 : 0))
    c.restore()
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
    try{let col=JSON.parse(wx.getStorageSync('collection@1')||'{}');col[title]=[...new Set([...(col[title]||[]),s])];const day=new Date(Date.now()).toDateString()
 if(col.__day!==day)col.__today=[]
 col.__day=day;col.__today=[...new Set([...(col.__today||[]),title])]
 wx.setStorageSync('collection@1',JSON.stringify(col))}catch(e){}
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
function drawFloats(){floats=floats.filter(f=>Date.now()-f.t<1400);floats.forEach((f,i)=>{const a=1-(Date.now()-f.t)/1400;c.globalAlpha=a;label(f.text,180,120+i*26-(1-a)*24,17,f.color,'center',320,true);c.globalAlpha=1})}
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
const genre='时间来信·逻辑推理'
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
function home(){
 illustration(0,244,'home')
 label(title,180,241,29,ink,'center',334,true)
 label(genre,180,282,13,accent)
 paragraph(intro,322)
 if(S.paused) label('已保存进度  ·  '+(S.history[0]||'旅程刚刚开始'),180,384,13,dim,'center',299)
 btn(S.paused?'继续本局':'开始游戏',413,()=>{if(!S.paused&&title==='谁偷了我的时间')S.time=Date.now();S.active=true;S.paused=false;track('start');save()},18,324,true,54)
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
        const lines=wrap(S.end[1],302,15)
        lines.slice(0,7).forEach((l,i)=>label(l,180,303+i*21,15))
        if(lines.length>7)btn('展开完整结局',440,()=>openPage('完整结局'),88,184,false,26)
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
        });
        label((inWebCollection ? '› 另一个小世界' : '推荐下一款') + '：「' + nw[0] + '」· ' + nw[1], 180, 611, 12.5, accent, 'center', 330, true)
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
            let lines = wrap(popup==='完整结局'?S.end[1]:popup === '玩法说明' ? help : popup === '结局收藏' ? shelf() : S.history.join('\n') || '这一局还没有记录', 305, 16)
            lines.slice(page * 16, page * 16 + 16).forEach((s, i) => label(s, 26, 102 + i * 25, 16, ink, 'left', 310))
            row([
                ['上一页', () => page = Math.max(0, page - 1)],
                ['返回', () => popup = ''],
                ['下一页', () => page = Math.min(Math.ceil(lines.length / 16) - 1, page + 1)]
            ], 540)
            label((page + 1) + ' / ' + Math.ceil(lines.length / 16), 180, 606, 13, dim)
        }
    }
    drawBursts()
    drawFloats()
    if (Date.now() < until) {
        // 临时占顶部标题栏，避开菜单和各款 y=57 起的观察/对话内容。
        box(14, 5, 251, 44, ink, 11)
        box(20, 14, 3, 26, accent, 1.5)
        const [first, ...more] = wrap(notice, 227, 14)
        label(first, 31, more.length ? 18 : 27, 14, dark, 'left', 226, true)
        if (more.length) label(more.join(''), 31, 36, 14, dark, 'left', 226, true)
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
    const now = frameTime()
    if (!paused && now - last >= (drag || S.race ? 16 : popup ? 100 : 42)) {
        let dt = Math.min(.08, (now - last) / 1000);
        T += dt;
        last = now
        if (S.active && !S.pendingPet && !S.end && !popup && typeof tick === 'function') tick(dt)
        render()
    }
    requestAnimationFrame(frame)
}
render();
frame()
