const mobileToggle = document.getElementById('mobileToggle');
const navLinks = document.getElementById('navLinks');

if (mobileToggle) {
  mobileToggle.addEventListener('click', () => {
    navLinks.classList.toggle('open');
    const expanded = navLinks.classList.contains('open');
    mobileToggle.setAttribute('aria-expanded', expanded);
  });
}

const toggleOptions = document.querySelectorAll('.toggle-option');
const pricingCards = document.querySelectorAll('.pricing-card');

function updatePrices(plan) {
  pricingCards.forEach(card => {
    const priceSpan = card.querySelector('.price-value');
    let basePrice = plan === 'month' ? card.dataset.monthly : card.dataset.yearly;
    if (basePrice.includes('.')) {
      basePrice = parseFloat(basePrice).toFixed(2);
    }
    priceSpan.textContent = basePrice;
    const periodSpan = card.querySelector('.price span:last-child');
    if (plan === 'year') {
      if (!card.querySelector('.yearly-hint')) {
        const hint = document.createElement('small');
        hint.className = 'yearly-hint';
        hint.style.fontSize = '0.7rem';
        hint.style.marginLeft = '8px';
        hint.innerText = '(billed yearly)';
        periodSpan?.appendChild(hint);
      }
    } else {
      const hint = card.querySelector('.yearly-hint');
      if (hint) hint.remove();
    }
  });
}

toggleOptions.forEach(opt => {
  opt.addEventListener('click', () => {
    toggleOptions.forEach(o => o.classList.remove('active'));
    opt.classList.add('active');
    const plan = opt.getAttribute('data-plan');
    updatePrices(plan);
  });
});
updatePrices('month');

const form = document.getElementById('newsletterForm');
const nameInput = document.getElementById('name');
const emailInput = document.getElementById('email');
const nameError = document.getElementById('nameError');
const emailError = document.getElementById('emailError');

if (form) {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let isValid = true;

    nameError.textContent = '';
    emailError.textContent = '';

    if (!nameInput.value.trim()) {
      nameError.textContent = 'Name is required';
      isValid = false;
    }

    const email = emailInput.value.trim();
    const emailPattern = /^[^\s@]+@([^\s@]+\.)+[^\s@]+$/;
    if (!email) {
      emailError.textContent = 'Email address is required';
      isValid = false;
    } else if (!emailPattern.test(email)) {
      emailError.textContent = 'Enter a valid email (e.g., name@example.com)';
      isValid = false;
    }

    if (isValid) {
      alert(`Thanks ${nameInput.value.trim()}! You're now subscribed.`);
      form.reset();
    }
  });
}

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    const targetId = this.getAttribute('href');
    if (targetId === '#') return;
    const target = document.querySelector(targetId);
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (navLinks.classList.contains('open')) {
        navLinks.classList.remove('open');
        mobileToggle.setAttribute('aria-expanded', false);
      }
    }
    fetch('/api/subscribe', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ name: nameInput.value.trim(), email: emailInput.value.trim() })
})
.then(response => response.json())
.then(data => {
  if (data.status === 'success') {
    showSuccess('Thanks for subscribing!');
    form.reset();
  } else {
    showError(data.message || 'Subscription failed.');
  }
})
.catch(() => showError('Network error. Please try again.'));
  });
});