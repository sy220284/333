const fs = require('node:fs'),
    vm = require('node:vm'),
    assert = require('node:assert/strict')
const names = ["如果那天", "谁偷了我的时间", "全群只有一个正常人", "我死后成了祖宗", "借我一分钟", "消失的第13层", "万物有价", "今天轮到你当神", "未来的我正在求救", "你画的它活了"]

function run(name, i, mode="经典") {
    let shares=0;let store = '',
        now = 1800000000000,
        ev = {},
        f

    function boot() {
        let context = new Proxy({
            // Canvas 会因负半径直接中断渲染，动画首帧和提前点击时也要有效。
            arc(x,y,radius) {
                assert(Number.isFinite(radius) && radius >= 0, name + ' 圆弧半径无效：' + radius)
            },
            createRadialGradient: () => ({ addColorStop() {} }),
            createLinearGradient: () => ({
                addColorStop() {}
            }),
            measureText: s => ({
                width: s.length * 15
            })
        }, {
            get: (a, k) => a[k] || (() => {})
        })
        let wx = {shareAppMessage:()=>shares++,
            getWindowInfo: () => ({
                windowWidth: 390,
                windowHeight: 844,
                pixelRatio: 2
            }),
            createCanvas: () => ({
                getContext: () => context
            }),
            getStorageSync: () => store,
            setStorageSync: (_, s) => store = s
        }
        for (let k of ['TouchStart', 'TouchEnd', 'TouchMove', 'Show', 'Hide']) wx['on' + k] = a => ev[k] = a
        let obj = {
            wx,
            requestAnimationFrame: a => f = a,
            Date: class extends Date {static now(){return now}},
            require: () => require('../' + name + '/client/rules')
        }
        vm.runInNewContext(fs.readFileSync(name + '/client/game.js', 'utf8') + '\nthis.inspect=()=>({S,ox,oy,scale,popup,request:typeof prayer==="function"?prayer()[S.promised||0]:null,nextGate:typeof hurdle==="function" ? hurdle(S.passed):0,locations:typeof places==="undefined"?[]:places})', obj)
        return obj.inspect
    }
    let read = boot()

    function tap(y, x = 180, type = 'TouchStart') {
        let {
            ox,
            oy,
            scale
        } = read();
        ev[type]({
            touches: [{
                clientX: x * scale + ox,
                clientY: y * scale + oy
            }]
        })
    }
    if(mode==='经典'||i===5)tap(436);else tap(554,i===6?(mode==='双重'?85:265):i===9?(mode==='失城'?265:85):180)
    if(mode!=='经典'&&i!==5)assert(read().S[({1:'island',2:'winter',6:mode==='双重'?'twin':'daily',7:'night',9:mode==='失城'?'city':'train',10:'rally'})[i]],name+' '+mode)

    assert(read().S.active);
    ev.Hide();
    read = boot();
    assert(read().S.active);
    ev.Show({})
    tap(26, 300);
    assert.equal(read().popup, '菜单');
    tap(141)
    if(i===3)tap(400);if(i===5)tap(mode==='经典'?455:400)
    if(i===2&&mode==='经典'){
        for(let n=0;n<4;n++)tap(133,180)
        assert(read().S.winding)
        for(let n=0;n<110&&read().S.winding;n++){
            now+=80;f()
            const target=[-1.25,.6,2.5,-2.6,1.7,-.3][read().S.mark]
            if(Math.cos(now/1000*2.35-target)>.99)tap(468)
        }
        assert.equal(read().S.pins,3)
        assert.equal(read().S.hits,3)
    }
    if (i === 10) {
        tap(200, 92);
        for (let j = 1; j < 100; j++) tap(250 + 80 * Math.sin(j * .063), 180 - 88 * Math.cos(j * .063), 'TouchMove');
        ev.TouchEnd()
    }
    let turns = 0
    while (!read().S.end && turns++ < 1200) {
        let {
            S: s,
            locations
        } = read(), r = s.state
        switch (i) {
            case 1:
                tap(405);
                break
            case 2:
                if (s.caseReceipt) {
                    tap(312)
                    assert(!read().S.caseReceipt, '应能确认结案并回到小镇')
                    break
                }
                if(s.caseOpen){
                    if(!s.excluded.length){
                        tap(400+55*((s.culprit+1)%3))
                        assert.equal(s.excluded.length,1)
                    }
                    tap(400+55*s.culprit)
                }
                else if (s.clue < 3 && s.g >= 2 && (s.thefts || 0) > s.clue) tap(562, 76);
                else if (!s.b[2] && s.g >= 3) tap(497);
                else if (s.g >= 3 + s.b[0]) tap(389);
                else { now += 60000; f() }
                break
            case 3:
                tap(s.cover ? 304 : r.phase === 'lobby' ? 446 : (r.phase === 'reveal' || r.phase === 'end') ? 450 : 363);
                break
            case 4:
                tap(s.offer ? 535 : s.sel < 0 ? 399 : 567);
                break
            case 5:
                if(mode==='单人'){
                   assert(!s.cover&&s.user===0)
                   if(r.owner>0||r.owner<0&&r.last===0){now+=1000;f();break}
                }
                if(s.letter&&!s.cover&&!s.letter.options){tap(594);break}
                tap(s.cover ? 304 : r.owner < 0 ? 420 : 424);
                break
            case 6:
                if (s.review) { tap(590, 264); break }
                if (s.doorUntil > now) { now = s.doorUntil + 1; f(); break }
                if (s.bad === -2) {
                    now += 1200;
                    f();
                    break
                }
                if (s.view || s.bad < 0) tap(550, 75);
                else tap(locations[s.twin&&s.first>=0?s.second:s.bad][1], locations[s.twin&&s.first>=0?s.second:s.bad][0]);
                break
            case 7:
                tap(522, 85);
                break
            case 8:
                if (s.council) { tap(458); break }
                const [bank,action]=read().request||[s.i%2,1]
                tap(140,bank?248:100)
                tap(453+(s.tribes[bank][1]<4?0:action)*55)
                break
            case 9:
                if(s.city&&s.i<6){tap(135,180);tap(135,290)}
                tap(s.i === 6 ? 460 : 435 + ((s.order && s.order[s.i]) || s.orders?.['c' + s.i] || [0,1,2]).indexOf(s.city?s.city[s.i][5]:(s.train?[1,0,2,1,0,2]:[1,0,2,1,2,0])[s.i]) * 55);
                break
            case 10:
                if (!s.race) {
                    tap(520, 85);
                    assert(s.race)
                } else {
                    if (read().nextGate - s.x < 38 && !s.h) tap(530);
                    now += 75;
                    f()
                }
                break
        }
    }
    assert(read().S.end, name + ' 无法结束')
    assert.equal(shares,0,'未经点击不应调起分享')
    if(i===5)assert.equal(read().S.state.opened,4)
    if(i===5&&mode==='单人'){assert.equal(read().S.state.step,15);for(const n of [1,2,3])assert(read().S.history.some(v=>v.startsWith(n+'号')))}
    if(i===8)assert(read().S.kept>=3 && read().S.end[0]!=='海上遗迹')
    if(i===9)assert.equal(read().S.i,6)
    if(i===10&&mode==='拉力')assert(read().S.totalStars>=10)
    console.log(name,mode,read().S.end[0], turns)
    if (i === 6) assert(read().S.hp >= 3)
    if (i === 10) assert.equal(read().S.stage, 3)
    read = boot();
    assert(read().S.end);
    tap(545, 266);
    assert(!read().S.active && !read().S.end)
}
names.forEach((n, i) => run(n, i + 1))
for(let [i,m] of [[1,'守塔人'],[2,'严冬'],[5,'单人'],[6,'双重'],[6,'每日'],[7,'午夜'],[9,'列车'],[9,'失城'],[10,'拉力']])run(names[i-1],i,m)
for (let i of [2, 4]) {
    let name = names[i],
        p = name + '/cloud/room/rules.js'
    assert.equal(fs.readFileSync(p, 'utf8'), fs.readFileSync(name + '/client/rules.js', 'utf8'))
    let {
        create,
        act,
        view
    } = require('../' + p), r = create('a')

    function apply(id, op, now = 10, step = 0) {
        act(r, id, {
            op,
            round: 0,
            step,
            v: 0
        }, now)
    }
    apply('b', 'join');
    apply('c', 'join')
    if (i === 2) {
        assert.throws(() => apply('b', 'start'));
        apply('a', 'start');
        apply('a', 'vote')
        assert.throws(() => apply('a', 'vote'));
        assert.throws(() => apply('d', 'join'))
        let v = view(r, 'b');
        for (let k of ['ids', 'roles', 'votes', 'deck']) assert(!(k in v))
        assert.throws(() => apply('b', 'timeout'));
        apply('b', 'timeout', 180010);
        assert.equal(r.phase, 'reveal')
    } else {
        apply('a', 'claim');
        assert.throws(() => apply('b', 'claim'));
        apply('a', 'move');
        assert.throws(() => apply('a', 'move'))
        apply('b', 'read', 60011);
        assert.equal(r.owner, -1);
        assert.throws(() => apply('a', 'move', 60012, 1))
    }
}
console.log('多人权限、并发顺序、超时和重复请求检查通过')