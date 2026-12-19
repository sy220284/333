// 运行：在项目根目录 node tests/secondary-round2.js。仅使用本地存储、触摸与时钟替身。
const fs = require('node:fs')
const relayRules = () => require('../借我一分钟/client/rules.js')
const vm = require('node:vm')
const assert = require('node:assert/strict')
const names = ["如果那天","我死后成了祖宗","今天轮到你当神","谁偷了我的时间","未来的我正在求救","借我一分钟","消失的第13层"]
const copy = a => JSON.parse(JSON.stringify(a))

function launch(id, seed = 20261216, session = {}) {
    const src = fs.readFileSync(names[id] + '/client/game.js', 'utf8')
    const events = {}, storage = session.storage || {}, texts = []
    let frame, now = 1800000000000, vmState
    const math = Object.assign(Object.create(Math), {
        random: () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
    })
    const canvas = new Proxy({
        measureText: s => ({width: String(s).length * 13}),
        fillText: s => texts.push(String(s)),
        createRadialGradient: () => ({addColorStop() {}}),
        createLinearGradient: () => ({addColorStop() {}})
    }, {get: (obj, key) => obj[key] || (() => {})})
    const wx = {
        cloud: session.cloud,
        getLaunchOptionsSync: () => ({query: session.query}),
        getWindowInfo: () => ({windowWidth: 390, windowHeight: 844, pixelRatio: 2}),
        createCanvas: () => ({getContext: () => canvas}),
        getStorageSync: key => storage[key],
        setStorageSync: (key, value) => { storage[key] = value }
    }
    for (const event of ['TouchStart', 'TouchMove', 'TouchEnd', 'Show', 'Hide']) {
        wx['on' + event] = cb => { events[event] = cb }
    }
    function boot() {
        texts.length = 0
        vmState = {
            wx, Math: math, Date: class extends Date { static now() { return now } },
            requestAnimationFrame: cb => { frame = cb },
            require: name => require('../' + names[id] + '/client/' + name)
        }
        vm.runInNewContext(src, vmState)
    }
    const read = expr => vm.runInContext(expr, vmState)
    boot()
    return {
        read, texts,
        get s() { return read('S') },
        advance(ms) { texts.length = 0; now += ms; frame() },
        resume(ms = 0, query = {}) { events.Hide(); now += ms; boot(); events.Show({query}); this.advance(120) },
        tap(y, x = 180) {
            texts.length = 0
            const {ox, oy, scale} = read('({ox,oy,scale})')
            events.TouchStart({touches: [{clientX: ox + x * scale, clientY: oy + y * scale}]})
        }
    }
}

async function verifyNotebook() {
    const g = launch(4)
    g.tap(554,266)
    g.tap(140,180); g.tap(140,292)
    const [right, wrong] = [g.s.city[0][5], (g.s.city[0][5] + 1) % 3]
    const answer = n => g.tap(436 + 55 * g.s.order[g.s.i].indexOf(n))
    answer(wrong)
    assert.equal(g.s.hp, 2)
    answer(wrong)
    assert.equal(g.s.hp, 2, '已排除的选项不重复扣信号')
    g.advance(120)
    assert(g.texts.some(s => s.includes('已排除')))
    g.resume()
    answer(wrong)
    assert.equal(g.s.hp,2, '读档不恢复错误选项')
    answer(right)
    assert.equal(g.s.i,1)
    g.tap(598,290)
    assert(g.texts.some(s => s.includes('已解卷宗')))
    assert(g.texts.includes(g.s.city[0][0]))
    assert(g.texts.some(s => s.includes(g.s.city[0][4][right])))
    assert.equal(g.s.hintLv,0)
    g.resume()
    assert(g.texts.includes(g.s.city[0][0]))
    g.tap(598)
    assert(g.texts.includes(g.s.city[1][0]))
    for (let i = 1; i < 6; i++) {
        g.tap(140,180); g.tap(140,292)
        answer(g.s.city[i][5])
    }
    g.tap(578)
    assert(g.texts.includes(g.s.city[5][0]))
    g.tap(548,69)
    assert(g.texts.includes(g.s.city[4][0]))
    g.tap(548,290)
    assert(g.texts.includes(g.s.city[5][0]))
    g.tap(598)
    g.tap(455)
    assert.equal(g.s.end[0],'午夜渡口')
    const c = launch(4)
    c.tap(437); c.tap(436 + 55 * c.s.order[0].indexOf(1)); c.tap(598,290)
    assert(c.texts.includes('哪家店是见面地点？'))
}
async function verifyRelayChoices() {
    for (const solo of [true,false]) {
        const g = launch(5)
        g.tap(437); g.tap(solo ? 404 : 453)
        g.tap(425)
        assert.equal(g.s.state.owner,0)
        assert(g.texts.some(s => s.includes('积蓄−1') && s.includes('亲情+3')))
        assert(g.texts.some(s => s.includes('积蓄+1') && s.includes('亲情+1') && s.includes('梦想+1')))
        g.tap(425)
        assert.equal(g.s.state.step,1)
        assert.deepEqual(copy(g.s.state.a),[5,8,4])
        assert(g.texts.some(s => s.includes('积蓄+4') && s.includes('另赚2')))
        g.tap(425); g.tap(425)
        assert.equal(g.s.state.step,2)
        g.tap(594)
        assert(g.texts.some(s => s.includes('猜猜下一位')))
        g.tap(596); assert.equal(g.s.state.step,2)
        g.tap(425); g.tap(545)
        assert.equal(g.s.state.step,3)
        if(solo) {
            // 不依赖联网，手动快进与自动接棒用同一套行动逻辑。
            g.tap(512)
            assert.equal(g.s.state.step,6)
            assert.equal(g.s.state.owner,-1)
            g.tap(425); assert.equal(g.s.state.owner,0)
        } else {
            g.tap(304)
            assert.equal(g.s.user,1)
            g.tap(425)
            assert.equal(g.s.state.owner,1)
        }
    }
    const plugin = relayRules()
    const r = plugin.create(0)
    plugin.act(r,1,{op:'join'},0)
    plugin.act(r,0,{op:'claim',round:0},0)
    assert.deepEqual(plugin.view(r,0).effects,[[-1,3,0],[1,1,1]])
    assert.equal(plugin.view(r,1).effects,null)
    assert(!('guess' in plugin.view(r,1)))
}

async function verifyRelayNetwork() {
    const rules = relayRules(), room = 'a'.repeat(32), uid = 'tester', r = rules.create(uid), sent = []
    rules.act(r,'buddy',{op:'join'},1)
    let outage = '', deferred = null
    const mock = {
        init() {},
        async callFunction({data}) {
            sent.push(data.op)
            if (data.op === 'move') {
                await new Promise(done => { deferred = done })
                if (outage === 'before') { outage = ''; throw new Error('not sent') }
            }
            let now = 1800000000000
            try {
                rules.act(r,uid,data,now)
                if (data.op === 'move' && outage === 'after') { outage = ''; throw new Error('lost response') }
            } catch (e) {
                if (e.message === 'lost response') throw e
                return {result: {error: '房间状态已变化'}}
            }
            return {result: {state: copy(rules.view(r,uid)),room,now}}
        }
    }
    const flush = async g => { await new Promise(done => setImmediate(done)); g.advance(44) }
    const g = launch(5,20261216,{cloud:mock,query:{room}})
    g.tap(404); await flush(g)
    g.tap(425); await flush(g)
    assert.equal(r.owner,0)
    outage = 'before'
    g.tap(425); g.tap(425)
    assert.equal(sent.filter(x => x === 'move').length, 1)
    deferred(); await flush(g)
    assert.equal(r.step,0); assert.equal(g.s.state.step,0)
    assert.equal(sent.at(-1),'read')
    outage = 'after'
    g.tap(425)
    deferred(); await flush(g)
    assert.equal(r.step,1); assert.equal(g.s.state.step,1)
    assert.equal(sent.at(-1),'read')
    assert.deepEqual(r.a,[5,8,4])
    g.resume(500,{room}); await flush(g)
    assert.equal(g.s.state.step,1)
    assert.equal(r.ids.length,2)
    // 余量结算，验证送交一次、接受下一棒预测时只记账一次。
    g.tap(425); deferred(); await flush(g)
    g.tap(425); g.tap(425); deferred(); await flush(g)
    assert.equal(r.step,3)
    assert.equal(r.owner,-1)
    assert(r.sealed)
    assert(!('guess' in g.s.state))
    rules.act(r,'buddy',{op:'claim',round:1},1800000000000)
    rules.act(r,'buddy',{op:'move',round:1,step:3,v:0},1800000000000)
    assert.equal(r.opened,1)
    assert.throws(() => rules.act(r,'buddy',{op:'move',round:1,step:3,v:0},1800000000000))
    g.advance(15000); await flush(g)
    assert.equal(g.s.state.opened,1)
}
// 真实云函数入口 + 内存 CAS 事务；不连接线上数据库。
async function verifyTransactionalRooms() {
    for (const name of ['借我一分钟', '全群只有一个正常人']) {
        const root = name + '/cloud/room/'
        const apiSource = fs.readFileSync(root + 'index.js','utf8')
        const rules = require('../' + root + 'rules')
        let conflicts = 0
        const rows = new Map()
        const db = {
            command: {set: value => ({replaceRoom: value})},
            collection: () => ({
                add: async ({data}) => rows.set(data._id,{v:0,data:copy(data)})
            }),
            async runTransaction(operation) {
                for (let retry = 0; retry < 32; retry++) {
                    let key, snapshot, patch
                    const tx = {
                        collection: () => ({
                            doc: id => ({
                                get: async () => { key = id; snapshot = rows.get(id); return {data: copy(snapshot.data)} },
                                update: async ({data}) => { patch = copy(data) }
                            })
                        })
                    }
                    const result = await operation(tx)
                    if (rows.get(key) !== snapshot) { conflicts++; continue }
                    if (patch) {
                        assert(patch.r?.replaceRoom, '完整事务状态必须整体替换')
                        rows.set(key,{v:snapshot.v + 1,data:{...snapshot.data,...patch,r:patch.r.replaceRoom}})
                    }
                    return result
                }
                throw Error('事务冲突模拟重试耗尽')
            }
        }
        const as = uid => {
            const api = {}
            const cloud = {
                init() {},
                database: () => db,
                getWXContext: () => ({OPENID:uid})
            }
            vm.runInNewContext(apiSource,{
                exports:api, console:{error() {}},
                require: n => n === 'wx-server-sdk' ? cloud : n === 'crypto' ? require('node:crypto') : rules
            })
            return api.main
        }
        const players = Array.from({length:6},(_,i) => as('seat-'+i))
        const {room} = await players[0]({op:'create'})
        const call = (uid,op,round=0,step=0,v=0) => players[uid]({room,op,round,step,v})
        const join = await Promise.all(players.slice(1).map((_,i) => call(i+1,'join')))
        assert(join.every(x => x.state))
        assert.equal(rows.get(room).data.r.ids.length,6)
        if (name.startsWith('全群')) {
            let state = (await call(0,'start')).state
            for (let round = 0; round < 6; round++) {
                if (round) assert((await call(0,'next',round-1)).state)
                const before = await call(0,'vote',round,0,0)
                assert.equal(before.state.total,1)
                assert(!('recap' in before.state))
                const reentered = await call(0,'join')
                assert(reentered.state.voted)
                assert.equal(rows.get(room).data.r.ids.length,6)
                const rest = await Promise.all([
                    call(0,'vote',round,0,1),
                    ...players.slice(1).map((_,i) => call(i+1,'vote',round,0,(i+1)%3))
                ])
                assert(rest[0].error)
                assert(rest.slice(1).every(x => x.state))
                state = (await call(0,'read')).state
                assert.equal(state.total,6)
                assert.equal(state.recap.length,6)
                assert.equal(state.recap[0].value,0)
                const version = rows.get(room).v
                assert((await call(0,'vote',round,0,0)).error)
                assert.equal(rows.get(room).v,version)
                if (state.phase === 'end') break
            }
            assert.equal(state.phase,'end')
        } else {
            for (let t = 0; t < 5; t++) {
                const seats = t % 2 ? [2,3] : [0,1]
                const claim = await Promise.all(seats.map(i => call(i,'claim',t)))
                assert.equal(claim.filter(x => x.state).length,1)
                const owner = seats[claim.findIndex(x => x.state)]
                for (let n = 0; n < 3; n++) {
                    const step = t * 3 + n
                    const moves = await Promise.all([call(owner,'move',t,step,0),call(owner,'move',t,step,1)])
                    assert.equal(moves.filter(x => x.state).length,1)
                    assert.equal(moves.find(x => x.state).state.step,step+1)
                }
                const read = await call(owner,'join')
                assert.equal(read.state.step,(t+1)*3)
                assert.equal(rows.get(room).data.r.ids.length,6)
            }
            const r = (await call(0,'read')).state
            assert.equal(r.phase,'end')
            assert.equal(r.history.filter(line => /^\d+号 · /.test(line)).length,15)
        }
        assert(conflicts > 0)
    }
}

async function main() {
    await verifyNotebook()
    await verifyRelayChoices()
    await verifyRelayNetwork()
    await verifyTransactionalRooms()
    console.log('未来我卷宗与排除、接力单机/丢包补偿和两款房间事务模拟通过')
}
main().catch(e => { console.error(e); process.exitCode = 1 })
