const cloud = require('wx-server-sdk'),
    rules = require('./rules')
cloud.init({
    env: cloud.DYNAMIC_CURRENT_ENV
})
const db = cloud.database(),
    crypto = require('crypto')
exports.main = async event => {
    const uid = cloud.getWXContext().OPENID
    if (!uid) return {
        error: '请先登录微信'
    }
    try {
        if (event.op === 'create') {
            const now = Date.now()
            let id = crypto.randomBytes(16).toString('hex'),
                r = rules.create(uid)
            await db.collection('rooms').add({
                data: {
                    _id: id,
                    r,
                    expires: new Date(now + 86400000)
                }
            })
            return {
                room: id,
                state: rules.view(r, uid),
                now
            }
        }
        const id = event.room
        if (!/^[a-f0-9]{32}$/.test(id)) return {
            error: '无效邀请'
        }
        return await db.runTransaction(async tx => {
            let ref = tx.collection('rooms').doc(id),
                {
                    data
                } = await ref.get()
            // 冲突会重跑事务，用本次读取时间判断房间和回合是否过期。
            const now = Date.now()
            if (!data || now >= new Date(data.expires).getTime()) return {
                error: '房间已过期'
            }
            let r = data.r,
                old = JSON.stringify(r)
            rules.act(r, uid, event, now)
            if (old !== JSON.stringify(r)) await ref.update({
                // r 是完整快照；局部更新会保留规则已删除的嵌套字段。
                data: {r: db.command.set(r)}
            })
            return {
                state: rules.view(r, uid),
                room: id,
                now
            }
        })
    } catch (e) {
        console.error(e.message);
        return {
            error: '房间状态已变化，请刷新或检查云配置'
        }
    }
}
