(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Count-up ---------- */
  const countUp = (el) => {
    if (el.dataset.done) return;
    el.dataset.done = '1';
    const target = parseFloat(el.dataset.count);
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    if (reduceMotion) { el.textContent = target.toFixed(decimals); return; }
    const duration = 1200;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = (target * eased).toFixed(decimals);
      if (p < 1) requestAnimationFrame(tick);
    };
    el.textContent = (0).toFixed(decimals);
    requestAnimationFrame(tick);
  };

  /* ---------- Scroll reveal ---------- */
  const revealTargets = document.querySelectorAll(
    '.fade, .reveal-mask, .reveal-slide, .slide-l, .slide-r, .draw-line, .bars, [data-count]'
  );
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        if (el.hasAttribute('data-count')) countUp(el);
        else el.classList.add('is-in');
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.05 });
    revealTargets.forEach((el) => io.observe(el));
  } else {
    revealTargets.forEach((el) => el.hasAttribute('data-count') ? countUp(el) : el.classList.add('is-in'));
  }

  /* FV: 初回表示ですぐにフェードイン */
  window.addEventListener('load', () => {
    document.querySelectorAll('.fv .fade').forEach((el) => el.classList.add('is-in'));
  });

  /* ---------- Scroll-linked effects ---------- */
  const fv = document.querySelector('.fv');
  const ch3 = document.querySelector('.chapter--photo');
  const ch3Img = ch3 && ch3.querySelector('.chapter__bg img');
  const perfHero = document.querySelector('.perf__hero');
  const perfImg = perfHero && perfHero.querySelector('.perf__heroBg img');

  let ticking = false;
  const onScroll = () => {
    const vh = window.innerHeight;
    // FV: スクロールに合わせてオーバーレイが濃くなる
    if (fv) {
      const r = fv.getBoundingClientRect();
      const p = Math.min(Math.max(-r.top / r.height, 0), 1);
      fv.style.filter = `brightness(${1 - p * 0.5})`;
    }
    // Chapter 03: 背景写真がゆっくりズーム
    if (ch3Img) {
      const r = ch3.getBoundingClientRect();
      const p = Math.min(Math.max((vh - r.top) / (vh + r.height), 0), 1);
      ch3Img.style.setProperty('--zoom', String(1 + p * 0.12));
    }
    // 09: パララックス
    if (perfImg) {
      const r = perfHero.getBoundingClientRect();
      const p = (vh - r.top) / (vh + r.height);
      perfImg.style.setProperty('--para', `${(-p * 0.16 * r.height).toFixed(1)}px`);
    }
    ticking = false;
  };
  if (!reduceMotion) {
    window.addEventListener('scroll', () => {
      if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
    }, { passive: true });
    onScroll();
  }

  /* ---------- SP carousel dots ---------- */
  document.querySelectorAll('.swipe[data-scroller]').forEach((swipe) => {
    const scroller = document.getElementById(swipe.dataset.scroller);
    const dotsWrap = swipe.querySelector('.swipe__dots');
    if (!scroller || !dotsWrap) return;
    const items = Array.from(scroller.children);
    const dots = items.map(() => dotsWrap.appendChild(document.createElement('i')));
    const update = () => {
      const max = scroller.scrollWidth - scroller.clientWidth;
      const idx = max > 0 ? Math.round((scroller.scrollLeft / max) * (items.length - 1)) : 0;
      dots.forEach((d, i) => d.classList.toggle('is-active', i === idx));
    };
    scroller.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  });

  /* ---------- 追従CTA：FVを過ぎたら表示、フォーム表示中は隠す ---------- */
  const floatCta = document.querySelector('.float-cta');
  const fvEl = document.querySelector('.fv');
  const contactEl = document.getElementById('contact');
  if (floatCta && fvEl && contactEl && 'IntersectionObserver' in window) {
    const seen = { fv: true, contact: false };
    const sync = () => floatCta.classList.toggle('is-show', !seen.fv && !seen.contact);
    new IntersectionObserver(([e]) => { seen.fv = e.isIntersecting; sync(); }).observe(fvEl);
    new IntersectionObserver(([e]) => { seen.contact = e.isIntersecting; sync(); }, { rootMargin: '0px 0px -30% 0px' }).observe(contactEl);
  }

  /* ---------- FAQ accordion (height animation 0.3s) ---------- */
  document.querySelectorAll('.faq__item').forEach((item) => {
    const summary = item.querySelector('summary');
    const body = item.querySelector('.faq__a');
    summary.addEventListener('click', (e) => {
      if (reduceMotion) return;
      e.preventDefault();
      if (item.open) {
        const h = body.scrollHeight;
        body.animate([{ height: `${h}px` }, { height: '0px' }], { duration: 300, easing: 'ease' })
          .onfinish = () => { item.open = false; };
      } else {
        item.open = true;
        const h = body.scrollHeight;
        body.animate([{ height: '0px' }, { height: `${h}px` }], { duration: 300, easing: 'ease' });
      }
    });
  });

  /* ---------- Form ---------- */
  const form = document.getElementById('contactForm');
  if (!form) return;

  const reserveBox = form.querySelector('input[value="相談会予約"]');
  const reserveFields = form.querySelector('.js-reserve');
  const tel = form.querySelector('#f-tel');
  const date1 = form.querySelector('#f-date1');

  const syncReserve = () => {
    const on = reserveBox.checked;
    reserveFields.classList.toggle('is-off', !on);
    tel.required = on;
    date1.required = on;
  };
  reserveBox.addEventListener('change', syncReserve);
  syncReserve();

  // CTAボタンの種類に合わせて「ご希望の内容」を選んでおく
  document.querySelectorAll('a[data-purpose]').forEach((a) => {
    a.addEventListener('click', () => {
      const docBox = form.querySelector('input[value="資料請求"]');
      if (a.dataset.purpose === '資料請求') {
        docBox.checked = true;
        reserveBox.checked = false;
      } else {
        reserveBox.checked = true;
      }
      syncReserve();
    });
  });

  // 郵便番号 → 住所自動入力（zipcloud API）
  const zip = form.querySelector('#f-zip');
  const addr1 = form.querySelector('#f-addr1');
  let lastZip = '';
  zip.addEventListener('input', async () => {
    const z = zip.value.replace(/[^0-9０-９]/g, '').replace(/[０-９]/g, (d) => String.fromCharCode(d.charCodeAt(0) - 0xFEE0));
    if (z.length !== 7 || z === lastZip) return;
    lastZip = z;
    try {
      const res = await fetch(`https://zipcloud.ibsnet.co.jp/api/search?zipcode=${z}`);
      const data = await res.json();
      if (data && data.results && data.results[0]) {
        const r = data.results[0];
        addr1.value = `${r.address1}${r.address2}${r.address3}`;
        addr1.classList.remove('is-err');
      }
    } catch (_) { /* 取得できない場合は手入力 */ }
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let firstInvalid = null;

    form.querySelectorAll('.input').forEach((input) => {
      const bad = !input.checkValidity();
      input.classList.toggle('is-err', bad);
      if (bad && !firstInvalid) firstInvalid = input;
    });

    const purposeField = form.querySelector('[data-err="purpose"]').closest('.field');
    const anyPurpose = form.querySelectorAll('input[name="purpose[]"]:checked').length > 0;
    purposeField.classList.toggle('has-err', !anyPurpose);
    if (!anyPurpose && !firstInvalid) firstInvalid = purposeField;

    if (firstInvalid) {
      firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
      if (firstInvalid.focus) firstInvalid.focus({ preventScroll: true });
      return;
    }

    // TODO: 本番の送信先（API / フォームサービス）に接続してください。
    form.querySelector('.form__done').hidden = false;
    form.querySelector('.btn-submit').disabled = true;
  });

  form.querySelectorAll('.input').forEach((input) => {
    input.addEventListener('input', () => {
      if (input.classList.contains('is-err') && input.checkValidity()) input.classList.remove('is-err');
    });
  });
})();
