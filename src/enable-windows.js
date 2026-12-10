function showCountdownDialogBox(title, text, time) {
    if (fluidCompat) {
        showToast(title === "使用说明" ? "流体云兼容模式：正在同步规则，复制链接后点通知选择应用" : String(title));
        return;
    }
    var confirmed = fluidOverlay(false, function (win) {
        var windowManager = context.getSystemService(Context.WINDOW_SERVICE);
        var metrics = new DisplayMetrics();
        windowManager.getDefaultDisplay().getMetrics(metrics);
        var screenWidth = metrics.widthPixels;
        var screenHeight = metrics.heightPixels;

        var layout = new LinearLayout(context);
        layout.setOrientation(LinearLayout.VERTICAL);
        var backgroundDrawable = new android.graphics.drawable.GradientDrawable();
        setIntColor(backgroundDrawable, "setColor", Color.WHITE);
        backgroundDrawable.setCornerRadius(50);
        layout.setBackground(backgroundDrawable);
        layout.setPadding(40, 40, 40, 40);

        var layoutParams = new WindowManager.LayoutParams(
            parseInt(screenWidth * 0.9),
            parseInt(screenHeight * 0.8),
            WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,
            WindowManager.LayoutParams.FLAG_NOT_TOUCH_MODAL | WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
            PixelFormat.TRANSLUCENT
        );
        layoutParams.gravity = Gravity.CENTER;

        var titleView = new TextView(context);
        titleView.setText(title);
        titleView.setTextSize(22);
        setIntColor(titleView, "setTextColor", Color.BLACK);
        titleView.setGravity(Gravity.CENTER);
        titleView.setPadding(0, 0, 0, 20);
        layout.addView(titleView);

        var scrollView = new ScrollView(context);
        var scrollParams = new LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.MATCH_PARENT,
            0,
            1
        );
        scrollView.setLayoutParams(scrollParams);

        var textView = new TextView(context);
        textView.setText(text);
        textView.setTextSize(18);
        setIntColor(textView, "setTextColor", Color.DKGRAY);
        textView.setGravity(Gravity.LEFT);
        scrollView.addView(textView);
        layout.addView(scrollView);

        var buttonLayout = new LinearLayout(context);
        buttonLayout.setOrientation(LinearLayout.HORIZONTAL);
        buttonLayout.setGravity(Gravity.CENTER);
        buttonLayout.setPadding(0, 30, 0, 0);
        layout.addView(buttonLayout);

        var closeButton = new Button(context);
        closeButton.setText("下一步 (" + time + ")");
        setIntColor(closeButton, "setTextColor", Color.WHITE);
        closeButton.setEnabled(false);

        function createRoundedDrawable(color) {
            var drawable = new android.graphics.drawable.GradientDrawable();
            setIntColor(drawable, "setColor", color);
            drawable.setCornerRadius(30);
            return drawable;
        }
        closeButton.setBackgroundDrawable(createRoundedDrawable(Color.parseColor("#BDBDBD")));

        buttonLayout.addView(closeButton);

        var secondsRemaining = time;
        function tick() {
            if (--secondsRemaining > 0) {
                closeButton.setText("下一步 (" + secondsRemaining + ")");
                win.later(tick, 1000);
            } else {
                closeButton.setEnabled(true);
                closeButton.setText("下一步");
                closeButton.setBackgroundDrawable(createRoundedDrawable(Color.parseColor("#08C661")));
            }
        }
        closeButton.setOnClickListener(new View.OnClickListener({
            onClick: function () {
                if (!closeButton.isEnabled()) return;
                win.close(true);
            }
        }));
        win.show(windowManager, layout, layoutParams);
        win.later(tick, 1000);
    });
    if (!confirmed) throw new Error("流体云说明窗口已关闭，请重新启用指令");
    shortx.executeAction(Packages.tornaco.apps.shortx.core.proto.action.WriteLocalVar.newBuilder()
        .setVarName("next").setValueAsString("true").build());
}
