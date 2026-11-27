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
    total: 248930.50, gain: 14210.80, gainPercent: 6.05,
    usTech: 112018.72, euStock: 49786.10, ukStock: 37339.58, crypto: 49786.10
  };

  const pillBtns = document.querySelectorAll('.currency-pills .pill-btn');
  const totalValueEl = document.getElementById('totalValue');
  const totalGainEl = document.getElementById('totalGain');
  const valUsTechEl = document.getElementById('valUsTech');
  const valEuStockEl = document.getElementById('valEuStock');
  const valUkStockEl = document.getElementById('valUkStock');
  const valCryptoEl = document.getElementById('valCrypto');

  function openModal(mode = 'signin') {
    if (!authModal) return;
    authModal.classList.add('active');
    document.body.style.overflow = 'hidden';
    switchTab(mode);
  }

  function closeModal() {
    if (!authModal) return;
    authModal.classList.remove('active');
    document.body.style.overflow = '';
  }

  function switchTab(mode) {
    if (mode === 'signin') {
      tabSignin.classList.add('active');
      tabSignup.classList.remove('active');
      formSignin.classList.add('active');
      formSignup.classList.remove('active');
    } else {
      tabSignup.classList.add('active');
      tabSignin.classList.remove('active');
      formSignup.classList.add('active');
      formSignin.classList.remove('active');
    }
  }

  if (openSigninBtn) openSigninBtn.addEventListener('click', () => openModal('signin'));
  if (openSignupBtn) openSignupBtn.addEventListener('click', () => openModal('signup'));
  if (heroSignupBtn) heroSignupBtn.addEventListener('click', () => openModal('signup'));
  if (ctaSignupBtn) ctaSignupBtn.addEventListener('click', () => openModal('signup'));
  if (closeModalBtn) closeModalBtn.addEventListener('click', closeModal);

  if (authModal) {
    authModal.addEventListener('click', (e) => {
      if (e.target === authModal) closeModal();
    });
  }

  if (tabSignin) tabSignin.addEventListener('click', () => switchTab('signin'));
  if (tabSignup) tabSignup.addEventListener('click', () => switchTab('signup'));

  function formatCurrency(amount, currencyCode) {
    const config = rates[currencyCode] || rates['USD'];
    const converted = amount * config.rate;
    const decimals = (currencyCode === 'JPY') ? 0 : 2;
    const formattedNum = new Intl.NumberFormat('en-US', {
      minimumFractionDigits: decimals, maximumFractionDigits: decimals
    }).format(converted);
    return `${config.symbol}${formattedNum}`;
  }

  function updateDashboardCurrency(targetCurrency) {
    if (!rates[targetCurrency]) targetCurrency = 'USD';

    if (totalValueEl) totalValueEl.textContent = formatCurrency(defaultBaseData.total, targetCurrency);
    if (totalGainEl) totalGainEl.innerHTML = `<i class="fa-solid fa-arrow-trend-up"></i> +${formatCurrency(defaultBaseData.gain, targetCurrency)} (+${defaultBaseData.gainPercent}%) <span class="timeframe">All Time</span>`;
    if (valUsTechEl) valUsTechEl.textContent = formatCurrency(defaultBaseData.usTech, targetCurrency);
    if (valEuStockEl) valEuStockEl.textContent = formatCurrency(defaultBaseData.euStock, targetCurrency);
    if (valUkStockEl) valUkStockEl.textContent = formatCurrency(defaultBaseData.ukStock, targetCurrency);
    if (valCryptoEl) valCryptoEl.textContent = formatCurrency(defaultBaseData.crypto, targetCurrency);

    pillBtns.forEach(btn => {
      if (btn.getAttribute('data-curr') === targetCurrency) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });
  }

  pillBtns.forEach(btn => {
    btn.addEventListener('click', function() {
      updateDashboardCurrency(this.getAttribute('data-curr'));
    });
  });

  function getCsrfToken(form) {
    const input = form.querySelector('[name=csrfmiddlewaretoken]');
    return input ? input.value : '';
  }

  // SIGN UP SUBMISSION
  if (formSignup) {
    formSignup.addEventListener('submit', function (e) {
      e.preventDefault();
      const formData = new FormData(formSignup);

      fetch('/api/register/', {
        method: 'POST',
        headers: { 'X-CSRFToken': getCsrfToken(formSignup) },
        body: formData
      })
      .then(async res => {
        const data = await res.json().catch(() => null);
        if (!res.ok) {
          throw new Error((data && data.error) ? data.error : `Server error: ${res.status}`);
        }
        return data;
      })
      .then(data => {
        if (data && data.success) {
          alert(`Welcome, ${data.name || 'User'}! Account created.`);
          window.location.reload();
        } else {
          alert((data && data.error) ? data.error : 'Failed to register account.');
        }
      })
      .catch(err => {
        console.error('Registration Error:', err);
        alert(err.message || 'An error occurred during account creation.');
      });
    });
  }

  // SIGN IN SUBMISSION
  if (formSignin) {
    formSignin.addEventListener('submit', function (e) {
      e.preventDefault();
      const formData = new FormData(formSignin);

      fetch('/api/login/', {
        method: 'POST',
        headers: { 'X-CSRFToken': getCsrfToken(formSignin) },
        body: formData
      })
      .then(async res => {
        const data = await res.json().catch(() => null);
        if (!res.ok) {
          throw new Error((data && data.error) ? data.error : `Server error: ${res.status}`);
        }
        return data;
      })
      .then(data => {
        if (data && data.success) {
          window.location.reload();
        } else {
          alert((data && data.error) ? data.error : 'Invalid email or password.');
        }
      })
      .catch(err => {
        console.error('Sign-in Error Details:', err);
        alert(err.message || 'An error occurred during sign in.');
      });
    });
  }

  // PROFILE AVATAR UPLOAD & MANAGEMENT LOGIC
  const avatarModal = document.getElementById('avatarModal');
  const openAvatarModalBtn = document.getElementById('openAvatarModal');
  const closeAvatarModalBtn = document.getElementById('closeAvatarModal');
  const avatarInput = document.getElementById('avatarInput');
  const avatarPreview = document.getElementById('avatarPreview');
  const avatarError = document.getElementById('avatarError');
  const avatarForm = document.getElementById('avatarForm');
  const btnRemoveAvatar = document.getElementById('btnRemoveAvatar');

  if (openAvatarModalBtn) openAvatarModalBtn.addEventListener('click', () => avatarModal.classList.add('active'));
  if (closeAvatarModalBtn) closeAvatarModalBtn.addEventListener('click', () => avatarModal.classList.remove('active'));

  if (avatarModal) {
    avatarModal.addEventListener('click', (e) => {
      if (e.target === avatarModal) avatarModal.classList.remove('active');
    });
  }

  // Client-Side File Validation & Preview
  if (avatarInput) {
    avatarInput.addEventListener('change', function () {
      avatarError.style.display = 'none';
      avatarError.textContent = '';
      const file = this.files[0];
      if (!file) return;

      const validFormats = ['image/jpeg', 'image/png', 'image/webp'];
      if (!validFormats.includes(file.type)) {
        avatarError.textContent = 'Invalid format. Only JPG, PNG, and WEBP files are allowed.';
        avatarError.style.display = 'block';
        this.value = '';
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        avatarError.textContent = 'File size exceeds the 5MB limit.';
        avatarError.style.display = 'block';
        this.value = '';
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => { avatarPreview.src = e.target.result; };
      reader.readAsDataURL(file);
    });
  }

  // AJAX Avatar Upload
  if (avatarForm) {
    avatarForm.addEventListener('submit', function (e) {
      e.preventDefault();
      avatarError.style.display = 'none';
      const formData = new FormData(avatarForm);

      fetch('/api/profile/upload-image/', {
        method: 'POST',
        headers: { 'X-CSRFToken': getCsrfToken(avatarForm) },
        body: formData
      })
      .then(async res => {
        const data = await res.json().catch(() => null);
        if (!res.ok) throw new Error((data && data.error) ? data.error : 'Upload failed.');
        return data;
      })
      .then(data => {
        if (data.success) {
          const navAvatar = document.getElementById('navAvatarImg');
          if (navAvatar) navAvatar.src = data.avatar_url;
          avatarModal.classList.remove('active');
          alert(data.message);
        }
      })
      .catch(err => {
        avatarError.textContent = err.message;
        avatarError.style.display = 'block';
      });
    });
  }

  // AJAX Avatar Removal
  if (btnRemoveAvatar) {
    btnRemoveAvatar.addEventListener('click', function () {
      if (!confirm('Are you sure you want to remove your profile picture?')) return;

      fetch('/api/profile/remove-image/', {
        method: 'POST',
        headers: { 'X-CSRFToken': getCsrfToken(avatarForm) }
      })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          avatarPreview.src = data.avatar_url;
          const navAvatar = document.getElementById('navAvatarImg');
          if (navAvatar) navAvatar.src = data.avatar_url;
          avatarModal.classList.remove('active');
        }
      });
    });
  }

  const heroDemoBtn = document.getElementById('heroDemoBtn');
  if (heroDemoBtn) {
    heroDemoBtn.addEventListener('click', () => {
      document.getElementById('preview').scrollIntoView({ behavior: 'smooth' });
    });
  }

  const serverCurrency = (window.SERVER_DATA && window.SERVER_DATA.baseCurrency) ? window.SERVER_DATA.baseCurrency : 'USD';
  updateDashboardCurrency(serverCurrency);
});