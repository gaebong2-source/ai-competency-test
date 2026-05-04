(function () {
  'use strict';

  // Intro overlay sequence
  (function intro() {
    const screen = document.getElementById('intro');
    if (!screen) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let seen = false;
    try { seen = sessionStorage.getItem('intro_seen') === '1'; } catch (_) {}
    if (seen) {
      screen.classList.add('is-hidden');
      return;
    }
    let dismissed = false;
    const dismiss = () => {
      if (dismissed) return;
      dismissed = true;
      screen.classList.add('is-leaving');
      try { sessionStorage.setItem('intro_seen', '1'); } catch (_) {}
      setTimeout(() => screen.classList.add('is-hidden'), 800);
    };
    setTimeout(dismiss, reduced ? 600 : 1850);
    const skipBtn = screen.querySelector('.intro-skip');
    if (skipBtn) skipBtn.addEventListener('click', dismiss);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') dismiss();
    }, { once: true });
  })();

  const nav = document.getElementById('nav');
  const onScroll = () => {
    if (window.scrollY > 8) nav.classList.add('is-scrolled');
    else nav.classList.remove('is-scrolled');
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      }
    }
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  const form = document.getElementById('apply-form');
  const success = document.getElementById('apply-success');
  const successEmail = document.getElementById('success-email');
  const submitBtn = document.getElementById('f-submit');
  const resetBtn = document.getElementById('apply-reset');

  const showError = (field, message) => {
    const el = form.querySelector(`[data-error-for="${field}"]`);
    if (!el) return;
    el.textContent = message;
    el.classList.remove('hidden');
    const input = form.querySelector(`[name="${field}"]`);
    if (input) input.classList.add('border-red-400');
  };
  const clearErrors = () => {
    form.querySelectorAll('.form-error').forEach(el => {
      el.textContent = '';
      el.classList.add('hidden');
    });
    form.querySelectorAll('.border-red-400').forEach(el => el.classList.remove('border-red-400'));
  };

  const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearErrors();

    const data = {
      name: form.name.value.trim(),
      email: form.email.value.trim(),
      company: form.company.value.trim(),
      role: form.role.value,
      consent: form.consent.checked,
      submittedAt: new Date().toISOString()
    };

    let hasError = false;
    if (!data.name) { showError('name', '이름을 입력해주세요.'); hasError = true; }
    if (!data.email) { showError('email', '이메일을 입력해주세요.'); hasError = true; }
    else if (!isEmail(data.email)) { showError('email', '올바른 이메일 형식이 아닙니다.'); hasError = true; }
    if (!data.consent) { showError('consent', '개인정보 수집·이용에 동의해주세요.'); hasError = true; }
    if (hasError) return;

    submitBtn.disabled = true;
    submitBtn.textContent = '제출 중…';

    // TODO: POST to backend endpoint when available
    // await fetch('/api/signups', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(data) });

    try {
      const list = JSON.parse(localStorage.getItem('assessment_signups') || '[]');
      list.push(data);
      localStorage.setItem('assessment_signups', JSON.stringify(list));
    } catch (_) { /* localStorage unavailable; ignore */ }

    successEmail.textContent = data.email;
    form.classList.add('hidden');
    success.classList.remove('hidden');
    success.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  resetBtn.addEventListener('click', () => {
    form.reset();
    clearErrors();
    submitBtn.disabled = false;
    submitBtn.innerHTML = '응시 신청하기 <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 5l7 7-7 7"/></svg>';
    success.classList.add('hidden');
    form.classList.remove('hidden');
    form.name.focus();
  });
})();
