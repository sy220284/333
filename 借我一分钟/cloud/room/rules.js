const events = [
    ['六岁 · 捡到一只小狗', '领回家', '替它找主人', [-1, 3, 0],
        [1, 1, 1]
    ],
    ['十二岁 · 夏天太漫长', '去打工', '去学画画', [4, 0, -1],
        [-2, 1, 3]
    ],
    ['十八岁 · 海边来了封信', '坐船远行', '留在老家', [-2, -1, 4],
        [2, 3, 0]
    ],
    ['二十岁 · 旧友想创业', '借出积蓄', '加入团队', [-3, 4, 0],
        [2, -1, 3]
    ],
    ['二十四岁 · 房租涨价', '搬去郊外', '和朋友合住', [3, -1, 1],
        [1, 3, -1]
    ],
    ['二十八岁 · 遇见心上人', '坦白心意', '专心工作', [-1, 4, 1],
        [5, -2, 0]
    ],
    ['三十岁 · 闲置老宅', '开书店', '改成民宿', [-3, 1, 5],
        [4, 1, -1]
    ],
    ['三十五岁 · 父亲退休', '陪他去海边', '给他买相机', [-2, 4, 1],
        [-1, 2, 2]
    ],
    ['四十岁 · 地铁口的人群', '画一张速写', '赶去开会', [0, 0, 4],
        [4, -1, -1]
    ],
    ['四十五岁 · 老同学来访', '一起做饭', '谈个项目', [-1, 4, 0],
        [4, -1, 1]
    ],
    ['五十岁 · 雨季漏水', '修好屋顶', '搬去南方', [-2, 2, 0],
        [-3, -1, 4]
    ],
    ['五十五岁 · 一笔遗产', '捐给学校', '投资茶园', [-1, 2, 3],
        [6, 0, 0]
    ],
    ['六十岁 · 退休生活', '社区教画', '周游列岛', [1, 3, 2],
        [-4, 0, 5]
    ],
    ['七十岁 · 整理相册', '找回老朋友', '办摄影展', [-1, 5, 0],
        [2, 0, 4]
    ],
    ['八十岁 · 最后的信', '写给家人', '写给世界', [0, 4, 0],
        [0, 0, 4]
    ]
]

function eventAt(r){
 const p=r.path||[]
 const echoes={
 3:[0,['二十岁 · 老狗陪你搬家','租带院的房子','回家住',[-3,4,1],[2,2,-1]],['二十岁 · 狗主人寄来感谢信','和他创业','拜他为师',[3,1,2],[-1,2,5]]],
 5:[1,['二十八岁 · 旧老板想挽留你','留下当店长','开自己的小店',[6,1,-2],[-3,1,5]],['二十八岁 · 第一幅画被看中','卖画还债','送给爱人',[6,0,-1],[0,5,2]]],
 6:[2,['三十岁 · 再次收到海岛来信','住进灯塔','把故事拍成电影',[-1,4,2],[-4,0,6]],['三十岁 · 祖宅屋檐漏雨','开一家民宿','改成社区书屋',[5,0,1],[-2,4,3]]],
 9:[4,['四十五岁 · 郊外通了地铁','开花店','卖房远行',[-2,3,4],[6,-2,3]],['四十五岁 · 旧室友成了作家','合作出版','陪他采风',[3,1,3],[-2,4,2]]],
 11:[7,['五十五岁 · 父亲想再看海','搬去海边','复原旧渡轮',[-2,5,1],[-4,2,6]],['五十五岁 · 相机里有卷旧底片','办家庭影展','寻访照片里的人',[-1,5,2],[-3,1,6]]],
 13:[8,['七十岁 · 那张地铁速写上了报纸','寻找画中人','捐给美术馆',[-2,4,3],[0,2,5]],['七十岁 · 老同事来信','重聚','传授经验',[-1,5,0],[2,1,3]]]}
 const pair=echoes[r.step]
 return pair&&p[pair[0]]!=null?pair[1+p[pair[0]]]:events[r.step]
}
// 上一棒的第三次决定会带来一项遗愿。下一棒可以完成它，也可选择自己的方向。
const wishes=[
 ['留一笔开店的钱','给老朋友写封信','给自己放一次假'],
 ['存下第一桶金','留个周末陪家人','把画寄去参展'],
 ['替家里还清欠款','回去吃一顿饭','出发去一座陌生城市'],
 ['给晚年留个小窝','办一次旧友重聚','把路上的故事写出来']]
function promise(r){const h=r.wish;return h?[wishes[h.from][h.axis],h.axis,h.base]:null}
function create(uid) {
    return {
        ids: [uid],
        turn: 0,
        step: 0,
        owner: -1,
        last: -1,
        deadline: 0,
        a: [6, 5, 4],
        history: []
    }
}

function nextPage(r){
    if(r.step%3!==2||r.step>=14)return null
    return eventAt({...r,step:r.step+1}).slice(0,3)
}
function expire(r, now) {
    if (r.owner >= 0 && now >= r.deadline) {
        r.history.unshift('第' + (r.owner + 1) + '席时间耗尽，剩余选择交给下一位');
        r.last = r.owner;
        r.owner = -1;
        r.turn++
    }
}

function act(r, uid, a, now) {
    expire(r, now);
    let i = r.ids.indexOf(uid)
    if (i < 0) {
        if (a.op !== 'join' || r.ids.length >= 20) throw Error('无法加入');
        r.ids.push(uid);
        return
    }
    if(a.op==='join'&&r.left)delete r.left[i]
    if (['read','join'].includes(a.op)) return
    if(r.left?.[i])throw Error('请重新加入房间')
    if (a.round !== r.turn || r.step >= events.length) throw Error('请刷新进度')
    if (a.op === 'leave') { // 离开/跳过：释放接力棒，剩余玩家可继续（防卡死）
        if (r.owner === i) { r.owner = -1; r.turn++ }
        if (r.last === i) r.last = -1
        r.left = r.left || {}; r.left[i] = true
        r.history.unshift((i + 1) + '号离开，接力棒已释放')
        return
    }
    
    if (a.op === 'claim' && r.owner < 0 && (i !== r.last || r.ids.length === 1 || Object.keys(r.left || {}).length >= r.ids.length - 1)) {
        r.owner = i;
        r.deadline = now + 60000;
        return
    }
    if (r.owner !== i || a.op !== 'move' || a.step !== r.step || ![0, 1].includes(a.v)) throw Error('接力已更新')
    const upcoming=nextPage(r)
    if(a.guess!=null&&(!upcoming||![0,1].includes(a.guess)))throw Error('这不是交棒时刻')
    let q=eventAt(r);r.path=r.path||[];r.path[r.step++]=a.v;
    q[3 + a.v].forEach((v, k) => r.a[k] += v)
    let consequence = ''
    if(r.sealed&&r.sealed.step===r.step-1){
        const {seat,guess}=r.sealed
        const match=guess===a.v
        r.matches=(r.matches||0)+Number(match)
        r.opened=(r.opened||0)+1
        r.a[match?1:2]+=2
        r.reply=(seat+1)+'号猜你会「'+q[1+guess]+'」'+(match?' · 心有灵犀，亲情 +2':' · 另辟蹊径，梦想 +2')
        r.history.unshift(r.reply)
        delete r.sealed
    }
    if(upcoming&&a.guess!=null)r.sealed={seat:i,guess:a.guess,step:r.step}
    if (r.a[0] < 0) {
        r.a[0] = 0;
        r.a[2] -= 2;
        consequence = '，为还债放弃梦想'
    }
    if(q[3+a.v][0]>=3){r.business=(r.business||0)+1;r.a[0]+=2;consequence+='，攒下本金 +2'}
    r.history.unshift((i + 1) + '号 · ' + q[0] + '，' + q[1 + a.v] + consequence)
    if (r.step % 3 === 0) {
        if(r.wish){
          const {axis,base,from}=r.wish
          if(r.a[axis]>=base+3){r.a[axis]+=3;r.fulfilled=(r.fulfilled||0)+1;r.history.unshift('兑现约定「'+wishes[from][axis]+'」 · '+['积蓄','亲情','梦想'][axis]+' +3')}
          else r.history.unshift('错过了「'+wishes[from][axis]+'」')
          r.wish=null
        }
        if(r.step<15){
           const from=r.step/3-1,delta=q[3+a.v],axis=delta.indexOf(Math.max(...delta))
           r.wish={axis,from,base:r.a[axis]}
           r.history.unshift('留给下一棒的约定：'+wishes[from][axis])
        }

        r.turn++;
        r.last = i;
        r.owner = -1
    }
}

function view(r, uid) {
    let i = r.ids.indexOf(uid);
    if (i < 0) throw Error('未加入')
    const q = eventAt(r)
    return {
        i,
        effects: r.owner === i && q ? q.slice(3, 5).map(delta => delta.slice()) : null,
        active:r.ids.filter((_,j)=>!r.left?.[j]).length,count:r.ids.length,round: r.turn,
        history: r.history,
        a: r.a,
        owner: r.owner,
        last: r.last,
        step: r.step,
        deadline: r.deadline,
        upcoming:r.owner===i?nextPage(r):null,waiting:!!r.sealed,
        matches:r.matches||0,opened:r.opened||0,reply:r.reply||'',
        wish:promise(r),fulfilled:r.fulfilled||0,business:r.business||0,q: q?.slice(0, 3) || [],
        phase: r.step === 15 ? 'end' : 'relay'
    }
}
function prefer(r,axis){
    const q=eventAt(r)
    return q[3][axis]===q[4][axis]?Number(q[4][0]>q[3][0]):Number(q[4][axis]>q[3][axis])
}
module.exports = {prefer,
    create,
    act,
    view
}
