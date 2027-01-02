(function() {
    var overlay = document.createElement('div');
    overlay.style.cssText = 'position:fixed;inset:0;z-index:999;display:flex;align-items:center;justify-content:center;padding:20px;background:var(--c-bg)';
    overlay.innerHTML =
        '<form class="card" style="width:100%;max-width:360px">' +
        '<label class="label" for="accessPassword">请输入访问密码</label>' +
        '<input id="accessPassword" type="password" autocomplete="current-password" style="width:100%;padding:10px 14px;margin-bottom:12px;border:1px solid var(--c-border);border-radius:var(--radius-sm);font-size:1rem">' +
        '<p id="accessError" role="alert" style="min-height:1.6em;color:#dc2626;font-size:.85rem"></p>' +
        '<button type="submit" class="btn-synth">进入</button>' +
        '<button type="button" id="accessCancel" hidden style="width:100%;margin-top:10px;padding:8px;border:0;background:none;color:inherit;cursor:pointer">返回</button>' +
        '</form>';

    var form = overlay.querySelector('form');
    var input = overlay.querySelector('input');
    var error = overlay.querySelector('#accessError');
    var button = overlay.querySelector('button');
    var cancel = overlay.querySelector('#accessCancel');
    cancel.addEventListener('click', function() { overlay.remove(); });

    function ask() {
        document.body.appendChild(overlay);
        input.focus();
    }

    // trial 有值表示没输密码，只能用每天限量的免费字数
    function unlock(trial) {
        overlay.remove();
        window.ttsTrial = trial || null;
        window.ttsUnlocked = true;
        document.dispatchEvent(new Event('tts-unlocked'));
    }

    form.addEventListener('submit', function(event) {
        event.preventDefault();
        button.disabled = true;
        error.textContent = '';
        fetch('/api/auth', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ password: input.value })
        }).then(function(response) {
            if (response.ok) {
                unlock();
                return;
            }
            error.textContent = response.status === 401 ? '密码不正确' : '暂时无法验证，请稍后再试';
            input.select();
        }).catch(function() {
            error.textContent = '网络异常，请重试';
        }).then(function() {
            button.disabled = false;
        });
    });

    fetch('/api/auth').then(function(response) {
        // 404 表示本地 server.js，没有密码锁
        if (response.status === 404) return unlock();
        if (!response.ok) return ask();
        return response.json().then(function(data) {
            if (!data.public) return unlock();
            cancel.hidden = false;
            unlock({ left: data.left, limit: data.limit, ask: ask });
        });
    }).catch(ask);
})();
