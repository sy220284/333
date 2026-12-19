# 浏览器回归入口

依赖沿用本目录锁定的 Playwright，不新增服务或第三方包。

```sh
cd tests/browser
npm ci --ignore-scripts --no-fund --no-audit
./node_modules/.bin/playwright install --with-deps --only-shell chromium
npm run test:matrix-config
npm run test:ci -- --list
npm run test:ci
```

`test:ci` 是**代表性轻量门禁**，默认 8 项，覆盖双入口的 320/390：
- 十款游戏普通触控与续档；
- 拍卖的真实存储满额、待保存、重试和冷启动；
- 求救的键盘/触控状态对照、未读内容隔离、弹层与保存恢复；
- 日记/家族的独立键盘、触控和 200% 文字审查。

它不等于全量回归。完整旅程、美术、减动效、真实一分钟交棒、历史存档等用显式重门禁：

```sh
npm run test:ci:plan
npm run test:ci:full
npm run test:ci:full -- --shard 1/8
```

全量清单在 `ci-matrix.cjs`，现有每个浏览器 suite 都必须登记；`node tests/verify.js` 会执行无浏览器自检，漏登记会失败。全量模式对 `party` 的常规/历史夹具、`relay` 的两个篇章、减动效的静态/动态场景、求救的各卷宗分别列项。接力真实一分钟超时在常规篇章仅执行一次，另一篇章不重复它。

## 分片与重复控制

```sh
npm run test:ci -- --shard 1/4
npm run test:ci -- --shard 2/4
npm run test:ci -- --shard 3/4
npm run test:ci -- --shard 4/4
```

四份的并集恰好是原 8 项，无重复无遗漏。每份内部串行；同台浏览器不要同时跑几个任务，CI 独立机器才并行。`--task <清单中的完整ID>` 可用于单项诊断，不表示其余项通过。未知ID、错误分片和非法宽度立即失败。

## HTTP 与证据

执行器对同一工作树原字节使用本机 HTTP；旧 `file://` 脚本只在私有临时副本适配传输与浏览器路径。源测试断言、已有 8 秒等等待阈值、真实输入和存档对照保留。无 `CHROMIUM_PATH` 时使用锁版 Playwright 安装的浏览器；有显式路径则沿用它。

- `BROWSER_MATRIX_OUT=/tmp/333-check` 可固定私有日志位置。
- 每项保留原/适配测试 hash、工作树前后状态、退出码和耗时。
- 浏览器不会访问生产多人云函数，也不提交或发布任何代码。
- 运行前清除继承的 `R*_RED`、旧工作树和局部用例选择等测试变量，再应用清单；防止上轮调试参数造成隐性漏测。
- 旧 `npm test` 及单脚本入口保持可用，它们有离线文件传输语义；不要把这些入口等同于新的 HTTP 门禁。

## CI 接入状态

`browser-smoke.yml` 检查 `main` 推送和目标为 `main` 的 PR，也可手动运行。叠加到实验分支的 PR 不会触发这套自动检查。GitHub 共跑 8 个相互独立的 job：

- 保留原有双入口双宽 smoke、R9 双宽及 R10 深回归的检查名与测试范围，统一使用本机 HTTP。
- quick 以两个宽度分片执行，沿用原 8 项代表门禁。覆盖范围与旧 smoke 有部分重叠，保留旧检查名和两宽语义。
- R18 独立检查分别验证 320/390 的双入口和两款新键盘旅程；320 另验一次真实满存恢复、旧档和横屏。

每个 job 保留原只读权限、Chromium 锁定安装和 10 分钟预算。全量重门禁仍需显式选择，不在每个普通 PR 自动执行。
