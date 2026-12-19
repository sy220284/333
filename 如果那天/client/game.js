const title = "如果那天"
const accent = '#ffb986',
    intro = '一张车票，两种人生。\n今夜，把日记递给另一个你。',
    help = '第三至第五站可打开旧物来信：每局旧物不同，修复花2至3积蓄，或转让得2至3。第八站起，修好的旧物可共用（自由−2、亲密+3，往后实际用到旧物的选择可再得亲密）或转让得6至8积蓄，来信写明本局价钱。旧物跟着人物换页；不处理也能写完人生。\n日记体双线人生：每道岔路你做一次选择，另一个你会走相反方向，两条人生在左右两页同时展开。点任一页可翻读因果边注，点「逐站图册」对照两人每一站留下的实物与文字：只展示已发生的后果，未写的旧事留一个站点。\n三项数值是积蓄、亲密和自由，左右对照着涨落。按钮右侧是两页净变化（蓄、亲、自）。积蓄不够用自由补，结算后亲密不足 2 再扣 1 自由。在第六站和第十站，可以交换两条人生——把日记递给另一个你。\n第四或第七站可寄一次信物，选路时花 2 自由。第十站拆开回信可换题，也可合上。寄信人选第一项、收信人选第二项就是两人赴约；最后两页亲密都达 10，便能共写结局。结局由各自最深的牵挂决定，记录里保留两个人的日记。通关后点「再来一局」，可回到第六或第十站，重选要不要交换。'
// —— 双线日记文案：每站题面（日记体）+ 选项 + 选项后果短文 ——
const years = [
    [17, '十七岁。校报只剩最后一版，编辑在等我。', '把我的小说登上去', '替同桌登寻人启事', [0, 0, 3],
        [0, 3, 0]
    ],
    [18, '十八岁。录取通知书到了，海在很远的地方。', '收拾行李，去海边读书', '留下，陪奶奶过日子', [-2, 0, 4],
        [1, 4, -1]
    ],
    [22, '二十二岁。毕业那天下雨，伞只有一把。', '挤上末班招聘车', '和朋友合租工作室', [5, -1, -2],
        [-2, 2, 4]
    ],
    [25, '二十五岁。妈妈说家里一切都好，语气却不对。', '连夜买票回家看看', '接下外派的名额', [-1, 4, 0],
        [6, -3, 1]
    ],
    [28, '二十八岁。喜欢的人想开一家小店，眼睛发亮。', '拿出积蓄，和她合伙', '保留自己的计划', [-4, 5, 1],
        [3, -1, 2]
    ],
    [32, '三十二岁。有人要买断我的故事，出价不低。', '签约，换一套小房子', '坚持署自己的名', [7, 1, -4],
        [-1, 0, 5]
    ],
    [36, '三十六岁。旧同学约我回母校，照片里都年轻。', '请假，赴这场约', '赶完手上的工作', [-2, 4, 1],
        [5, -2, -1]
    ],
    [41, '四十一岁。老宅的屋顶漏了一整夜，滴答不停。', '修好老宅的屋顶', '卖掉老宅，去旅行', [-3, 5, 0],
        [2, -3, 4]
    ],
    [47, '四十七岁。忽然有整整一年的空闲，静得发慌。', '重新开始写那本书', '陪父亲整理老照片', [-2, 0, 6],
        [0, 5, -1]
    ],
    [52, '五十二岁。年轻人敲门，想跟我学手艺。', '收下第一个学生', '把手艺做成品牌', [0, 4, 1],
        [6, -1, -2]
    ],
    [58, '五十八岁。收到一张没有署名的明信片。', '沿着邮戳寻找寄信人', '在门口挂上旧信箱', [-2, 1, 5],
        [1, 3, 0]
    ],
    [66, '六十六岁。退休第一天，晨光照进屋子。', '办一场街坊家宴', '独自搭船出海', [-2, 6, 0],
        [-1, 0, 6]
    ]
]
const cons = [
    ['小说印出来那天，我把校报叠好，藏进课本。', '同桌哭着说谢谢。那一版校报，我留了很久。'],
    ['海风把课本吹得哗哗响，世界忽然很大。', '奶奶把通知书压在枕头下，说替我看着。'],
    ['车窗外雨越下越大，我攥紧了简历。', '工作室的第一张桌子，是我们抬上六楼的。'],
    ['推开家门，妈妈愣了半天，锅里炖着汤。', '异乡的夜里，我把汇款单贴在墙上。'],
    ['小店开张那天，她把钥匙分了我一把。', '计划表贴满墙，只是晚饭总是一个人吃。'],
    ['新房的钥匙很亮，书上却没有我的名字。', '署名印在扉页上，小得像一粒种子。'],
    ['操场还是老样子，只是我们都添了白发。', '项目交付了，群里的照片我看了三遍。'],
    ['屋顶修好那晚，全家人睡了个安稳觉。', '卖房的钱换成车票，山海都在窗外。'],
    ['书稿越写越厚，像把前半生又走了一遍。', '老照片里，父亲年轻得让我陌生。'],
    ['学生第一次独立完成作品，眼睛比我还亮。', '品牌做大了，订单排到明年春天。'],
    ['邮戳指向一座小城，我决定去看看。', '旧信箱挂上墙，路过的人总要多看一眼。'],
    ['长桌摆满院子，街坊的笑声惊飞了麻雀。', '船离岸时，我对着岸上挥了挥手。']
]
const island = [
    [16, '十六岁。台风过后，海滩上漂来一只信箱。', '交给邮局', '留在灯塔里', [1, 3, 0],
        [0, 0, 4]
    ],
    [18, '十八岁。最后一班渡轮马上开了，汽笛在催。', '报考航海学院', '留在岛上修船', [-3, 0, 5],
        [4, 2, -1]
    ],
    [21, '二十一岁。失联的父亲寄来一张海图。', '按图出海找船', '卖给博物馆', [-3, 2, 4],
        [6, -1, 0]
    ],
    [24, '二十四岁。潮水把归航的路冲断了。', '开船接人回家', '抢救修船铺', [-2, 5, 0],
        [5, -1, 0]
    ],
    [27, '二十七岁。老水手说，想看最后一次日出。', '陪他登塔看日出', '替他出海一趟', [-1, 4, 0],
        [3, 0, 2]
    ],
    [30, '三十岁。有人出高价收购我的旧船。', '卖了还债', '改造成海上书屋', [7, 0, -3],
        [-3, 2, 4]
    ],
    [33, '三十三岁。孩子问我，鲸鱼长什么样。', '带他出海追鲸', '为他刻一只木鲸', [-3, 2, 4],
        [1, 4, 0]
    ],
    [38, '三十八岁。灯塔要换成无人值守了。', '接下守塔人的钥匙', '给小岛铺设电缆', [-1, 4, 2],
        [6, 0, -2]
    ],
    [43, '四十三岁。我收到了第一封读者来信。', '回信，约他来岛上', '出版航海日记', [-1, 4, 1],
        [4, -1, 3]
    ],
    [49, '四十九岁。台风又来，港口只剩一艘船。', '把船捐给救援队', '开船寻找失联的人', [-2, 5, 0],
        [-3, 1, 5]
    ],
    [57, '五十七岁。远洋公司要我重回甲板。', '最后一次远航', '教孩子辨星座', [6, -3, 3],
        [0, 5, 2]
    ],
    [70, '七十岁。清晨，船笛声从雾里传来。', '把故事留在岛上', '带着信箱再出发', [1, 5, 0],
        [-2, 1, 5]
    ]
]
const islandCons = [
    ['邮局的人说，这只信箱在海上漂了十年。', '信箱摆在灯塔窗边，夜里像在等信。'],
    ['录取信寄到岛上那天，灯塔亮了一整夜。', '修船铺的招牌，是我亲手钉上去的。'],
    ['海图上的红圈，像父亲留的一句话。', '博物馆的展柜里，海图旁写着我的名字。'],
    ['船靠岸时，岸上的人哭成一片。', '铺子保住了，工具一件没少。'],
    ['日出升起时，老水手笑着闭上了眼。', '替他跑完这一趟，海图上多了条新线。'],
    ['债还清了，只是路过码头总要多看一眼。', '海上书屋开张，孩子们排队上船。'],
    ['鲸群跃出水面，孩子喊得嗓子都哑了。', '木鲸刻好了，尾巴上有一道海浪纹。'],
    ['钥匙沉甸甸的，灯塔从此归我守。', '电缆通到岛上那晚，家家亮起了灯。'],
    ['读者真的来了，带了一本翻烂的日记。', '日记出版了，扉页印着灯塔的剪影。'],
    ['救援队的船笛，在雾里响了三声。', '找到失联的人时，天边正亮起来。'],
    ['甲板上的风，还是年轻时的味道。', '孩子们认全了星座，夜里不再怕黑。'],
    ['故事讲完了，灯塔的灯还亮着。', '信箱陪我上了船，下一站是远方。']
]
const swapLines = ['今夜，我们交换日记。', '你替我走一段，我替你守一程。', '醒来时，枕边是另一个人的字迹。']
const endingNotes = {
    '旧信无人收': '日记最后一页：信都写好了，只是再没人来取。风把窗帘吹起来，像谁叹了口气。',
    '岁月正好': '日记最后一页：钱够花，人还在，路还长。这样的日子，值得慢慢过。',
    '身无长物的诗人': '日记最后一页：口袋空空，心里却装着山海。诗写在车票背面，也算发表了。',
    '守住一方屋檐': '日记最后一页：屋檐下灯火可亲，雨再大也有地方躲。这就是我选的人生。',
    '灯火可亲': '日记最后一页：身边的人都在，饭菜还热着。平凡的日子，原来最难得。',
    '浪迹天涯': '日记最后一页：地图上画满了线，每一站都有故事。下一站，还没想好。',
    '最后的船东': '守塔日记最后一页：船队归港，账本合上。海上的风，替我记着这一生。',
    '有人为你留灯': '守塔日记最后一页：无论多晚归港，总有一盏灯亮着。那是我守了一辈子的光。',
    '向鲸群出发': '守塔日记最后一页：鲸群在远处换气，水柱冲天。我扬起帆，跟了上去。'
}
const statNames = ['积蓄', '亲密', '自由'],
    statCol = ['#e8b64c', '#ff9db0', '#7ad9c9']
// 动画用 fx + 本地临时量（不改规则状态结构）
let prevA = null,
    prevB = null,
    lastChoice = -1,
    swapFrom = null,
    swapBurst = false,
    booted = false

function fresh() {
    return {
        // 只保留上次通关的分岔点，不把收藏、旧结局或后续选择卷回去。
        replay: S?.end ? S.stops : S?.replay,
        i: 0,
        a: [5, 5, 5],
        b: [5, 5, 5],
        swap: 0,
        storySeed: rnd(1000000),
        promiseVersion: 2
    }
}

function art() {
    dot(238, 115, 34, accent);
    for (let i = 0; i < 18; i++) {
        let x = 17 + i * 18,
            h = 22 + i * 27 % 58;
        box(x, 186 - h, 17, h, i % 2 ? '#484864' : '#343850');
        for (let j = 0; j < h - 10; j += 13) box(x + 5, 182 - h + j, 4, 5, accent)
    }
    for (let f of [-1, 1]) {
        let x = 180 + f * (38 + S.i * 5);
        poly([163, 241, 197, 241, x + 5, 181, x - 5, 181], f === 1 ? '#77728c' : '#b07768');
        dot(x, 173 + Math.sin(T * 3) * 2, 6, ink);
        line(x, 180, x, 194, ink, 5)
    }
}

function ending(a) {
    if (a[1] <= 1) return '旧信无人收';
    if (Math.min(...a) >= 10) return '岁月正好';
    if (a[0] === 0 && a[2] > 10) return '身无长物的诗人';
    return ['守住一方屋檐', '灯火可亲', '浪迹天涯'][a.indexOf(Math.max(...a))]
}

function markStop() {
    if (S.i !== 5 && S.i !== 9) return
    S.stops = S.stops || {}
    S.stops[S.i] = {
        i: S.i, island: !!S.island, swap: S.swap, storySeed:S.storySeed||0,
        promiseVersion: S.promiseVersion||1,
        letter: S.letter ? {...S.letter} : null, promise: S.promise ? {...S.promise} : null,
        a: S.a.slice(), b: S.b.slice(), path: S.path.slice(), history: S.history.slice()
    }
}

function rewrite(i) {
    const saved = S.replay[i]
    // 回到交换前。第六站重写后，不再保留原路线的第十站。
    S.stops = i === 9 ? {...S.replay} : {5: saved}
    Object.assign(S, saved, {
        active: true, a: saved.a.slice(), b: saved.b.slice(),
        promiseVersion: saved.promiseVersion||1,
        letter: saved.letter ? {...saved.letter} : null, promise: saved.promise ? {...saved.promise} : null,
        path: saved.path.slice(), history: saved.history.slice()
    })
    clearPage()
    toast('回到第' + (i + 1) + '站 · 这次要交换吗？')
}

function clearPage() {
    lastChoice = -1
    prevA = prevB = swapFrom = null
    setFx('choice')
}

function extras() {
    const startIsland = () => {
        S.island = true
        S.active = true
        clearPage()
    }
    const stops = [5, 9].filter(i => S.replay?.[i])
    if (!stops.length) return btn('另一段人生  ·  守塔人的日记', 538, startIsland)
    row([['守塔人日记', startIsland], ...stops.map(i => [
        i === 5 ? '改写第六站' : '改写第十站', () => rewrite(i)
    ])], 538)
}
// 每个回响读取自己那条人生的经历，两页可以面对不同的事件。
const echoes=[
{
3:[0,['出版社催我改掉小说里母亲的结局。','陪妈妈重走那段路','照编辑说的改',[-1,4,1],[5,-1,-2]],['同桌终于找到失散的父亲，要我一同去。','替他拍下重逢','留下赶招聘会',[-2,5,1],[5,-1,0]]],
6:[1,['海边的校舍要拆，学弟来求一篇文章。','公开写信留住它','接下新校区项目',[-2,2,4],[6,0,-2]],['奶奶快记不得人了，却记得我爱吃什么。','回家学她的手艺','请人录下她的菜谱',[-1,5,0],[-2,2,4]]],
8:[2,['公司要调走我的老搭档。','辞职和他办报','接下他的位置',[-3,3,4],[7,-3,0]],['工作室的墙里掉出一幅没画完的画。','办一场迟到的展览','找回当年的合伙人',[-2,1,6],[1,5,0]]],
10:[4,['小店被选中拍纪录片，镜头该对准谁？','拍下她的双手','借机开分店',[-1,4,3],[6,-1,-2]],['她把一封没寄出的信退给我。','见面说清心事','写成最后一本小说',[-1,5,0],[2,0,5]]],
11:[7,['修好的院子要拆迁，签字的人是我。','留下院子办夜校','卖掉后搬去海边',[-3,6,1],[6,-2,4]],['旅途中认识的老友寄来两张车票。','回去找他','把票送给学生',[-2,4,4],[0,5,0]]]
},{
3:[0,['邮局找到了信主，她却说从未寄过。','替她找笔迹的主人','把信编进岛报',[-1,4,1],[3,0,4]],['灯塔的信箱突然多出一封未来的信。','依约去码头','让修船匠拆开暗格',[-2,1,5],[3,4,-1]]],
6:[2,['父亲的船下聚起一群幼鲸。','划出保护区','出航带人观鲸',[-3,3,5],[6,-1,1]],['博物馆请我修复父亲的海图。','归还给岛民','跟船绘制新版图',[-1,5,1],[4,-1,4]]],
8:[5,['旧船的新主人找到一只上锁的木盒。','花钱赎回','让他在海上打开',[-4,6,0],[1,0,4]],['海上书屋挤满了没处上课的孩子。','开一间学校','招募远航教师',[-3,6,0],[2,2,3]]],
10:[7,['灯塔的灯芯只够亮最后一夜。','迎接最后一艘船','交给下一任守塔人',[-2,5,3],[0,4,1]],['海底电缆传来父亲年轻时的声音。','沿线寻找出处','把录音卖给电台',[-2,3,5],[7,-2,0]]],
11:[9,['救援队把当年捐出的船还给我。','留作救援学校','掌舵去看白鲸',[-1,6,0],[-2,2,5]],['被救的人在远方为我点亮一座灯塔。','循光去见他','将灯塔画进海图',[-2,5,4],[3,0,5]]]
}]
// 两条人生的同一站必选相反方向。用信物源头的选择认人，不用屏幕左右，交换后信也能送对。
const keepsakes = [
    {
        0: [['校报小说','小说背面多了一行字：还写吗？','捐出稿酬重办校报','给校报写下一篇'],
            ['寻人启事','那则启事下面，多了一个地址。','出钱办寻人专栏','替专栏走访旧址']],
        1: [['校徽','校徽上的校名，快被磨平了。','在旧址租间教室','回去教孩子写作'],
            ['菜谱','菜谱最后一页，留着一道空白。','把厨房改成饭堂','给街坊做那道菜']]
    },
    {
        0: [['旧信封','台风来了，信封上是失联船的呼号。','捐船给邮路救援队','循着呼号出海'],
            ['暗格钥匙','暗格里留着一处避风港的坐标。','捐船设避风救援站','循坐标出海寻人']],
        2: [['海图','台风逼近，父亲的图上有条小路。','捐船开辟救援航线','按海图出海寻人'],
            ['展签','展签背面，写着遇险水手的名字。','捐船给水手救援队','连夜出海找他']]
    }
]
function envelope() {
    const branch = echoes[+!!S.island][S.i]
    if (S.letter || ![3,6].includes(S.i) || S.path?.[branch[0]] == null) return
    return {source: branch[0], choice: S.path[branch[0]]}
}
function gift(letter) {
    return keepsakes[+!!S.island][letter.source][letter.choice]
}
function reply(path, age) {
    const [item, scene, give, accept] = gift(S.letter)
    const sender = path[S.letter.source] === S.letter.choice
    const q = sender
        ? [age, scene, give, S.island ? '收回信物另寻失联者' : '卖断这段故事', [-3,6,1], [7,-2,2]]
        : [age, scene, S.island ? '捐船后封存旧事' : '放弃邀约安心工作', accept, [4,-1,0], [0,4,5]]
    q.memory = (sender ? '寄信人' : '收信人') + ' · ' + item + (sender ? ' · 第一项赴约' : ' · 第二项赴约')
    q.sender = sender
    return q
}
// 信物改变了第十站的题面。按各页原本的身份回读，缺失的旧选择不能反推成另一项。
function oppositePath() {
    return (S.path || []).map(k => k == null ? null : 1-k)
}
function choiceAt(path,i) {
    const used=promiseReceipt(path,i)
    if(used)return used.action
    const base = (S.island ? island : years)[i]
    if (i === 9 && S.letter?.open) {
        if (path[S.letter.source] == null) return '回信的字迹已淡去'
        return reply(path,base[0])[2+path[i]]
    }
    return base[2+path[i]]
}
function drawLetter() {
    const draft = envelope()
    if (draft) {
        btn((S.post ? '已夹入日记 · 撤回' : '寄给另一页 · 寄出') + gift(draft)[0], 510, () => {
            if (!S.post && S.a[2] < 2) return toast('寄信需要 2 自由')
            S.post = !S.post
        })
        label('选路时扣 2 自由 · 一生一次 · 第十站拆回信', 180, 578, 13, accent)
        return true
    }
    if (!S.letter || S.i === 9) return false
    const item = gift(S.letter)[0]
    label('寄出的' + item + (S.i < 9 ? ' · 第十站有回信' : !S.letter.open ? ' · 回信已收起' : S.letter.joined ? ' · 已赴约' : ' · 错过了约定'),
        180, 582, 13, accent)
    return false
}
function fork(path=S.path||[]){
 const base=(S.island?island:years)[S.i],branch=echoes[+!!S.island][S.i]
 if(S.i===9&&S.letter?.open)return reply(path,base[0])
 if(!branch||path[branch[0]]==null)return base.slice()
 const idx=path[branch[0]],prior=(S.island?island:years)[branch[0]]
 const q=[base[0],...branch[1+idx]]
 q.memory=prior[0]+'岁那年，'+choiceAt(path,branch[0])
 return promiseAction(q,path,idx)
}
function destiny(a,p){
 if(S.letter?.joined && Math.min(S.a[1],S.b[1]) >= 10) {
    const [item,,give,accept] = gift(S.letter)
    return [S.island ? '海峡两封信' : '合订的日记', '那封夹着'+item+'的信穿过了两页人生。一个人'+give+'，另一个人'+accept+'。我们终于在同一页签了名。']
 }
 const routes=S.island?[
 ['鲸群守望者',[2,6,11],'001','当年跟船的孩子认出了第一头白鲸。它的尾鳍上有父亲海图里那道缺口。'],
 ['海上的学校',[5,8,11],'100','孩子们用旧帆做了第一张幕布。毕业那天，他们替你把最后一课讲完了。'],
 ['两座灯塔',[0,7,10],'100','你用最后一夜的灯光，等到了另一座塔的回应。'],
 ['父亲的航线',[2,7,10],'110','电缆尽头是一张泛黄的航海日志。父亲最后记下的，是你回家的路。']
 ]:[
 ['校报最后一版',[0,3,6],'000','母亲在旧校报的空白处写下了她的结尾。你把两份手稿并排印在最后一版。'],
 ['一张全家福',[0,3,10],'100','那天你替同桌拍下的重逢，成了后来一家人每年都照一张照片的理由。'],
 ['屋檐下的夜校',[2,7,11],'100','老合伙人搬来画架，院里第一堂课从画那片旧瓦开始。'],
 ['无名畅销书',[0,5,10],'001','书里没有你的名字。签售那天，却有人凭第一句话认出了你。']]
 for(const [name,keys,bits,story] of routes)if(keys.map(i=>p[i]??'-').join('')===bits)return [name,story]
 const name=S.island?['最后的船东','有人为你留灯','向鲸群出发'][a.indexOf(Math.max(...a))]:ending(a)
 return [name,endingNotes[name]]
}

// —— 双人生实物日记：只投影已落笔的事实，不重放随机，不写存档。 ——
const diaryMotifs = [
    [['news','news'],['case','recipe'],['case','work'],['home','letter'],['key','plan'],['key','book'],['photo','work'],['roof','case'],['book','photo'],['school','work'],['map','letter'],['table','boat']],
    [['letter','letter'],['map','work'],['map','map'],['boat','work'],['lamp','map'],['boat','book'],['whale','whale'],['lamp','work'],['letter','book'],['boat','boat'],['boat','stars'],['book','letter']]
]
const diaryEchoMotifs = [
    {3:[['book','book'],['photo','work']],6:[['letter','plan'],['recipe','recipe']],8:[['news','work'],['painting','painting']],10:[['photo','key'],['letter','book']],11:[['school','roof'],['tree','case']]},
    {3:[['letter','news'],['map','letter']],6:[['whale','boat'],['map','map']],8:[['box','photo'],['school','stars']],10:[['lamp','lamp'],['radio','radio']],11:[['school','whale'],['lamp','map']]}
]
function diaryEntry(path,i) {
    const k=path?.[i],book=+!!S.island,base=(book?island:years)[i]
    if(i>=S.i || !base || (k!==0&&k!==1)) return null
    const use=promiseReceipt(path,i),echo=echoes[book][i]
    let action=base[k+2],motif=diaryMotifs[book][i][k],from=null
    if(i===9&&S.letter?.open) {
        if(path[S.letter.source]==null)return {i,age:base[0],action:'回信的字迹已淡去',receipt:'旧档没有留下寄信人的原始选择。',motif:'blank',variant:k,from:null}
        action=reply(path,base[0])[k+2];motif='letter';from=S.letter.source
    } else if(echo&&path[echo[0]]!=null) {
        const prior=path[echo[0]]
        action=echo[1+prior][1+k];motif=diaryEchoMotifs[book][i][prior][k];from=echo[0]
    }
    if(use){action=use.action;motif=book?'boat':'photo'}
    return {i,age:base[0],action,receipt:entryAt(path,i),motif,variant:k,from,oldItemUse:!!use}
}
function diaryFacts(side) {
    const path=side?oppositePath():S.path||[],entries=[]
    for(let i=0;i<Math.min(S.i||0,12);i++){const e=diaryEntry(path,i);if(e)entries.push(e)}
    const owner=S.promise&&path[0]!=null&&path[0]===S.promise.owner
    const item=owner?{name:promiseObject(),stage:S.promise.stage,present:S.promise.stage!=='sold'}:null
    const letter=S.letter&&path[S.letter.source]!=null?{name:gift(S.letter)[0],sender:path[S.letter.source]===S.letter.choice,
        open:!!S.letter.open,settled:S.i>9,joined:S.i>9&&!!S.letter.joined,source:S.letter.source}:null
    return {entries,item,letter}
}
// 卷末插画须同时有已保存结局和这页实际路径；不由标题猜出旧物所有权。
function diaryFinale(side) {
    if(!S.end)return null
    const name=side?(S.end[1].match(/另一页《([^》]+)》/)||[])[1]:S.end[0]
    const path=side?oppositePath():S.path||[],facts=diaryFacts(side)
    const routes=S.island?[
        ['鲸群守望者',[2,6,11],'001','whale'],['海上的学校',[5,8,11],'100','school'],
        ['两座灯塔',[0,7,10],'100','lamp'],['父亲的航线',[2,7,10],'110','map']
    ]:[
        ['校报最后一版',[0,3,6],'000','news'],['一张全家福',[0,3,10],'100','photo'],
        ['屋檐下的夜校',[2,7,11],'100','school'],['无名畅销书',[0,5,10],'001','book']
    ]
    const route=routes.find(([n,keys,bits])=>n===name&&keys.map(i=>path[i]??'-').join('')===bits)
    const joined=['合订的日记','海峡两封信'].includes(name)&&facts.letter?.joined
    return {name:name||'另一页结局未留存',motif:joined?'letter':route?.[3]||'book',
        evidence:joined?[facts.letter.source,9]:route?.[1]||[],joined}
}
// 照片/剪报是所选事件的插画，不当作背包库存；只有旧物标签声称当前所有权。
function diaryObject(motif,x,y,s=1,variant=0,stage='') {
    const capture=accessibleCapture;accessibleCapture=false
    c.save();c.translate(x,y);c.scale(s,s)
    const black='#34434b',blue='#60828d',red='#a1503e',paper='#f6eddb',gold='#b69157'
    const stroke=(pts,col=black,w=1.2)=>{c.beginPath();pts.forEach(([px,py],i)=>i?c.lineTo(px,py):c.moveTo(px,py));c.strokeStyle=col;c.lineWidth=w;c.lineJoin='round';c.stroke()}
    const sheet=(x,y,w,h)=>{box(x+3,y+4,w,h,'rgba(55,38,27,.14)',1);box(x,y,w,h,paper,1)}
    const textLines=(x,y,w,n=4)=>{for(let i=0;i<n;i++)line(x,y+i*5,x+w-(i%3)*5,y+i*5,'#b0a18b',.8)}
    const photo=(x,y,v)=>{sheet(x,y,56,47);box(x+4,y+4,48,31,v?'#6e8993':'#c6997b');poly([x+4,y+35,x+18,y+14,x+34,y+35],v?'#3c5966':'#8e6b58');dot(x+39,y+12,5,'#eddbaf');for(let j=0;j<(v?2:3);j++){dot(x+17+j*10,y+23,3,'#3c4449');line(x+17+j*10,y+27,x+17+j*10,y+33,'#3c4449',4)}}
    const boat=()=>{poly([-43,10,44,10,31,29,-28,27],blue);line(-43,10,44,10,black,2);line(-24,18,30,20,'#e5c99a',2);line(-4,9,-4,-35,black,2);poly([-1,-34,-1,6,29,6],paper);line(-45,36,45,36,'#88a2a5',1);line(-25,41,29,41,'#bac9c4',1)}
    const house=()=>{box(-35,-11,70,43,'#dfc9aa');poly([-43,-11,0,-38,43,-11],red);for(let i=0;i<5;i++)line(-31+i*12,-6,-22+i*10,-16,'#ad7864',1);box(-6,9,14,23,black);for(const xx of [-24,20]){box(xx,-1,12,13,paper);line(xx+6,-1,xx+6,12,gold,1)}}
    if(motif==='camera') {
        ell(0,36,48,5,'rgba(55,38,27,.12)');stroke([[-36,-14],[-47,-30],[-58,-16],[-53,25],[-36,26]],red,3)
        box(-39,-19,78,49,black,6);box(-37,-10,74,34,'#69584b',2);box(-29,-28,25,11,black,2);box(13,-25,15,6,gold,2)
        dot(1,6,23,'#c1ab83');dot(1,6,19,black);dot(1,6,13,'#6f94a1');dot(1,6,8,'#23353b');dot(-3,1,4,'#abc5c9')
        box(-31,-14,12,6,'#d8c4a0',1);for(let i=0;i<5;i++)line(28,-7+i*5,34,-7+i*5,'#998976',1)
        if(stage==='offer'){stroke([[-9,-6],[1,4],[-1,11],[9,19]],paper,1.4);line(32,38,51,18,gold,3);dot(52,17,4,gold)}
        if(stage==='shared'){photo(24,9,variant);box(29,47,24,6,'#d4c4a2')}
    } else if(motif==='boat')boat()
    else if(motif==='news'){
        c.rotate(-.065);sheet(-43,-34,86,75);line(-36,-20,36,-20,black,1.8);label(variant?'寻 人 启 事':'校 报 · 小 说',0,-26,8,black,'center',74,true)
        if(variant){box(-32,-13,24,29,'#baac90');dot(-20,-5,5,black);box(-27,2,14,11,black,3);textLines(1,-10,31,5)}else{line(-33,-12,33,-12,red,2);textLines(-33,-4,29,7);textLines(6,-4,28,7)}
        line(-32,30,31,30,gold,.8);box(-26,-39,29,8,'rgba(192,155,97,.45)',1)
    } else if(motif==='photo'){c.rotate(.08);photo(-37,-24,variant);c.rotate(-.19);photo(-2,-11,1-variant)}
    else if(['book','recipe','plan','map'].includes(motif)){
        c.rotate(-.07);box(-47,-34,94,73,red,3);sheet(-42,-30,42,64);sheet(1,-30,42,64);line(0,-29,0,34,'#cab599',2)
        if(motif==='map'){stroke([[-36,11],[-20,-13],[-8,4],[10,-17],[31,-5]],blue,2);stroke([[-32,-19],[-10,-3],[4,22],[27,14]],gold,1.2);dot(27,14,4,red);line(25,-26,25,-14,black,1);line(20,-20,30,-20,black,1)}
        else if(motif==='plan'){for(let row=0;row<4;row++){box(-35,-20+12*row,4,4,'#8caa9b');line(-27,-18+12*row,-7,-18+12*row,black,.8)}textLines(8,-19,26,8)}
        else {textLines(-35,-20,28,9);textLines(8,-20,26,9);if(motif==='recipe'){ell(24,15,11,8,'#c8b38e');stroke([[15,14],[22,5],[29,14]],red,1.5)}else{box(26,-34,6,25,blue);poly([26,-9,32,-9,29,-14],paper)}}
        line(45,-25,55,30,black,3);line(53,23,55,30,gold,3)
    } else if(motif==='letter'){
        c.rotate(-.06);sheet(-38,-35,64,54);textLines(-30,-25,47,5);box(-45,-2,90,45,'#e1ccaa',2);poly([-45,-2,0,27,45,-2],paper);stroke([[-45,43],[-13,18],[0,27],[14,18],[45,43]],gold,.8);dot(0,20,7,red);line(-3,20,3,20,'#d9b180',1)
        if(stage==='joined'){line(17,35,34,29,blue,1.4);line(13,38,31,35,red,1.4)}
    } else if(['home','roof','school'].includes(motif)){
        house();if(motif==='roof'){for(let j=0;j<5;j++)line(-30+j*15,-10,-20+j*10,-25,'#663c35',1)}
        if(motif==='school'){box(-19,-5,37,19,black);line(-13,1,12,1,paper,1);line(-13,7,5,7,paper,.7);box(-50,32,100,6,'#9d7857')}
    } else if(motif==='key'){
        sheet(-31,-31,63,70);label('留下的钥匙',0,-19,8,black,'center',52);c.rotate(.6);dot(-11,-4,14,gold);dot(-11,-4,7,paper);line(0,-4,36,-4,gold,7);line(22,-4,22,9,gold,5);line(33,-4,33,6,gold,5)
    } else if(motif==='case'){
        box(-40,-22,80,56,'#9c7558',5);stroke([[-14,-22],[-14,-33],[14,-33],[14,-22]],black,3);for(const xx of [-24,24])box(xx-3,-22,6,56,'#654f43');box(-7,-1,14,10,gold,2);sheet(27,9,20,28);line(30,5,36,11,gold,1);label('远方',37,26,7,black)
    } else if(motif==='work'||motif==='painting'){
        box(-47,20,94,7,'#9b7659',2);line(-37,27,-41,44,black,4);line(37,27,41,44,black,4)
        sheet(-24,-29,49,48);if(motif==='painting'){poly([-19,8,0,-18,19,8],blue);box(-19,3,38,10,'#c7ae7a');line(0,-37,0,21,gold,2)}else{textLines(-16,-19,33,6);box(-44,-4,16,21,blue,2);for(let i=0;i<3;i++)line(-41+i*4,-3,-44+i*6,-22,red,2)}
    } else if(motif==='table'){
        ell(0,5,49,24,'#b28462');for(let j=0;j<5;j++){const xx=-33+j*16;dot(xx,4+(j%2)*9,6,paper);dot(xx,4+(j%2)*9,3,'#8b9c76')}line(-33,24,-38,43,black,3);line(33,24,38,43,black,3)
    } else if(motif==='lamp'){
        box(-12,-38,24,11,black);poly([-12,-27,12,-27,22,35,-22,35],paper);box(-11,-27,22,15,gold);line(0,-44,0,-38,black,2);for(let i=0;i<3;i++)line(-16-i*2,-6+i*12,16+i*2,-6+i*12,red,3);poly([-12,-24,-50,-11,-12,-14],'rgba(192,157,80,.3)')
    } else if(motif==='whale'){
        ell(0,0,42,18,blue);poly([32,0,55,-21,48,3,57,15,31,8],blue);dot(-24,-3,2,black);stroke([[-22,9],[-12,12],[1,12]],paper,1);stroke([[-17,-19],[-20,-35],[-29,-39]],blue,2);stroke([[-17,-19],[-12,-36],[-3,-40]],blue,2);line(-48,31,46,31,'#a9bcb9',1)
    } else if(motif==='stars'){
        sheet(-43,-35,86,76);const pts=[[-29,-9],[-8,-21],[10,3],[30,-16],[14,26]];stroke(pts,blue,1);pts.forEach(([x,y])=>{dot(x,y,3,gold);line(x-5,y,x+5,y,gold,.7);line(x,y-5,x,y+5,gold,.7)})
    } else if(motif==='radio'){
        box(-43,-28,86,63,'#946f50',5);box(-34,-17,43,41,black,3);for(let j=0;j<6;j++)line(-30,-11+j*6,4,-11+j*6,'#7e8174',1);dot(25,11,10,gold);dot(25,11,5,black);box(15,-17,24,9,paper,1);line(-29,-28,-9,-49,black,2)
    } else if(motif==='box'){
        box(-42,-18,84,53,'#a58059',2);poly([-42,-18,-29,-35,40,-35,42,-18],'#c5a16e');line(-42,-16,42,-16,black,1);box(-7,-16,14,20,gold,2);dot(0,-8,2,black)
    } else if(motif==='tree'){
        line(0,34,0,-16,'#7a6150',7);line(0,0,-23,-15,'#7a6150',4);ell(-13,-16,25,20,'#739080');ell(18,-21,25,22,'#8ca08b');box(-40,29,70,5,gold,2);line(-33,34,-33,43,black,2);line(23,34,23,43,black,2)
    } else {
        sheet(-37,-35,74,76);textLines(-27,-11,53,6);line(27,-18,40,33,blue,3);label('未落笔',0,-22,10,'#aa9b84','center',61)
    }
    c.restore();accessibleCapture=capture
}
function diaryWrap(text,x,y,w,size=13,color='#57483d',lines=2,leading=17) {
    wrap(text,w,size).slice(0,lines).forEach((s,i)=>label(s,x,y+i*leading,size,color,'left',w))
}
function drawDiaryBook(y,h,mode='play') {
    const home=mode==='home',ending=mode==='result',paper='#efe1c7'
    box(0,y,360,h,'#59473b');box(7,y+6,346,h-9,'#2f3c43',9);box(12,y+5,336,h-12,paper,5)
    for(let i=0;i<50;i++){const xx=19+(i*83)%320,yy=y+13+(i*47)%(h-28);line(xx,yy,xx+2,yy+.4,'rgba(96,72,43,.10)',.7)}
    box(177,y+6,7,h-13,'#cbb99c',2);line(180,y+7,180,y+h-8,'#f9efdc',1)
    for(const side of [0,1]){
        const x=21+side*171,facts=diaryFacts(side),entries=facts.entries
        const finale=ending?diaryFinale(side):null
        const picked=ending?(entries.find(e=>e.oldItemUse)||entries.find(e=>e.i===9&&facts.letter?.open)||entries.find(e=>e.i===6)||entries.at(-1)):entries.at(-1)
        const col=side?'#4e6b7b':'#9a5745'
        label(home?(side?'另一页':'你的这一页'):(side?'另一页 · 平行':'日记页')+(ending?' / 12':' / '+String((S.i||0)+1).padStart(2,'0')),x,y+19,11.5,col,'left',146,true)
        line(x,y+28,x+145,y+28,'#c8b495',.8)
        if(home){diaryObject('blank',x+73,y+82,.72,side);label('一行选择，写进两页',x+73,y+h-35,11.5,col,'center',148)}
        else {
            diaryObject(ending?finale.motif:picked?.motif||'blank',x+72,y+78,.78,ending?0:picked?.variant||0,finale?.joined?'joined':'')
            label(ending?'卷末':picked?picked.age+'岁':'尚未落笔',x,y+117,11,col,'left',facts.item?40:145,true,
                diarySide(side)+' · '+(ending?'卷末插画：':picked?picked.age+'岁 · 插画：':'尚未落笔 · ')+diaryImageName(ending?finale.motif:picked?.motif||'blank'))
            diaryWrap(ending?finale.name:picked?.action||'你会先写下哪一行？',x,y+133,144,12,'#4f463c',2,16)
            if(facts.item){
                const status={waiting:'修复后保留',shared:'共用中',sold:'已转让'}[facts.item.stage]||'旧约'
                label(facts.item.name+' · '+status,x+145,y+117,10,col,'right',100,true,diarySide(side)+' · '+facts.item.name+' · '+status)
            }
        }
    }
    if(ending){
        const joined=S.letter?.joined&&Math.min(S.a[1],S.b[1])>=10
        label(joined?'两页合订':'卷末留存',28,y+h-14,12,'#5c4938','left',138,true)
        const f=diaryFacts(0)
        label(f.letter?(f.letter.joined?'赴约 · ':'未赴约 · ')+f.letter.name:'两个结局，各自留痕',332,y+h-14,11.5,'#536777','right',154,true)
    }
}
let albumRead=null
function drawDiaryAlbum() {
    const all=[diaryFacts(0),diaryFacts(1)],last=Math.max(0,Math.min(11,(S.i||1)-1))
    const i=clamp(albumRead.i,0,last),age=(S.island?island:years)[i][0]
    box(12,61,336,499,'#ecdec3',10)
    label('两个人，同一岁',28,88,20,'#4c3c32','left',240,true)
    label('第'+(i+1)+'站 · '+age+'岁',332,112,13,'#7e4e3b','right',180,true)
    label('每页只留已经写下的选择',28,112,12,'#76624c','left',215)
    for(const side of [0,1]){
        const x=25+side*169,e=all[side].entries.find(e=>e.i===i),col=side?'#506d7e':'#9b5845'
        box(x,134,141,160,side?'#d6deda':'#e5cbb0',5)
        label(side?'另一页人生':'这条人生',x+70,151,12,col,'center',130,true,
            (side?'另一页人生':'这条人生')+' · 插画：'+diaryImageName(e?.motif||'blank'))
        diaryObject(e?.motif||'blank',x+70,214,.9,e?.variant||0)
        label(e?e.age+'岁 · 落笔':'旧档未留此页',x+70,278,12,col,'center',132,true)
        diaryWrap(e?.action||'原始选择缺失，保留空页。',x,316,142,14,'#473c33',3,19)
        diaryWrap(e?.receipt||'没有补写一段没经历过的事。',x,384,142,13,'#665441',5,18)
        if(e?.from!=null)btn('回看第'+(e.from+1)+'站的选择 ›',484,()=>{albumRead.i=e.from},x,141,false,38,diarySide(side)+' · 回看第'+(e.from+1)+'站的选择')
        if(e?.oldItemUse)label('旧物真实用途 · 亲密+1',x,544,11.5,col,'left',146,true)
    }
    // 选择时间，只翻已写页；不会触发分支、奖励或改写。
    const move=d=>{albumRead.i=clamp(i+d,0,last)}
    btn('上一站',565,()=>move(-1),18,98,false,43)
    btn('下一站',565,()=>move(1),122,98,false,43)
    btn('合上图册',565,()=>{albumRead=null},226,116,true,43)
    label('改写人生仍在通关后的第六 / 第十站',180,628,12,dim,'center',334)
}

// —— 程序化绘制：双线分屏 / 人物剪影 / 记忆物 ——
function ell(x, y, rx, ry, col) {
    c.save();
    c.translate(x, y);
    c.scale(1, ry / rx);
    c.beginPath();
    c.arc(0, 0, rx, 0, Math.PI * 2);
    c.fillStyle = col;
    c.fill();
    c.restore()
}
function dom(a) {
    return a.indexOf(Math.max(...a))
}
function statIcon(x, y, s, j) { // 钱币 / 心 / 飞鸟
    const capture=accessibleCapture;accessibleCapture=false
    if (j === 0) {
        dot(x, y, s, '#e8b64c');
        dot(x, y, s * .68, '#f6d488');
        label('¥', x, y + 1, s * 1.1, '#8a5a1e', 'center', s * 2, true)
    } else if (j === 1) {
        dot(x - s * .42, y - s * .25, s * .52, '#ff8fab');
        dot(x + s * .42, y - s * .25, s * .52, '#ff8fab');
        poly([x - s * .88, y - s * .05, x + s * .88, y - s * .05, x, y + s * .95], '#ff8fab')
    } else {
        c.strokeStyle = '#7ad9c9';
        c.lineWidth = 2.4;
        c.lineCap = 'round';
        c.beginPath();
        c.arc(x - s * .55, y + s * .2, s * .55, Math.PI * 1.05, Math.PI * 1.95);
        c.stroke();
        c.beginPath();
        c.arc(x + s * .55, y + s * .2, s * .55, Math.PI * 1.05, Math.PI * 1.95);
        c.stroke()
    }
    accessibleCapture=capture
}
function paintGameArt(part, r) {
    if(part==='resultBody') {
        box(r.x,r.y+1,r.w,r.h-14,'#302a35',14)
        line(23,265,23,445,'#ad8363',2)
        return true
    }
    if(part!=='home'&&part!=='result')return
    drawDiaryBook(r.y,r.h,part)
    return true
}
function drawScene(q) {
    drawDiaryBook(57,190)
    // 保留边注的直接入口，逐站图册是同一本日记的另一种读法。
    for(let side=0;side<2;side++)hit(17+side*171,58,155,156,()=>{marginRead={run:S,side}},'阅读'+diarySide(side)+'的因果边注')
    label(q[0]+' 岁',24,227,11.5,'#6b4636','left',49,true)
    const note=q.sender!=null?'拆封 · '+gift(S.letter)[0]:S.post&&envelope()?'待寄 · '+gift(envelope())[0]:S.swap===S.i&&S.i>0?'交换日记 · 两页易手':q.memory?'回响 · 旧事重现':'两个人，各写一页'
    label(note,74,227,11.5,'#7b5341','left',168,true)
    btn('逐站图册 ›',211,()=>{albumRead={run:S,i:Math.max(0,S.i-1)}},248,89,false,30)
}
// 两条线数值条对照（动画过渡）
function drawBars() {
    if (!prevA) {
        prevA = S.a.slice();
        prevB = S.b.slice()
    }
    let p = easeOut(anim('stats', 820));
    if (S.i === 0 && !S.__taught) { // 首局一次性：报出三项数值名，之后靠图标记忆
        S.__taught = true;
        toast('三项数值：积蓄 · 亲密 · 自由')
    }
    ;[
        [S.a, prevA, 14, '你', '#ffe9b8'],
        [S.b, prevB, 188, '另一个你', '#cfd8ec']
    ].forEach(([a, prev, x, who, col]) => {
        const resourceLine=a.map((v,i)=>statNames[i]+' '+v+(v!==prev[i]&&anim('stats',1500)<1?'（'+(v>prev[i]?'+':'')+(v-prev[i])+'）':'')).join('、')
        label(who, x + 79, 255, 11.5, col, 'center', 150, true,(x===14?'这页人生':'另一页人生')+' · '+resourceLine);
        // The named line mirrors these visible bars. Avoid splitting icons and numbers into paragraphs.
        const capture=accessibleCapture;accessibleCapture=false
        a.forEach((v, i) => {
            let y = 263 + i * 12,
                shown = prev[i] + (v - prev[i]) * p;
            statIcon(x + 8, y + 4, 6, i);
            label(statNames[i], x + 34, y + 4, 11, col, 'center', 26)
            bar(x + 52, y, 72, 8, clamp(shown / 20, 0, 1), statCol[i]);
            label(v, x + 140, y + 5, 11.5, col, 'center', 34, true, (x===14?'这页人生':'另一页人生')+' · '+statNames[i]+' '+v);
            let d = v - prev[i];
            if (d && anim('stats', 1500) < 1) {
                c.globalAlpha = 1 - anim('stats', 1500);
                box(x + 59, y - 2, 66, 12, '#151429', 4);
                label((d > 0 ? '+' : '') + d, x + 92, y + 4, 10.5, d > 0 ? '#9fe08a' : '#ff9d8a', 'center', 62, true);
                c.globalAlpha = 1
            }
        })
        accessibleCapture=capture
    })
}
// 每个回响保留来路和本次决定，续读、交换与改写都按当前页的路径取文案。
const echoNotes = [
    {
        3: [['母亲又走过那座桥。这次，故事写到了对岸。','校样寄回来了。她在书里没能回家。'],
            ['按下快门时，同桌的手还攥着父亲的衣角。','简历递出去了。重逢的照片里没我。']],
        6: [['拆楼那天，校门上贴满了联署的回信。','新楼落成了。图纸上，老教室成了一片草坪。'],
            ['奶奶叫错了我的名，却说这道菜学得像。','每次开火，我先按下录音里的那声「慢点」。']],
        8: [['报社只摆两张桌子，又能和他并肩坐了。','搬进办公室，我还习惯把初稿递向隔壁。'],
            ['展厅里，那半边空白前站的人最多。','他带着半盒干透的颜料来敲门。']],
        10: [['她的手上了银幕，指尖还沾着印泥。','第二把店钥匙，她说该交给别人了。'],
            ['说完那句迟来的话，两杯茶都凉了。','书印好了。扉页那行字，只留给她看。']],
        11: [['第一声下课铃，惊起了屋瓦上的麻雀。','交钥匙那天，我带走了屋檐下一片瓦。'],
            ['下车时，他还站在当年那棵树下。','学生寄回一张车窗外的落日。']]
    },
    {
        3: [['笔迹对上了，代写信的人还住在码头。','岛报刚卖完，邮局就排起了认信的长队。'],
            ['码头空无一人。系船柱上却刻着我的名字。','暗格里有一小瓶沙，和一张退潮表。']],
        6: [['浮标围起来了。幼鲸开始在浅湾睡觉。','客船开得很慢，怕惊走第一头鲸。'],
            ['海图挂回渡口，老船长认出了避风湾。','我在父亲的墨线旁添了第一条新航道。']],
        8: [['盒盖一开，舱底那股松脂味又回来了。','船主发来一张照片，木盒里全是贝壳。'],
            ['桅杆下挂起黑板，浪声成了上课铃。','第一位老师带来了南半球的星图。']],
        10: [['灯芯烧尽时，最后一艘船正好进港。','新守塔人把第一束光打向我回家的路。'],
            ['循声潜到旧港，找到了父亲当年的电台。','从此每到午夜，全岛都能听到父亲报潮。']],
        11: [['旧船甲板上，新学员打好了第一个绳结。','白鲸从舷边浮起，老船跟着晃了一下。'],
            ['他提着一盏灯，一直等到我靠岸。','这回，航海图上多了一处不会迷路的光。']]
    }
]
function entryAt(path, i) {
    const k = path?.[i]
    if (k == null) return ''
    const used=promiseReceipt(path,i)
    if(used)return used.receipt
    if (i === 9 && S.letter?.open) {
        if (path[S.letter.source] == null) return '回信的字迹已淡去。'
        const sender = path[S.letter.source] === S.letter.choice
        return S.letter.joined
            ? (sender ? '我签了名，墨水渗到了另一页。' : '我在那行墨迹旁，添上自己的名字。')
            : (sender ? '回信折了三折，又放回抽屉。' : '过了约好的钟点，纸上再也没添新字。')
    }
    const source = echoes[+!!S.island][i]?.[0]
    if (source != null && path[source] != null) return echoNotes[+!!S.island][i][path[source]][k]
    return (S.island ? islandCons : cons)[i][k]
}
// 先抵欠款，再算孤独的代价。按钮与落笔使用同一个结果，包括邮资和自由下限。
function stepPage(before, change, postage = 0) {
    const [money, closeness, freedom] = before.map((v,i) => v+change[i])
    return [Math.max(0,money), closeness,
        Math.max(0,freedom-postage+Math.min(0,money)-Number(closeness<2))]
}
// 旧物支线属于第一站的那个人；换页只换视角，重写会还原当时的约定。
let promiseRead = null
function promiseObject() { return S.island ? (S.promiseVersion===2?'小渡船':'旧船') : '相机' }
function promiseTerms() {
    const variant=S.promise?.variant ?? ((S.storySeed||0)%2)
    return {variant,cost:variant?3:2,immediate:variant?3:2,sale:variant?8:6}
}
function promiseOwner(p=S.promise) { return p && S.path?.[0] === p.owner ? 'a' : 'b' }
function promiseAvailable() { return !S.promise && S.i>=2 && S.i<=4 && S.path?.[0]!=null }
function promiseStage() {
    if (promiseAvailable()) return 'offer'
    return S.promise?.stage==='waiting' && S.i>=7 ? 'ready' : S.promise?.stage
}
function choosePromise(k) {
    const stage=promiseStage()
    if (!['offer','ready'].includes(stage) || ![0,1].includes(k)) return
    const owner=stage==='offer'?'a':promiseOwner(), page=S[owner],terms=promiseTerms()
    if (stage==='offer') {
        if (!k && page[0]<terms.cost) return toast('修复要 '+terms.cost+' 积蓄，可以先收好来信')
        page[0]+=k?terms.immediate:-terms.cost
        S.promise={owner:S.path[0],stage:k?'sold':'waiting',variant:terms.variant}
        log('旧物来信 · '+(k?'转让'+promiseObject()+'，积蓄+'+terms.immediate+'。':
            '修复'+promiseObject()+'，积蓄−'+terms.cost+'；第八站有人会来借它。'))
    } else {
        if (!k && page[2]<2) return toast('共用要 2 自由，也可转让或稍后再来')
        if (!k) { page[2]-=2;page[1]+=3;S.promise.stage='shared' }
        else { page[0]+=terms.sale;S.promise.stage='sold' }
        log((owner==='a'?'这页':'另一页')+'兑现旧约 · '+(k?'转让'+promiseObject()+'，积蓄+'+terms.sale+'。':
            (S.island?promiseObject()+'改成渡海课堂':'相机留给街坊照相馆')+
             '：自由−2、亲密+3。'+(S.promiseVersion===2?'之后标有「旧约」的实际用途可再得1亲密。':'往后此人选第一项，亲密再+1。')))
    }
    promiseRead=null
    sfx('good')
}
function drawPromise() {
    const stage=promiseStage(), obj=promiseObject(), owner=stage==='offer'?'a':promiseOwner(),terms=promiseTerms()
    box(16,72,328,548,'#ead9ba',14)
    label('旧物来信 · '+obj,180,104,23,'#573b30','center',302,true)
    label((owner==='a'?'收信人：这条人生':'收信人：另一页人生')+' · '+(terms.variant?'珍藏旧物':'寻常旧物'),180,135,14,'#755548')
    const story=stage==='offer' ? (S.island?'修船师傅退休了，船坞里留下一条漏水的小船。':'照相馆关门了，老师问你要不要留下那台旧相机。') :
        stage==='ready' ? (S.island?'当年修好的船还在。岛上的孩子想借它去另一岸上课。':'修好的相机还在。街坊想请你把空屋改成照相馆。') :
        stage==='waiting' ? '旧物修好了。第八站，另一封来信会接上这个约定。' :
        stage==='shared' ? (S.promiseVersion===2
             ? '旧物有人共用了。第九、十一站可遇见实际用途，选带「旧约」的一项才额外得 1 亲密。'
             : '旧物有人共用了。此人往后选第一项，额外获得 1 亲密。') : '旧物已经转让。所得积蓄留在收信人的那页。'
    // 此页采用深底文字区，让通用 paragraph 的浅字保持对比。
    box(30,155,300,132,'#dcc7a6',9)
    if(stage==='sold'){
        box(124,180,112,68,'#d1bc9a',3)
        line(130,186,230,242,'#9d8467',1.5);line(130,242,230,186,'#9d8467',1.5)
        label('已经转让 · 旧物不再留在这页',180,270,13,'#694f3c','center',278,true)
    }else {
        diaryObject(S.island?'boat':'camera',180,214,1.15,0,stage)
        label(stage==='offer'?'等你决定去留':stage==='shared'?'共用中 · 用途由之后的选择留下':'修复后保留 · 旧约尚未落笔',180,274,12,'#694f3c','center',278,true)
    }
    box(30,298,300,112,'#543e39',9)
    paragraph(story,318,270,14)
    if(stage==='offer') {
        paragraph('第八站：共用旧物，或转让得 '+terms.sale+' 积蓄。',397,274,11.5)
        btn('修好留下 · 积蓄 −'+terms.cost,436,()=>choosePromise(0))
        btn('现在转让 · 积蓄 +'+terms.immediate,491,()=>choosePromise(1))
    } else if(stage==='ready') {
        label('共用：自由 −2 / 亲密 +3 · 转让：积蓄 +'+terms.sale,180,397,11.5,ink,'center',278)
        btn('留给大家共用 · 兑现旧约',436,()=>choosePromise(0))
        btn('交给收藏者 · 积蓄 +'+terms.sale,491,()=>choosePromise(1))
    }
    btn('收好来信 · 返回日记',577,()=>{promiseRead=null},18,324,false,42)
}
// 语义 ID 随动作挂在题面上，不由按钮显示位置推断。只改原有分支中的相关行动，不加新站。
const promiseUses = [
    {
        8:[['street-news',0,'辞职办报，拍下街坊','旧相机拍下街坊，照片登上他们办的小报。'],
            ['reunite-partner',1,'带相机找回老伙伴','照相馆冲洗的新照片，让老搭档认出了工作室那扇窗。']],
        10:[['film-hands',0,'用旧相机拍下她的手','那台旧相机留下了她开店以来的第一张特写。'],
            ['keep-photo',1,'把街坊合影写进小说','旧相机拍下的合影，成了小说最后那一页。']]
    },
    {
        8:[['open-box',1,'在小渡船上打开木盒','渡船带两家人在海上相聚，木盒终于当面打开。'],
            ['ferry-class',0,'用小渡船接孩子上课','没处上课的孩子搭渡船来到书屋，教室坐满了。']],
        10:[['ferry-keeper',1,'载下一任守塔人到岛上','新守塔人下了渡船，拿走钥匙，塔灯没有熄。'],
            ['ferry-recording',0,'乘渡船循电缆找声音','渡船载着岛民去寻访旧电台，大家一起听见了那声报潮。']]
    }
]
function promiseAction(q,path,branchChoice) {
    if(S.promiseVersion!==2 || S.promise?.stage!=='shared' || path[0]!==S.promise.owner) return q
    const use=promiseUses[+!!S.island][S.i]?.[branchChoice]
    if(!use) return q
    const [id,slot,action,receipt]=use
    q[2+slot]=action
    q.promiseActions={[slot]:{id,receipt}}
    return q
}
// 只记下真正结算过的用途；晚些共用不会改写早年的边注。按人物身份跟随换页。
function promiseReceipt(path,i) {
    if(S.promiseVersion!==2 || path?.[0]!==S.promise?.owner)return
    const used=S.promise?.receipts?.[i]
    return used && used.choice===path?.[i] ? used : undefined
}
// 顶栏只呈现刚结算的实际用途。由原始人物与已落笔的选择对上收据，换页和重写无需写额外状态。
function drawPromiseReceipt() {
    const i=S.i-1
    const own=promiseReceipt(S.path,i), used=own || promiseReceipt(oppositePath(),i)
    if (!used) return
    box(14,5,251,44,'#f5e4ce',11)
    box(20,14,3,26,own?'#ad5a37':'#5d718e',1.5)
    label((own?'这页':'另一页')+' · 旧约已兑现 · 亲密 +1',31,17,12.5,'#614330','left',224,true)
    label(used.action,31,35,15,'#3e2930','left',224,true)
}
function promiseBonus(q,choice,owner) {
    const delta=q[4+choice].slice()
    if(S.promise?.stage==='shared' && promiseOwner()===owner) {
        if(S.promiseVersion===2 ? Boolean(q.promiseActions?.[choice]) : choice===0) delta[1]++
    }
    return delta
}
function pathsFor(k, q, other) {
    const letter = S.post && S.a[2] >= 2 && envelope()
    return {letter, a:stepPage(S.a,promiseBonus(q,k,'a'),letter?2:0),
        b:stepPage(S.b,promiseBonus(other,1-k,'b')), useA:q.promiseActions?.[k], useB:other.promiseActions?.[1-k]}
}
function pageDelta(before,after) {
    return after.map((v,i) => {
        const d = v-before[i]
        return d ? '蓄亲自'[i]+(d>0?'+':'')+d : ''
    }).filter(Boolean).join(' ') || '不变'
}
function go(k) {
    let q = fork(),other=fork(oppositePath());
    const {letter,a,b,useA,useB} = pathsFor(k,q,other)
    S.path = S.path || [];
    S.path.push(k);
    if(useA||useB) {
        const use=useA||useB,choice=useA?k:1-k
        // 用不可变新记录保存，避免后续用途污染第六/十站的回放快照。
        S.promise={...S.promise,receipts:{...S.promise.receipts,
            [S.i]:{...use,choice,action:(useA?q:other)[2+choice]}}}
    }
    S.i++;
    prevA = S.a.slice();
    prevB = S.b.slice();
    if (letter) {
        S.letter = letter
        log(q[0]+'岁 · 把'+gift(letter)[0]+'寄给另一页（自由 −2）。'+q.memory+'。')
    }
    delete S.post
    if (q.sender != null) {
        S.letter.joined = q.sender === (k === 0)
        log('拆开'+gift(S.letter)[0]+'的回信 · '+(S.letter.joined ? '两页赴约，终局各需 10 亲密。' : '两个人各自上路。'))
    }
    S.a = a
    S.b = b
    lastChoice = k;
    const mine = entryAt(S.path,S.i-1)
    const theirs = entryAt(oppositePath(),S.i-1)
    setFx('choice');
    setFx('stats');
    burst(94, 164, 'rgba(255,185,134,.50)', 12);
    burst(266, 164, 'rgba(207,216,236,.45)', 12);
    log(q[0]+'岁 · '+q[2+k]+'：'+mine+'\n另一页：'+other[3-k]+'。'+theirs)
    if(useA||useB) log('旧约 · '+(useA?'这页：':'另一页：')+(useA||useB).receipt+' · 亲密 +1')
    markStop()
    if (S.i === years.length) {
        until = 0;
        const [endA,story]=destiny(S.a,S.path),[endB,parallel]=destiny(S.b,oppositePath())
        log('另一页 · '+endB+'。'+parallel)
        finish(endA,story+'\n积蓄、亲密、自由 '+S.a.join(' / ')+'。\n另一页《'+endB+'》 · '+S.b.join(' / ')+'。'+(S.promise?.stage==='shared'?'\n'+promiseObject()+'留在'+(promiseOwner()==='a'?'这页':'另一页')+'，有人接着使用。':'')+'\n翻开记录，看另一种选择的代价。')
    }
}

// 边注由已保存的路径和题库派生；不重放随机、不新增存档字段，也不揭露未选分支。
let marginRead = null
const routeMotifs = [
    ['旧校报与重逢','海边旧校与家味','毕业旧伙伴','小店与旧信','老宅与远方'],
    ['海滩漂来的信箱','父亲的海图','旧船的去处','灯塔与海缆','台风里的船']
]
function marginFor(side) {
    const path = side ? oppositePath() : S.path||[]
    const book = +!!S.island
    return Object.entries(echoes[book]).map(([target,[from]],index) => {
        const to = +target, picked = path[from]
        if (picked==null) return null
        return {from,to,title:routeMotifs[book][index],choice:choiceAt(path,from),
            effect:to<S.i?entryAt(path,to):'', now:to===S.i}
    }).filter(Boolean)
}
function drawMargins() {
    const side = marginRead.side, notes = marginFor(side)
    box(14,63,332,505,'#dfcbb0',13)
    box(19,68,322,494,'#f1e2c7',9)
    box(177,70,4,490,'rgba(129,97,80,.16)',2)
    label('两页的因果边注',28,86,18,'#52392e','left',200,true)
    label('逐站图册 ›',328,86,12,'#80533f','right',100,true)
    hit(237,65,100,36,()=>{albumRead={run:S,i:Math.max(0,S.i-1)};marginRead=null},'逐站图册 ›')
    const choose = i => {marginRead.side=i}
    ;['这条人生','另一页人生'].forEach((name,i)=>{
        const x=28+164*i
        box(x,103,140,40,side===i?'#6c453a':'#d8c1a5',8)
        label(name,x+70,123,14,side===i?'#fff2d7':'#584238','center',134,true,name+(side===i?' · 已选':''))
        hit(x,103,140,40,()=>choose(i),'切换到'+name)
    })
    const gate = [5,9].includes(S.i) && S.swap!==S.i
    label(gate?'交换前先看：换人也会换掉这页的旧选择':'旧选择留痕，未写的后果仍然封着',180,158,12.5,'#70493b','center',306,true)
    if (!notes.length) label('先写下一次选择，再回来看它去了哪里。',180,236,14,'#70493b','center',302)
    notes.forEach((m,i)=>{
        const y=170+i*75
        box(26,y,308,69,m.now?'#ead2a5':'#e7d6b9',5)
        box(29,y+7,3,55,m.effect?'#738270':m.now?'#a4503d':'#ae8a58',1.5)
        label(m.title,39,y+12,13,'#503930','left',182,true)
        label('第'+(m.from+1)+'站 → 第'+(m.to+1)+'站',325,y+12,11.5,'#744d3f','right',108)
        label('当年：'+m.choice,39,y+31,13,'#513f35','left',284)
        label(m.effect?'已写：'+m.effect:m.now?'此刻：旧事回来，怎么选还是你的决定。':'未写：只留站号，不提前拆开后果。',39,y+51,12,
            m.effect?'#4c6255':'#744d3f','left',285)
    })
    btn('合上边注 · 继续写',576,()=>{marginRead=null},18,324,true)
}

function play() {
    if (albumRead?.run===S) return drawDiaryAlbum()
    if (promiseRead?.run===S) return drawPromise()
    if (marginRead?.run===S) return drawMargins()
    drawPromiseReceipt()
    if (!S.i && lastChoice >= 0) clearPage()
    if (!booted) {
        booted = true;
        setFx('choice')
    }
    const opposite = oppositePath()
    const q = fork(), other = fork(opposite)
    const previous = entryAt(S.path,S.i-1)
    drawScene(q);
    drawBars();
    heading('第 ' + (S.i + 1) + ' 站 · ' + q[0] + ' 岁');
    label('「' + q[1] + '」', 180, 340, 14.5, ink, 'center', 334);
    if (q.memory) label('回响：' + q.memory, 180, 366, 12.5, accent, 'center', 332)
    else if (previous) label(previous, 180, 366, 13, dim, 'center', 332)
    else label('选一行，同时写下两页人生', 180, 366, 13, accent)
    ;[0, 1].forEach(k => {
        const y = 390 + k * 55, result = pathsFor(k,q,other)
        const gain = q[k + 4].indexOf(Math.max(...q[k + 4]))
        btn('', y, () => go(k), 18, 324, false,46,diaryChoiceName(k,q,other,result));
        // The native button already contains both actions and their public net changes.
        const capture=accessibleCapture;accessibleCapture=false
        line(218,y+6,218,y+39,'rgba(225,190,178,.33)',1)
        if (result.useA || result.useB) {
            accessibleCapture=capture
            label('旧约',40,y+23,12,accent,'center',36,true,q[k+2]+' · 旧约')
            accessibleCapture=false
        }
        else if (q.sender == null) statIcon(40,y+23,11,gain)
        else {
            accessibleCapture=capture
            label(q.sender === (k===0) ? '赴约' : '告别',40,y+23,13,accent,'center',36,true,q[k+2]+' · '+(q.sender===(k===0)?'赴约':'告别'))
            accessibleCapture=false
        }
        label(q[k+2], 61, y+14, 15, ink, 'left', 159, true)
        label('另一页·'+other[3-k], 61, y+33, 12.5, dim, 'left', 159)
        label('我：'+pageDelta(S.a,result.a), 333, y+14, 12.5, accent, 'right', 110, true)
        label('另：'+pageDelta(S.b,result.b), 333, y+33, 12.5, '#bedcf9', 'right', 110)
        accessibleCapture=capture
    });
    if ([5, 9].includes(S.i) && S.swap !== S.i) {
        // 交换按钮坐标不变：y505
        btn('', 505, () => {
            let before = S.a.slice();
            swapFrom = [S.a.slice(), S.b.slice()];
            swapBurst = false;
            [S.a, S.b] = [S.b, S.a];
            sfx('good');
            buzz();
            S.swap = S.i;
            S.path = oppositePath();
            prevA = before;
            prevB = S.a.slice();
            lastChoice = -1;
            setFx('swapFx');
            setFx('stats');
            toast(swapLines[S.i % 3]);
            log(q[0] + '岁 · ' + swapLines[S.i % 3] + '两条人生交换了。')
        }, 18, 324, false,46,'交换人生');
        // 双箭头图标 + 文案（脉冲提醒可交换）
        let pu = .6 + .4 * Math.sin(T * 4);
        c.globalAlpha = pu;
        dot(50, 528, 19.5, 'rgba(255,185,134,.3)');
        c.globalAlpha = 1;
        c.strokeStyle = accent;
        c.lineWidth = 2.6;
        c.lineCap = 'round';
        c.beginPath();
        c.arc(50, 528, 10, Math.PI * .15, Math.PI * 1.25);
        c.stroke();
        c.beginPath();
        c.arc(50, 528, 10, Math.PI * 1.15, Math.PI * 2.25);
        c.stroke();
        poly([60, 518, 66, 526, 54, 528], accent);
        poly([40, 538, 34, 530, 46, 528], accent);
        label('交换人生', 76, 521, 16, accent, 'left', 160, true);
        label('把日记递给另一个你，替他走一段', 76, 539, 12, dim, 'left', 240)
    } else if (!(S.i === 9 && S.letter) && !drawLetter()) {
        // 连续两站回响时，给新的题面和两页旧事各自留出空间。
        if (q.memory && previous) {
            box(14, 506, 332, 64, 'rgba(24,20,40,.74)', 14)
            label('我 · '+previous, 24, 525, 13, accent, 'left', 312)
            label('另 · '+entryAt(opposite,S.i-1), 24, 551, 13, '#bedcf9', 'left', 312)
        } else {
            box(14, 512, 332, 58, 'rgba(24,20,40,.66)', 14);
            let d = dom(S.a);
            statIcon(44, 541, 12, d);
            label('此刻你最深的牵挂是「' + statNames[d] + '」', 68, 533, 13, ink, 'left', 250, true);
            label(S.i < 5 ? '第六站可以交换一次人生' : S.i < 9 ? '第十站还能再交换一次' : '剩下的路，要自己走完了', 68, 553, 12, dim, 'left', 250)
        }
    }
    if (promiseAvailable() || S.promise) {
        const status={offer:'旧物来信',waiting:'已修好',ready:'旧约待兑现',shared:'已共用',sold:'已转让'}
        btn(status[promiseStage()]+' · '+promiseObject(),76,()=>{promiseRead={run:S}},110,140,false,40)
    }
    if (S.i === 9 && S.letter) {
        btn(S.letter.open ? '合上回信 · 回到原题' : '拆开回信 · ' + gift(S.letter)[0], 558, () => {
            S.letter.open = !S.letter.open
        })
        if (S.swap === S.i) label('已交换人生 · 信物跟着原来那一页', 180, 526, 13, dim)
        label('赴约后两页亲密各达 10，可共写结局', 180, 619, 12, accent)
    } else if (S.letter?.joined) {
        label('共写结局 · 两页亲密 ' + S.a[1] + '/10 和 ' + S.b[1] + '/10', 180, 604, 13, accent)
    }
}


// Browser text pilot: navigation is transient; no new save fields or alternative rule path.
function diarySide(side) { return side?'另一页人生':'这页人生' }
function diaryImageName(motif) {
    return {news:'校报剪页',photo:'合影照片',book:'书册',recipe:'菜谱',plan:'计划清单',map:'海图',
        letter:'信封与信纸',home:'屋檐',roof:'老宅屋顶',school:'夜校黑板',key:'钥匙',case:'行李箱',
        work:'工作桌',painting:'画稿',table:'家宴',lamp:'灯塔',whale:'鲸群',stars:'星图',radio:'电台',
        box:'木盒',tree:'树下长椅',boat:'小船',camera:'相机',blank:'空白日记'}[motif]||'日记插画'
}
function diaryChoiceName(k,q,other,result) {
    const delta=(before,after)=>after.map((v,i)=>{const d=v-before[i];return d?statNames[i]+(d>0?'+':'')+d:''}).filter(Boolean).join('、')||'不变'
    return '选择：'+q[k+2]+'；另一页：'+other[3-k]+'；这页'+delta(S.a,result.a)+'；另一页'+delta(S.b,result.b)
}
function keyboardScreen() {
    if(albumRead?.run===S)return 'album:'+clamp(albumRead.i,0,Math.max(0,Math.min(11,(S.i||1)-1)))
    if(promiseRead?.run===S)return 'old-item'
    if(marginRead?.run===S)return 'margins'
    return 'diary:'+S.i
}
function keyboardHeading() {
    if(albumRead?.run===S)return '逐站图册'
    if(promiseRead?.run===S)return '旧物来信 · '+promiseObject()
    if(marginRead?.run===S)return '两页的因果边注'
    return (S.island?'守塔人的日记':title)+' · 第'+(S.i+1)+'站'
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
const genre='平行人生·叙事选择'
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
