// 外壳同步：shared/shell.js 为唯一源，拼接到每款玩法段之后生成 client/game.js。
// 玩法段 = game.js 中 '// 独立微信小游戏' 注释之前的部分；genre 从现有外壳保留。
// 用法：node tools/sync.js
const fs = require('node:fs')
const shell = fs.readFileSync('shared/shell.js', 'utf8')
const marker = '// 独立微信小游戏'
const dirs = fs.readdirSync('.').filter(d => fs.existsSync(d + '/project.config.json'))
for (const dir of dirs) {
    const path = dir + '/client/game.js'
    const cur = fs.readFileSync(path, 'utf8')
    const i = cur.indexOf(marker)
    if (i < 0) throw new Error(path + ' 缺少外壳分界注释')
    const genre = (cur.slice(i).match(/const genre='([^']*)'/) || [])[1]
    if (!genre) throw new Error(path + ' 缺少 genre')
    const out = cur.slice(0, i) + shell.replace('__GENRE__', genre)
    fs.writeFileSync(path, out)
    console.log('synced', path, genre)
}
