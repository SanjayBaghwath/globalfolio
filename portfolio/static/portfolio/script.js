document.addEventListener("DOMContentLoaded", function () {
  const authModal = document.getElementById('authModal');
  const openSigninBtn = document.getElementById('openSignin');
  const openSignupBtn = document.getElementById('openSignup');
  const heroSignupBtn = document.getElementById('heroSignupBtn');
  const ctaSignupBtn = document.getElementById('ctaSignupBtn');
  const closeModalBtn = document.getElementById('closeModal');

  const tabSignin = document.getElementById('tabSignin');
  const tabSignup = document.getElementById('tabSignup');
  const formSignin = document.getElementById('formSignin');
  const formSignup = document.getElementById('formSignup');
  const authFeedback = document.getElementById('authFeedback');

  const avatarModal = document.getElementById('avatarModal');
  const openAvatarModalBtn = document.getElementById('openAvatarModal');
  const closeAvatarModalBtn = document.getElementById('closeAvatarModal');
  const avatarInput = document.getElementById('avatarInput');
  const avatarPreview = document.getElementById('avatarPreview');
  const avatarError = document.getElementById('avatarError');
  const avatarSuccess = document.getElementById('avatarSuccess');
  const avatarForm = document.getElementById('avatarForm');
  const btnRemoveAvatar = document.getElementById('btnRemoveAvatar');

  let lastFocusedElement = null;

  const rates = {
    USD: { rate: 1, symbol: '$' },
    EUR: { rate: 0.92, symbol: '€' },
    GBP: { rate: 0.79, symbol: '£' },
    JPY: { rate: 155.20, symbol: '¥' },
    INR: { rate: 83.45, symbol: '₹' },
    CAD: { rate: 1.36, symbol: '$' },
    AUD: { rate: 1.52, symbol: '$' }
  };

  const defaultBaseData = {
    total: 248930.50,
    gain: 14210.80,
    gainPercent: 6.05,
    usTech: 112018.72,
    euStock: 49786.10,
    ukStock: 37339.58,
    crypto: 49786.10
  };

  const pillBtns = document.querySelectorAll('.currency-pills .pill-btn');
  const totalValueEl = document.getElementById('totalValue');
  const totalGainEl = document.getElementById('totalGain');
  const valUsTechEl = document.getElementById('valUsTech');
  const valEuStockEl = document.getElementById('valEuStock');
  const valUkStockEl = document.getElementById('valUkStock');
  const valCryptoEl = document.getElementById('valCrypto');

  function setFeedback(el, message, type = 'error') {
    if (!el) return;
    if (!message) {
      el.textContent = '';
      el.className = 'form-feedback';
      el.hidden = true;
      return;
    }
    el.textContent = message;
    el.className = `form-feedback ${type}`;
    el.hidden = false;
  }

  function openDialog(dialogEl, triggerEl) {
    if (!dialogEl) return;
    lastFocusedElement = triggerEl || document.activeElement;
    dialogEl.hidden = false;
    document.body.style.overflow = 'hidden';

    const firstFocusable = dialogEl.querySelector('button:not([disabled]), input:not([disabled]), select:not([disabled])');
    if (firstFocusable) {
      setTimeout(() => firstFocusable.focus(), 10);
    }
  }

  function closeDialog(dialogEl) {
    if (!dialogEl) return;
    dialogEl.hidden = true;
    const stillOpen = document.querySelector('.modal-overlay:not([hidden])');
    if (!stillOpen) {
      document.body.style.overflow = '';
    }
    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
      lastFocusedElement.focus();
      lastFocusedElement = null;
    }
  }

  function switchTab(mode) {
    setFeedback(authFeedback, '');
    const isSignin = mode === 'signin';

    if (tabSignin && tabSignup && formSignin && formSignup) {
      tabSignin.classList.toggle('active', isSignin);
      tabSignin.setAttribute('aria-selected', String(isSignin));

      tabSignup.classList.toggle('active', !isSignin);
      tabSignup.setAttribute('aria-selected', String(!isSignin));

      formSignin.classList.toggle('active', isSignin);
      formSignin.hidden = !isSignin;

      formSignup.classList.toggle('active', !isSignin);
      formSignup.hidden = isSignin;
    }
  }

  function openAuthModal(mode = 'signin', triggerEl = null) {
    switchTab(mode);
    openDialog(authModal, triggerEl);
  }

  if (openSigninBtn) {
    openSigninBtn.addEventListener('click', (e) => openAuthModal('signin', e.currentTarget));
  }
  if (openSignupBtn) {
    openSignupBtn.addEventListener('click', (e) => openAuthModal('signup', e.currentTarget));
  }
  if (heroSignupBtn) {
    heroSignupBtn.addEventListener('click', (e) => openAuthModal('signup', e.currentTarget));
  }
  if (ctaSignupBtn) {
    ctaSignupBtn.addEventListener('click', (e) => openAuthModal('signup', e.currentTarget));
  }
  if (closeModalBtn) {
    closeModalBtn.addEventListener('click', () => closeDialog(authModal));
  }

  if (authModal) {
    authModal.addEventListener('click', (e) => {
      if (e.target === authModal) closeDialog(authModal);
    });
  }

  if (tabSignin) tabSignin.addEventListener('click', () => switchTab('signin'));
  if (tabSignup) tabSignup.addEventListener('click', () => switchTab('signup'));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (avatarModal && !avatarModal.hidden) {
        closeDialog(avatarModal);
      } else if (authModal && !authModal.hidden) {
        closeDialog(authModal);
      }
    }
  });

  function formatCurrency(amount, currencyCode) {
    const config = rates[currencyCode] || rates['USD'];
    const converted = amount * config.rate;
    const decimals = currencyCode === 'JPY' ? 0 : 2;
    const formattedNum = new Intl.NumberFormat('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    }).format(converted);
    return `${config.symbol}${formattedNum}`;
  }

  function updateDashboardCurrency(targetCurrency) {
    if (!rates[targetCurrency]) targetCurrency = 'USD';

    if (totalValueEl) {
      totalValueEl.textContent = formatCurrency(defaultBaseData.total, targetCurrency);
    }
    if (totalGainEl) {
      totalGainEl.innerHTML = `<i class="fa-solid fa-arrow-trend-up" aria-hidden="true"></i> +${formatCurrency(defaultBaseData.gain, targetCurrency)} (+${defaultBaseData.gainPercent}%) <span class="timeframe">All Time</span>`;
    }
    if (valUsTechEl) valUsTechEl.textContent = formatCurrency(defaultBaseData.usTech, targetCurrency);
    if (valEuStockEl) valEuStockEl.textContent = formatCurrency(defaultBaseData.euStock, targetCurrency);
    if (valUkStockEl) valUkStockEl.textContent = formatCurrency(defaultBaseData.ukStock, targetCurrency);
    if (valCryptoEl) valCryptoEl.textContent = formatCurrency(defaultBaseData.crypto, targetCurrency);

    pillBtns.forEach((btn) => {
      const isSelected = btn.getAttribute('data-curr') === targetCurrency;
      btn.classList.toggle('active', isSelected);
      btn.setAttribute('aria-pressed', String(isSelected));
    });
  }

  pillBtns.forEach((btn) => {
    btn.addEventListener('click', function () {
      updateDashboardCurrency(this.getAttribute('data-curr'));
    });
  });

  function getCsrfToken(form) {
    const input = form ? form.querySelector('[name=csrfmiddlewaretoken]') : null;
    return input ? input.value : '';
  }

  function setFormSubmitting(form, isSubmitting, loadingText) {
    const submitBtn = form ? form.querySelector('button[type="submit"]') : null;
    if (!submitBtn) return;
    if (!submitBtn.dataset.originalText) {
      submitBtn.dataset.originalText = submitBtn.textContent;
    }
    submitBtn.disabled = isSubmitting;
    submitBtn.textContent = isSubmitting ? loadingText : submitBtn.dataset.originalText;
  }

  // SIGN UP SUBMISSION
  if (formSignup) {
    formSignup.addEventListener('submit', function (e) {
      e.preventDefault();
      setFeedback(authFeedback, '');

      const emailVal = (formSignup.querySelector('[name="email"]')?.value || '').trim();
      const passVal = formSignup.querySelector('[name="password"]')?.value || '';
      if (!emailVal || passVal.length < 8) {
        setFeedback(authFeedback, 'Please enter a valid email and a password of at least 8 characters.', 'error');
        return;
      }

      setFormSubmitting(formSignup, true, 'Creating Account...');
      const formData = new FormData(formSignup);

      fetch('/api/register/', {
        method: 'POST',
        headers: { 'X-CSRFToken': getCsrfToken(formSignup) },
        body: formData
      })
        .then(async (res) => {
          const data = await res.json().catch(() => null);
          if (!res.ok) {
            throw new Error((data && data.error) ? data.error : `Unable to register (${res.status}).`);
          }
          return data;
        })
        .then((data) => {
          if (data && data.success) {
            setFeedback(authFeedback, `Welcome, ${data.name || 'User'}! Redirecting to your portfolio...`, 'success');
            window.location.reload();
          } else {
            setFeedback(authFeedback, (data && data.error) ? data.error : 'Failed to register account.', 'error');
          }
        })
        .catch((err) => {
          console.error('Registration Error:', err);
          setFeedback(authFeedback, err.message || 'An error occurred during account creation.', 'error');
        })
        .finally(() => {
          setFormSubmitting(formSignup, false);
        });
    });
  }

  // SIGN IN SUBMISSION
  if (formSignin) {
    formSignin.addEventListener('submit', function (e) {
      e.preventDefault();
      setFeedback(authFeedback, '');

      setFormSubmitting(formSignin, true, 'Signing In...');
      const formData = new FormData(formSignin);

      fetch('/api/login/', {
        method: 'POST',
        headers: { 'X-CSRFToken': getCsrfToken(formSignin) },
        body: formData
      })
        .then(async (res) => {
          const data = await res.json().catch(() => null);
          if (!res.ok) {
            throw new Error((data && data.error) ? data.error : 'Invalid email or password.');
          }
          return data;
        })
        .then((data) => {
          if (data && data.success) {
            setFeedback(authFeedback, 'Signed in successfully. Loading your dashboard...', 'success');
            window.location.reload();
          } else {
            setFeedback(authFeedback, (data && data.error) ? data.error : 'Invalid email or password.', 'error');
          }
        })
        .catch((err) => {
          console.error('Sign-in Error Details:', err);
          setFeedback(authFeedback, err.message || 'An error occurred during sign in.', 'error');
        })
        .finally(() => {
          setFormSubmitting(formSignin, false);
        });
    });
  }

  // PROFILE AVATAR UPLOAD & MANAGEMENT LOGIC
  if (openAvatarModalBtn) {
    openAvatarModalBtn.addEventListener('click', (e) => {
      setFeedback(avatarError, '');
      setFeedback(avatarSuccess, '');
      openDialog(avatarModal, e.currentTarget);
    });
  }
  if (closeAvatarModalBtn) {
    closeAvatarModalBtn.addEventListener('click', () => closeDialog(avatarModal));
  }
  if (avatarModal) {
    avatarModal.addEventListener('click', (e) => {
      if (e.target === avatarModal) closeDialog(avatarModal);
    });
  }

  if (avatarInput) {
    avatarInput.addEventListener('change', function () {
      setFeedback(avatarError, '');
      setFeedback(avatarSuccess, '');
      const file = this.files[0];
      if (!file) return;

      const validFormats = ['image/jpeg', 'image/png', 'image/webp'];
      if (!validFormats.includes(file.type)) {
        setFeedback(avatarError, 'Invalid format. Only JPG, PNG, and WEBP files are allowed.', 'error');
        this.value = '';
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        setFeedback(avatarError, 'File size exceeds the 5MB limit.', 'error');
        this.value = '';
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        if (avatarPreview) avatarPreview.src = e.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  if (avatarForm) {
    avatarForm.addEventListener('submit', function (e) {
      e.preventDefault();
      setFeedback(avatarError, '');
      setFeedback(avatarSuccess, '');

      if (!avatarInput || !avatarInput.files.length) {
        setFeedback(avatarError, 'Please choose an image file first.', 'error');
        return;
      }

      setFormSubmitting(avatarForm, true, 'Uploading...');
      const formData = new FormData(avatarForm);

      fetch('/api/profile/upload-image/', {
        method: 'POST',
        headers: { 'X-CSRFToken': getCsrfToken(avatarForm) },
        body: formData
      })
        .then(async (res) => {
          const data = await res.json().catch(() => null);
          if (!res.ok) throw new Error((data && data.error) ? data.error : 'Upload failed.');
          return data;
        })
        .then((data) => {
          if (data && data.success) {
            const navAvatar = document.getElementById('navAvatarImg');
            if (navAvatar && data.avatar_url) navAvatar.src = data.avatar_url;
            if (avatarPreview && data.avatar_url) avatarPreview.src = data.avatar_url;
            if (avatarInput) avatarInput.value = '';
            setFeedback(avatarSuccess, data.message || 'Profile picture updated.', 'success');
            setTimeout(() => closeDialog(avatarModal), 600);
          }
        })
        .catch((err) => {
          setFeedback(avatarError, err.message || 'Could not upload image.', 'error');
        })
        .finally(() => {
          setFormSubmitting(avatarForm, false);
        });
    });
  }

  if (btnRemoveAvatar) {
    btnRemoveAvatar.addEventListener('click', function () {
      setFeedback(avatarError, '');
      setFeedback(avatarSuccess, '');

      btnRemoveAvatar.disabled = true;
      fetch('/api/profile/remove-image/', {
        method: 'POST',
        headers: { 'X-CSRFToken': getCsrfToken(avatarForm) }
      })
        .then(async (res) => {
          const data = await res.json().catch(() => null);
          if (!res.ok) throw new Error((data && data.error) ? data.error : 'Could not remove image.');
          return data;
        })
        .then((data) => {
          if (data && data.success) {
            if (avatarPreview && data.avatar_url) avatarPreview.src = data.avatar_url;
            const navAvatar = document.getElementById('navAvatarImg');
            if (navAvatar && data.avatar_url) navAvatar.src = data.avatar_url;
            if (avatarInput) avatarInput.value = '';
            setFeedback(avatarSuccess, 'Profile picture removed.', 'success');
            setTimeout(() => closeDialog(avatarModal), 500);
          }
        })
        .catch((err) => {
          setFeedback(avatarError, err.message || 'Error removing picture.', 'error');
        })
        .finally(() => {
          btnRemoveAvatar.disabled = false;
        });
    });
  }

  const heroDemoBtn = document.getElementById('heroDemoBtn');
  if (heroDemoBtn) {
    heroDemoBtn.addEventListener('click', () => {
      const previewSection = document.getElementById('preview');
      if (previewSection) {
        const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        previewSection.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
      }
    });
  }

  const serverCurrency = (window.SERVER_DATA && window.SERVER_DATA.baseCurrency)
    ? window.SERVER_DATA.baseCurrency
    : 'USD';
  updateDashboardCurrency(serverCurrency);
});