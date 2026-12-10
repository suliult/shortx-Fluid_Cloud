// Run from the repository root with Rhino 1.7.15: java -cp rhino.jar org.mozilla.javascript.tools.shell.Main -version 200 -opt 1 tests/routing.js
// Test the exported rule, including its on-device core write; substitute Android services and GitHub only.
var File = java.io.File, Files = java.nio.file.Files, cx = org.mozilla.javascript.Context.getCurrentContext();
var sep = '\n###------###\n';
var rule = JSON.parse(readFile('ShortX-Fluid_Cloud-3.8net.txt', 'UTF-8').split(sep)[0]);
var temp = Files.createTempDirectory('fluid-route-regression').toFile();
var device = new File(temp, 'shortx-test'), coreFile = new File(device, 'data/Fluid_Cloud/core-exlink-v7.js');
var flag = new File(coreFile.getParentFile(), 'overlay-v5.enabled'); device.mkdirs();
var corpus = {}, notice = rule.actions[1].IfActions[0];
['rules','nolinkrules'].forEach(function (dir) {
    var list = Array.prototype.slice.call(new File(dir).listFiles()).filter(function (f) { return String(f.getName()).endsWith('.json'); });
    function rank(f) { return /^00-exlink/.test(f.getName()) ? 0 : /^99-exlink/.test(f.getName()) ? 2 : 1; }
    list.sort(function (a,b) { return rank(a)-rank(b) || String(a.getName()).localeCompare(String(b.getName())); });
    corpus[dir]=list.map(function (f) { return JSON.parse(readFile(String(f),'UTF-8')); });
});
function eq(a,b,label) { if (String(a)!==String(b)) throw Error(label+': '+String(a)+' != '+String(b)); }
function ok(v,label) { if (!v) throw Error(label); }
function run(env,source) { return cx.evaluateString(env, source, '<shortx_js>',1,null); }
function deviceRoot(source, root) { return source.replace('"/data/system/"', JSON.stringify(String(root || temp))); }
function put(f, text) { Files.write(f.toPath(),new java.lang.String(text).getBytes('UTF-8')); }
function setup() {
    var realPackages = Packages;
    var fakeType = function () { return {newBuilder:function () {
        var obj={}; ['Title','Data','DataType','IsMultipleChoice','NeedConfirmAction','Cancelable','Style','FontScale','Message','Label','Value'].forEach(function(k){ obj['set'+k]=function(v){obj[k]=v;return obj;}; });
        obj.addTextFields=function(x){obj.field=x;return obj;}; obj.build=function(){return obj;};return obj;
    }}; };
    this.android = {app:realPackages.android.app, os:realPackages.android.os, view:realPackages.android.view, widget:realPackages.android.widget,
        graphics:realPackages.android.graphics, content:realPackages.android.content, net:realPackages.android.net, util:{DisplayMetrics:realPackages.android.util.DisplayMetrics,
            Base64:{encodeToString:function(b){return java.util.Base64.getEncoder().encodeToString(b);}}}}; this.Packages={tornaco:{apps:{shortx:{core:{proto:{action:{ShowListDialog:fakeType(),ShowListDialogDataType:{ShowListDialogDataType_Json:1},ShowToast:fakeType(),ShowTextFieldDialog:fakeType()},common:{DialogUiStyleSettings:fakeType(),TextFieldProp:fakeType()}}}}}}};
    this.org=realPackages.org; this.importClass=function(){}; this.importPackage=function(){};
    this.File=java.io.File;this.FileReader=java.io.FileReader;this.BufferedReader=java.io.BufferedReader;this.FileOutputStream=java.io.FileOutputStream;this.BufferedWriter=java.io.BufferedWriter;this.OutputStreamWriter=java.io.OutputStreamWriter;
    this.Gravity={TOP:1,BOTTOM:2,CENTER:4}; this.Context={WINDOW_SERVICE:'window'};this.DisplayMetrics=function(){};
    this.context={getSystemService:function(){return {getDefaultDisplay:function(){return {getMetrics:function(){}};}};},startActivity:function(){sysChoosers++;}};
    this.Uri={parse:function(x){return {getQuery:function(){return new java.net.URI(String(x)).getQuery();}};}};this.Intent=function(){};this.Intent.createChooser=function(){return {addFlags:function(){}};};
    this.ShowToast=Packages.tornaco.apps.shortx.core.proto.action.ShowToast;this.console={log:function(){}};
    this.picks=[];this.menus=[];this.attempts=[];this.copies=[];this.sysChoosers=0;this.installed=true;this.failure=false;this.hasAdaptive=false;
    var env=this;
    this.packageQueries=[];this.profileIds=[0];this.PackageManager={GET_META_DATA:1};
    this.context.getPackageManager=function(){return {getInstalledApplicationsAsUser:function(flags,user){
        env.packageQueries.push(user);
        var names=env.installed?['tv.danmaku.bili','tornaco.apps.shortx','com.guangshanyun.pan','com.baidu.netdisk']:[];
        return {size:function(){return names.length;},get:function(i){return {packageName:names[i]};}};
    }};};
    this.shortx={executeAction:function(obj){
        var map=new java.util.HashMap();
        if(obj.Data){
            var rows=JSON.parse(obj.Data);env.menus.push({caption:obj.Title,rows:rows});
            if (!env.picks.length) throw Error('Unexpected native menu: '+obj.Title);
            var k=env.picks.shift(); if(k>=0){ var list=new java.util.ArrayList();list.add(rows[k].__value);map.put('selectedListItem',list); }
        } else if (obj.field) { if (env.editValue != null) map.put('textFieldInput1',env.editValue); }
        return {contextData:map};
    }};
}
function scope() {
    var env=new org.mozilla.javascript.ImporterTopLevel(cx);
    org.mozilla.javascript.ScriptableObject.putConstProperty(env,'versionName','host');
    run(env,'('+setup.toString()+').call(this);'); return env;
}
function init(choices, root, fixture, extraStub) {
    var e=scope();e.picks=choices;
    run(e,'var fixtureCorpus='+JSON.stringify(fixture || corpus)+';');
    var src=deviceRoot(rule.hook.actionsOnEnabled[0].expression,root);
    var stubs='getnetconfig=function(k){rulesnum[k]=fixtureCorpus[k].length;return fixtureCorpus[k];};\n';
    // Raise at the first Android window handler. Compatibility mode must never reach it.
    run(e,'var Handler=function(){throw Error("custom window reached");}; var Looper={getMainLooper:function(){return {equals:function(){return false;}};},myLooper:function(){return null;}};');
    return String(run(e,stubs+(extraStub || '')+'\n'+src));
}
var platform=[
    'getOpenApps=function(uri){return hasAdaptive && /^https?:/.test(uri) && !/^https?:\\/\\/example\\.com$/.test(uri) ? ["os.viewer"] : ["browser.test"];};',
    'getAllUserIds=function(){return profileIds;};getDefaultBrowserPackageName=function(){return "browser.test";};',
    'getAppName=function(pkg){return {"tv.danmaku.bili":"哔哩哔哩","browser.test":"浏览器","os.viewer":"系统应用"}[pkg]||pkg;};',
    'getForegroundAppPackageName=function(){return null;};CopyText=function(v){copies.push(String(v));};',
    'launchWithMode=function(kind,data,config,free,mode,pkg){attempts.push([pkg,data,mode]); if(failure)throw Error("No Activity found: "+data);};',
    'if(typeof floatChoice!=="undefined") showFloatingPrompt=function(){return floatChoice;};'
].join('\n')+'\n';
var clip='https://www.bilibili.com/video/BV1secret123?note=fixture-private-note';
function route(opts, root) {
    var e=scope();Object.keys(opts).forEach(function(k){e[k]=opts[k];});
    var action=opts.tap?notice.clickAction[0]:rule.actions[0];var value=String(run(e,deviceRoot(action.expression,root)));
    ok(!/fixture-private-note|BV1secret123|bilibili:\/\/|https?:\/\//.test(value),'route log leaked input: '+value);
    ok(!/fixture-private-note|BV1secret123/.test(JSON.stringify(e.menus)),'menu data leaked input');
    return {out:value,picks:e.menus,attempts:e.attempts,copies:e.copies,sys:e.sysChoosers,queries:e.packageQueries};
}
function clean(f){if(f.isDirectory()) Array.prototype.forEach.call(f.listFiles(),clean);f.delete();}
load('tests/catalog.js');
load('tests/windows.js');
try {
    var ids=scope();ids.clipboardContent=clip;var key=String(run(ids,rule.ruleInstanceIdGenerator.expression));
    ok(/^fluid-cloud-[0-9a-f]+$/.test(key) && key===String(run(ids,rule.ruleInstanceIdGenerator.expression)),'private and stable instance ID');
    ids.clipboardContent='a different copy';ok(key!==String(run(ids,rule.ruleInstanceIdGenerator.expression)),'different copies remain independent');
    var installedResult=init([0]);ok(installedResult.indexOf('写入成功:')===0 && coreFile.isFile() && !flag.exists(),'compatibility install without a window');
    try {init([1]);throw Error('no window');}catch(e){ok(String(e).indexOf('custom window reached')>=0 && flag.isFile(),'standard is opt-in before first window: '+e);}
    init([-1]);ok(!flag.exists(),'dismiss on enable defaults to compatibility');
    var realCore=readFile(String(coreFile),'UTF-8');cx.compileString(realCore,'installed-v7.js',1,null);
    checkStandardWindows(rule.hook.actionsOnEnabled[0].expression,realCore);
    put(coreFile,platform+realCore);
    var wait=route({factTag:'剪切板',clipboardContent:clip});ok(wait.out.indexOf('待点通知：命中「ExLink · B站视频」')===0 && wait.attempts.length===0 && wait.picks.length===0,'notification before launch: '+wait.out);
    var e=scope();e.jsRet=wait.out;ok(run(e,rule.actions[1].If[0].expression),'notification condition');
    var opened=route({tap:true,clipboardContent:clip,picks:[0]});ok(opened.out.indexOf('已请求全屏打开「哔哩哔哩」')>=0 && opened.attempts[0][1]==='bilibili://video/BV1secret123','snapshot click dispatch: '+opened.out);
    var alt=route({factTag:'选中',selectedText:clip,picks:[3]});ok(/另选打开方式.*默认浏览器.*已请求小窗/.test(alt.out) && alt.attempts[0][0]==='browser.test','chosen candidate, not first match: '+alt.out);
    var missing=route({tap:true,factTag:'剪切板',clipboardContent:clip,installed:false,picks:[0]});ok(/目标应用不可用.*默认浏览器.*已请求全屏/.test(missing.out),'missing target fallback: '+missing.out);
    var unknown='https://example.com/view?note=fixture-private-note';var fallback=route({factTag:'选中',selectedText:unknown,picks:[0]});ok(/未命中规则.*默认浏览器.*已请求全屏/.test(fallback.out),'unmatched browser: '+fallback.out);
    var adaptive=route({factTag:'选中',selectedText:unknown,hasAdaptive:true,picks:[0]});ok(/系统识别的应用.*系统应用/.test(adaptive.out),'adaptive target');
    var canceled=route({factTag:'选中',selectedText:clip,picks:[-1]});ok(/已取消/.test(canceled.out) && !canceled.attempts.length,'native back');
    var denied=route({factTag:'选中',selectedText:clip,picks:[0],failure:true});ok(denied.out.indexOf('执行失败，命中「ExLink · B站视频」')===0 && denied.out.indexOf('已请求')<0,'failed request does not claim success');
    var choose=route({factTag:'选中',selectedText:clip,picks:[5]});ok(/最终目标未知/.test(choose.out) && choose.sys===1,'system chooser');
    var copy=route({factTag:'选中',selectedText:clip,picks:[6]});ok(/已复制/.test(copy.out) && copy.copies.length && readFile(String(new File(coreFile.getParentFile(),'recordcopy.json'))).indexOf('bilibili')<0,'copy without plaintext marker');
    var dedup=route({factTag:'剪切板',clipboardContent:copy.copies[0]});ok(/刚复制/.test(dedup.out),'own copy suppression: '+dedup.out);
    ok(/未命中无链接/.test(route({factTag:'剪切板',clipboardContent:'just words'}).out),'unmatched text stays quiet');
    var words=route({tap:true,factTag:'剪切板',clipboardContent:'打开shortx',picks:[0]});ok(/命中「ShortX」.*已请求全屏/.test(words.out) && words.attempts[0][0]==='tornaco.apps.shortx','no-link action: '+words.out);
    var converted=route({factTag:'剪切板',clipboardContent:'example点com'});ok(/待点通知：命中「点转义」/.test(converted.out),'converted link still posts notification: '+converted.out);
    var emptyConvert=route({factTag:'剪切板',clipboardContent:'一点意思'});ok(/未识别到转换后的链接/.test(emptyConvert.out),'non-URL conversion should end quietly');
    var cfg=new File(coreFile.getParentFile(),'config.json'), originalCfg=readFile(String(cfg),'UTF-8');
    var edit=route({picks:[1,-1],editValue:'{"browser":"changed"}'});ok(/原文件未改变/.test(edit.out) && originalCfg===readFile(String(cfg),'UTF-8'),'cancel native editor without file changes');
    var many=route({factTag:'剪切板',clipboardContent:clip+' '+unknown});ok(/待点通知：识别到 2/.test(many.out),'multi-link notice: '+many.out);
    var manyOpen=route({tap:true,clipboardContent:clip+' '+unknown,picks:[1,0]});ok(/默认浏览器/.test(manyOpen.out) && manyOpen.picks.length===2,'select second link');
    var first='https://example.net/first',second='https://example.com/second';
    var ordered=route({tap:true,clipboardContent:first+' '+second+' '+first,picks:[0,0]});
    eq(ordered.attempts[0][1],first,'different domain suffixes cannot reorder links');eq(ordered.picks[0].rows.length,4,'repeated links keep their first position');
    var markdown=route({tap:true,clipboardContent:'[甲]('+first+')[乙]('+second+')',picks:[1,0]});eq(markdown.attempts[0][1],second,'adjacent Markdown links');
    var labelled=route({tap:true,clipboardContent:unknown+' '+clip,picks:[1,0]});ok(/2 · .*B站视频/.test(labelled.picks[0].rows[1]['选项']),'rule label follows the original position');
    var magnet='magnet:?xt=urn:btih:fixture&tr=https://tracker.example.org/announce';
    var mixed=route({tap:true,clipboardContent:first+' '+magnet+' '+second,picks:[1,0]});eq(mixed.attempts[0][1],magnet,'opaque link remains in position with intact tracker');eq(mixed.picks[0].rows.length,5,'tracker not treated as another link');
    var cloud='https://guangyapan.com/s/demo',baidu='https://pan.baidu.com/s/1AbC32';
    var codes=cloud+' 提取码： OneA '+baidu+' 提取码：TwoB';
    var aCode=route({tap:true,clipboardContent:codes,picks:[0,0]});eq(JSON.stringify(aCode.copies),'["OneA"]','copy only the selected share’s unused code');
    var bCode=route({tap:true,clipboardContent:codes,picks:[1,0]});ok(bCode.attempts[0][1].indexOf('pwd=TwoB')>=0 && !bCode.copies.length,'code in selected deep link is not copied');
    var inlineCode=route({tap:true,clipboardContent:cloud+'?pwd=OneA 提取码：OneA',picks:[0]});ok(inlineCode.attempts[0][1].indexOf('pwd=OneA')>=0 && !inlineCode.copies.length,'code passed through original query');
    var otherCode=route({tap:true,clipboardContent:cloud+'?pwd=OneA-other 提取码：OneA',picks:[0]});eq(JSON.stringify(otherCode.copies),'["OneA"]','a prefix of a different password is not the access code');
    var editRulesFile=new File(coreFile.getParentFile(),'rules.json'), oldRulesText=readFile(String(editRulesFile),'UTF-8');
    var rulesAt=/^\[/m.exec(oldRulesText).index, withDerived=JSON.parse(oldRulesText.slice(rulesAt));
    withDerived.unshift({name:'测试间接提取码',type:'url',check:'tv.danmaku.bili',tigger:['derived[.]net'],Custom_variable:[{name:'encoded',action:'uriEncode',text:'code'}],rule:[{rule_text:'example://open/【encoded】'}]});
    try {put(editRulesFile,oldRulesText.slice(0,rulesAt)+JSON.stringify(withDerived));var derived=route({tap:true,clipboardContent:'https://derived.net/a 提取码：OneA',picks:[0]});eq(derived.attempts[0][1],'example://open/OneA','derived variable in destination');eq(derived.copies.length,0,'no second copy of indirectly consumed code');} finally {put(editRulesFile,oldRulesText);}
    var noCode=route({tap:true,clipboardContent:cloud+' 提取码：',picks:[0]});ok(noCode.attempts.length===1 && !noCode.copies.length,'dangling code label still launches');
    var nextLink=route({tap:true,clipboardContent:cloud+' 提取码： '+baidu+' 提取码：TwoB',picks:[0,0]});ok(nextLink.attempts.length===1 && !nextLink.copies.length,'missing code cannot consume the next URL or its code');
    var copyShare=route({tap:true,clipboardContent:cloud+' 提取码：OneA',picks:[6]});eq(JSON.stringify(copyShare.copies),JSON.stringify([cloud+' 提取码：OneA']),'one clipboard write for URL and separate code');
    ok(/刚复制/.test(route({factTag:'剪切板',clipboardContent:copyShare.copies[0]}).out),'combined share copy does not retrigger');
    var backedOut=route({tap:true,clipboardContent:cloud+' 提取码：OneA',picks:[-1]});ok(!backedOut.attempts.length && !backedOut.copies.length,'cancel leaves clipboard untouched');
    ok(!/OneA|TwoB/.test(JSON.stringify(aCode.picks)+aCode.out+bCode.out),'access codes stay out of menus and logs');
    eq(JSON.stringify(wait.queries),'[0]','all matching rules share one successful scan');eq(JSON.stringify(opened.queries),'[0]','notification tap checks installations again');
    var profiles=route({factTag:'剪切板',clipboardContent:clip,profileIds:[0,10],installed:false});eq(JSON.stringify(profiles.queries),'[0,10]','one scan even for each empty profile');
    ok(/上下文已失效/.test(route({tap:true}).out),'old notification without a snapshot');
    ok(/当前页面未提供链接/.test(route({factTag:'微信',activityIntentUri:'unused'}).out),'web trigger without a link');
    var qq=route({factTag:'QQ',activityIntentUri:'intent:#Intent;S.url='+encodeURIComponent(clip)+';end'});ok(/待点通知：命中/.test(qq.out),'QQ URI');
    var manual=route({picks:[0,1]});ok(/已切换为标准/.test(manual.out) && flag.isFile(),'mode switch in a native menu');
    var normal=route({factTag:'剪切板',clipboardContent:clip,floatChoice:'fullscreen'});ok(/命中.*已请求全屏/.test(normal.out) && normal.attempts.length===1,'standard float launch');
    var small=route({factTag:'剪切板',clipboardContent:clip,floatChoice:'window'});ok(/命中.*已请求小窗/.test(small.out) && small.attempts.length===1 && small.attempts[0][2]==='window','standard small window');
    ok(/浮窗超时/.test(route({factTag:'剪切板',clipboardContent:clip,floatChoice:'timeout'}).out),'standard timeout');
    var switchBack=route({picks:[0,0]});ok(/已切换为兼容/.test(switchBack.out) && !flag.exists(),'switch back before custom settings');
    ok(notice.clickAction.length===2 && rule.hook.actionsOnDisabled[0]['@type']==='type.googleapis.com/RemovePPN' && notice.tag===rule.hook.actionsOnDisabled[0].tag,'notification click chain and disable cleanup');
    checkCatalogUpgrade();
    print('PASS: exported window lifecycle, standard and native routing, notification actions, privacy, ordered links and per-link codes, per-profile queries, v5 migration, partial sync, reset and interrupted-write recovery.');
} finally {clean(temp);}
