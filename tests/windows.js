// Drive the actual enable and installed window code with a deterministic Android UI queue.
function checkStandardWindows(enable, core) {
    function block(src, stage) { return src.split('// BEGIN '+stage+' windows\n')[1].split('// END '+stage+' windows')[0]; }
    var queue, clock, serial, onMain, interruptAt, ui, root, params, removals, immediate, releases, saved, disk, actions;
    var behavior, onShow, platform = {}, nativeJava = Packages.java;
    function enqueue(owner, fn, ms) { queue.push({owner:owner,fn:fn,at:clock+ms,id:serial++});return true; }
    function forget(owner, fn) { queue=queue.filter(function(x){return x.owner!==owner || (fn && x.fn!==fn);}); }
    function step() {
        if (!queue.length) throw Error('waiting without a UI event');
        queue.sort(function(a,b){return a.at-b.at || a.id-b.id;});var event=queue.shift();clock=event.at;onMain=true;
        try { event.fn.run(); } finally { onMain=false; }
    }
    function os(fn, ms) { enqueue(platform,{run:fn},ms); }
    function reset(fn, how) { queue=[];clock=serial=removals=immediate=releases=actions=0;root=params=null;interruptAt=-1;onMain=false;behavior=how||'normal';onShow=fn;saved=null; }
    function Handler() { this.post=function(r){return enqueue(this,r,0);};this.postDelayed=function(r,ms){return enqueue(this,r,ms);};this.removeCallbacks=function(r){forget(this,r);};this.removeCallbacksAndMessages=function(){forget(this);}; }
    var main={equals:function(l){return l===main;}};
    var Looper={getMainLooper:function(){return main;},myLooper:function(){return onMain?main:null;}};
    function Runnable(o){return o;}
    function Latch(){var signaled=false;this.countDown=function(){signaled=true;releases++;};this.await=function(){
        var steps=0;while(!signaled){if(interruptAt===steps++)throw Error('interrupted');if(steps>100)throw Error('UI did not complete');step();}
    };}
    var java={util:{concurrent:{CountDownLatch:Latch,atomic:{AtomicBoolean:function(x){this.get=function(){return x;};this.set=function(v){x=v;};}}}}};
    function Widget(){this.children=[];this.parent=null;this.attached=false;this.enabled=true;}
    var proto=Widget.prototype;
    'setOrientation setPadding setGravity setBackground setTextSize setTypeface setMargins setCornerRadius setLayoutParams setImageResource setFillViewport setInputType setHint setMinHeight setSingleLine setHorizontallyScrolling requestFocus setBackgroundDrawable setTextColor(int) setHintTextColor(int) setColor(int) setStroke(int,int) setBackgroundColor(int)'.split(' ').forEach(function(k){proto[k]=function(){};});
    proto.setText=function(text){this.text=String(text);};proto.getText=function(){return this.text;};proto.setEnabled=function(x){this.enabled=x;};proto.isEnabled=function(){return this.enabled;};
    proto.addView=function(v){this.children.push(v);};proto.setOnClickListener=function(v){this.click=v;};proto.setOnTouchListener=function(v){this.touch=v;};
    proto.addOnAttachStateChangeListener=function(v){this.listener=v;};proto.removeOnAttachStateChangeListener=function(v){if(this.listener===v)this.listener=null;};
    proto.isAttachedToWindow=function(){return this.attached;};proto.getParent=function(){return this.parent;};proto.getHeight=function(){return 100;};
    proto.post=function(r){return enqueue(this,r,4);};proto.removeCallbacks=function(r){forget(this,r);};
    function detach(v){if(v.attached){v.listener.onViewDetachedFromWindow(v);v.parent=null;v.attached=false;}}
    var wm={getDefaultDisplay:function(){return {getMetrics:function(m){m.widthPixels=600;m.heightPixels=1000;}};},
        addView:function(v,p){if(behavior==='deny')throw Error('permission denied');root=v;params=p;if(behavior==='never attached')return;v.parent=wm;v.attached=true;v.listener.onViewAttachedToWindow(v);if(onShow)onShow(v);},
        removeView:function(v){removals++;if(behavior==='stuck'||behavior==='retry')throw Error('remove denied');os(function(){detach(v);},20);},
        removeViewImmediate:function(v){immediate++;if(behavior==='stuck')throw Error('still attached');detach(v);},updateViewLayout:function(v){ok(v.attached,'late keyboard update');}};
    function lookup(v,pred){if(pred(v))return v;for(var i=0;i<v.children.length;i++){var found=lookup(v.children[i],pred);if(found)return found;}return null;}
    function click(v){v.click.onClick(v);}function byText(v,text){return lookup(v,function(x){return x.text===text;});}
    var LinearLayout=Widget, TextView=Widget, ScrollView=Widget, Button=Widget, FrameLayout=Widget, GradientDrawable=Widget, ImageView=Widget, EditText=Widget;
    Widget.LayoutParams=Widget;var WindowManager={LayoutParams:Widget}, Gravity={},PixelFormat={},MotionEvent={ACTION_DOWN:0,ACTION_UP:1};
    var View={OnClickListener:Runnable,OnTouchListener:Runnable,OnAttachStateChangeListener:Runnable},Context={WINDOW_SERVICE:'window',INPUT_METHOD_SERVICE:'keyboard'};
    var Color={parseColor:function(){return -1;}};var android={view:{View:View,Gravity:Gravity,WindowManager:WindowManager,inputmethod:{InputMethodManager:{}}},graphics:{Color:Color,Typeface:{},PixelFormat:PixelFormat,drawable:{GradientDrawable:Widget}},content:{res:{Configuration:{}}},R:{drawable:{}},text:{InputType:{}}};
    var context={getSystemService:function(name){return name==='window'?wm:{showSoftInput:function(){}};},getResources:function(){return {getConfiguration:function(){return {uiMode:0};},getDisplayMetrics:function(){return {widthPixels:600,heightPixels:1000,density:1};}};}};
    var fluidCompat=false,console={log:function(){}},screenWidth=600,screenHeight=1000;function getScreenWidth(){return screenWidth;}function DisplayMetrics(){}
    var shortx={executeAction:function(){actions++;}}, PackagesStub={tornaco:{apps:{shortx:{core:{proto:{action:{WriteLocalVar:{newBuilder:function(){return {setVarName:function(){return this;},setValueAsString:function(){return this;},build:function(){return {};}};}}}}}}}}};
    function fluidReadText(){return disk;}function fluidWriteAtomic(path,value){saved=disk=value;}
    var config={Window_Configuration:[1200,1100,0.6,200,150,400,80],Launch_Windowing_Mode:5,Fluid_Cloud_Position:'顶部',Fluid_Cloud_Position_Offset:10,Fluid_Cloud_timeout:3000,browser:'自动',allowChar:'abc',show_Multiple_users:true,show_toast:true,Top_Level_Domain:['com']};
    var ShortX_Path='test';function ToBoolean(s){return s==='true';}function writeConfigToFile(path,c){saved=JSON.stringify(c);}
    // Supply the imported Android and protobuf classes; keep real JVM overload dispatch for the color test below.
    ui=(function(Packages){return eval(block(enable,'enable')+'\n'+block(core,'standard')+'\n({color:setIntColor,prompt:showFloatingPrompt,options:showOptionsDialog,countdown:showCountdownDialogBox,file:showFileEditorUI,settings:showsettingsui})');})(PackagesStub);
    function prompt(){return ui.prompt({resultOnClick:'fullscreen',resultOnButton:'window',resultOnSwipe:false,resultOnTimeout:'timeout',timeout:15,y:0});}
    function expectError(fn,text){var message='';try{fn();}catch(e){message=String(e);}ok(message.indexOf(text)>=0,'expected '+text+'; got '+message);}
    function clean(){ok(root && !root.attached && !root.listener && queue.length===0,'window or callback retained');}
    var sb=new nativeJava.lang.StringBuilder();ui.color(sb,'append',0xffff0000);eq(sb.toString(),'-65536','signed int overload');
    reset(function(v){os(function(){click(v);},1);os(function(){click(byText(v,'浮窗打开'));},2);});
    eq(prompt(),'fullscreen','first click wins');eq(removals,1,'exactly one removal');eq(clock,21,'waited for detach beyond timeout');eq(params.y,0,'zero offset');clean();
    reset(function(v){os(function(){click(byText(v,'浮窗打开'));},1);});eq(prompt(),'window','small window button');clean();
    reset();eq(prompt(),'timeout','no input');eq(clock,35,'timeout then detach');clean();
    reset(function(v){os(function(){detach(v);},1);});eq(prompt(),'取消','OS detach cancels');eq(removals,0,'no removal of externally detached window');clean();
    reset(function(v){os(function(){var ev=function(a,y){return {getAction:function(){return a;},getRawY:function(){return y;}};};v.touch.onTouch(v,ev(0,200));v.touch.onTouch(v,ev(1,0));},1);});ok(prompt()===false,'explicit false gesture is preserved');clean();
    reset(null,'deny');expectError(function(){ui.options(['取消'],'打开方式');},'无法显示流体云窗口');eq(releases,1,'denied picker released waiter');
    reset(null,'never attached');expectError(function(){ui.options(['取消'],'打开方式');},'无法显示流体云窗口');eq(clock,3000,'never displayed picker has bounded wait');clean();
    reset();onMain=true;expectError(prompt,'无法在主线程等待');eq(queue.length,0,'never blocks the main looper');
    reset(function(v){os(function(){click(lookup(v,function(x){return x.click && byText(x,'取消');}));},1);});
    eq(ui.options(['取消'],'打开方式'),'取消','picker cancellation');clean();
    reset(function(v){os(function(){click(v);},1);},'retry');eq(prompt(),'fullscreen','retry removal');eq(immediate,1,'one retry');clean();
    reset(function(v){os(function(){click(v);},1);},'stuck');expectError(prompt,'无法关闭流体云窗口');ok(root.attached && root.listener,'failed removal keeps detach observer');behavior='normal';detach(root);while(queue.length)step();clean();
    reset();interruptAt=1;expectError(prompt,'流体云窗口已中断');while(queue.length)step();clean();
    reset(function(v){os(function(){click(byText(v,'下一步'));},1100);});ui.countdown('说明','测试',1);eq(actions,1,'countdown closes before continuing');clean();
    reset(function(v){os(function(){detach(v);},1);});expectError(function(){ui.countdown('说明','测试',10);},'说明窗口已关闭');eq(actions,0,'external detach never confirms');clean();
    reset(function(v){os(function(){click(byText(v,'取消'));},1);});disk='original';eq(ui.file('rules'),'未更改规则','cancel editor');ok(saved===null,'cancel cannot write');clean();
    reset(function(v){os(function(){byText(v,'original').setText('edited');disk='changed by sync';click(byText(v,'保存'));},1);});disk='original';ok(/未覆盖/.test(ui.file('rules')) && saved===null,'preserve concurrent edit');clean();
    reset(function(v){os(function(){byText(v,'original').setText('edited');click(byText(v,'保存'));},1);});disk='original';eq(ui.file('rules'),'已保存规则文件','save editor');eq(saved,'edited','file result');clean();
    var pages=0, prior=null;
    reset(function(v){if(prior)ok(!prior.attached && !prior.listener,'previous editor detached before next page');prior=v;pages++;
        os(function(){if(pages===1){byText(v,'3000').setText('4500');click(lookup(v,function(x){return x.click && byText(x,'编辑顶级域名列表');}));}
            else if(pages===2){byText(v,'com').setText('net');click(byText(v,'✔ 确认'));}
            else {ok(!!byText(v,'4500'),'draft survived navigation');click(byText(v,'确定'));}},10);});
    eq(ui.settings(),'已保存指令设置','settings result');eq(pages,3,'settings page traversal');eq(JSON.parse(saved).Top_Level_Domain[0],'net','list edit');eq(JSON.parse(saved).Fluid_Cloud_timeout,4500,'draft saved');clean();
}
