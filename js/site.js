/* BlunX blog - shared front-end behaviour (vanilla JS, no framework) */
(function () {
  'use strict';

  function onReady(fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
    else fn();
  }

  onReady(function () {
    // Mobile menu
    var icon = document.querySelector('.menu-icon');
    var mobile = document.querySelector('.menu-mobile');
    if (icon && mobile) {
      icon.setAttribute('aria-label', '展开导航菜单');
      icon.setAttribute('aria-expanded', 'false');
      icon.addEventListener('click', function () {
        var open = mobile.classList.toggle('open');
        icon.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      mobile.addEventListener('click', function (e) {
        if (e.target.tagName === 'A') {
          mobile.classList.remove('open');
          icon.setAttribute('aria-expanded', 'false');
        }
      });
    }

    // Highlight current nav item
    var path = location.pathname.replace(/index\.html$/, '');
    document.querySelectorAll('#menu a').forEach(function (a) {
      var href = a.getAttribute('href');
      if (href === '/' ? path === '/' : path.indexOf(href) === 0) a.classList.add('active');
    });

    // Code highlighting, language label and copy button
    var blocks = document.querySelectorAll('.content pre');
    if (window.hljs && blocks.length) {
      try { window.hljs.highlightAll(); } catch (e) { /* keep plain code on failure */ }
    }
    blocks.forEach(function (pre) {
      var code = pre.querySelector('code');
      var cls = code ? code.className || '' : '';
      var match = cls.match(/(?:language-|lang-)?([\w+#.-]+)/);
      var lang = match ? match[1] : '';
      if (lang && !/^hljs/.test(lang)) {
        var label = document.createElement('span');
        label.className = 'code-lang';
        label.textContent = lang;
        pre.appendChild(label);
      }
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'code-copy';
      btn.textContent = '复制';
      btn.setAttribute('aria-label', '复制代码');
      btn.addEventListener('click', function () {
        var text = code ? code.textContent : pre.textContent;
        var done = function () { btn.textContent = '已复制'; setTimeout(function () { btn.textContent = '复制'; }, 1600); };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done, function () { fallback(text, done, btn); });
        } else { fallback(text, done, btn); }
      });
      pre.appendChild(btn);
    });
    function fallback(text, done, btn) {
      var ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch (e) { btn.textContent = '复制失败'; }
      document.body.removeChild(ta);
    }

    // TOC scroll spy
    var tocLinks = document.querySelectorAll('#toc a[href^="#"]');
    if (tocLinks.length && 'IntersectionObserver' in window) {
      var map = {};
      tocLinks.forEach(function (a) {
        var id = decodeURIComponent(a.getAttribute('href').slice(1));
        var el = document.getElementById(id);
        if (el) map[id] = a;
      });
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            tocLinks.forEach(function (a) { a.classList.remove('active'); });
            if (map[entry.target.id]) map[entry.target.id].classList.add('active');
          }
        });
      }, { rootMargin: '-80px 0px -70% 0px' });
      Object.keys(map).forEach(function (id) {
        var el = document.getElementById(id);
        if (el) observer.observe(el);
      });
    }

    // Image lightbox
    var box = document.getElementById('img_show');
    var content = document.getElementById('img_content');
    if (box && content) {
      document.querySelectorAll('.content img').forEach(function (img) {
        img.addEventListener('click', function () {
          var src = img.getAttribute('data-original') || img.getAttribute('src');
          if (!src || src.indexOf('data:') === 0 && !img.getAttribute('data-original')) return;
          content.setAttribute('src', src);
          box.classList.add('open');
          document.body.style.overflow = 'hidden';
        });
      });
      var close = function () {
        box.classList.remove('open');
        document.body.style.overflow = '';
      };
      box.addEventListener('click', close);
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && box.classList.contains('open')) close();
      });
    }

    // Home hero arrow
    var arrow = document.querySelector('.home-head-arrow');
    if (arrow) arrow.addEventListener('click', function () {
      var head = document.getElementById('home-head');
      window.scrollTo({ top: head ? head.offsetHeight : window.innerHeight, behavior: 'smooth' });
    });
  });
})();
