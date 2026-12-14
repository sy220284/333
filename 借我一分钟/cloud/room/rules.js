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
    if (['read', 'join'].includes(a.op)) return
    if (a.round !== r.turn || r.step >= events.length) throw Error('请刷新进度')
    if (a.op === 'claim' && r.owner < 0 && i !== r.last) {
        r.owner = i;
        r.deadline = now + 60000;
        return
    }
    if (r.owner !== i || a.op !== 'move' || a.step !== r.step || ![0, 1].includes(a.v)) throw Error('接力已更新')
    let q = events[r.step++];
    q[3 + a.v].forEach((v, k) => r.a[k] += v)
    let consequence = ''
    if (r.a[0] < 0) {
        r.a[0] = 0;
        r.a[2] -= 2;
        consequence = '，为还债放弃梦想'
    }
    r.history.unshift((i + 1) + '号 · ' + q[0] + '，' + q[1 + a.v] + consequence)
    if (r.step % 3 === 0) {
        r.turn++;
        r.last = i;
        r.owner = -1
    }
}

function view(r, uid) {
    let i = r.ids.indexOf(uid);
    if (i < 0) throw Error('未加入')
    return {
        i,
        round: r.turn,
        history: r.history,
        a: r.a,
        owner: r.owner,
        last: r.last,
        step: r.step,
        deadline: r.deadline,
        q: events[r.step]?.slice(0, 3) || [],
        phase: r.step === 15 ? 'end' : 'relay'
    }
}
module.exports = {
    create,
    act,
    view
}
