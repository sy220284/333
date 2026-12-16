// 用内存文档驱动真实云函数入口，不访问线上环境。
const fs = require('node:fs'),
    vm = require('node:vm'),
    assert = require('node:assert/strict')
async function suite(game, vote) {
    let data = {},
        who = 'leader',
        root = game + '/cloud/room/',
        api = {}
    const col = {
        add: async ({
            data: d
        }) => {
            data[d._id] = structuredClone(d)
        },
        doc: id => ({
            get: async () => ({
                data: structuredClone(data[id])
            }),
            update: async ({
                data: d
            }) => Object.assign(data[id], structuredClone(d))
        })
    }
    const db = {
        command: {set: value => value}, // 此处按整字段替换；局部更新差异由 cloud-races 覆盖
        collection: () => col,
        runTransaction: async action => action(db)
    }
    const cloud = {
        init() {},
        database: () => db,
        getWXContext: () => ({
            OPENID: who
        })
    }
    vm.runInNewContext(fs.readFileSync(root + 'index.js', 'utf8'), {
        exports: api,
        require: name => name === 'wx-server-sdk' ? cloud : name === 'crypto' ? require('crypto') : require('../' + root + 'rules'),
        console: {
            error() {}
        }
    })
    let {
        room
    } = await api.main({
        op: 'create'
    })
    assert.match(room, /^[0-9a-f]{32}$/)
    async function call(user, op, round = 0, step = 0) {
        who = user;
        const r = await api.main({
            op,
            round,
            step,
            room,
            v: 1
        });
        assert(!JSON.stringify(r).includes('leader'));
        return r
    }
    assert((await call('other', 'read')).error)
    await call('guest', 'join');
    await call('third', 'join')
    if (vote) {
        assert((await call('guest', 'start')).error);
        await call('leader', 'start')
        for (let k = 0; k < 6; k++) {
            if (k) await call('leader', 'next', k - 1)
            let first = await call('guest', 'vote', k)
            assert(!first.state.history.some(s => s.startsWith('第' + (k + 1) + '轮')))
            assert((await call('guest', 'vote', k)).error)
            await call('third', 'vote', k);
            let result = await call('leader', 'vote', k)
            assert(['reveal', 'end'].includes(result.state.phase)); if (result.state.phase === 'end') break; assert(k < 5, '决胜轮后应结束')
        }
    } else {
        for (let k = 0; k < 5; k++) {
            let [a, b] = k % 2 ? ['guest', 'leader'] : ['leader', 'guest']
            await call(a, 'claim', k);
            assert((await call(b, 'claim', k)).error)
            for (let j = 0; j < 3; j++) {
                let step = k * 3 + j;
                assert.equal((await call(a, 'move', k, step)).state.step, step + 1);
                assert((await call(a, 'move', k, step)).error)
            }
        }
        assert.equal((await call('leader', 'read')).state.phase, 'end')
    }
    data[room].expires = new Date(0);
    assert((await call('leader', 'read')).error)
    console.log(game, '云函数入口模拟通过')
}
Promise.all([suite('全群只有一个正常人', true), suite('借我一分钟', false)]).catch(e => {
    console.error(e);
    process.exitCode = 1
})