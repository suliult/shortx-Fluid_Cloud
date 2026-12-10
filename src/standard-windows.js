function showFloatingPrompt(opts) {
    var timeout = Number(opts.timeout);
    if (!isFinite(timeout) || timeout <= 0) timeout = 3000;
    return fluidOverlay("取消", function (win) {
        var wm = context.getSystemService(Context.WINDOW_SERVICE);
        var layout = new LinearLayout(context);
        layout.setOrientation(LinearLayout.HORIZONTAL);
        layout.setPadding(30, 30, 30, 30);
        layout.setGravity(Gravity.CENTER_VERTICAL);
        var bg = new GradientDrawable();
        setIntColor(bg, "setColor", Color.parseColor("#DD1F1F1F"));
        bg.setCornerRadius(60);
        layout.setBackground(bg);
        var iconView = new ImageView(context);
        var iconSize = 130;
        var iconParams = new LinearLayout.LayoutParams(iconSize, iconSize);
        iconParams.setMargins(0, 0, 30, 0);
        iconView.setLayoutParams(iconParams);
        try {
            var userId = opts.userId || 0;
            var userHandle = UserHandle.of(userId);
            var userContext = context.createPackageContextAsUser(opts.pkg, 0, userHandle);
            var userPm = userContext.getPackageManager();
            var icon = userPm.getApplicationIcon(opts.pkg);
            iconView.setImageDrawable(icon);
        } catch (e) {
            console.log("获取图标失败");
            iconView.setImageResource(android.R.drawable.sym_def_app_icon);
        }
        layout.addView(iconView);
        var textLayout = new LinearLayout(context);
        textLayout.setOrientation(LinearLayout.VERTICAL);
        textLayout.setLayoutParams(new LinearLayout.LayoutParams(0, -2, 1));
        var title = new TextView(context);
        title.setText(opts.title || "打开应用");
        title.setTextSize(18);
        title.setTypeface(null, android.graphics.Typeface.BOLD);
        setIntColor(title, "setTextColor", Color.WHITE);
        var subtitle = new TextView(context);
        subtitle.setText(opts.subtitle || "");
        subtitle.setTextSize(14);
        setIntColor(subtitle, "setTextColor", Color.LTGRAY);
        textLayout.addView(title);
        textLayout.addView(subtitle);
        layout.addView(textLayout);
        var btn = new TextView(context);
        btn.setText(opts.buttonText || "浮窗打开");
        btn.setTextSize(14);
        setIntColor(btn, "setTextColor", Color.WHITE);
        btn.setGravity(Gravity.CENTER);
        btn.setPadding(30, 20, 30, 20);
        var btnBg = new GradientDrawable();
        setIntColor(btnBg, "setColor", Color.parseColor("#44FFFFFF"));
        btnBg.setCornerRadius(60);
        btn.setBackground(btnBg);
        var btnParams = new LinearLayout.LayoutParams(-2, -2);
        btnParams.setMargins(30, 0, 0, 0);
        btn.setLayoutParams(btnParams);
        layout.addView(btn);
        layout.setOnClickListener(new View.OnClickListener({
            onClick: function () {
                win.close(opts.resultOnClick == null ? "click" : opts.resultOnClick);
            }
        }));
        btn.setOnClickListener(new View.OnClickListener({
            onClick: function () {
                win.close(opts.resultOnButton == null ? "button" : opts.resultOnButton);
            }
        }));
        var downY = 0;
        layout.setOnTouchListener(new View.OnTouchListener({
            onTouch: function (v, event) {
                switch (event.getAction()) {
                    case MotionEvent.ACTION_DOWN:
                        downY = event.getRawY();
                        return false;
                    case MotionEvent.ACTION_UP:
                        var upY = event.getRawY();
                        if (downY - upY > 100) {
                            win.close(opts.resultOnSwipe == null ? "swipe_close" : opts.resultOnSwipe);
                            return true;
                        } else if (upY - downY > 100) {
                            win.close(opts.resultOnSwipeDown == null ? "swipe_down" : opts.resultOnSwipeDown);
                            return true;
                        }
                        return false;
                }
                return false;
            }
        }));
        var params = new WindowManager.LayoutParams(
            parseInt(getScreenWidth(context) * 0.9), -2,
            WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE | WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
            PixelFormat.TRANSLUCENT
        );
        params.gravity = opts.gravity || (Gravity.BOTTOM | Gravity.CENTER_HORIZONTAL);
        params.x = opts.x || 0;
        params.y = opts.y == null ? 150 : opts.y;
        win.show(wm, layout, params);
        win.later(function () { win.close(opts.resultOnTimeout || "timeout"); }, timeout);
    });
}

function showOptionsDialog(options, titleText) {
    if (fluidCompat) return fluidNativeOption(options, titleText);
    return fluidOverlay("取消", function (win) {
        var wm = context.getSystemService(Context.WINDOW_SERVICE);
        var layout = new FrameLayout(context);
        var isDarkMode = (context.getResources().getConfiguration().uiMode
            & android.content.res.Configuration.UI_MODE_NIGHT_MASK)
            === android.content.res.Configuration.UI_MODE_NIGHT_YES;
        var shape = new GradientDrawable();
        var backgroundColor = isDarkMode ? "#343434" : "#FAFAFA";
        var textColor = isDarkMode ? Color.WHITE : Color.BLACK;
        setIntColor(shape, "setColor", Color.parseColor(backgroundColor));
        shape.setCornerRadius(30);
        if (!isDarkMode) setIntColor(shape, "setStroke", Color.parseColor("#22000000"), 2);
        layout.setBackground(shape);
        var displayMetrics = context.getResources().getDisplayMetrics();
        var maxWidth = displayMetrics.widthPixels * 0.8;
        var maxHeight = displayMetrics.heightPixels * 0.6;
        var params = new WindowManager.LayoutParams(
            WindowManager.LayoutParams.WRAP_CONTENT,
            WindowManager.LayoutParams.WRAP_CONTENT,
            WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE | WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
            PixelFormat.TRANSLUCENT
        );
        params.gravity = Gravity.CENTER;
        params.width = maxWidth;
        var scrollView = new ScrollView(context);
        var scrollParams = new FrameLayout.LayoutParams(
            FrameLayout.LayoutParams.MATCH_PARENT,
            FrameLayout.LayoutParams.WRAP_CONTENT
        );
        scrollView.setLayoutParams(scrollParams);
        var container = new LinearLayout(context);
        container.setOrientation(LinearLayout.VERTICAL);
        var titleView = new TextView(context);
        titleView.setText(titleText || "请选择");
        titleView.setTextSize(20);
        setIntColor(titleView, "setTextColor", textColor);
        titleView.setGravity(Gravity.CENTER);
        titleView.setTypeface(null, android.graphics.Typeface.BOLD);
        titleView.setPadding(40, 40, 40, 20);
        container.addView(titleView);

        scrollView.addView(container);
        layout.addView(scrollView);

        function sizeList() {
            if (scrollView.getHeight() > maxHeight) {
                var newParams = scrollView.getLayoutParams();
                newParams.height = maxHeight;
                scrollView.setLayoutParams(newParams);
            }
        }
        function makeOptionView(item) {
            if (typeof item === "string") {
                var simpleLayout = new LinearLayout(context);
                simpleLayout.setOrientation(LinearLayout.VERTICAL);
                simpleLayout.setPadding(30, 30, 30, 30);
                var labelView = new TextView(context);
                labelView.setText(item);
                labelView.setTextSize(16);
                setIntColor(labelView, "setTextColor", textColor);
                simpleLayout.addView(labelView);

                simpleLayout.setOnClickListener(new View.OnClickListener({
                    onClick: function () {
                        win.close(item);
                    }
                }));
                return simpleLayout;
            }
            var itemLayout = new LinearLayout(context);
            itemLayout.setOrientation(LinearLayout.HORIZONTAL);
            itemLayout.setPadding(30, 30, 30, 30);
            itemLayout.setGravity(Gravity.CENTER_VERTICAL);

            var iconView = new ImageView(context);
            var iconSize = 96;
            var iconParams = new LinearLayout.LayoutParams(iconSize, iconSize);
            iconParams.setMargins(0, 0, 30, 0);
            iconView.setLayoutParams(iconParams);
            if (item.pkg) {
                try {
                    var userId = item.userId || 0;
                    var userHandle = UserHandle.of(userId);
                    var userContext = context.createPackageContextAsUser(item.pkg, 0, userHandle);
                    var userPm = userContext.getPackageManager();
                    var icon = userPm.getApplicationIcon(item.pkg);
                    iconView.setImageDrawable(icon);
                } catch (e) {
                    console.log("获取图标失败");
                    iconView.setImageResource(android.R.drawable.sym_def_app_icon);
                }
                itemLayout.addView(iconView);
            } else if (item.icon) {
                var emoji = new TextView(context);
                emoji.setText(item.icon);
                emoji.setTextSize(20);
                emoji.setLayoutParams(iconParams);
                itemLayout.addView(emoji);
            } else {
                iconView.setImageResource(android.R.drawable.sym_def_app_icon);
                itemLayout.addView(iconView);
            }

            var textLayout = new LinearLayout(context);
            textLayout.setOrientation(LinearLayout.VERTICAL);

            var title = new TextView(context);
            title.setText(item.label || item.value || "未命名");
            title.setTextSize(16);
            setIntColor(title, "setTextColor", textColor);
            var desc = new TextView(context);
            desc.setText(item.desc || "");
            desc.setTextSize(13);
            setIntColor(desc, "setTextColor", isDarkMode ? Color.LTGRAY : Color.DKGRAY);

            textLayout.addView(title);
            textLayout.addView(desc);
            itemLayout.addView(textLayout);

            itemLayout.setOnClickListener(new View.OnClickListener({
                onClick: function () {
                    win.close(item.value);
                }
            }));
            return itemLayout;
        }
        for (var i = 0; i < options.length; i++) {
            container.addView(makeOptionView(options[i]));
        }
        win.show(wm, layout, params);
        win.afterLayout(scrollView, sizeList);
    });
}

function fluidCancelButton(parent, win, cancelValue) {
    var button = new Button(context);
    button.setText("取消");
    button.setOnClickListener(new View.OnClickListener({onClick: function () { win.close(cancelValue); }}));
    parent.addView(button);
}

function showStringListEditor(defaultValues, listname) {
    return fluidOverlay(null, function (win) {
        var wm = context.getSystemService(Context.WINDOW_SERVICE);
        var layout = new LinearLayout(context);
        layout.setOrientation(LinearLayout.VERTICAL);
        layout.setPadding(40, 40, 40, 40);
        setIntColor(layout, "setBackgroundColor", android.graphics.Color.parseColor("#FF2E2E2E"));
        var title = new TextView(context);
        title.setText(listname);
        setIntColor(title, "setTextColor", android.graphics.Color.WHITE);
        title.setTextSize(20);
        title.setGravity(android.view.Gravity.CENTER);
        title.setPadding(0, 0, 0, 30);
        layout.addView(title);
        var scrollView = new ScrollView(context);
        var scrollParams = new LinearLayout.LayoutParams(-1, dip2px(400));
        scrollView.setLayoutParams(scrollParams);
        var container = new LinearLayout(context);
        container.setOrientation(LinearLayout.VERTICAL);
        container.setPadding(0, 10, 0, 10);
        scrollView.addView(container);
        layout.addView(scrollView);
        var inputItems = [];
        function addInputItem(text) {
            var itemLayout = new LinearLayout(context);
            itemLayout.setOrientation(LinearLayout.HORIZONTAL);
            itemLayout.setPadding(0, 10, 0, 10);
            var et = new EditText(context);
            et.setText(text || "");
            setIntColor(et, "setTextColor", android.graphics.Color.WHITE);
            setIntColor(et, "setHintTextColor", android.graphics.Color.GRAY);
            setIntColor(et, "setBackgroundColor", android.graphics.Color.parseColor("#33FFFFFF"));
            et.setPadding(20, 20, 20, 20);
            et.setLayoutParams(new LinearLayout.LayoutParams(0, -2, 1));
            et.setInputType(android.text.InputType.TYPE_CLASS_TEXT);
            var delBtn = new TextView(context);
            delBtn.setText("✕");
            delBtn.setTextSize(18);
            setIntColor(delBtn, "setTextColor", android.graphics.Color.LTGRAY);
            delBtn.setPadding(30, 20, 30, 20);
            delBtn.setGravity(android.view.Gravity.CENTER);

            delBtn.setOnClickListener(new View.OnClickListener({
                onClick: function () {
                    container.removeView(itemLayout);
                    inputItems = inputItems.filter(function (item) {
                        return item !== et;
                    });
                }
            }));
            itemLayout.addView(et);
            itemLayout.addView(delBtn);
            container.addView(itemLayout);
            inputItems.push(et);
        }
        for (var i = 0; i < defaultValues.length; i++) {
            addInputItem(defaultValues[i]);
        }
        var addBtn = new TextView(context);
        addBtn.setText("＋ 新建");
        addBtn.setTextSize(16);
        setIntColor(addBtn, "setTextColor", android.graphics.Color.WHITE);
        addBtn.setPadding(20, 20, 20, 20);
        addBtn.setGravity(android.view.Gravity.CENTER);
        var addBg = new android.graphics.drawable.GradientDrawable();
        setIntColor(addBg, "setColor", android.graphics.Color.parseColor("#3344FF44"));
        addBg.setCornerRadius(20);
        addBtn.setBackground(addBg);
        var addParams = new LinearLayout.LayoutParams(-1, -2);
        addParams.setMargins(0, 30, 0, 10);
        addBtn.setLayoutParams(addParams);
        addBtn.setOnClickListener(new View.OnClickListener({
            onClick: function () {
                addInputItem("");
            }
        }));
        layout.addView(addBtn);
        var confirmBtn = new TextView(context);
        confirmBtn.setText("✔ 确认");
        confirmBtn.setTextSize(16);
        setIntColor(confirmBtn, "setTextColor", android.graphics.Color.WHITE);
        confirmBtn.setPadding(30, 20, 30, 20);
        confirmBtn.setGravity(android.view.Gravity.CENTER);

        var confirmBg = new android.graphics.drawable.GradientDrawable();
        setIntColor(confirmBg, "setColor", android.graphics.Color.parseColor("#4466CCFF"));
        confirmBg.setCornerRadius(30);
        confirmBtn.setBackground(confirmBg);
        var confirmParams = new LinearLayout.LayoutParams(-1, -2);
        confirmParams.setMargins(0, 10, 0, 0);
        confirmBtn.setLayoutParams(confirmParams);
        confirmBtn.setOnClickListener(new View.OnClickListener({
            onClick: function () {
                var result = [];
                for (var i = 0; i < inputItems.length; i++) {
                    result.push(String(inputItems[i].getText()));
                }
                win.close(result);
            }
        }));
        layout.addView(confirmBtn);
        fluidCancelButton(layout, win, false);
        var params = new android.view.WindowManager.LayoutParams(
            dip2px(360), -2,
            android.view.WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,
            android.view.WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE |
            android.view.WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
            android.graphics.PixelFormat.TRANSLUCENT
        );
        params.gravity = android.view.Gravity.TOP;
        win.show(wm, layout, params);
        win.afterLayout(layout, function () {
            params.flags = params.flags & ~android.view.WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE;
            wm.updateViewLayout(layout, params);

            if (inputItems.length > 0) {
                inputItems[0].requestFocus();
                var imm = context.getSystemService(Context.INPUT_METHOD_SERVICE);
                imm.showSoftInput(inputItems[0], android.view.inputmethod.InputMethodManager.SHOW_IMPLICIT);
            }
        });
    });
    function dip2px(dp) {
        var scale = context.getResources().getDisplayMetrics().density;
        return Math.floor(dp * scale + 0.7);
    }
}

function showsettingsui() {
    var keys = ["Top_Level_Domain", "Email_Keyword_List", "Use_https_keyword_list", "Extractioncode_Keyword_list", "link_blacklist_keywords", "Browser_PackageName_BlackList"];
    var draft = null;
    while (true) {
        var choice = fluidOverlay(null, function (win) {
            var wm = context.getSystemService(Context.WINDOW_SERVICE);
            var outerLayout = new LinearLayout(context);
            outerLayout.setOrientation(LinearLayout.VERTICAL);
            setIntColor(outerLayout, "setBackgroundColor", android.graphics.Color.parseColor("#FF2E2E2E"));
            outerLayout.setPadding(40, 40, 40, 40);
            var titleView = new TextView(context);
            titleView.setText("指令设置");
            titleView.setTextSize(20);
            titleView.setTypeface(null, android.graphics.Typeface.BOLD);
            setIntColor(titleView, "setTextColor", android.graphics.Color.WHITE);
            titleView.setGravity(android.view.Gravity.CENTER);
            titleView.setPadding(0, 0, 0, 30);
            outerLayout.addView(titleView);
            var scrollView = new ScrollView(context);
            scrollView.setFillViewport(true);
            scrollView.setLayoutParams(new LinearLayout.LayoutParams(-1, 0, 1));
            var scrollContent = new LinearLayout(context);
            scrollContent.setOrientation(LinearLayout.VERTICAL);
            scrollContent.setPadding(0, 0, 0, 0);
            scrollView.addView(scrollContent);
            outerLayout.addView(scrollView);
            var menuTitles = [
                "编辑顶级域名列表",
                "编辑电子邮箱列表",
                "编辑仅HTTPS可用列表",
                "编辑提取码关键词列表",
                "编辑黑名单关键词列表",
                "浏览器黑名单列表"
            ];

            for (var i = 0; i < menuTitles.length; i++) {
                var menuLayout = new LinearLayout(context);
                menuLayout.setOrientation(LinearLayout.HORIZONTAL);
                menuLayout.setGravity(android.view.Gravity.CENTER_VERTICAL);

                var menuText = new TextView(context);
                menuText.setText(menuTitles[i]);
                menuText.setTextSize(16);
                setIntColor(menuText, "setTextColor", android.graphics.Color.WHITE);
                menuText.setTypeface(null, android.graphics.Typeface.BOLD);
                menuText.setPadding(20, 20, 20, 20);
                menuText.setLayoutParams(new LinearLayout.LayoutParams(0, -2, 1));
                var arrow = new TextView(context);
                arrow.setText("＞");
                arrow.setTextSize(20);
                setIntColor(arrow, "setTextColor", android.graphics.Color.LTGRAY);
                arrow.setPadding(0, 20, 20, 20);
                menuLayout.addView(menuText);
                menuLayout.addView(arrow);
                var menuBg = new android.graphics.drawable.GradientDrawable();
                setIntColor(menuBg, "setColor", android.graphics.Color.parseColor("#33FFFFFF"));
                menuBg.setCornerRadius(20);
                menuLayout.setBackground(menuBg);
                var menuParams = new LinearLayout.LayoutParams(-1, -2);
                menuParams.setMargins(0, 10, 0, 10);
                menuLayout.setLayoutParams(menuParams);
                scrollContent.addView(menuLayout);
                (function (index) {
                    menuLayout.setOnClickListener(new View.OnClickListener({
                        onClick: function () {
                            win.close({list: index, title: menuTitles[index], fields: readFields()});
                        }
                    }));
                })(i);
            }
            var inputs = [];
            function readFields() {
                return inputs.map(function (input) { return String(input.getText()); });
            }
            var messagelist = [
                "小窗配置：\n竖屏高度",
                "横屏高度",
                "宽高比",
                "竖屏左侧留空",
                "横屏左侧留空",
                "竖屏上侧留空",
                "横屏上侧留空",
                "小窗参数",
                "流体云配置：\n流体云位置(顶部/底部)",
                "流体云位置偏移(上减下加)",
                "流体云显示超时(ms)",
                "其他：\n浏览器(自动/包名)",
                "允许出现在链接中的字符",
                "显示多用户",
                "显示吐司提示"
            ];
            var defaultValues = draft || config.Window_Configuration.concat([config.Launch_Windowing_Mode, config.Fluid_Cloud_Position, config.Fluid_Cloud_Position_Offset, config.Fluid_Cloud_timeout, config.browser, config.allowChar, config.show_Multiple_users, config.show_toast]);

            for (var i = 0; i < messagelist.length; i++) {
                var label = new TextView(context);
                label.setText(messagelist[i]);
                setIntColor(label, "setTextColor", android.graphics.Color.LTGRAY);
                label.setPadding(10, 15, 10, 5);
                scrollContent.addView(label);
                var et = new EditText(context);
                et.setHint("请输入内容");
                et.setText(String(defaultValues[i]));
                setIntColor(et, "setTextColor", android.graphics.Color.WHITE);
                setIntColor(et, "setHintTextColor", android.graphics.Color.GRAY);
                setIntColor(et, "setBackgroundColor", android.graphics.Color.parseColor("#33FFFFFF"));
                et.setPadding(20, 20, 20, 20);
                et.setLayoutParams(new LinearLayout.LayoutParams(-1, -2));
                et.setInputType(android.text.InputType.TYPE_CLASS_TEXT);
                scrollContent.addView(et);
                inputs.push(et);
            }
            var confirmBtn = new TextView(context);
            confirmBtn.setText("确定");
            confirmBtn.setTextSize(16);
            setIntColor(confirmBtn, "setTextColor", android.graphics.Color.WHITE);
            confirmBtn.setGravity(android.view.Gravity.CENTER);
            confirmBtn.setPadding(30, 20, 30, 20);
            var btnBg = new android.graphics.drawable.GradientDrawable();
            setIntColor(btnBg, "setColor", android.graphics.Color.parseColor("#44FFFFFF"));
            btnBg.setCornerRadius(30);
            confirmBtn.setBackground(btnBg);
            var btnParams = new LinearLayout.LayoutParams(-2, -2);
            btnParams.gravity = android.view.Gravity.END;
            btnParams.setMargins(0, 30, 0, 0);
            confirmBtn.setLayoutParams(btnParams);
            outerLayout.addView(confirmBtn);
            fluidCancelButton(outerLayout, win, null);
            confirmBtn.setOnClickListener(new View.OnClickListener({
                onClick: function () {
                    win.close({fields: readFields()});
                }
            }));
            var params = new android.view.WindowManager.LayoutParams(
                parseInt(screenWidth * 0.9), parseInt(screenHeight * 0.6),
                android.view.WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,
                android.view.WindowManager.LayoutParams.FLAG_NOT_TOUCH_MODAL |
                android.view.WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
                android.graphics.PixelFormat.TRANSLUCENT
            );
            params.gravity = android.view.Gravity.TOP;
            win.show(wm, outerLayout, params);
        });
        if (!choice) return "已取消设置";
        if (choice.list != null) {
            var key = keys[choice.list];
            draft = choice.fields;
            var edited = showStringListEditor(config[key], choice.title);
            if (edited === null) return "已取消设置";
            if (edited !== false) config[key] = edited;
            continue;
        }
        var result = choice.fields;
        config.Window_Configuration = [
            parseInt(result[0]),
            parseInt(result[1]),
            parseFloat(result[2]),
            parseInt(result[3]),
            parseInt(result[4]),
            parseInt(result[5]),
            parseInt(result[6])];
        config.Launch_Windowing_Mode = parseInt(result[7]);
        config.Fluid_Cloud_Position = result[8];
        config.Fluid_Cloud_Position_Offset = parseInt(result[9]);
        config.Fluid_Cloud_timeout = parseInt(result[10]);
        config.browser = result[11];
        config.allowChar = result[12];
        config.show_Multiple_users = ToBoolean(result[13]);
        config.show_toast = ToBoolean(result[14]);
        var configPath = ShortX_Path + "/data/Fluid_Cloud/config.json";
        writeConfigToFile(configPath, config, "一.配置版本：\n1.5\n二.字段解释：\nTop_Level_Domain：顶级域名列表\nEmail_Keyword_List：邮箱关键词列表\nExtractioncode_Keyword_list：提取码关键词列表\nUse_https_keyword_list：仅https可用的链接关键词列表（链接无请求头时使用）\nlink_blacklist_keywords：链接黑名单关键词列表(注意是链接内的关键词，不是包名)\nWindow_Configuration:小窗的大小与位置配置，从左到右依次为竖屏高度 横屏高度 宽高比 竖屏左侧留空 横屏左侧留空 竖屏上侧留空 横屏上侧留空\nLaunch_Windowing_Mode：可触发小窗的Windowsmode值，coloros为100(会自动识别，旧版本可能不能识别需要修改为100)，米，类原生为5\nFluid_Cloud_Position：流体云显示位置（顶部，底部）\nFluid_Cloud_Position_Offset:流体云位置偏移(向上偏移减小值向下偏移增加值)\nFluid_Cloud_timeout：流体云显示超时时长，超过设定毫秒数无动作浮窗消失\nbrowser:浏览器包名(填自动表示自动识别)\nBrowser_PackageName_BlackList：浏览器黑名单，识别到的默认浏览器在黑名单内时会重新寻找其他的浏览器\nallowChar:允许出现在链接中的字符\nshow_Multiple_users:显示多用户应用（true 开启/false 关闭）\nshow_toast:是否显示吐司提示(true 显示/false 不显示)\n\n三.配置：\n");
        return "已保存指令设置";
    }
}

function showFileEditorUI(filePath) {
    var before = fluidReadText(filePath);
    var edited = fluidOverlay(null, function (win) {
        var wm = context.getSystemService(Context.WINDOW_SERVICE);

        var layout = new LinearLayout(context);
        layout.setOrientation(LinearLayout.VERTICAL);
        layout.setPadding(40, 40, 40, 40);
        setIntColor(layout, "setBackgroundColor", android.graphics.Color.parseColor("#FF2E2E2E"));

        var title = new TextView(context);
        title.setText("规则编辑器(规则在下面)");
        title.setTextSize(20);
        setIntColor(title, "setTextColor", android.graphics.Color.WHITE);
        title.setGravity(android.view.Gravity.CENTER);
        title.setPadding(0, 0, 0, 30);
        layout.addView(title);
        var scrollView = new ScrollView(context);
        var scrollParams = new LinearLayout.LayoutParams(-1, dip2px(400));
        scrollView.setLayoutParams(scrollParams);
        var input = new EditText(context);
        setIntColor(input, "setTextColor", android.graphics.Color.WHITE);
        input.setHint("请输入内容...");
        setIntColor(input, "setHintTextColor", android.graphics.Color.GRAY);
        setIntColor(input, "setBackgroundColor", android.graphics.Color.parseColor("#33FFFFFF"));
        input.setPadding(20, 20, 20, 20);
        input.setMinHeight(dip2px(300));
        input.setGravity(android.view.Gravity.TOP);
        input.setInputType(android.text.InputType.TYPE_CLASS_TEXT | android.text.InputType.TYPE_TEXT_FLAG_MULTI_LINE);
        input.setSingleLine(false);
        input.setHorizontallyScrolling(false);
        input.setText(before == null ? "" : before);
        scrollView.addView(input);
        layout.addView(scrollView);
        var btnLayout = new LinearLayout(context);
        btnLayout.setOrientation(LinearLayout.HORIZONTAL);
        btnLayout.setGravity(android.view.Gravity.END);
        function makeBtn(text, bgColor, callback) {
            var btn = new TextView(context);
            btn.setText(text);
            setIntColor(btn, "setTextColor", android.graphics.Color.WHITE);
            btn.setTextSize(16);
            btn.setPadding(40, 20, 40, 20);
            btn.setGravity(android.view.Gravity.CENTER);
            var bg = new android.graphics.drawable.GradientDrawable();
            setIntColor(bg, "setColor", android.graphics.Color.parseColor(bgColor));
            bg.setCornerRadius(20);
            btn.setBackground(bg);
            btn.setOnClickListener(new View.OnClickListener({ onClick: callback }));
            var params = new LinearLayout.LayoutParams(-2, -2);
            params.setMargins(20, 40, 0, 0);
            btn.setLayoutParams(params);
            return btn;
        }
        var cancelBtn = makeBtn("取消", "#FF555555", function () {
            win.close(null);
        });
        var saveBtn = makeBtn("保存", "#FF3399FF", function () {
            win.close(String(input.getText()));
        });
        btnLayout.addView(cancelBtn);
        btnLayout.addView(saveBtn);
        layout.addView(btnLayout);
        var params = new android.view.WindowManager.LayoutParams(
            dip2px(360), -2,
            android.view.WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,
            android.view.WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE |
            android.view.WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
            android.graphics.PixelFormat.TRANSLUCENT
        );
        params.gravity = android.view.Gravity.TOP;
        win.show(wm, layout, params);
        win.afterLayout(layout, function () {
            params.flags = params.flags & ~android.view.WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE;
            wm.updateViewLayout(layout, params);
            input.requestFocus();
            var imm = context.getSystemService(Context.INPUT_METHOD_SERVICE);
            imm.showSoftInput(input, android.view.inputmethod.InputMethodManager.SHOW_IMPLICIT);
        });
    });
    if (edited === null || edited === before) return "未更改规则";
    if (fluidReadText(filePath) !== before) return "规则文件已更新，未覆盖其他修改";
    fluidWriteAtomic(filePath, edited);
    return "已保存规则文件";
    function dip2px(dp) {
        var scale = context.getResources().getDisplayMetrics().density;
        return Math.floor(dp * scale + 0.5);
    }
}
