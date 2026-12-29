/* MSZ MEDYA v4.0 yama
 * script.js'ten SONRA yüklenmeli: <script src="v4_patch.js"></script>
 * Mevcut fonksiyonları (runCanvas, renderCanvasUI, canvasFiles, canvasActiveFile, showToast, $) kullanır.
 */
(function () {
  'use strict';

  /* ================= AYARLAR ================= */
  const V4_KEY = 'msz_v4_settings';
  const v4Settings = Object.assign(
    { autoIndent: true, suggest: true },
    (() => { try { return JSON.parse(localStorage.getItem(V4_KEY)) || {}; } catch (e) { return {}; } })()
  );
  function v4SaveSettings() { try { localStorage.setItem(V4_KEY, JSON.stringify(v4Settings)); } catch (e) {} }

  /* ================= CANVAS: KOD ÖNERİLERİ ================= */
  const KEYWORDS = {
    html: ['html', 'head', 'body', 'div', 'span', 'section', 'header', 'footer', 'nav', 'main', 'button', 'input', 'form', 'label', 'script', 'style', 'link', 'meta', 'title', 'canvas', 'img', 'table', 'class', 'id', 'href', 'src', 'alt', 'onclick', 'DOCTYPE'],
    css: ['display', 'flex', 'grid', 'position', 'absolute', 'relative', 'fixed', 'margin', 'padding', 'background', 'background-color', 'color', 'font-size', 'font-family', 'border', 'border-radius', 'width', 'height', 'max-width', 'justify-content', 'align-items', 'gap', 'transform', 'transition', 'animation', 'opacity', 'z-index', 'overflow', 'box-shadow', 'text-align', 'cursor'],
    js: ['const', 'let', 'var', 'function', 'return', 'if', 'else', 'for', 'while', 'switch', 'case', 'break', 'class', 'new', 'this', 'async', 'await', 'try', 'catch', 'document', 'getElementById', 'querySelector', 'addEventListener', 'console', 'setTimeout', 'setInterval', 'JSON', 'Math', 'Array', 'Object', 'fetch', 'localStorage', 'window']
  };

  function v4LangOf(name) {
    const n = (name || '').toLowerCase();
    if (n.endsWith('.css')) return 'css';
    if (n.endsWith('.js')) return 'js';
    return 'html';
  }

  let v4Box = null;
  function v4HideSuggest() { if (v4Box) v4Box.style.display = 'none'; }

  function v4EnsureBox(editor) {
    if (v4Box) return v4Box;
    v4Box = document.createElement('div');
    v4Box.className = 'v4-suggest';
    v4Box.style.display = 'none';
    const parent = editor.parentElement;
    if (getComputedStyle(parent).position === 'static') parent.style.position = 'relative';
    parent.appendChild(v4Box);
    return v4Box;
  }

  function v4InsertAt(editor, text, start, end) {
    editor.setRangeText(text, start, end, 'end');
    editor.dispatchEvent(new Event('input', { bubbles: true }));
  }

  function v4ShowSuggest(editor) {
    if (!v4Settings.suggest) return v4HideSuggest();
    const pos = editor.selectionStart;
    const before = editor.value.slice(0, pos);
    const m = before.match(/[A-Za-z_\-][\w\-]*$/);
    if (!m || m[0].length < 2) return v4HideSuggest();
    const word = m[0].toLowerCase();
    const file = (typeof canvasFiles !== 'undefined' && canvasFiles[canvasActiveFile]) ? canvasFiles[canvasActiveFile].name : 'index.html';
    const list = KEYWORDS[v4LangOf(file)].filter(k => k.toLowerCase().startsWith(word) && k.toLowerCase() !== word).slice(0, 8);
    if (!list.length) return v4HideSuggest();

    const box = v4EnsureBox(editor);
    box.innerHTML = list.map(k => `<button type="button" class="v4-suggest-item" data-word="${k}">${k}</button>`).join('');
    box.style.display = 'block';
    box.querySelectorAll('.v4-suggest-item').forEach(btn => {
      // mousedown: textarea odağını kaybetmeden ekle
      btn.addEventListener('mousedown', e => {
        e.preventDefault();
        const s = editor.selectionStart;
        const start = s - m[0].length;
        v4InsertAt(editor, btn.dataset.word, start, s);
        v4HideSuggest();
        editor.focus();
      });
    });
  }

  /* ================= CANVAS: OTOMATİK GİRİNTİ ================= */
  function v4OnEnter(editor, e) {
    const v = editor.value;
    const s = editor.selectionStart;
    const lineStart = v.lastIndexOf('\n', s - 1) + 1;
    const line = v.slice(lineStart, s);
    const indent = (line.match(/^[ \t]*/) || [''])[0];
    const extra = /[{\[(:]\s*$/.test(line) ? '  ' : '';
    e.preventDefault();
    v4InsertAt(editor, '\n' + indent + extra, s, editor.selectionEnd);
  }

  function v4BindEditor() {
    const editor = document.getElementById('canvas-editor');
    if (!editor || editor._v4Bound) return;
    editor._v4Bound = true;

    editor.addEventListener('keydown', e => {
      if (e.key === 'Enter' && !e.shiftKey && v4Settings.autoIndent) return v4OnEnter(editor, e);
      if (e.key === 'Escape') v4HideSuggest();
    });
    editor.addEventListener('input', () => v4ShowSuggest(editor));
    editor.addEventListener('click', v4HideSuggest);
    editor.addEventListener('blur', () => setTimeout(v4HideSuggest, 120));
  }

  /* ================= CANVAS: AYAR BUTONU ================= */
  function v4BindSettingsButton() {
    const tabs = document.getElementById('canvas-file-tabs');
    if (!tabs || document.getElementById('v4-canvas-settings-btn')) return;
    const btn = document.createElement('button');
    btn.id = 'v4-canvas-settings-btn';
    btn.type = 'button';
    btn.className = 'v4-settings-btn';
    btn.title = 'Canvas ayarları';
    btn.innerHTML = '<i class="fa-solid fa-gear"></i>';
    btn.onclick = v4ToggleSettingsPanel;
    tabs.parentElement.insertBefore(btn, tabs);
  }

  function v4ToggleSettingsPanel() {
    let p = document.getElementById('v4-canvas-settings');
    if (p) { p.remove(); return; }
    p = document.createElement('div');
    p.id = 'v4-canvas-settings';
    p.className = 'v4-settings-panel';
    p.innerHTML = `
      <label><input type="checkbox" id="v4-set-indent" ${v4Settings.autoIndent ? 'checked' : ''}> Otomatik girinti (Enter)</label>
      <label><input type="checkbox" id="v4-set-suggest" ${v4Settings.suggest ? 'checked' : ''}> Kod önerileri</label>`;
    document.body.appendChild(p);
    p.querySelector('#v4-set-indent').onchange = e => { v4Settings.autoIndent = e.target.checked; v4SaveSettings(); };
    p.querySelector('#v4-set-suggest').onchange = e => { v4Settings.suggest = e.target.checked; v4SaveSettings(); if (!e.target.checked) v4HideSuggest(); };
  }

  /* ================= CANVAS: CTRL+F ÖNİZLEME ================= */
  document.addEventListener('keydown', e => {
    const isF = (e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'f';
    if (!isF) return;
    const tab = (typeof activeTab !== 'undefined') ? activeTab : null;
    if (tab !== 'canvas') return;
    e.preventDefault(); // tarayıcının arama kutusunu engelle
    if (typeof runCanvas === 'function') runCanvas();
    if (typeof showToast === 'function') showToast('Önizleme güncellendi.', 'info');
  });

  /* ================= PROFİL LİNKLERİ ================= */
  const V4_KNOWN = {
    'youtube.com': 'YouTube', 'youtu.be': 'YouTube',
    'instagram.com': 'Instagram', 'tiktok.com': 'TikTok',
    'x.com': 'X', 'twitter.com': 'X',
    'github.com': 'GitHub', 'facebook.com': 'Facebook', 'fb.com': 'Facebook',
    'linkedin.com': 'LinkedIn', 'discord.gg': 'Discord', 'discord.com': 'Discord',
    'twitch.tv': 'Twitch', 'spotify.com': 'Spotify', 'threads.net': 'Threads',
    'pinterest.com': 'Pinterest'
  };

  function v4ClassifyLink(raw) {
    let url;
    try { url = new URL(/^https?:\/\//i.test(raw) ? raw : 'https://' + raw); } catch (e) { return null; }
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
    const host = url.hostname.replace(/^(www\.|m\.)/, '');
    const known = Object.keys(V4_KNOWN).find(d => host === d || host.endsWith('.' + d));
    return { href: url.href, label: known ? V4_KNOWN[known] : host, known: !!known };
  }

  // Profil linkleri HTML'i: tanıdık = mavi, bilinmeyen = koyu sarı (tıklayınca uyarı)
  function v4RenderProfileLinks(links) {
    return (links || []).map(raw => {
      const c = v4ClassifyLink(raw);
      if (!c) return '';
      const cls = c.known ? 'v4-link v4-link-known' : 'v4-link v4-link-unknown';
      const hrefAttr = encodeURI(c.href).replace(/'/g, '%27');
      return `<a href="javascript:void(0)" class="${cls}" onclick="v4OpenProfileLink('${hrefAttr}', ${c.known})">${c.known ? '<i class="fa-solid fa-link"></i> ' : '<i class="fa-solid fa-triangle-exclamation"></i> '}${c.label}</a>`;
    }).join('');
  }

  window.v4OpenProfileLink = function (href, known) {
    const url = decodeURI(href);
    if (known) { window.open(url, '_blank', 'noopener,noreferrer'); return; }
    if (confirm('Bu linki tanımıyoruz. Açacak mısın?\n\n' + url)) {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  };
  window.v4RenderProfileLinks = v4RenderProfileLinks;

  /* ================= BAŞLAT ================= */
  function v4Init() {
    v4BindEditor();
    v4BindSettingsButton();
  }
  // renderCanvasUI her çağrıldığında editör yeniden bağlanmaz (_v4Bound korur), buton da bir kez eklenir
  const _origRender = window.renderCanvasUI;
  if (typeof _origRender === 'function') {
    window.renderCanvasUI = function () {
      const r = _origRender.apply(this, arguments);
      v4Init();
      return r;
    };
  }
  document.addEventListener('DOMContentLoaded', v4Init);
  if (document.readyState !== 'loading') v4Init();
})();
