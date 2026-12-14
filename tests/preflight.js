const fs = require('node:fs'),
    vm = require('node:vm'),
    assert = require('node:assert/strict')
const dirs = fs.readdirSync('.').filter(d => fs.existsSync(d + '/project.config.json'))
assert.equal(dirs.length, 10)
let ids = new Set(),
    waiting = []
for (const dir of dirs) {
    const config = JSON.parse(fs.readFileSync(dir + '/project.config.json'))
    assert.equal(config.compileType, 'game')
    assert.equal(config.projectname, dir)
    const path = dir + '/' + config.miniprogramRoot
    assert.equal(JSON.parse(fs.readFileSync(path + 'game.json')).deviceOrientation, 'portrait')
    for (const name of fs.readdirSync(path)) {
        assert(['game.json', 'game.js', 'rules.js','scene.jpg'].includes(name), '请检查额外客户端文件 ' + name)
        if (name.endsWith('.js')) new vm.Script(fs.readFileSync(path + name, 'utf8'), {
            filename: path + name
        })
    }
    if (config.cloudfunctionRoot) {
        const room = dir + '/' + config.cloudfunctionRoot + 'room/'
        assert(JSON.parse(fs.readFileSync(room + 'package.json')).dependencies['wx-server-sdk'])
        assert(fs.existsSync(room + 'index.js'))
    }
    if (!/^wx[a-f0-9]{16}$/i.test(config.appid)) waiting.push(dir)
    else {
        assert(!ids.has(config.appid), '重复 AppID');
        ids.add(config.appid)
    }
}
console.log('通过工程结构检查：', dirs.length, '待绑定 AppID：', waiting.length)
if (process.argv.includes('--release') && waiting.length) {
    console.error('正式配置检查未通过：' + waiting.join('、'));
    process.exitCode = 1
}