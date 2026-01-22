// ==UserScript==
// @name         NHK Easy Audio Auto Replay (With Remaining)
// @namespace    https://example.com/nhk-easy-replay-with-remaining
// @version      2.1
// @description  NHK Easy 音频播放结束自动重播（显示剩余次数，支持中途修改）
// @match        https://news.web.nhk/**
// @all_frames   true
// @grant        none
// ==/UserScript==

(function () {
    'use strict';

    console.log('[NHK Easy] frame loaded', location.href);

    /*********************************************************
     * 只在真正的 video.js 播放 iframe 中运行
     *********************************************************/
    if (!location.pathname.includes('/assets/players/apl/v3/ifr.html')) {
        return;
    }

    console.log('[NHK Easy] audio player iframe');

    /*********************************************************
     * 1. 创建 UI
     *********************************************************/
    let remaining = 3; // 默认次数

    const box = document.createElement('div');
    box.style.position = 'fixed';
    box.style.top = '10px';
    box.style.right = '10px';
    box.style.zIndex = '9999';
    box.style.background = '#fff';
    box.style.border = '1px solid #ccc';
    box.style.padding = '6px 8px';
    box.style.fontSize = '14px';
    box.style.borderRadius = '4px';

    const label = document.createElement('span');
    label.textContent = '自动重播： ';
    label.style.marginRight = '4px';

    const select = document.createElement('select');
    select.style.fontSize = '14px';

    const options = [
        { text: '1', value: '1' },
        { text: '3', value: '3' },
        { text: '5', value: '5' },
        { text: '10', value: '10' },
        { text: '无限', value: '999' }
    ];

    options.forEach(opt => {
        const o = document.createElement('option');
        o.textContent = opt.text;
        o.value = opt.value;
        select.appendChild(o);
    });

    select.value = '3';

    const status = document.createElement('span');
    status.style.marginLeft = '8px';
    status.style.fontSize = '13px';
    status.style.color = '#333';

    function updateStatus() {
        status.textContent =
            remaining >= 999 ? '剩余：∞' : `剩余：${remaining}`;
    }

    updateStatus();

    select.addEventListener('change', () => {
        remaining = parseInt(select.value, 10);
        console.log('[NHK Easy] select changed, remaining reset =', remaining);
        updateStatus();
    });

    box.appendChild(label);
    box.appendChild(select);
    box.appendChild(status);
    document.body.appendChild(box);

    console.log('[NHK Easy] UI created');

    /*********************************************************
     * 2. 等待播放按钮出现
     *********************************************************/
    const waitTimer = setInterval(() => {
        const btn = document.querySelector('.vjs-play-control');
        if (!btn) return;

        clearInterval(waitTimer);
        console.log('[NHK Easy] play button found:', btn.className);

        observeEnded(btn);
    }, 300);

    /*********************************************************
     * 3. 监听 class 变化，检测 vjs-ended
     *********************************************************/
    function observeEnded(btn) {
        const observer = new MutationObserver(() => {
            const cls = btn.className;

            if (!cls.includes('vjs-ended')) return;

            console.log('[NHK Easy] vjs-ended detected');

            if (remaining <= 0) {
                console.log('[NHK Easy] remaining = 0, stop replay');
                return;
            }

            remaining--;
            updateStatus();

            console.log('[NHK Easy] replay, remaining =', remaining);

            // 给 video.js 一点 reset 时间
            setTimeout(() => {
                btn.click();
            }, 200);
        });

        observer.observe(btn, {
            attributes: true,
            attributeFilter: ['class']
        });
    }

})();
