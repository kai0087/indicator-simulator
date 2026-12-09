// js/mobile.js — スマホ用の画面の動き（下のメニュー・パネルの開閉・キーボード対応）
// （指示ビラ・レイアウトシミュレータ / MIT License）
(function () {
    var body = document.body, root = document.documentElement;
    var mq = window.matchMedia('(max-width: 899px)');
    var TITLES = { edit: 'マスの編集', layout: 'マスの数', save: '保存・読込', menu: 'その他' };
    var SHEET_EL = { edit: '.control-panel', save: '.control-panel', layout: '.grid-config-bar', menu: '.header-actions' };

    function activeSheet() {
        var sel = SHEET_EL[body.dataset.sheet];
        return sel ? document.querySelector(sel) : null;
    }

    // name：'edit' | 'layout' | 'save' | 'menu'。空なら閉じる
    function setSheet(name) {
        if (name && (!mq.matches || body.classList.contains('view-mode'))) return;
        if (name) body.dataset.sheet = name; else delete body.dataset.sheet;
        body.classList.toggle('sheet-open', !!name);
        document.querySelectorAll('#mobile-nav [data-sheet]').forEach(function (b) { b.classList.toggle('active', b.dataset.sheet === name); });
        document.querySelectorAll('.sheet-close').forEach(function (b) { b.textContent = '▼ ' + (TITLES[name] || '') + '（タップで閉じる）'; });
        var el = activeSheet();
        if (el) el.scrollTop = 0;
    }

    // 選んでいるマスが、パネルに隠れないように、画面を動かす
    function reveal() {
        var cell = document.querySelector('.cell.selected'), sheet = activeSheet();
        if (!cell || !sheet) return;
        var top = document.getElementById('tabs-sticky').getBoundingClientRect().bottom + 4;
        var bottom = sheet.getBoundingClientRect().top - 4;
        var c = cell.getBoundingClientRect();
        if (c.bottom > bottom) window.scrollBy({ top: c.bottom - bottom, behavior: 'smooth' });
        else if (c.top < top) window.scrollBy({ top: c.top - top, behavior: 'smooth' });
    }

    // 各パネルの先頭に「閉じる」ボタンを付ける
    ['.control-panel', '.grid-config-bar', '.header-actions'].forEach(function (s) {
        var el = document.querySelector(s), b = document.createElement('button');
        b.type = 'button';
        b.className = 'sheet-close';
        b.onclick = function () { setSheet(''); };
        el.insertBefore(b, el.firstChild);
    });

    document.getElementById('mobile-nav').addEventListener('click', function (e) {
        var b = e.target.closest('button');
        if (!b) return;
        if (b.dataset.act === 'share') { setSheet(''); openShareModal(); return; }
        setSheet(body.dataset.sheet === b.dataset.sheet ? '' : b.dataset.sheet);
        setTimeout(reveal, 280);
    });

    // マスをタップしたら、編集パネルを開く
    document.getElementById('sheet-grid').addEventListener('click', function (e) {
        if (!e.target.closest('.cell')) return;
        setSheet('edit');
        setTimeout(reveal, 280);
    });

    // キーボードが出たとき、パネルがキーボードの上に乗るようにする
    var vv = window.visualViewport, wasKb = false;
    // 文字を入力中のときだけ「キーボードが出ている」と見なす（閉じたあとに、状態が残らないようにする）
    function typing() {
        var a = document.activeElement;
        return !!a && (a.tagName === 'TEXTAREA' || (a.tagName === 'INPUT' && /^(text|search|tel|number|email|url)$/.test(a.type)));
    }
    function onViewport() {
        if (!vv) return;
        var kb = Math.max(0, window.innerHeight - vv.height - vv.offsetTop), open = typing() && kb > 100;
        root.style.setProperty('--kb', (open ? kb : 0) + 'px');
        if (open) root.style.setProperty('--vvh', vv.height + 'px'); else root.style.removeProperty('--vvh');
        body.classList.toggle('kb-open', open);
        if (open !== wasKb) { wasKb = open; setTimeout(reveal, 300); }
    }
    if (vv) { vv.addEventListener('resize', onViewport); vv.addEventListener('scroll', onViewport); }
    document.addEventListener('focusout', function () { [50, 300, 700].forEach(function (t) { setTimeout(onViewport, t); }); });

    window.addEventListener('beforeprint', function () { setSheet(''); });
    if (mq.addEventListener) mq.addEventListener('change', function () { if (!mq.matches) setSheet(''); });
})();
