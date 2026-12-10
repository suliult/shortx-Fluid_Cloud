// Rhino's explicit Java signatures select the 32-bit overload even on wide-gamut ROMs.
function setIntColor(target, name, argb, width) {
    if (name === "setStroke") target["setStroke(int,int)"](width | 0, argb | 0);
    else target[name + "(int)"](argb | 0);
}

// Called by an IO action. Each window owns its main-thread handler and its one result.
function fluidOverlay(cancelValue, build) {
    var main = Looper.getMainLooper();
    if (main.equals(Looper.myLooper())) throw new Error("无法在主线程等待流体云窗口");
    var handler = new Handler(main);
    var gate = new java.util.concurrent.CountDownLatch(1);
    var interrupted = new java.util.concurrent.atomic.AtomicBoolean(false);
    var root = null, manager = null, listener = null, layoutView = null, layoutTask = null;
    var closing = false, finished = false, value = cancelValue, error = null;

    function task(fn) { return new Runnable({run: fn}); }
    function clearTasks() {
        handler.removeCallbacksAndMessages(null);
        if (layoutView && layoutTask) {
            try { layoutView.removeCallbacks(layoutTask); } catch (ignored) {}
        }
        layoutView = layoutTask = null;
    }
    function finish() {
        if (finished) return;
        finished = closing = true;
        try {
            clearTasks();
            if (root && listener) {
                try { root.removeOnAttachStateChangeListener(listener); } catch (ignored) {}
            }
        } finally {
            root = manager = listener = null;
            gate.countDown();
        }
    }
    function detached() {
        if (!root) return true;
        try { return !root.isAttachedToWindow() && root.getParent() == null; }
        catch (ignored) { return false; }
    }
    function close(choice) {
        if (closing) {
            if (!finished && error === "无法关闭流体云窗口") {
                try { manager.removeViewImmediate(root); } catch (ignored) {}
                if (detached()) finish();
            }
            return;
        }
        closing = true;
        value = choice;
        clearTasks();
        if (detached()) { finish(); return; }
        try { manager.removeView(root); } catch (ignored) {}
        if (detached()) { finish(); return; }
        // Android can defer detach to the next traversal. Retry once, never dispatch a
        // selection to another app if Android still owns this window afterwards.
        handler.postDelayed(task(function () {
            if (detached()) { finish(); return; }
            try { manager.removeViewImmediate(root); } catch (ignored) {}
            if (detached()) { finish(); return; }
            handler.postDelayed(task(function () {
                if (detached()) finish();
                else {
                    value = cancelValue;
                    error = "无法关闭流体云窗口";
                    gate.countDown(); // Keep the detach listener until Android actually releases the view.
                }
            }), 500);
        }), 250);
    }
    function guarded(fn) {
        return task(function () {
            if (closing || interrupted.get()) return;
            try { fn(); } catch (cause) { error = "无法显示流体云窗口"; close(cancelValue); }
        });
    }
    var win = {
        show: function (wm, view, params) {
            manager = wm; root = view;
            var attachDeadline = null;
            listener = new android.view.View.OnAttachStateChangeListener({
                onViewAttachedToWindow: function () {
                    if (attachDeadline) handler.removeCallbacks(attachDeadline);
                    attachDeadline = null;
                },
                onViewDetachedFromWindow: function () {
                    if (!closing) { closing = true; value = cancelValue; clearTasks(); }
                    // The listener runs inside detach dispatch. Resume after that dispatch returns.
                    if (!handler.post(task(finish))) finish();
                }
            });
            view.addOnAttachStateChangeListener(listener);
            wm.addView(view, params);
            if (!view.isAttachedToWindow() && !closing) {
                attachDeadline = guarded(function () {
                    if (!view.isAttachedToWindow()) { error = "无法显示流体云窗口"; close(cancelValue); }
                });
                handler.postDelayed(attachDeadline, 3000);
            }
        },
        close: close,
        later: function (fn, ms) { handler.postDelayed(guarded(fn), ms); },
        afterLayout: function (view, fn) {
            layoutView = view; layoutTask = guarded(fn); view.post(layoutTask);
        }
    };
    if (!handler.post(guarded(function () { build(win); }))) throw new Error("无法显示流体云窗口");
    try { gate.await(); }
    catch (cause) {
        interrupted.set(true);
        handler.post(task(function () { close(cancelValue); }));
        throw new Error("流体云窗口已中断");
    }
    if (error) throw new Error(error);
    return value;
}
