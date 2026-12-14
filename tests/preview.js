// 导出可离线传给测试人员的独立 HTML。不会包含云函数和用户存档。
const fs = require('node:fs')
const html = fs.readFileSync('index.html', 'utf8')
const names = JSON.parse(html.match(/const names=(\[.*?\]),i=/)[1])
const scripts = names.map(n => ['rules', 'game'].map(file => {
    const path = n + '/client/' + file + '.js'
    return fs.existsSync(path) ? fs.readFileSync(path, 'utf8') : ''
}).join('\n'))
const images=names.map(n=>'data:image/jpeg;base64,'+fs.readFileSync(n+'/client/scene.jpg').toString('base64'))
const bundle = html.replace(/const images=.*\n/,()=> 'const images='+JSON.stringify(images)+'\n').replace(/function load\(file,done\)[\s\S]+?(?=\n\}\)\(\))/, () => {
    return 'const scripts=' + JSON.stringify(scripts).replace(/</g, '\\u003c') + ';const s=document.createElement("script");s.textContent=scripts[i];document.body.append(s);'
})
fs.writeFileSync(process.argv[2] || '试玩.html', bundle)