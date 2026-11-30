/**
 * Modular UI Controllers for Navigation Drawer, Horizontal Project Gallery, and Accessible Contact Form.
 */
(() => {
  // Replace with FormSubmit opaque token after verifying the initial activation email if preferred.
  const FORM_ENDPOINT = 'https://formsubmit.co/ajax/malak.yasmine.mezigheche@ensia.edu.dz';
  const CONTACT_EMAIL = 'malak.yasmine.mezigheche@ensia.edu.dz';

  function getLang() {
    return typeof window.getPortfolioLang === 'function' ? window.getPortfolioLang() : 'en';
  }

  // =========================================================================
  // 1. RESPONSIVE MOBILE / TABLET NAVIGATION DRAWER
  // =========================================================================
  function initMobileNav() {
    const btn = document.getElementById('mobile-menu-btn');
    const drawer = document.getElementById('mobile-nav-drawer');
    if (!btn || !drawer) return;

    const icon = btn.querySelector('.material-symbols-outlined');

    function setOpen(open) {
      btn.setAttribute('aria-expanded', String(open));
      drawer.classList.toggle('hidden', !open);
      if (icon) icon.textContent = open ? 'close' : 'menu';
    }

    btn.addEventListener('click', () => {
      const currentlyOpen = btn.getAttribute('aria-expanded') === 'true';
      setOpen(!currentlyOpen);
    });

    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setOpen(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        btn.focus();
      }
    });

    window.addEventListener(
      'resize',
      () => {
        if (window.innerWidth >= 1024 && btn.getAttribute('aria-expanded') === 'true') {
          setOpen(false);
        }
      },
      { passive: true }
    );
  }

  // =========================================================================
  // 2. POLISHED HORIZONTAL PROJECT GALLERY
  // =========================================================================
  function initProjectGallery() {
    const shell = document.getElementById('project-gallery-shell');
    const track = document.getElementById('project-gallery-track');
    const prevBtn = document.getElementById('gallery-prev-btn');
    const nextBtn = document.getElementById('gallery-next-btn');
    const dotsWrap = document.getElementById('gallery-dots');
    const counter = document.getElementById('gallery-counter');
    if (!shell || !track) return;

    const cards = Array.from(track.querySelectorAll('.gallery-card'));
    const dots = dotsWrap ? Array.from(dotsWrap.querySelectorAll('.gallery-dot')) : [];
    if (!cards.length) return;

    let syncRaf = null;

    function isRtl() {
      return getComputedStyle(track).direction === 'rtl';
    }

    function getActiveIndex() {
      const trackRect = track.getBoundingClientRect();
      const rtl = isRtl();
      let bestIdx = 0;
      let bestDist = Infinity;
      cards.forEach((card, idx) => {
        const cardRect = card.getBoundingClientRect();
        const dist = rtl
          ? Math.abs(cardRect.right - trackRect.right)
          : Math.abs(cardRect.left - trackRect.left);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = idx;
        }
      });
      return bestIdx;
    }

    function syncUI() {
      syncRaf = null;
      const idx = getActiveIndex();
      const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
      const absScroll = Math.abs(track.scrollLeft);
      const atStart = idx === 0 && absScroll <= 16;
      const atEnd = maxScroll <= 8 || absScroll >= maxScroll - 16;

      shell.classList.toggle('is-at-start', atStart);
      shell.classList.toggle('is-at-end', atEnd);

      if (prevBtn) prevBtn.disabled = atStart;
      if (nextBtn) nextBtn.disabled = atEnd;

      dots.forEach((dot, dIdx) => {
        dot.setAttribute('aria-selected', String(dIdx === idx));
      });
      if (counter) {
        counter.textContent = `${String(idx + 1).padStart(2, '0')} / ${String(cards.length).padStart(2, '0')}`;
      }
    }

    function scheduleSync() {
      if (!syncRaf) syncRaf = requestAnimationFrame(syncUI);
    }

    function scrollToCard(index) {
      const clamped = Math.max(0, Math.min(cards.length - 1, index));
      const target = cards[clamped];
      if (!target) return;
      const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
      if (isRtl()) {
        const trackRect = track.getBoundingClientRect();
        const targetRect = target.getBoundingClientRect();
        const delta = targetRect.right - trackRect.right;
        track.scrollBy({ left: delta, behavior });
      } else {
        track.scrollTo({ left: target.offsetLeft, behavior });
      }
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        scrollToCard(getActiveIndex() - 1);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        scrollToCard(getActiveIndex() + 1);
      });
    }

    dots.forEach((dot, idx) => {
      dot.addEventListener('click', () => scrollToCard(idx));
    });

    track.addEventListener('keydown', (e) => {
      const rtl = isRtl();
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        scrollToCard(getActiveIndex() + (rtl ? -1 : 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        scrollToCard(getActiveIndex() + (rtl ? 1 : -1));
      } else if (e.key === 'Home') {
        e.preventDefault();
        scrollToCard(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        scrollToCard(cards.length - 1);
      }
    });

    track.addEventListener('scroll', scheduleSync, { passive: true });
    window.addEventListener('resize', scheduleSync, { passive: true });
    window.syncProjectGallery = syncUI;
    syncUI();
  }

  // =========================================================================
  // 3. ACCESSIBLE & FUNCTIONAL CONTACT FORM
  // =========================================================================
  const FORM_MESSAGES = {
    en: {
      errName: 'Please enter your name or organization.',
      errEmail: 'Please enter a valid email address.',
      errMsg: 'Please write at least 10 characters so I know how to help.',
      sending: 'Sending message…',
      sentBtn: 'Message Sent',
      sendBtn: 'Send Message',
      success: 'Thank you — your message was delivered. I will reply soon.',
      fail: 'Direct delivery could not be completed right now (the form service may be offline or awaiting initial email activation).',
      fallbackEmail: 'Open in Email App',
      fallbackCopy: 'Copy Email',
      copied: 'Copied!'
    },
    fr: {
      errName: 'Veuillez indiquer votre nom ou organisation.',
      errEmail: 'Veuillez saisir une adresse email valide.',
      errMsg: 'Veuillez écrire au moins 10 caractères pour préciser votre demande.',
      sending: 'Envoi en cours…',
      sentBtn: 'Message envoyé',
      sendBtn: 'Envoyer le Message',
      success: 'Merci — votre message a bien été envoyé. Je vous répondrai rapidement.',
      fail: "L'envoi direct a échoué pour le moment (le service est peut-être hors ligne ou en attente d'activation initiale).",
      fallbackEmail: 'Ouvrir dans la messagerie',
      fallbackCopy: "Copier l'email",
      copied: 'Copié !'
    },
    ar: {
      errName: 'يرجى إدخال الاسم أو الجهة.',
      errEmail: 'يرجى إدخال بريد إلكتروني صحيح.',
      errMsg: 'يرجى كتابة 10 أحرف على الأقل لتوضيح رسالتك.',
      sending: 'جارٍ الإرسال…',
      sentBtn: 'تم الإرسال',
      sendBtn: 'إرسال الرسالة',
      success: 'شكرًا لك — تم إرسال رسالتك بنجاح وسأرد قريبًا.',
      fail: 'تعذر الإرسال المباشر حاليًا (قد تكون الخدمة غير متصلة أو بانتظار التفعيل الأولي).',
      fallbackEmail: 'فتح تطبيق البريد',
      fallbackCopy: 'نسخ البريد',
      copied: 'تم النسخ!'
    }
  };

  function initContactForm() {
    const form = document.getElementById('portal-form');
    const submitBtn = document.getElementById('portal-submit-btn');
    const statusBox = document.getElementById('portal-status');
    const nameInput = document.getElementById('sender-name');
    const emailInput = document.getElementById('sender-email');
    const msgInput = document.getElementById('sender-message');
    if (!form || !submitBtn || !statusBox) return;

    let isSubmitting = false;

    function setFieldError(inputEl, errorId, msg) {
      const errEl = document.getElementById(errorId);
      if (!inputEl || !errEl) return;
      if (msg) {
        inputEl.classList.add('field-invalid');
        inputEl.setAttribute('aria-invalid', 'true');
        errEl.textContent = msg;
        errEl.classList.remove('hidden');
      } else {
        inputEl.classList.remove('field-invalid');
        inputEl.removeAttribute('aria-invalid');
        errEl.textContent = '';
        errEl.classList.add('hidden');
      }
    }

    function clearStatus() {
      statusBox.className = 'portal-status hidden';
      statusBox.innerHTML = '';
    }

    function showSuccess(text) {
      statusBox.className = 'portal-status portal-status--success';
      statusBox.textContent = text;
    }

    function showErrorWithFallback(text, mailtoHref, t) {
      statusBox.className = 'portal-status portal-status--error';
      statusBox.innerHTML = '';

      const p = document.createElement('p');
      p.textContent = text;
      statusBox.appendChild(p);

      const actions = document.createElement('div');
      actions.className = 'mt-2.5 flex flex-wrap items-center gap-2';

      const mailLink = document.createElement('a');
      mailLink.href = mailtoHref;
      mailLink.className =
        'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#ffb7c5] text-[#1a0f18] font-label-sm text-xs font-semibold hover:opacity-90 transition-opacity';
      mailLink.textContent = t.fallbackEmail;

      const copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className =
        'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-container-high border border-[#ffb7c5]/40 text-[#ffb7c5] font-label-sm text-xs hover:bg-[#ffb7c5]/15 transition-colors';
      copyBtn.textContent = t.fallbackCopy;
      copyBtn.addEventListener('click', () => {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(CONTACT_EMAIL);
          copyBtn.textContent = t.copied;
          setTimeout(() => {
            copyBtn.textContent = t.fallbackCopy;
          }, 2000);
        }
      });

      actions.appendChild(mailLink);
      actions.appendChild(copyBtn);
      statusBox.appendChild(actions);
    }

    [
      [nameInput, 'error-name'],
      [emailInput, 'error-email'],
      [msgInput, 'error-message']
    ].forEach(([el, errId]) => {
      if (el) {
        el.addEventListener('input', () => setFieldError(el, errId, ''));
      }
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (isSubmitting) return;

      const t = FORM_MESSAGES[getLang()] || FORM_MESSAGES.en;
      const honey = form.querySelector('[name="_honey"]');
      if (honey && honey.value.trim() !== '') {
        // Silently ignore bot submissions
        return;
      }

      const nameVal = nameInput ? nameInput.value.trim() : '';
      const emailVal = emailInput ? emailInput.value.trim() : '';
      const msgVal = msgInput ? msgInput.value.trim() : '';
      const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(emailVal);

      let firstInvalid = null;
      if (!nameVal) {
        setFieldError(nameInput, 'error-name', t.errName);
        firstInvalid = firstInvalid || nameInput;
      } else {
        setFieldError(nameInput, 'error-name', '');
      }

      if (!emailValid) {
        setFieldError(emailInput, 'error-email', t.errEmail);
        firstInvalid = firstInvalid || emailInput;
      } else {
        setFieldError(emailInput, 'error-email', '');
      }

      if (msgVal.length < 10) {
        setFieldError(msgInput, 'error-message', t.errMsg);
        firstInvalid = firstInvalid || msgInput;
      } else {
        setFieldError(msgInput, 'error-message', '');
      }

      if (firstInvalid) {
        clearStatus();
        firstInvalid.focus();
        return;
      }

      const intent = form.querySelector('input[name="intent"]:checked')?.value || 'General';
      const subject = `[Portfolio · ${intent}] from ${nameVal}`;
      const payload = new FormData(form);
      payload.set('_subject', subject);
      payload.set('_template', 'table');

      const defaultBtnHtml = submitBtn.innerHTML;
      isSubmitting = true;
      form.setAttribute('aria-busy', 'true');
      submitBtn.disabled = true;
      submitBtn.innerHTML = `<span class="material-symbols-outlined animate-spin text-[18px]">sync</span> <span>${t.sending}</span>`;
      clearStatus();

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 12000);

      try {
        const response = await fetch(FORM_ENDPOINT, {
          method: 'POST',
          headers: { Accept: 'application/json' },
          body: payload,
          signal: controller.signal
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok || (result.success !== true && result.success !== 'true')) {
          throw new Error(result.message || 'Submission rejected');
        }

        showSuccess(t.success);
        form.reset();
        if (typeof window.updatePillStyles === 'function') {
          window.updatePillStyles();
        }
        submitBtn.innerHTML = `<span class="material-symbols-outlined text-[18px]">check_circle</span> <span>${t.sentBtn}</span>`;
        setTimeout(() => {
          submitBtn.innerHTML = defaultBtnHtml;
        }, 3000);
      } catch (err) {
        const mailSubject = encodeURIComponent(subject);
        const mailBody = encodeURIComponent(
          `${msgVal}\n\n---\nFrom: ${nameVal}\nEmail: ${emailVal}\nTopic: ${intent}`
        );
        const mailtoHref = `mailto:${CONTACT_EMAIL}?subject=${mailSubject}&body=${mailBody}`;
        showErrorWithFallback(t.fail, mailtoHref, t);
        submitBtn.innerHTML = defaultBtnHtml;
      } finally {
        clearTimeout(timeoutId);
        isSubmitting = false;
        form.removeAttribute('aria-busy');
        submitBtn.disabled = false;
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initMobileNav();
    initProjectGallery();
    initContactForm();
  });
})();
