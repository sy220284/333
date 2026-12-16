// 用隔离的微信用户上下文和内存事务驱动两个真实云函数入口，不连接云端。
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')

const relay = '借我一分钟', party = '全群只有一个正常人'

// CloudBase 的普通嵌套对象是局部更新；只有 command.set 才整段替换。
function patch(target, data) {
    for (const [key, value] of Object.entries(data)) {
        if (value?.replaceRoom) target[key] = structuredClone(value.replaceRoom)
        else if (value && typeof value === 'object' && !Array.isArray(value)) {
            if (!target[key]) target[key] = {}
            patch(target[key], value)
        } else target[key] = structuredClone(value)
    }
}

// 同时开启的调用先读到同一快照。提交前版本改变则重跑回调；
// 本地模拟不针对微信线上 SDK 的具体重试次数或性能作断言。
async function boot(game) {
    const root = path.join(__dirname, '..', game, 'cloud', 'room')
    const code = new vm.Script(fs.readFileSync(path.join(root,'index.js'), 'utf8'))
    const rules = require(path.join(root, 'rules'))
    let now = 1800000000000, doc, rev = 0, retries = 0, advanceOnRetry = 0
    const db = {
        command: {set: value => ({replaceRoom:value})},
        collection: () => ({add: async ({data}) => {doc = structuredClone(data)}}),
        async runTransaction(callback) {
            for (let attempt=0;attempt<4;attempt++) {
                const base=rev, snapshot=structuredClone(doc)
                let dirty=false
                const tx = {collection: () => ({doc: id => {
                    assert.equal(id, snapshot._id)
                    return {
                        get: async () => ({data: structuredClone(snapshot)}),
                        update: async ({data}) => {
                            assert.deepEqual(Object.keys(data), ['r'], '不得覆盖房间标识、有效期等字段')
                            dirty=true
                            patch(snapshot, data)
                        }
                    }
                }})}
                const value = await callback(tx)
                if (base !== rev) {
                    retries++
                    now += advanceOnRetry
                    continue
                }
                if (dirty) {doc=snapshot;rev++}
                return value
            }
            throw Error('本地事务竞争没有收敛')
        }
    }
    const apis = new Map()
    function call(uid, op, fields={}) {
        if (!apis.has(uid)) {
            const api = {}, cloud = {
                init() {}, database: () => db, getWXContext: () => ({OPENID:uid})
            }
            code.runInNewContext({
                exports: api, Date: class extends Date {static now() {return now}},
                console:{error() {}},
                require: name => name === 'wx-server-sdk' ? cloud : name === './rules' ? rules : require('node:crypto')
            })
            apis.set(uid,api)
        }
        return apis.get(uid).main({room:doc?._id,op,round:0,...fields})
    }
    const first=await call('host','create')
    assert(first.room)
    return {
        call,
        read: async uid => (await call(uid,'read')).state,
        retryDelay: ms => {advanceOnRetry=ms},
        setClock: t => {now=t},
        retries: () => retries
    }
}

async function rejoin() {
    const {call,read} = await boot(relay)
    await call('guest','join')
    await call('third','join')
    await call('guest','leave')
    await call('third','leave')
    const joined=await call('guest','join')
    assert.equal(joined.state.active,2)
    assert.equal((await read('host')).active,2,'重进玩家下次读取仍应在房内')
    assert.equal((await call('guest','claim')).state.owner,1)
}

async function baton() {
    const {call,read,retries} = await boot(relay)
    await call('guest','join')
    const picks=await Promise.all(['host','guest'].map(uid=>call(uid,'claim')))
    assert.equal(picks.filter(x=>x.state).length,1)
    assert(retries()>0)
    const seat=(await read('host')).owner
    const owner=['host','guest'][seat], next=['guest','host'][seat]
    for(let step=0;step<3;step++) {
        const move=()=>call(owner,'move',{step,v:1,...(step===2?{guess:1}:{})})
        const moves=await Promise.all([move(),move()])
        assert.equal(moves.filter(x=>x.state).length,1)
        assert.equal((await read(next)).step,step+1)
    }
    await call(next,'claim',{round:1})
    await call(next,'move',{round:1,step:3,v:1})
    const state=await read(owner)
    assert.equal(state.opened,1)
    assert.equal(state.waiting,false,'预测揭晓后，下一次读取不应重新等待')
}

async function clockRetry() {
    const {call,read,retryDelay,retries,setClock} = await boot(party)
    await call('guest','join')
    await call('third','join')
    const {state}=await call('host','start')
    setClock(state.deadline - 1)
    retryDelay(2)
    const votes=await Promise.all(['host','guest'].map(uid=>call(uid,'vote',{v:0})))
    assert(retries()>0)
    const latest = await read('third')
    assert(latest.deadline===state.deadline)
    assert.equal(latest.total,1,'重试发生在投票截止后，不应再记录新票')
    assert.equal(votes.filter(x=>x.state).length,1)
}

async function relayRetry() {
    const {call,read,retryDelay,retries,setClock} = await boot(relay)
    const {state}=await call('host','claim')
    setClock(state.deadline - 1)
    retryDelay(2)
    const [guest,move]=await Promise.all([
        call('guest','join'), call('host','move',{step:0,v:0})
    ])
    assert(guest.state)
    assert(retries()>0)
    assert(move.error,'过期的接力棒不能在重试时追加行动')
    const latest=await read('guest')
    assert.equal(latest.step,0)
    assert.equal(latest.owner,-1)
    assert.equal(latest.round,1)
    assert.equal((await call('guest','claim',{round:1})).state.owner,1)
}

async function partyRound() {
    const {call,read,retries,setClock}=await boot(party)
    await call('guest','join')
    await call('third','join')
    await call('host','start')
    const votes=await Promise.all(['host','guest','third','guest'].map(uid=>call(uid,'vote',{v:1})))
    assert.equal(votes.filter(x=>x.state).length,3)
    assert(retries()>0)
    const result=await read('host')
    assert.equal(result.phase,'reveal')
    assert.equal(result.history.length,4)
    assert.equal(result.recap.length,3)
    const again=await call('guest','join')
    assert.deepEqual(again.state.scores,result.scores)
    assert.equal(again.state.i,1)
    const next=await call('host','next')
    assert.equal(next.state.phase,'vote')
    assert(!next.state.recap)
    setClock(next.state.deadline)
    const settle=await Promise.all(['host','guest','third'].map(uid=>call(uid,'timeout',{round:1})))
    assert.equal(settle.filter(x=>x.state).length,1)
    const settled=await read('guest')
    assert.equal(settled.history.length,8)
    assert.deepEqual(settled.scores,result.scores)
}
async function main(){
    for(const test of [rejoin,baton,clockRetry,relayRetry,partyRound]) {
        try {await test();console.log('通过：'+test.name)}
        catch(e) {console.error(test.name,e); process.exitCode=1}
    }
}
main().catch(error=>{console.error(error);process.exitCode=1})
