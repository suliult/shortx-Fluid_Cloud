// Exercises two actual enable hooks and the settings menu against an isolated revision-5 data directory.
function checkCatalogUpgrade() {
    var root=Files.createTempDirectory('fluid-catalog-upgrade').toFile();
    var dir=new File(root,'shortx-upgrade/data/Fluid_Cloud');dir.mkdirs();
    function file(n){return new File(dir,n);}
    function text(n){return readFile(String(file(n)),'UTF-8');}
    function data(n){var t=text(n);return JSON.parse(t.slice(/^[\[{]/m.exec(t).index));}
    function clone(obj){return JSON.parse(JSON.stringify(obj));}
    function byName(list,n){return list.filter(function(r){return r.name===n;})[0];}
    function local(n,rows){put(file(n),'一.配置版本：\n2.2\n三.规则：\n'+JSON.stringify(rows,null,2));}
    function failed(fn,fragment){var error;try{fn();}catch(e){error=String(e);}ok(error && error.indexOf(fragment)>=0,'expected '+fragment+', got '+error);}
    var bName='ExLink · B站视频', otherName='ExLink · 光鸭云盘', noName='ShortX';
    try {
        var b=clone(byName(corpus.rules,bName));b.title='本地标题';b.check='local.player';delete b.requireExtract;
        var other=clone(byName(corpus.rules,otherName));other.title='其他本地标题';
        var no=clone(byName(corpus.nolinkrules,noName));no.message='个人提示';
        var mine={name:'我的独立规则',type:'pkg',pkg:'local.one',tigger:['localdomain']};
        local('rules.json',[mine,b,other]);local('nolinkrules.json',[no]);
        var remote=clone(corpus), remoteB=byName(remote.rules,bName);
        remoteB.rule=[{rule_text:'example://revision-six'}];remoteB.title='仓库标题';remoteB.message='新仓库字段';
        init([0],root,remote);
        var current=data('rules.json'), row=byName(current,bName);
        eq(row.check,'local.player','upgrade preserves target override');eq(row.title,'本地标题','upgrade preserves title');
        eq(row.rule[0].rule_text,'example://revision-six','unmodified jump follows cloud on v5 migration');
        eq(row.message,'新仓库字段','new remote field on first sync');ok(!row.requireExtract,'explicit field deletion kept');
        eq(current[0].name,mine.name,'custom rules keep priority');eq(current.length,remote.rules.length+1,'missing records on an old partial install are not tombstones');
        eq(byName(data('nolinkrules.json'),noName).message,'个人提示','independent no-link overrides');
        var patch=data('rules.sync.json').overrides[bName];eq(Object.keys(patch.set).sort().join(','),'check,title','store only changed fields');eq(patch.unset.join(','),'requireExtract','deleted field stored separately');
        // Local field deletion, remote-only additions and an explicit override that temporarily equals the cloud.
        remoteB.title='本地标题';remoteB.rule[0].rule_text='example://second';init([0],root,remote);
        remoteB.title='新的仓库标题';remoteB.rule[0].rule_text='example://third';
        var active=data('rules.json');var hiddenName='ExLink · 百度网盘';local('rules.json',active.filter(function(r){return r.name!==hiddenName;}));
        init([0],root,remote);row=byName(data('rules.json'),bName);
        eq(row.title,'本地标题','explicit pin survives cloud briefly agreeing');eq(row.rule[0].rule_text,'example://third','subsequent unedited field updates');ok(!byName(data('rules.json'),hiddenName),'local builtin deletion persists');
        // Even if only the second folder fails, neither catalog should be replaced with a partial download.
        var beforeLive=text('rules.json'),beforeState=text('rules.sync.json'),beforeOther=text('nolinkrules.json');
        var partial='var originalFetch=getnetconfig;getnetconfig=function(k){var a=originalFetch(k);if(k==="nolinkrules"){netruleerror[k]=[{filename:"fixture"}];return a.slice(1);}return a;};';
        failed(function(){init([0],root,remote,partial);},'规则下载不完整');
        ok(text('rules.json')===beforeLive && text('rules.sync.json')===beforeState && text('nolinkrules.json')===beforeOther,'partial network response preserves both working files and baseline');
        // Exercise the actual settings action; single reset, cancel and reset-all keep local-only rules.
        var changed=remote.rules.filter(function(r){return !!data('rules.sync.json').overrides[r.name];});
        var bIndex=changed.map(function(r){return r.name;}).indexOf(bName);
        var cancelled=route({picks:[4,0,bIndex,1]},root);ok(/取消/.test(cancelled.out) && beforeLive===text('rules.json'),'cancel restore does not write');
        var reset=route({picks:[4,0,bIndex,0]},root);ok(/已恢复 1 条/.test(reset.out),'reset just one rule: '+reset.out);
        row=byName(data('rules.json'),bName);eq(row.title,remoteB.title,'reset uses latest synchronized value');eq(row.check,remoteB.check,'reset all fields of requested rule');ok(row.requireExtract,'reset deleted field');
        eq(byName(data('rules.json'),otherName).title,'其他本地标题','unselected overrides untouched');ok(!byName(data('rules.json'),hiddenName),'unselected disabled builtin stays removed');
        var n=Object.keys(data('rules.sync.json').overrides).length;route({picks:[4,0,n,0]},root);
        eq(Object.keys(data('rules.sync.json').overrides).length,0,'all overrides in chosen category removed');ok(byName(data('rules.json'),mine.name) && byName(data('rules.json'),hiddenName),'keep custom and restore hidden builtin');eq(byName(data('nolinkrules.json'),noName).message,'个人提示','other category unchanged');
        // Interrupt between the working copy and metadata rename, then re-enable with a newer cloud catalog.
        active=data('rules.json');byName(active,bName).title='写入中断前的本地标题';local('rules.json',active);
        remoteB.rule[0].rule_text='example://interrupted';var interrupt='var atomic=fluidWriteAtomic;fluidWriteAtomic=function(p,t){if(p.endsWith("/rules.sync.json"))throw Error("fixture power interruption");return atomic(p,t);};';
        failed(function(){init([0],root,remote,interrupt);},'fixture power interruption');ok(file('rules.pending.json').isFile(),'journal retained');
        remoteB.rule[0].rule_text='example://recovered';init([0],root,remote);row=byName(data('rules.json'),bName);
        eq(row.title,'写入中断前的本地标题','override recovered');eq(row.rule[0].rule_text,'example://recovered','new remote route after recovery');ok(!file('rules.pending.json').exists(),'journal consumed');
    } finally {clean(root);}
}
