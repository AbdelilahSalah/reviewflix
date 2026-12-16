const contactForm = document.getElementById('contactForm');
const nameInput = document.getElementById('name');
const emailInput = document.getElementById('email');
const messageInput = document.getElementById('messageInput');
const charCounter = document.getElementById('charCounter');
const nameError = document.getElementById('nameError');
const emailError = document.getElementById('emailError');
const msgError = document.getElementById('msgError');
const formStatus = document.getElementById('formStatus');
const copyWhatsappBtn = document.getElementById('copyWhatsappBtn');

function updateCounter() {
    if (!messageInput || !charCounter) return;
    const len = messageInput.value.length;
    const max = messageInput.maxLength || 150;
    charCounter.textContent = `${len} / ${max}`;
    charCounter.classList.toggle('limit-near', len >= max - 20);
}

if (messageInput) {
    messageInput.addEventListener('input', updateCounter);
    updateCounter();
}

function validateContactForm() {
    let valid = true;
    const fullName = (nameInput?.value || '').trim();
    const emailVal = (emailInput?.value || '').trim();
    const msgVal = (messageInput?.value || '').trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (nameError) nameError.textContent = '';
    if (emailError) emailError.textContent = '';
    if (msgError) msgError.textContent = '';

    if (fullName.length < 2) {
        if (nameError) nameError.textContent = 'Please enter your full name.';
        valid = false;
    }

    if (!emailPattern.test(emailVal)) {
        if (emailError) emailError.textContent = 'Please enter a valid email address.';
        valid = false;
    }

    if (msgVal.length < 15) {
        if (msgError) msgError.textContent = 'Message must be at least 15 characters.';
        valid = false;
    }

    return valid;
}

if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!formStatus) return;

        formStatus.className = 'form-status';
        formStatus.textContent = '';

        if (!validateContactForm()) {
            formStatus.classList.add('error');
            formStatus.textContent = 'Please check the highlighted fields.';
            return;
        }

        const userName = nameInput.value.trim();
        formStatus.classList.add('success');
        formStatus.textContent = `Thanks, ${userName}! Your message is ready and noted.`;

        contactForm.reset();
        updateCounter();
    });
}

if (copyWhatsappBtn) {
    copyWhatsappBtn.addEventListener('click', (e) => {
        e.preventDefault();
        const phone = '0774789687';
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(phone).then(() => {
                alert(`WhatsApp number copied: ${phone}`);
            }).catch(() => {
                alert(`WhatsApp: ${phone}`);
            });
        } else {
            alert(`WhatsApp: ${phone}`);
        }
    });
}