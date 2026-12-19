const title = "未来的我正在求救"
const accent = '#80d6ff',
    intro = '明天下午四点，你会从合照中消失。\n三条时间线的你，同时发来求救。',
    help = '蓝线是十年后第一次求救的你，白线是留下记录的你，灰线……信号最旧，谁也不知道它循环了多久。切换发信人，交叉比对三条时间线。三线接通后，点「推演台」试算任何选项，不扣信号。有两种排法时，记得换一种再核对。选项每局洗牌，别背位置。\n随机案《午夜失城》每轮恰有一句假话，接通三线才能答题。误判后会排除该选项；完成一题后可在「已解卷宗」翻看之前的证词。横条中的已知事实可信，逐轮解开街巷、到店顺序、信物和船期。提示分两级：弱提示免费，只指方向；强提示消耗一点信号，直接点破。答错也会逐级给出提示，并损失一点信号。信号耗尽时通信中断，那条时间线就再也联系不上了。六次干预成功后，决定保留哪段未来。\n第二卷《没有终点的末班车》会完整重置进度（保留结局收藏），信号只有三点——二十年前的站台录音里，有明天的你。「旁路录音」分别提供各卷新的中段案；原卷可反复进入。新卷《灯塔救援》把校时、赶路、发送窗口、电池负重和撤离顺序连成一条救援链。三线证词都可信，接齐三线后点「查路线图」「查电池」等入口免费核对物证；已查数量会保留，查阅不扣信号。新卷的题面开局保存，重进不会换题。'
// 外壳新全局（sfx/buzz/floatText/track/shareCard）的安全包装：外壳升级 sync 前后都不崩
const fxSfx = k => { try { if (typeof sfx === 'function') sfx(k) } catch (e) {} },
    fxBuzz = () => { try { if (typeof buzz === 'function') buzz() } catch (e) {} },
    fxTrack = (ev, p) => { try { if (typeof track === 'function') track(ev, p || {}) } catch (e) {} },
    fxShare = (t, lines) => { try { S.card={title:t,lines} } catch (e) {} }
// 可视化辅助安全包装（外壳 sync 前后都不崩）：动画只走 fx，不改规则状态
const vFx = k => { try { if (typeof setFx === 'function') setFx(k) } catch (e) {} },
    vAnim = (k, d) => { try { return typeof anim === 'function' ? anim(k, d || 600) : 1 } catch (e) { return 1 } },
    vMotion = p => { try { return typeof motionProgress === 'function' ? motionProgress(p) : p } catch (e) { return p } },
    vQuiet = () => { try { return typeof reducedMotion !== 'undefined' && reducedMotion } catch (e) { return false } },
    vEase = p => { try { return typeof easeOut === 'function' ? easeOut(p) : 1 - Math.pow(1 - p, 3) } catch (e) { return 1 - Math.pow(1 - p, 3) } },
    vBurst = (x, y, col, n) => { try { if (typeof burst === 'function') burst(x, y, col, n || 16) } catch (e) {} },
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
    ['灰线', '信号最旧的我', '#bdc5da']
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
    ['站台广播什么时候响？', '那块手表，慢了整整六分钟。', '列车刚到站时，列车员的慢表显示零点零四分。', '广播比真实的到达时刻，早三分钟。', ['00:07', '00:01', '23:55'], 0, '真实到达时刻是零点十分。'],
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
function lostCity(seed = rnd(0x100000000), edition=0) {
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
    const guide = edition ? add('谁拿着银色通行牌？', '铜、银、木牌 · 每人一张，各用一次', people, orders, [
        [people[0] + '拿铜牌。', p => p[0]===0],
        [people[1] + '不拿铜牌。', p => p[1]!==0],
        [people[2] + '拿木牌。', p => p[2]===2]
    ], p => p.indexOf(1), '若拿铜牌和拿木牌两句都为真，还剩几句真话？',
        people[2]+'拿银牌', p => people.map((person,i)=>person+'拿'+['铜牌','银牌','木牌'][p[i]]).join('、')) : add('谁' + arrival + '？', shop + '目击记录 · 三人先后到达', people, orders, [
        [people[0] + '比' + people[1] + '早。', p => p[0] < p[1]],
        [people[0] + '比' + people[2] + '早。', p => p[0] < p[2]],
        [people[2] + '不是最早的。', p => p[2] !== 0]
    ], p => p.indexOf(rank), '若两句「早」都为真，会有几句真话？',
        [people[1], people[0], people[2]].join('→'),
        p => ranks.map(rank => people[p.indexOf(rank)]).join(' → '))

    const items = shuffle(['蓝雨衣', '红围巾', '白手套'])
    const fakeGuide = people.filter(n => n !== guide)[draw(2)]
    const item = edition ? add(guide+'凭银牌取了哪件信物？', '档案已核验 · '+guide+'持银牌，只从银柜取物', items, ranks, [
        [fakeGuide+'用银牌打开了柜门。', () => fakeGuide===guide],
        [items[2]+'在银柜。', i => i===2],
        [items[0]+'不在银柜。', i => i!==0]
    ], i => i, '先排掉冒用通行牌的证词，再核对银柜', '银柜里是') : add(guide + '带走哪件信物？', '已核实 · ' + guide + arrival, items, ranks, [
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
    if(q[7])return q[7]
    if (!S.city) return weak[S.train ? 1 : 0][S.i]
    return q[7] || '相反两句必有一假，核对剩下那句'
}
// 备选卷只替换两份中段证词。每个候选直接演算行程或物证，不打乱原题或进行中旧档。
function branchQuestion(title,lines,options,candidates,test,describe,hint,fact,why) {
    const trials=candidates.map((details,choice)=>({
        choice,scene:describe(details),matches:test(details)
    }))
    const solutions=trials.filter(t=>t.matches.every(Boolean))
    if(solutions.length!==1)throw Error('旁路证词不唯一：'+title)
    return [title,...lines,options,solutions[0].choice,why,hint,fact,trials]
}
const alternateChapters=chapters.slice()
alternateChapters[2]=branchQuestion('哪张是事故的原底片？',[
    '底片旁的钟一向慢四分钟；只认画面内这个钟。',
    '监控在真实十六点拍下事故，原底片记录了这一刻。',
    '红框内的是事后翻拍，不能作证。'
],['甲 · 31','乙 · 17','丙 · 29'],[[56,true],[56,false],[59,false]],
    ([m,red])=>[m+4===60,m+4===60,!red],
    ([m,red])=>'画内 15:'+m+'，校时后 '+(m===56?'16:00':'16:03')+'，'+(red?'红框':'非红框'),
    '先校时，再用框色排掉翻拍件。','现场照片 · 框边仍有时间戳','乙号 17：15:56 加四分钟，且不在红框内。')
alternateChapters[3]=branchQuestion('应递出哪只原始信封？',[
    '乙号底片属于 17 号档案，只取它的信封。',
    '封面印号是档案号从末尾倒着读。',
    '原始信封的火漆完整。揭开过的不要取。'
],['封号 17','封号 71 · 已开','封号 71 · 完整'],[['17',true],['71',false],['71',true]],
    ([id,intact])=>[id==='71',id==='71',intact],
    ([id,intact])=>'封号 '+id+'，还原档案号 '+[...id].reverse().join('')+'，火漆'+(intact?'完整':'已开'),
    '把封号倒过来，再核对火漆。','交接清单 · 复核原底片编号','17 倒写是 71；拿火漆完整的那只。')
const alternateStation=station.slice()
alternateStation[2]=branchQuestion('哪张换乘单能离站？',[
    '首程零点十四分到换乘台。',
    '换乘至少留两分钟，不够就赶不上。',
    '西线末段停运，只剩东线还通。'
],['东线 00:15','西线 00:17','东线 00:18'],[[15,'东'],[17,'西'],[18,'东']],
    ([minute,via])=>[minute>14,minute-14>=2,via==='东'],
    ([minute,via])=>'零点'+minute+'离站，留 '+(minute-14)+' 分钟，走'+via+'线',
    '用离站减到站，再排掉封线。','临时换乘 · 车票号码沿用 454','00:18 东线，换乘四分钟且未停运。')
alternateStation[3]=branchQuestion('怎样接通东线的录音机？',[
    '只有先松开封闩，接头才露出来。',
    '录音机接好地线，才能接电。',
    '闩、地、电，每项只能做一次。'
],['闩→地→电','地→闩→电','闩→电→地'],['闩地电','地闩电','闩电地'],
    order=>[order[0]==='闩',order.indexOf('地')<order.indexOf('电'),new Set(order).size===3],
    order=>[...order].join(' → '),
    '找两个必须在前的动作，把它们合起来。','东线设备 · 通电前查接地','先解闩、再接地、末尾接电，录音机才会运作。')
// V2 的开卷生成器：先确定在案条件，再从选项中求出唯一路径；旧存档继续使用原题面。
const RESCUE_VERSION = 2
function lighthouseCases(seed) {
    function draw(max) {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
        return Math.floor(seed / 4294967296 * max)
    }
    function shuffle(items) {
        const a = items.slice()
        for (let i=a.length-1;i>0;i--) {
            const j=draw(i+1);
            [a[i],a[j]]=[a[j],a[i]]
        }
        return a
    }
    const at = m => String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')
    const base = 22*60+draw(10)
    const routes = ['旧栈桥','沿水渠','翻山径']
    const closed=draw(3), slow=2+draw(3), trip=6+draw(4), near=draw(2)
    const outside=trip+(draw(2)?-3:3)
    const openTrips=shuffle([trip,outside])
    const travel=routes.map((_,i)=>i===closed?trip+near:openTrips.shift())
    const gateStart=base+trip-1, gateEnd=base+trip+1
    const rounds=[]
    const add=(...args)=>{
        const q=branchQuestion(...args)
        rounds.push(q)
        return q[5]
    }
    const route=add('走哪条路能赶到水闸？',[
        '腕表慢'+slow+'分钟，显示 '+at(base-slow)+'。',
        '闸口 '+at(gateStart)+'—'+at(gateEnd)+' 可通，不能在外等。',
        routes[closed]+'已封，其余可通。'
    ],routes,travel.map((t,i)=>[t,i!==closed]),
    ([t,open])=>[true,base+t>=gateStart&&base+t<=gateEnd,open],
    ([t,open])=>'行程 '+t+' 分，校时后 '+at(base+t)+' 到达，'+(open?'通行':'封闭'),
    '先校准慢表，再对照封路和开放窗口。','灯塔断电 · 请核对闸口地图',
    '慢表补 '+slow+' 分，再加路程；既不能走封路，也不能早到或晚到。')

    const arrival=base+travel[route], setup=1+draw(3), duration=2+draw(3)
    const first=arrival+setup, sendStep=1+draw(2), sendRank=draw(3)
    const close=first+duration+draw(sendStep)
    const sendOpts=[0,1,2].map(i=>first+(i-sendRank)*sendStep)
    const sent=add('几点开始发送求救？',[
        '从'+routes[route]+'在 '+at(arrival)+' 到闸，架天线需 '+setup+' 分钟。',
        '求救包连续发 '+duration+' 分钟。',
        '收报窗 '+at(close)+' 关，准时发完有效。'
    ],sendOpts.map(at),sendOpts,
    m=>[m>=arrival+setup,m+duration<=close,true],
    m=>'天线 '+at(first)+' 架好；从 '+at(m)+' 发到 '+at(m+duration),
    '开播不能早于架好，播完不能晚于关窗。','已确认 · '+routes[route]+'抵达水闸',
    '核对架好时刻与信号播完时刻，错过任一边都不行。')
    const sending=sendOpts[sent]

    // 先给出同一套有取舍的实物，再改变耗电/限重条件；不能靠“电量中位数”猜答案。
    const stock=[0,1,2].map(i=>[(3+2*i)*duration+draw(duration),1+2*i])
    const selectedStock=draw(3)
    const rate=selectedStock ? Math.floor(stock[selectedStock-1][0]/duration)+1 : 2+draw(2)
    const need=duration*rate, capacity=stock[selectedStock][1]+draw(2)
    const batteries=['苇纹电池','岩纹电池','潮纹电池']
    const supplies=shuffle(stock)
    const power=add('带哪块电池去灯塔？',[
        '连续发 '+duration+' 分钟，每分钟耗 '+rate+' 格电。',
        '绳梯限重 '+capacity+' 公斤；只带一块。',
        '三块都能供电；电池不能拆分。'
    ],batteries,supplies,
    ([charge,kg])=>[charge>=need,kg<=capacity,true],
    ([charge,kg])=>charge+' 格电，'+kg+' 公斤；能播 '+Math.floor(charge/rate)+' 分钟',
    '先乘出所需电量，再看看限重。','已确认 · 开播 '+at(sending)+'，完播 '+at(sending+duration),
    '所需 '+need+' 格电；轻但电少、或电足却超重，都不能带。')

    // 同一组门牌可在不同档案条件下分别成立，重复属性的交点不再必然是正牌。
    const baseCode=['427','538','649','750'][draw(4)], reversed=[...baseCode].reverse().join('')
    const platePool=[[baseCode,2],[baseCode,3],[reversed,2],[reversed,3]]
    platePool.splice(draw(4),1)
    const plates=shuffle(platePool),selectedPlate=draw(3),backwards=draw(2)===1
    const [encoded,marks]=plates[selectedPlate]
    const code=backwards?[...encoded].reverse().join(''):encoded
    const plate=add('哪块牌属于避难仓？',[
        '档案记号 '+code+'；门牌从'+(backwards?'右':'左')+'向'+(backwards?'左':'右')+'读。',
        '正牌边缘有 '+marks+' 道压痕；翻刻件不符。',
        '只改读的顺序，不翻转数字本身。'
    ],['甲牌','乙牌','丙牌'],plates,
    ([id,notches])=>[id===encoded,notches===marks,true],
    ([id,notches])=>'按从左到右记为 '+id+'，有 '+notches+' 道压痕',
    '编号方向与压痕都要对；推演台列出各牌细节。',
    batteries[power]+'供电 · 收到'+code+'号避难仓回执',
    '正确顺序读出 '+code+'，还必须有 '+marks+' 道压痕。')

    const names=['避难仓','北码头','灯塔']
    // 航线池先抽取，再由钥匙/绳梯所在地点确定目标；候选的首尾重复结构不能泄题。
    const allItineraries=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]]
    const itineraries=shuffle(allItineraries).slice(0,3).sort((a,b)=>a.join('').localeCompare(b.join('')))
    const [firstStop,secondStop,lastStop]=itineraries[draw(3)]
    const short=['仓','北','塔']
    const place=add('救援艇按哪条顺序接人？',[
        '钥匙在'+names[firstStop]+'，拿到才能办理接人。',
        '绳梯在'+names[secondStop]+'，最后到'+names[lastStop]+'接人时要用。',
        '三处各靠岸一次，不可折返。'
    ],itineraries.map(o=>o.map(i=>short[i]).join('→')),itineraries,
    o=>[o[0]===firstStop,o.indexOf(secondStop)<o.indexOf(lastStop),new Set(o).size===3],
    o=>o.map(i=>names[i]).join(' → '),
    '钥匙必须先拿，绳梯必须早于最后一次接人。','已确认 · '+['甲牌','乙牌','丙牌'][plate]+'开启避难仓',
    names[firstStop]+'取钥匙，'+names[secondStop]+'拿绳梯，再去'+names[lastStop]+'接人。')

    const dock=itineraries[place][2], reach=sending+duration+9+draw(4)
    const pass=[5,7,9][dock], leaveStep=1+draw(2), leaveRank=draw(3)
    const deadline=reach+pass+1+draw(leaveStep)
    const leaves=[0,1,2].map(i=>reach+(i-leaveRank)*leaveStep)
    add('何时离岸才能驶过浅滩？',[
        '在'+names[dock]+'接人，'+at(reach)+'才能全部登船。',
        '从这里航行 '+pass+' 分钟才能过浅滩。',
        at(deadline)+' 封滩；必须至少提前一分钟通过。'
    ],leaves.map(at),leaves,
    m=>[m>=reach,true,m+pass<deadline],
    m=>'在 '+at(m)+' 离岸，'+at(m+pass)+' 通过浅滩',
    '不能早于全员上船，也别卡着封滩时刻过。','最后一站 · '+names[dock],
    '最早 '+at(reach)+' 离岸，最晚 '+at(deadline-pass-1)+'，才能把所有人带出去。')
    return rounds
}
function startRescue() {
    S={...fresh(),history:[],clears:S.clears||0,album:S.album||[],record:S.record||[],active:true}
    S.rescueVersion=RESCUE_VERSION;S.rescueSeed=rnd(0x100000000);S.rescue=lighthouseCases(S.rescueSeed)
    log('灯塔救援：三线证词都可信，六次决策决定撤离路线。先读三线，再点查阅入口核对物证。')
    save()
}

function activeCases(){
    return S.rescue || S.city || (S.train ? (S.edition===1?alternateStation:station) : (S.edition===1?alternateChapters:chapters))
}
function startBook(mode,edition=0){
    S={...fresh(),history:[],clears:S.clears||0,album:S.album||[],record:S.record||[],train:mode==='train',hp:mode==='photo'?4:3,active:true}
    if(edition)S.edition=edition
    if(mode==='city'){
        S.citySeed=rnd(0x100000000)
        S.city=lostCity(S.citySeed,edition)
    }
    if(edition)log('旁路录音接通 · 中段两份卷宗为新案')
    log(mode==='city'?'失城：每轮恰有一句假话。街巷、信物和船期，找出能让另两句成立的答案。':
        mode==='train'?'第二卷：二十年前的站台录音里，出现了明天的你。蓝线这次只发声音。':'第一卷：让事故发生前的证词，照亮那张合影。')
    fxTrack('start',{mode:mode==='train'?'vol2':mode,edition});vFx('flip');save()
}
function extras(){
    btn('旁路录音 · 三卷新案',374,()=>{S.branchPick=true;S.active=true},18,208,false,34)
    btn('灯塔救援',374,startRescue,234,108,false,34)
    row([['第二卷 · 末班车',()=>startBook('train')],['随机案 · 午夜失城',()=>startBook('city')]],538)
}
function branchPicker(){
    illustration()
    heading('旁路录音',278)
    choices([
        ['相片卷 · 底片与交接',()=>startBook('photo',1)],
        ['末班车 · 换乘与接线',()=>startBook('train',1)],
        ['失城 · 通行牌与银柜',()=>startBook('city',1)]
    ],294)
    paragraph('每卷换入两份新案。旧卷的故事与结局都保留。',485)
    btn('返回选卷',549,()=>{delete S.branchPick;S.active=false;S.paused=false})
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

// 同一线路从接收机、摘要、试算到卷宗都保留形状：蓝线脉冲，白线方波，灰线断续回声。
// 只读通道号和相位，不读真假或选项顺序；噪声局限在示波窗，不扰动证词。
function channelTrace(k,x,y,w,amp,phase) {
    const color=lineMeta[k][2]
    c.save(); c.strokeStyle=color; c.lineWidth=1.8
    c.beginPath()
    if (k===0) {
        for(let j=0;j<=36;j++){
            const a=j/36, v=Math.sin(a*Math.PI*8+phase)
            const py=y+amp*v*Math.sin(a*Math.PI)
            if(j) c.lineTo(x+w*a,py)
            else c.moveTo(x,py)
        }
    } else if(k===1) {
        c.moveTo(x,y)
        for(let j=0;j<4;j++){
            const a=x+j*w/4, py=y+(j%2?1:-1)*amp
            c.lineTo(a+w*.06,y);c.lineTo(a+w*.06,py)
            c.lineTo(a+w*.17,py);c.lineTo(a+w*.17,y)
        }
        c.lineTo(x+w,y)
    } else {
        for(let j=0;j<12;j++){
            const a=x+(j+.5)*w/12, v=amp*(.22+.78*Math.abs(Math.cos(j*.84+phase)))
            c.moveTo(a,y-v);c.lineTo(a,y+v)
        }
    }
    c.stroke(); c.restore()
}

// 救援的结尾用同一张可复用海图构图，不再让咖啡馆承接海上撤离。
function rescueArt({x,y,w,h}) {
    c.save();c.translate(x,y);c.scale(w/360,h/190)
    const night=c.createLinearGradient(0,0,0,190)
    night.addColorStop(0,'#101d36');night.addColorStop(.6,'#24465d');night.addColorStop(1,'#0d2335')
    c.fillStyle=night;c.fillRect(0,0,360,190)
    for(let i=0;i<19;i++)dot(18+(i*67)%333,16+(i*23)%68,i%4===0?1.2:.6,'#bcd2dc')
    dot(283,35,13,'#bed4d4');dot(288,31,12,'#1a3147')
    poly([0,115,32,106,48,116,83,102,112,113,136,105,161,118,360,113,360,190,0,190],'#163a4e')
    for(let j=0;j<7;j++) {
        const y=119+j*10
        for(let k=0;k<5;k++){const x=11+k*79+Math.sin(T*.5+j)*4;line(x,y,x+38-j*2,y,'#386274',.9)}
    }
    poly([0,154,36,132,85,130,125,158,95,177,0,184],'#152b38')
    poly([42,133,50,48,69,48,80,133],'#c0d5d2')
    poly([61,48,69,48,80,133,66,133],'#7899a4')
    box(46,42,29,9,'#9fb8ba',2);box(49,26,23,17,'#365569',2)
    poly([46,27,60,15,76,27],'#1e3448')
    const interrupted=S.end?.[0]==='信号中断',recording=S.end?.[0]==='被听见的守灯人',beacon=S.end?.[0]==='海上的路标'
    box(54,30,12,9,interrupted?'#456070':'#ffe2a0',2)
    if(!interrupted&&!recording)poly([64,32,244,62,249,8,64,38],'rgba(255,219,139,.17)')
    box(55,112,14,21,'#233b4b',3)
    for(let i=0;i<3;i++)box(57,58+i*17,7,8,'#e2c997',2)
    // 船与航标只反映叙事选择，不读取试题答案或消耗玩法随机数。
    if(!interrupted) {
        c.save();c.translate(244+Math.sin(T*.3)*3,135+Math.sin(T*.8)*1.4)
        poly([-50,0,45,0,34,15,-32,15],'#abc7cb');poly([-43,3,39,3,33,8,-35,8],'#446b7c')
        box(-26,-23,42,23,'#7799a4',3);box(-21,-18,12,10,'#ffe0a1',2);box(-5,-18,12,10,'#ffe0a1',2)
        line(-2,-24,-2,-43,'#c6d6d5',2);line(-2,-41,19,-36,'#87b7c4',2)
        for(const px of [22,31]){dot(px,-10,3,'#e8cba7');box(px-3,-7,6,7,'#234457',2)}
        if(recording){box(-22,-32,28,12,'#152c42',2);for(let k=0;k<5;k++)line(-17+k*4,-27,-17+k*4,-23-k%3,'#a9e4e5',1.4)}
        c.restore()
        for(let j=0;j<3;j++)line(194-j*9,153+j*4,270+j*11,153+j*4,'#6b929d',1)
    }
    box(148,149,7,18,'#648e9a',2);poly([139,168,163,168,158,175,144,175],'#81a5ad')
    dot(151.5,147,beacon?5:3,beacon?'#ffe19a':'#a0bfbd')
    if(beacon)for(let j=0;j<4;j++)line(147-j*5,178+j*3,157+j*5,178+j*3,'#ccbd83',1.4)
    const fade=c.createLinearGradient(0,160,0,190);fade.addColorStop(0,'rgba(13,35,53,0)');fade.addColorStop(1,dark);box(0,160,360,30,fade)
    c.restore()
}

// 开卷先把玩家放在接收现场：三线汇入一台设备，而不是只在风景上贴波形。
function receiverRoom({x,y,w,h}) {
    c.save();c.translate(x,y);c.scale(w/360,h/190)
    const night=c.createLinearGradient(0,0,360,190)
    night.addColorStop(0,'#122d3c');night.addColorStop(1,'#07131f')
    c.fillStyle=night;c.fillRect(0,0,360,190)
    box(20,8,320,107,'#214456',3);box(26,12,308,97,'#0d2536',2)
    for(let i=0;i<17;i++){
        const bx=30+i*18,bh=13+i*13%31
        box(bx,105-bh,16,bh,i%2?'#1b3547':'#173042')
        if(i%3===0)box(bx+4,109-bh,3,5,'#a7976d')
        const ry=14+(i*19)%73;line(bx+6,ry,bx+2,ry+19,'#426577',.8)
    }
    line(180,10,180,107,'#587380',2);line(24,111,336,111,'#65818a',3)
    poly([0,150,38,126,328,126,360,146,360,190,0,190],'#182b36')
    for(let k=0;k<3;k++){
        c.save();c.strokeStyle=lineMeta[k][2];c.lineWidth=2;c.globalAlpha=.5;c.beginPath();c.moveTo(12+k*10,179);c.lineTo(26+k*13,162);c.lineTo(44+k*14,162);c.lineTo(58+k*10,147);c.stroke();c.restore()
    }
    box(51,42,261,116,'#536c75',7);box(56,47,251,106,'#1f3443',5)
    box(66,58,169,69,'#061822',4)
    for(let k=0;k<3;k++){
        const yy=71+k*22;label(lineMeta[k][0],88,yy,10,lineMeta[k][2],'center',35,true)
        channelTrace(k,111,yy,112,5,T*.8)
    }
    box(242,58,54,43,'#132733',3)
    for(let j=0;j<7;j++)line(248,63+j*5,290,63+j*5,'#6e8790',1)
    for(const px of [253,282]){ring(px,123,11,'#819da4',3);dot(px,123,7,'#162b38');line(px,123,px+4,117,'#c3d8d5',1.6)}
    for(const px of [64,299])for(const py of [51,149]){dot(px,py,2,'#8ba4a6');line(px-1,py-1,px+1,py+1,'#21313c',1)}
    for(let k=0;k<3;k++){box(72+k*52,134,41,11,'#56717c',2);line(78+k*52,139,106+k*52,139,lineMeta[k][2],1.5)}
    // 收到的纸条没有额外题面、时间或答案，首局信息仍在接通后出现。
    c.save();c.translate(273,164);c.rotate(-.08);box(-35,-3,69,22,'#aeb6ad',2)
    for(let j=0;j<3;j++)line(-27,2+j*5,21-j*7,2+j*5,'#778b89',1);c.restore()
    const shade=c.createLinearGradient(0,165,0,190);shade.addColorStop(0,'rgba(17,30,49,0)');shade.addColorStop(1,dark);box(0,165,360,25,shade)
    c.restore()
}

function paintGameArt(part,{x,y,w,h}) {
    if(part==='home'){receiverRoom({x,y,w,h});return true}
    if(!['scene','home','result'].includes(part))return
    if(S.rescue && (part==='result' || (part==='scene' && S.i===6))){rescueArt({x,y,w,h});return true}
    const end=part==='result', cy=y+h-(part==='home'?38:21)
    const panel=c.createLinearGradient(0,cy-32,0,cy+17)
    panel.addColorStop(0,'rgba(8,18,39,0)');panel.addColorStop(1,dark)
    box(x,cy-32,w,49,panel)
    for(let k=0;k<3;k++) {
        const left=x+30+k*108, col=lineMeta[k][2]
        const lost=end&&S.hp===0
        if(lost) {
            line(left,cy,left+18,cy,col,1.7)
            line(left+23,cy,left+48,cy,col,1.7)
        } else channelTrace(k,left,cy,80,6,T*2)
        for(const pos of [left-4,left+84])dot(pos,cy,2,col)
    }
    return true
}

// 线路标签的波形不再借用同一条正弦曲线，未读线也保留标准字形。
function receiver(maxHp, goodP) {
    const weak=S.hp===1, tone=weak?'#ffae88':accent
    label('卷宗 ' + (S.i+1) + '/6',18,69,15,ink,'left',88,true)
    for(let i=0;i<6;i++) {
        const x=20+i*14
        box(x,87,11,5,i<S.i?accent:'#384760',1)
        if(i===S.i)box(x,85,11,9,ink,2)
    }
    label('信号 '+S.hp+'/'+maxHp,178,69,15,tone,'center',105,true)
    for(let j=0;j<maxHp;j++) {
        const x=178-maxHp*10+20*j
        box(x+1,86,16,7,j<S.hp?(goodP<.5?ink:tone):'#46536a',2)
    }
    const seen=[0,1,2].filter(i=>S.seen&(1<<i)).length
    label('接通 '+seen+'/3',342,69,15,ink,'right',95,true)
    label('提示 '+(S.hintsUsed||0)+' 次',342,90,13,dim,'right',96)
    lineMeta.forEach(([name,,col],k)=>{
        const x=18+(332/3)*k, current=S.k===k
        box(x,115,332/3-8,46,current?'#244667':'#182c46',8)
        if(current)line(x+6,159,x+97,159,col,3)
        c.save();c.globalAlpha=current?1:.76
        channelTrace(k,x+10,135,34,7,current?T*3:0)
        c.restore()
        label(name,x+73,136,16,current?ink:dim,'center',50,true)
        hit(x,115,332/3-8,46,()=>selectLine(k),'切换到'+name)
    })
}

function dispatch(q) {
    const [name,who,col]=lineMeta[S.k]
    const fact=q[8]?q[8]:S.train?'站台录音  /  2016':'相片存档  /  2036'
    label(fact,180,174,13,accent,'center',322,true)
    box(18,187,324,74,'#1a344f',8)
    box(18,191,4,66,col,2)
    label(name+'  /  '+who,32,203,13,col,'left',202,true)
    const flip=vAnim('flip',300), p=vEase(vMotion(flip))
    channelTrace(S.k,248,203,76,5,T*3)
    if(flip<1)line(246+80*p,193,246+80*p,213,ink,1.5)
    wrap(q[S.k+1],294,16).slice(0,2).forEach((s,i)=>label(s,32,226+i*21,16,ink,'left',294,true))
}

function recordSlip(index,y) {
    box(18,y,324,66,'#1c334d',8)
    box(18,y+5,4,56,lineMeta[index][2],2)
    channelTrace(index,252,y+15,72,4,0)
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
        hit(x, 268, 102, 62, () => selectLine(k), '阅读'+m[0]+'证词')
        if (cur) box(x - 2, 266, 106, 66, m[2], 12)
        box(x, 268, 102, 62, cur ? '#27436e' : shade, 11)
        if (cur) poly([x+7,276,x+15,281,x+7,286],ink)
        else if (seen) {line(x+6,281,x+10,285,m[2],2);line(x+10,285,x+16,277,m[2],2)}
        else ring(x+12,281,4,m[2],1.6)
        label(m[0] + ' · ' + (cur ? '正读' : seen ? '已读' : '未读'), x + 21, 281, 12, cur ? ink : dim, 'left', 76, true)
        if (seen) {
            const lines=wrap(q[k+1].replace(/。$/,''),96,12)
            if(lines.length>3) lines[2]=lines[2].slice(0,6)+'…'
            lines.slice(0,3).forEach((s,i)=>label(s,x+4,296+i*13,12,ink,'left',96))
        }
        else {
            line(x + 12, 294, x + 90, 294, 'rgba(185,200,213,.28)', 1)
            label('点读证词 ›', x + 51, 311, 13, m[2], 'center', 94, true)
        }
    })
}

// 卷末只在图片下沿叠窄幅剪影，三段故事分别收在渡口、月台和咖啡店。
function endScene() {
    const t=vEase(vMotion(vAnim('finale',1600)))
    box(18,241,324,46,'#091a2d',6)
    if (S.city) {
        for(let i=0;i<9;i++){
            const x=24+i*9,h=10+i*17%24
            box(x,278-h,8,h,'#2f5170')
            box(x+2,280-h,3,4,'#ffdc91')
        }
        for(let i=0;i<3;i++)line(24,278+i*3,171-i*5,278+i*3,i===0?accent:'#235679',1)
        c.save();c.translate(136-20*t,Math.sin(T*2))
        poly([-27,269,29,269,20,278,-18,278],'#a5ccda')
        box(-14,258,29,11,'#ffcc89',2)
        line(-3,258,-3,247,ink,2)
        for(const x of [-8,0,8])box(x,261,4,5,dark)
        c.restore()
        label('午夜渡口 · 最后一班船',254,265,14,ink,'center',160,true)
    } else if(S.rescue) {
        box(46,247,18,35,'#b9d5d6',2);box(41,244,28,9,'#ffdc91',3)
        poly([56,247,160,254,160,239],'rgba(255,220,145,.26)')
        for(let j=0;j<3;j++)line(24,280+j*3,181,280+j*3,'#528193',1)
        label('灯塔 · 最后的救援艇',254,265,14,ink,'center',160,true)
    } else if(S.train) {
        line(26,278,188,278,dim,2)
        const x=51-20*t
        box(x,250,104,26,'#587598',7)
        for(let i=0;i<4;i++)box(x+7+i*24,254,17,12,'#ffc981',3)
        dot(165,261,14,ink)
        line(165,261,165,250,dark,2);line(165,261,171,265,dark,2)
        label('站台 · 最后一段录音',258,265,14,ink,'center',145,true)
    } else {
        box(33,245,69,37,'#f6e8d3',3)
        vAvatar(52,262,12,3,1)
        c.save();c.globalAlpha=1-.86*t;vAvatar(82,262,12,8,0);c.restore()
        ;[131,160].forEach((x,i)=>{
            poly([x-9,261,x+9,261,x+7,277,x-7,277],i?accent:'#e9b681')
            box(x-11,258,22,4,ink,2)
            line(x,254,x+2*Math.sin(T*2+i),248,dim,1.6)
        })
        label('合影 · 留下的空位',256,265,14,ink,'center',150,true)
    }
}

function endGame(name, desc) {
    fxSfx(name === '信号中断' ? 'bad' : 'win')
    if (name === '信号中断') { fxBuzz(); vFx('badfx') } else vBurst(180, 276, accent, 28)
    fxTrack('finish', { ending: name, train: S.train ? 1 : 0, hp: S.hp, hints: S.hintsUsed || 0 })
    fxShare(title + ' · ' + name, [...desc.split('\n'), '信号剩余 ' + S.hp + ' · 使用提示 ' + (S.hintsUsed || 0) + ' 次', S.rescue?'灯塔救援':S.city?'午夜失城':S.train ? '第二卷 · 没有终点的末班车' : '第一卷'])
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
        fxSfx('click'); vFx('hintfx')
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
        (_,i) => ['自己说只有蓝线没传过照片','按灰线说法传过照片','没照片，只传过声音'][i]
    ]
]

// 展示物证的入口直接说清能查什么；查阅状态不参与判题。
function rescueEvidence() {
    return ['路线图','时刻表','电池','门牌','航线','时刻表'][S.i] || '物证'
}
function evidenceMask() {
    const lab=S.lab
    if(!lab)return 0
    const seen=Number.isInteger(lab.inspected)?lab.inspected&7:0
    return seen | (Number.isInteger(lab.choice)&&lab.choice>=0&&lab.choice<3?1<<lab.choice:0)
}
function evidenceStatus() {
    const mask=evidenceMask()
    return '已查 '+[0,1,2].filter(i=>mask&(1<<i)).length+'/3'
}

function openLab(q) {
    if (S.seen !== 7) {
        selectLine([0,1,2].find(i => !(S.seen & (1 << i))))
        return
    }
    // 旧案卷仅在种子和旧题面完全对得上时补演算表；更早的案卷保留手动对照。
    if (S.city && !q[9] && Number.isInteger(S.citySeed)) {
        const rebuilt = lostCity(S.citySeed,S.edition||0)[S.i]
        if (JSON.stringify(q.slice(0,9)) === JSON.stringify(rebuilt.slice(0,9))) q[9] = rebuilt[9]
    }
    S.lab = S.lab || {choice:-1, way:0}
    S.lab.open = true
}

// 物证模型只接收玩家本来就能查到的文字，不接收答案、真假列或隐藏生成条件。
// 未识别的旧题保留原文；不猜测图解，也不改写冻结卷宗。
function rescueExhibit(stage,name,scene) {
    const base={kind:'text',label:name,scene},clock='(\\d{2}:\\d{2})'
    let m
    if(stage===0 && (m=scene.match(/^行程 (\d+) 分，校时后 (\d{2}:\d{2}) 到达，(通行|封闭)$/)))
        return {...base,kind:'route',minutes:+m[1],arrival:m[2],access:m[3]}
    if(stage===1 && (m=scene.match(new RegExp('^天线 '+clock+' 架好；从 '+clock+' 发到 '+clock+'$'))))
        return {...base,kind:'send',ready:m[1],start:m[2],end:m[3]}
    if(stage===2 && (m=scene.match(/^(\d+) 格电，(\d+) 公斤；能播 (\d+) 分钟$/)))
        return {...base,kind:'battery',charge:+m[1],kg:+m[2],minutes:+m[3]}
    if(stage===3 && (m=scene.match(/^按从左到右记为 (\d+)，有 (\d+) 道压痕$/)))
        return {...base,kind:'plate',code:m[1],notches:+m[2]}
    if(stage===4 && scene.split(' → ').length===3)
        return {...base,kind:'voyage',stops:scene.split(' → ')}
    if(stage===5 && (m=scene.match(new RegExp('^在 '+clock+' 离岸，'+clock+' 通过浅滩$'))))
        return {...base,kind:'depart',start:m[1],end:m[2]}
    return base
}

function paintRescueExhibit(e, routes=[]) {
    // 同种物证用相同镜头、尺寸、色彩；仅玩家选择与公开数据能改变画面。
    const x=18,y=270,w=324,h=105,metal='#819fa9',paper='#d7d7bf',light='#d7eef0'
    box(x,y,w,h,'#0a1b2a',6)
    for(const px of [24,336])for(const py of [276,369]){dot(px,py,2,'#597887');line(px-1,py-1,px+1,py+1,'#172f42',1)}
    if(!e){
        for(let k=0;k<3;k++){ring(109+k*71,309,18,metal,1);channelTrace(k,96+k*71,309,26,5,0)}
        label('点上方项目，将物证放到查验台',180,350,14,dim)
        return
    }
    if(e.kind==='route') {
        // 已查过的路程留在同一张图上；未查只有题面已有的路名。高亮只跟随玩家所选。
        // 三条线路等权且不按时间比例排版，封路/时间窗仍由玩家与证词对照。
        for(let i=0;i<6;i++)line(38+i*54,281,38+i*54,357,'#183443',1)
        routes.forEach((route,i)=>{
            const yy=291+i*28,col=route.selected?light:'#aac0c9'
            c.save();c.strokeStyle=col;c.lineWidth=route.selected?2.5:1.5;c.beginPath()
            c.moveTo(43,319);c.lineTo(65,319);c.lineTo(92,yy);c.lineTo(269,yy);c.lineTo(295,319);c.lineTo(317,319);c.stroke();c.restore()
            box(100,yy-10,162,21,'#0a1b2a',2)
            label(route.label+' · '+(route.minutes==null?'待查':route.minutes+' 分'),181,yy,13,col,'center',158,true)
        })
        for(const px of [43,317]){dot(px,319,5,'#112a3a');ring(px,319,5,light,2)}
        label('出发点',43,365,11,dim);label('水闸',317,365,11,dim)
        label('示意线路 · 非距离比例',180,365,11,dim)
    } else if(e.kind==='battery') {
        box(67,286,15,10,metal,2);box(54,294,42,58,metal,4);box(59,299,32,46,'#234252',2)
        for(let i=0;i<4;i++)line(63,309+i*9,87,309+i*9,'#8babb5',2)
        label('＋',75,286,12,light)
        label('铭牌 · '+e.label,119,292,14,dim,'left',205,true)
        label(e.charge+' 格电',119,321,24,light,'left',125,true)
        label(e.kg+' 公斤',262,321,22,light,'center',110,true)
        line(119,338,314,338,metal,1)
        label('铭牌额定值 · 电量与重量分开核对',180,361,12,dim)
    } else if(e.kind==='plate') {
        box(69,287,222,60,'#897c61',5);box(74,291,212,51,paper,3)
        for(const px of [82,278]){ring(px,298,2.5,'#615d50',1);line(px-1,297,px+1,299,'#615d50',1)}
        label(e.code,180,318,32,'#26383a','center',140,true)
        for(let i=0;i<e.notches;i++)line(154+i*20,342,154+i*20,349,'#26383a',3)
        label('正面原样 · 按证词指定方向读号',180,365,12,dim)
    } else if(e.kind==='voyage') {
        const xs=[66,180,294]
        line(66,312,294,312,metal,2)
        for(let i=0;i<2;i++)poly([112+i*114,308,120+i*114,312,112+i*114,316],light)
        e.stops.forEach((s,i)=>{box(xs[i]-29,286,58,39,'#224352',5);label(String(i+1),xs[i],305,20,light,'center',36,true);label(s,xs[i],343,14,light,'center',94,true)})
        label('所查航线的靠岸顺序',180,365,12,dim)
    } else if(e.kind==='send'||e.kind==='depart') {
        const send=e.kind==='send',items=send?[[e.ready,'天线架好'],[e.start,'开始发送'],[e.end,'发送完成']]:[[e.start,'救援艇离岸'],[e.end,'通过浅滩']]
        const xs=send?[69,180,291]:[87,273]
        line(xs[0],319,xs[xs.length-1],319,metal,2)
        items.forEach(([time,caption],i)=>{line(xs[i],313,xs[i],325,light,2);label('['+time+']',xs[i],298,17,light,'center',96,true);label(caption,xs[i],341,13,dim,'center',104)})
        label('时刻记录 · 等距排版，不代表间隔',180,365,12,dim)
    } else label('旧卷物证 · 以上方原文为准',180,322,15,dim)
}

function showRescueLab(q) {
    const lab=S.lab,choice=lab.choice,trial=q[9]?.find(t=>t.choice===choice)
    heading(rescueEvidence()+' · 卷宗 '+(S.i+1),74)
    label(q[0],180,109,17,ink,'center',318,true)
    S.order[S.i].forEach((id,pos)=>btn(q[4][id],139,()=>{lab.inspected=evidenceMask()|(1<<id);lab.choice=id;lab.way=0},18+110*pos,104,id===choice))
    label(evidenceStatus()+' · 对照下方三线证词',180,195,13,accent)
    // 保留完整原文及同一位置，读屏/小屏/旧测试均可沿文字完成推理。
    const note=trial?'假设：'+trial.scene:'逐项查阅，再与三条证词核对。'
    wrap(note,310,14).slice(0,3).forEach((s,i)=>label(s,24,212+i*20,14,ink,'left',310,true))
    const routes=S.i===0?S.order[S.i].map(id=>({label:q[4][id],selected:id===choice,
        minutes:evidenceMask()&(1<<id)?rescueExhibit(0,q[4][id],q[9]?.find(t=>t.choice===id)?.scene||'').minutes:null})):[]
    paintRescueExhibit(trial?rescueExhibit(S.i,q[4][choice],trial.scene):null,routes)
    q.slice(1,4).forEach((text,i)=>{
        const y=381+i*53,m=lineMeta[i]
        box(18,y,324,49,'#1a3146',5);box(18,y+3,3,43,m[2],1)
        label(m[0],29,y+10,11,m[2],'left',53,true);channelTrace(i,261,y+10,65,3,0)
        wrap(text,300,14).slice(0,2).forEach((s,j)=>label(s,29,y+25+j*17,14,ink,'left',300))
    })
    label('三条证词均可信 · 查验不扣信号',180,547,13,dim)
    btn('返回作答',562,()=>{lab.open=false},18,324,true)
}

function showLab(q) {
    if(S.rescue)return showRescueLab(q)
    const lab = S.lab, choice = lab.choice, selected = choice >= 0
    const possible = q[9] ? q[9].filter(t => t.choice === choice) : []
    const trial = possible[lab.way]
    heading((S.rescue?rescueEvidence():'推演台') + ' · 卷宗 ' + (S.i+1), 74)
    label(q[0], 180, 109, 17, ink, 'center', 318, true)
    S.order[S.i].forEach((id, pos) => {
        btn(q[4][id], 139, () => {if(S.rescue)lab.inspected=evidenceMask()|(1<<id);lab.choice = id; lab.way = 0}, 18+110*pos, 104, id === choice)
    })
    if(S.rescue)label(evidenceStatus()+' · 点上方项目查细节',180,195,13,accent)
    const note = !selected ? (S.rescue?'逐项查阅，再与三条证词核对。':'选一个假设，看看三条线怎么说。') :
        trial ? '假设：' + trial.scene : S.city ? '假设：' + q[4][choice] :
        '试算：' + checks[S.train ? 1 : 0][S.i](q[4][choice], choice)
    const wide = possible.length < 2, w = wide ? 310 : 200
    wrap(note, w, 14).slice(0,3).forEach((s,i) => label(s,24,212+i*20,14,ink,'left',w,true))
    if (!wide) btn('换排法 ' + (lab.way+1) + '/2', 209, () => {lab.way = 1-lab.way}, 235,107,false,50)
    q.slice(1,4).forEach((line,i) => {
        const y = 276 + i*72, m = lineMeta[i]
        recordSlip(i,y)
        label(m[0] + (!trial || !S.city ? '' : trial.matches[i] ? ' · 符合' : ' · 冲突'),
            32,y+15,13,S.city && trial && !trial.matches[i] ? '#ffb29c' : m[2],'left',276,true)
        wrap(line,296,14).slice(0,2).forEach((s,j) => label(s,32,y+35+18*j,14,ink,'left',296))
    })
    label(S.city ? q[8] || '用已确认的线索逐句核对' : '逐句对照，留意时间与前后矛盾',180,511,14,accent)
    label(S.city ? '每轮仅一句假话 · 换排法和试算不扣信号' : '对照证词再作答 · 试算不扣信号',180,540,13,dim)
    btn('返回作答',562,() => {lab.open=false},18,324,true)
}

function showDossiers() {
    const i = clamp(S.dossier, 0, S.i - 1)
    const q = activeCases()[i]
    const proof = S.city && q[9] && q[9].find(t => t.matches.filter(Boolean).length === 2)
    heading('已解卷宗 · ' + (i + 1) + ' / ' + S.i, 92)
    label(q[0], 180, 133, 18, ink, 'center', 322, true)
    if (q[8]) label(q[8], 180, 164, 13, accent)
    q.slice(1, 4).forEach((line, n) => {
        const y = 193 + 76 * n, m = lineMeta[n]
        recordSlip(n,y)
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
    let q = activeCases()[S.i];
    if((S.city||S.rescue)&&S.seen!==7)return toast("先接通三线，核对全部证词")
    let j = S.order && S.order[S.i] ? S.order[S.i][d] : d; // 显示位映射回原始下标判分
    if ((S.rejected || []).includes(j)) return
    log('档案 ' + (S.i + 1) + ' · ' + q[0] + ' ' + q[4][j] + ' / ' + q[1] + ' ' + q[2] + ' ' + q[3])
    if (j !== q[5]) {
        S.rejected = [...(S.rejected || []), j]
        // 答错逐级放提示：第一次弱提示，第二次起强提示
        if (S.hintLv < 1) { S.hintLv = 1; S.hint = weakHint(q) }
        else { S.hintLv = 2; S.hint = '强信号：' + q[6] }
        fxSfx('bad'); fxBuzz(); vFx('badfx') // 误判轻震
        if (!--S.hp) endGame('信号中断', '最后一条消息停在半句：“别去——”\n你留下的线索：' + q[6] + '\n三条时间线，一条接一条暗了下去。');
        return
    }
    if(S.rescue || S.city || (S.edition===1 && q[9]))toast("已确认 · "+q[4][j])
    else if (S.train) toast(['站牌上浮出旧字：白桥', '检票机“嘀”地亮了', '第四站的门，在黑暗里打开', '箱底躺着一只录音笔', '广播在空站台里回响', '蓝线传来最后的声音'][S.i]);
    else toast(['“拾光”的招牌重新亮起', '监控时间校准，事故尚未发生', '门后的合影里，多出一个人', '信封里是你自己的笔迹', '灰线撤回了第一条消息', '投递成功，时间开始对齐'][S.i]);
    fxSfx('good')
    vFx('goodfx'); vFx('flip') // 信号增强波 + 新证词卡翻入
    vBurst(52 + S.i * 51.2, 100, lineMeta[S.k][2], 18)
    if (!S.rescue && !S.city && !S.train && S.i === 4) log('揭晓：灰线不是敌人——它是已经循环过很多次的你。每次循环它都想改一个细节，每次都让事情更糟；它撒谎，是怕你重蹈它的覆辙。')
    if (S.train && S.i === 5) log('揭晓：蓝线从来不是人，是站台广播设备把你的声音存了二十年，一遍遍替你求救。')
    S.i++;
    delete S.rejected
    delete S.lab
    S.seen = 1;
    S.k = 0;
    S.hint = '';
    S.hintLv = 0;
    if (S.i === 6) vFx('finale')
    if (S.i === 6 && !S.rescue && !S.city && !S.train) log('你回到了合影里，身旁却空了一把椅子。灰线的位置，空了。')
}

function play() {
    if (S.branchPick)return branchPicker()
    if (Number.isInteger(S.dossier) && S.i > 0) return showDossiers()
    if (!S.order) S.order = makeOrder() // 旧存档兼容
    if (S.hintLv === undefined) S.hintLv = S.hint ? 2 : 0
    if (S.lab?.open && S.i < 6) return showLab(activeCases()[S.i])
    const badP = vAnim('badfx', 520),
        shake = !vQuiet() && badP < 1 ? Math.sin(badP * 46) * (1 - badP) * 5 : 0
    c.save()
    if (shake) c.translate(shake, Math.sin(badP * 38) * (1 - badP) * 2)
    if (S.i === 6) { // —— 卷末：双结局画面 + 叙事收束（选项坐标不变）——
        illustration();
        endScene()
        if(S.rescue){
            heading('救援艇驶进了夜色')
            const last=S.rescue[5],departure=last[4][last[5]]
            paragraph(departure+'，救援艇载着所有人离岸。\n守灯人取出备用电芯：只够留下一件东西。',342)
            choices([
                ['点亮航标 · 给后来者引路',()=>endGame('海上的路标','备用电芯留在浮标。下一艘船循着光穿过浅滩，你们留下的求救录音随旧电台沉入水中。\n六份卷宗记住了这条路。')],
                ['保存录音 · 留下这次救援',()=>endGame('被听见的守灯人','备用电芯接到录音机。守灯人讲述了停电那晚的每一个名字。你们画下航线，让下一队人带着地图回来。')]
            ],432)
        }else if(S.city){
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
        c.restore()
        return
    }
    let q = activeCases()[S.i],
        maxHp = S.city||S.train ? 3 : 4,
        goodP = vMotion(vAnim('goodfx', 900))
    receiver(maxHp,goodP)
    dispatch(q)
    board(q)
    label(q[0], 18, 356, 18, ink, 'left', 224, true)
    btn(S.seen === 7 ? (S.rescue?'查'+rescueEvidence():'推演台') : '接下一线', 336, () => openLab(q), 249, 93, S.seen === 7, 40)
    const hintP = vAnim('hintfx', 700)
    // 旧旁路档可能购买了主卷提示。按已获得的等级显示新题提示，不重扣信号或改写记录。
    const rawHint = S.hint && !S.city && S.edition === 1 && (S.i === 2 || S.i === 3)
        ? (S.hintLv === 1 ? weakHint(q) : '强信号：' + q[6]) : S.hint
    // 冻结题面和旧存档保留原文，只让救援提示指向当前实际入口。
    const hint = S.rescue && rawHint ? rawHint.replace(/推演台/g,'「查'+rescueEvidence()+'」') : rawHint
    if (hint && hintP < 1) box(28, 381, 304, 26, 'rgba(128,214,255,' + (.16 * (vQuiet() ? .5 : 1 - hintP)) + ')', 12)
    const guide = S.rescue ? (S.seen===7?evidenceStatus()+' · 点「查'+rescueEvidence()+'」免费核对':'先接通三线，再决定救援行动') : S.city ? (S.seen===7 ? '仅一句假话 · 选出符合其余两句的答案' : '每轮恰有一句假话 · 先接通三线') :
        q===alternateChapters[2] ? (S.seen===7 ? '点推演台，查三张底片的时间和框色' : '接通三线后，去推演台查底片细节') :
        S.seen===7 ? '可直接作答，也可免费试算' : '切换三线核对证词 · 误判扣 1 格信号'
    label(hint || guide,180,395,13.5,hint?'#ffe9b0':S.hp<=1?'#ffab98':dim)
    S.order[S.i].forEach((orig, d) => {
        const y = 415 + d * 55
        if ((S.rejected || []).includes(orig)) {
            box(18, y, 324, 46, '#162840', 11)
            label(q[4][orig] + ' · 已排除', 180, y + 23, 15, dim)
        } else {
            btn(q[4][orig], y, () => reply(d))
            const locked=(S.city||S.rescue) && S.seen!==7
            if(locked) {
                box(18,y,324,46,'rgba(8,20,37,.32)',12)
                ring(44,y+20,5,dim,2)
                box(36,y+20,16,11,dim,3)
            } else {
                ring(44,y+23,11,'#527096',1)
                label('ABC'[d],44,y+23,13,dim,'center',20,true)
            }
        }
    })
    btn(S.hintLv === 0 ? '弱信号 · 免费' : S.hintLv === 1 ? (S.hp<=1?'信号不足 · 无法强化':'强信号 · 消耗 1 信号') : '强信号已传到',
        578, () => giveHint(q), 18, S.i ? 198 : 324, false, 40)
    if (S.i) btn('已解卷宗', 578, () => { S.dossier = S.i - 1 }, 224, 118, false, 40)
    c.restore()
}

// 浏览器文字操作只订阅正在绘制的公开文本；不枚举试题或预取物证。
// 标识仅区分当前层，查阅同层物件时保持焦点；返回时恢复原入口。
function keyboardScreen() {
    if(S.branchPick)return 'branches'
    if(Number.isInteger(S.dossier) && S.i>0)return 'dossier:'+clamp(S.dossier,0,S.i-1)
    if(S.lab?.open && S.i<6)return 'evidence:'+S.i
    return S.i===6?'last-choice':'case:'+S.i
}
function keyboardHeading() {
    if(S.branchPick)return '旁路录音'
    if(Number.isInteger(S.dossier) && S.i>0)return '已解卷宗'
    if(S.lab?.open && S.i<6)return (S.rescue?rescueEvidence():'推演台')+' · 卷宗 '+(S.i+1)
    return title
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
