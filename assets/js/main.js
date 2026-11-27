/* =========================================================
   JCAI · 辽宁嘉创数智科技有限公司  |  main.js
   纯原生实现，无任何外部依赖
   ========================================================= */
(function () {
  'use strict';

  var root = document.documentElement;
  root.classList.remove('no-js');
  root.classList.add('js');

  /* ---------- 1. 导航：滚动变实 + 移动端抽屉 ---------- */
  var nav = document.getElementById('siteNav');
  var burger = document.getElementById('burger');
  var navLinks = document.getElementById('navLinks');

  function onScroll() {
    if (!nav) return;
    nav.classList.toggle('scrolled', window.scrollY > 12);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  function closeMenu() {
    if (!navLinks || !burger) return;
    navLinks.classList.remove('open');
    burger.setAttribute('aria-expanded', 'false');
  }

  if (burger && navLinks) {
    burger.addEventListener('click', function () {
      var open = navLinks.classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    navLinks.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') closeMenu();
    });
    document.addEventListener('click', function (e) {
      if (!navLinks.contains(e.target) && !burger.contains(e.target)) closeMenu();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeMenu();
    });
  }

  /* 平滑滚动（兼容不支持 scroll-behavior 的环境） */
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      if (!id || id === '#' || id.length < 2) return;
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      var top = target.getBoundingClientRect().top + window.scrollY - 78;
      window.scrollTo({ top: top, behavior: 'smooth' });
      if (history.replaceState) history.replaceState(null, '', id);
    });
  });

  /* ---------- 2. 滚动进场 ---------- */
  var reveals = document.querySelectorAll('.reveal');

  /* 兜底扫描：快速滚动/锚点跳转会跳过 IO 采样，这里保证一定显示 */
  function sweepReveal() {
    reveals.forEach(function (el) {
      if (el.classList.contains('in')) return;
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight - 24 || r.bottom < 0) el.classList.add('in');
    });
  }

  /* 直接执行，不经 requestAnimationFrame：
     后台标签页/自动化环境下 rAF 会被暂停，滚动时元素会长期停在不显示状态 */
  function onScrollSweep() { sweepReveal(); }
  window.addEventListener('scroll', onScrollSweep, { passive: true });
  window.addEventListener('resize', onScrollSweep, { passive: true });

  if ('IntersectionObserver' in window && reveals.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        var siblings = el.parentElement ? Array.prototype.slice.call(el.parentElement.children) : [];
        var idx = Math.max(0, siblings.indexOf(el));
        el.style.transitionDelay = Math.min(idx, 4) * 60 + 'ms';
        el.classList.add('in');
        io.unobserve(el);
      });
    }, { threshold: 0, rootMargin: '0px 0px -2% 0px' });

    reveals.forEach(function (el) { io.observe(el); });
  }

  /* 首屏先渲染可见的，避免出现空白 */
  setTimeout(sweepReveal, 60);
  setTimeout(sweepReveal, 500);

  /* ---------- 3. 表单 ---------- */
  var phoneRe = /^1[3-9]\d{9}$/;

  function setMsg(node, text, isErr) {
    if (!node) return;
    node.textContent = text;
    node.classList.toggle('err', !!isErr);
  }

  function bindForm(form, msgNode, opts) {
    if (!form) return;
    var requireCompany = !(opts && opts.simple);

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = form.querySelector('[name="name"]');
      var phone = form.querySelector('[name="phone"]');
      var company = form.querySelector('[name="company"]');
      var agree = form.querySelector('[name="agree"]');

      if (name && !name.value.trim()) {
        setMsg(msgNode, '请填写姓名', true); name.focus(); return;
      }
      if (phone && !phoneRe.test(phone.value.trim())) {
        setMsg(msgNode, '请填写正确的 11 位手机号', true); phone.focus(); return;
      }
      if (requireCompany && company && !company.value.trim()) {
        setMsg(msgNode, '请填写公司名称', true); company.focus(); return;
      }
      if (agree && !agree.checked) {
        setMsg(msgNode, '请先勾选并同意隐私条款', true); return;
      }

      /* 演示环境：此处不发请求。接入后端或表单服务后替换本段即可。 */
      var btn = form.querySelector('[type="submit"]');
      if (btn) { btn.disabled = true; btn.dataset.oldText = btn.textContent; btn.textContent = '提交中…'; }

      setTimeout(function () {
        if (btn) { btn.disabled = false; btn.textContent = '已提交'; }
        setMsg(msgNode, '提交成功，我们会在 24 小时内联系你。', false);
        form.reset();
        setTimeout(function () {
          if (btn && btn.dataset.oldText) btn.textContent = btn.dataset.oldText;
        }, 2200);
      }, 700);
    });

    /* 输入时清掉错误提示 */
    form.querySelectorAll('input').forEach(function (inp) {
      inp.addEventListener('input', function () { setMsg(msgNode, '', false); });
    });
  }

  bindForm(document.getElementById('trialForm'), document.getElementById('formMsg'), {});
  bindForm(document.getElementById('ctaForm'), document.getElementById('ctaMsg'), { simple: true });

  /* 一键填写（静态站无法读取本机号码，做引导） */
  var fillBtn = document.getElementById('fillPhone');
  if (fillBtn) {
    fillBtn.addEventListener('click', function () {
      var form = document.getElementById('trialForm');
      var phone = form && form.querySelector('[name="phone"]');
      if (!phone) return;
      phone.focus();
      setMsg(document.getElementById('formMsg'), '演示环境无法自动读取本机号码，请手动填写。', false);
    });
  }

  /* ---------- 4. 手机号只允许数字 ---------- */
  document.querySelectorAll('input[type="tel"]').forEach(function (inp) {
    inp.addEventListener('input', function () {
      inp.value = inp.value.replace(/\D/g, '').slice(0, 11);
    });
  });
})();
