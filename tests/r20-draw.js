// R20: actual client functions; deterministic source-level regression, not device playtesting.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const title = '你画的它活了';
const source = fs.readFileSync(__dirname + '/../' + title + '/client/game.js', 'utf8');
function boot(disk = {}, raw = source, seed = 912) {
    let loop, now = 1800000000000, semantic, failBest = false, rngCalls = 0;
    const ev = {}, gradient = () => ({addColorStop() {}});
    const ctx = new Proxy({measureText: s => ({width: String(s).length * 8}), createLinearGradient: gradient, createRadialGradient: gradient}, {get: (o, k) => o[k] || (() => {})});
    const wx = {
        createCanvas: () => ({getContext: () => ctx}),
        getWindowInfo: () => ({windowWidth: 320, windowHeight: 568, pixelRatio: 1}),
        presentAccessibleFrame: f => semantic = f,
        getStorageSync: k => disk[k],
        setStorageSync: (k, v) => {if (failBest && k === title + '@best') throw Error('Injected best-key failure'); disk[k] = v;}
    };
    for (const n of ['TouchStart', 'TouchMove', 'TouchEnd', 'Hide', 'Show']) wx['on' + n] = f => ev[n] = f;
    const math = Object.assign(Object.create(Math), {random() {rngCalls++; return (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;}});
    const app = vm.createContext({wx, Math: math, Date: class extends Date {static now() {return now;}}, requestAnimationFrame: f => loop = f});
    const read = s => vm.runInContext(s, app); read(raw);
    return {
        read, disk, ev,
        get s() {return read('S');}, get f() {return semantic;}, get rng() {return [seed, rngCalls];},
        fail(v) {failBest = v;}, tick(ms = 20) {now += ms; loop();},
        press(n) {const b = semantic.controls.find(b => b.name === n); assert(b, n); semantic.activate(b.id, n);},
        tap(x, y) {const [ox, oy, scale] = read('[ox,oy,scale]'); ev.TouchStart({touches: [{clientX: ox + x * scale, clientY: oy + y * scale}]}); ev.TouchEnd({});},
        render() {read('render()');}
    };
}
const copy = x => JSON.parse(JSON.stringify(x));
function run() {
    const g = boot(); g.read('S.best=[12.5];S.active=true'); g.fail(true);
    g.read('saveBest();save();redrawPet();save()');
    assert.equal(g.s.bestPending, true);
    assert.deepEqual(JSON.parse(g.disk[title + '@1']).standardBest, [12.5]);
    assert.equal(g.disk[title + '@best'], undefined);
    const reload = boot({...g.disk});
    assert.deepEqual(Array.from(reload.read('loadBest()')), [12.5], 'PB survives best-only failure + redraw + reload');
    reload.read('reset()'); assert.deepEqual(Array.from(reload.read('loadBest()')), [12.5]);
    reload.read('S.active=true;S.variableCourse=true;S.best=[8];saveBest();save()');
    assert.deepEqual(Array.from(reload.read('loadBest()')), [12.5], 'variant cannot overwrite standard');
    reload.read('saveBest(true);save()');
    assert.equal(reload.s.bestPending, false); assert.deepEqual(JSON.parse(reload.disk[title + '@best']), [12.5]);
    const legacy = boot({[title + '@1']: JSON.stringify({history:[], best:[13,14], pts:[], stage:2}), [title+'@best']:'[12,15]'});
    assert.deepEqual(Array.from(legacy.read('loadBest()')), [12,14]); legacy.read('redrawPet();save()');
    assert.deepEqual(Array.from(boot(legacy.disk).read('loadBest()')), [12,14], 'existing standard @1 and @best merge by each lane minimum');
    const variant = boot({[title+'@1']:JSON.stringify({history:[],pts:[],variableCourse:true,best:[8,9],stage:2}),[title+'@best']:'[12,15]'});
    variant.read('redrawPet();save()'); assert.deepEqual(Array.from(variant.read('loadBest()')), [12,15]);
    const k = boot(); assert.equal(k.read('typeof keyboardScreen'), 'function'); k.read('S.active=true;render()');
    k.press('逐点画笔'); k.press('落笔');
    for (const d of ['右','右','下','下','左','左','上','上']) k.press('笔尖向' + d);
    k.press('采用这一笔'); assert(k.read('shape()'));
    const pts = copy(k.s.pts); assert.equal(pts.length, 9);
    k.press('逐点画笔'); k.press('落笔'); k.press('笔尖向右'); k.press('采用这一笔');
    assert.deepEqual(copy(k.s.pts), pts, 'invalid scratch preserves original');
    k.press('放弃这一笔'); assert.deepEqual(copy(k.s.pts), pts);
    k.press('逐点画笔'); k.press('步长：18'); k.press('落笔'); k.press('笔尖向左上');
    assert.deepEqual(Array.from(k.read('fx.pen.points[1]')), [174,244]);
    k.press('提笔'); k.press('笔尖向右下'); assert.equal(k.read('fx.pen.points.length'),2);
    k.press('落笔'); assert.equal(k.read('fx.pen.points.length'),1,'a new continuous stroke, never joining lifted pen');
    for(let i=0;i<70;i++)k.press('笔尖向右下');
    assert.deepEqual(Array.from(k.read('[fx.pen.x,fx.pen.y]')),[339,426]);
    k.press('放弃这一笔'); assert.deepEqual(copy(k.s.pts),pts);
    // The existing 600-point cap has one quiet, pen-only message, not a stream of toasts.
    const capMessage = '已达 600 点 · 可采用或重画';
    const steps = [['右',18,0],['下',0,18],['左',-18,0],['上',0,-18]];
    const draft = [[180,250]];
    for(let i=0;i<620;i++){
        const [,dx,dy]=steps[i%steps.length], [x,y]=draft.at(-1);
        draft.push([x+dx,y+dy]);
    }
    k.press('逐点画笔'); k.press('落笔');
    for(let i=0;i<598;i++)k.press('笔尖向'+steps[i%steps.length][0]);
    assert.equal(k.read('fx.pen.points.length'),599);
    assert(!k.f.texts.includes(capMessage),'no cap hint before point 600');
    for(let i=598;i<620;i++)k.press('笔尖向'+steps[i%steps.length][0]);
    assert.deepEqual(copy(k.read('fx.pen.points')),draft.slice(0,600));
    assert(k.f.texts.includes(capMessage),'persistent cap hint while the pen is down');
    const capped = copy(k.f.texts);
    k.tick(2500); assert.deepEqual(copy(k.f.texts),capped,'idle cap text does not change or expire');
    assert.equal(k.f.status,'','cap feedback is not a toast');
    assert.deepEqual(copy(k.s.pts),pts,'capped scratch has not replaced the original');
    k.press('提笔'); assert(!k.f.texts.includes(capMessage));
    k.press('采用这一笔'); assert.deepEqual(copy(k.s.pts),draft.slice(0,600));
    const t = boot(); t.read('S.active=true;render()');
    const [ox,oy,scale]=t.read('[ox,oy,scale]');
    draft.forEach(([x,y],i)=>t.ev[i?'TouchMove':'TouchStart']({touches:[{clientX:ox+x*scale,clientY:oy+y*scale}]}));
    t.ev.TouchEnd({});t.render();
    assert.deepEqual(copy(t.s.pts).map(p=>p.map(Math.round)),draft.slice(0,600),'freehand retains its existing 600-point cap');
    assert(!t.f.texts.includes(capMessage),'freehand does not show the point-pen hint');
    k.press('起跑！'); assert(k.s.race); k.press('跳 跃'); assert(k.s.h > 0); k.tick(100); assert(k.s.x > 0);
    // Full-source baseline is supplied by parent-reviewed revision, avoiding a network dependency.
    if (process.env.R20_BASELINE) {
        const before = fs.readFileSync(process.env.R20_BASELINE, 'utf8');
        let checkpoints = 0;
        const normalize = s => {s=copy(s);delete s.standardBest;delete s.bestPending;return s;};
        for (const seed of [1,13,912,8192]) for (const course of [false,true]) for(const jumping of [false,true]) {
            const a=boot({},before,seed),b=boot({},source,seed);
            for(const app of [a,b])app.read(`S.active=true;S.pts=Array.from({length:45},(_,i)=>[180-88*Math.cos(i*Math.PI/22),250+85*Math.sin(i*Math.PI/22)]);S.variableCourse=${course};S.courseSeed=4;start();render()`);
            for(let i=0;i<1400&&a.s.race;i++) {
                if(jumping&&a.read('jumpCue().kind')==='jump')for(const app of[a,b])app.tap(100,530);
                for(const app of[a,b])app.tick(20);
                assert.deepEqual(normalize(a.s),normalize(b.s),'race state unchanged');
                assert.deepEqual(a.rng,b.rng,'RNG consumption unchanged');checkpoints++;
            }
            assert(!a.s.race); assert.deepEqual(normalize(a.s),normalize(b.s));
            assert.equal(a.disk[title+'@best'],b.disk[title+'@best']);
        }
        console.log('R20 baseline rule/RNG parity:',checkpoints,'paired frames, 16 standard/variant + jump/idle races');
    }
    console.log('R20 PB recovery, standard/variant isolation, old saves and deliberate keyboard drawing passed');
}
if(require.main === module)run();
module.exports = {boot};
