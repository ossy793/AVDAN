// ===================================
// Mobile Menu Toggle
// ===================================
document.addEventListener('DOMContentLoaded', function() {
    const mobileToggle = document.querySelector('.mobile-toggle');
    const navMenu = document.querySelector('.nav-menu');

    if (mobileToggle) {
        mobileToggle.addEventListener('click', function() {
            navMenu.classList.toggle('active');
            this.classList.toggle('active');
        });

        // Close menu when clicking outside
        document.addEventListener('click', function(event) {
            if (!event.target.closest('.navbar')) {
                navMenu.classList.remove('active');
                mobileToggle.classList.remove('active');
            }
        });

        // Close menu when clicking nav links
        const navLinks = document.querySelectorAll('.nav-link');
        navLinks.forEach(link => {
            link.addEventListener('click', function() {
                navMenu.classList.remove('active');
                mobileToggle.classList.remove('active');
            });
        });
    }
});

// ===================================
// Modal Functionality
// ===================================
const modal = document.getElementById('waitlist-modal');
const modalTriggers = document.querySelectorAll('a[href="#waitlist"]');
const modalClose = document.querySelector('.modal-close');

// Open modal
modalTriggers.forEach(trigger => {
    trigger.addEventListener('click', function(e) {
        e.preventDefault();
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    });
});

// Close modal
if (modalClose) {
    modalClose.addEventListener('click', function() {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    });
}

// Close modal when clicking outside
modal.addEventListener('click', function(e) {
    if (e.target === modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
});

// Close modal with Escape key
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && modal.classList.contains('active')) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
});

// ===================================
// Waitlist Form Submission (Modal)
// ===================================
const waitlistForm = document.getElementById('waitlist-form');
const waitlistMessage = document.getElementById('waitlist-message');

if (waitlistForm) {
    waitlistForm.addEventListener('submit', async function(e) {
        e.preventDefault();

        const name = document.getElementById('waitlist-name').value.trim();
        const email = document.getElementById('waitlist-email').value.trim();

        // Basic validation
        if (!name || name.length < 2) {
            showMessage(waitlistMessage, 'Please enter a valid name (at least 2 characters)', 'error');
            return;
        }

        if (!email || !isValidEmail(email)) {
            showMessage(waitlistMessage, 'Please enter a valid email address', 'error');
            return;
        }

        // Show loading state
        const submitBtn = waitlistForm.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;
        submitBtn.textContent = 'Joining...';
        submitBtn.disabled = true;

        try {
            const response = await fetch('/api/waitlist', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ name, email })
            });

            const data = await response.json();

            if (data.success) {
                showMessage(waitlistMessage, data.message, 'success');
                waitlistForm.reset();

                // Close modal after 2 seconds
                setTimeout(() => {
                    modal.classList.remove('active');
                    document.body.style.overflow = '';
                    waitlistMessage.classList.remove('success');
                    waitlistMessage.style.display = 'none';
                }, 2000);
            } else {
                showMessage(waitlistMessage, data.message, 'error');
            }
        } catch (error) {
            showMessage(waitlistMessage, 'An error occurred. Please try again later.', 'error');
        } finally {
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        }
    });
}

// ===================================
// Suggestion Form Submission
// ===================================
const suggestionForm = document.getElementById('suggestion-form');
const suggestionMessage = document.getElementById('suggestion-message-display');

if (suggestionForm) {
    suggestionForm.addEventListener('submit', async function(e) {
        e.preventDefault();

        const name = document.getElementById('suggestion-name').value.trim();
        const email = document.getElementById('suggestion-email').value.trim();
        const message = document.getElementById('suggestion-message').value.trim();

        // Basic validation
        if (!name || name.length < 2) {
            showMessage(suggestionMessage, 'Please enter a valid name (at least 2 characters)', 'error');
            return;
        }

        if (!email || !isValidEmail(email)) {
            showMessage(suggestionMessage, 'Please enter a valid email address', 'error');
            return;
        }

        if (!message || message.length < 10) {
            showMessage(suggestionMessage, 'Please enter a message (at least 10 characters)', 'error');
            return;
        }

        // Show loading state
        const submitBtn = suggestionForm.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;
        submitBtn.textContent = 'Sending...';
        submitBtn.disabled = true;

        try {
            const response = await fetch('/api/suggestions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ name, email, message })
            });

            const data = await response.json();

            if (data.success) {
                showMessage(suggestionMessage, data.message, 'success');
                suggestionForm.reset();

                // Reset character counter
                const charCount = document.getElementById('char-count');
                if (charCount) {
                    charCount.textContent = '0';
                }
            } else {
                showMessage(suggestionMessage, data.message, 'error');
            }
        } catch (error) {
            showMessage(suggestionMessage, 'An error occurred. Please try again later.', 'error');
        } finally {
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        }
    });
}

// ===================================
// Quick Waitlist Form (Contact Page)
// ===================================
const quickWaitlistForm = document.getElementById('quick-waitlist-form');
const quickWaitlistMessage = document.getElementById('quick-waitlist-message');

if (quickWaitlistForm) {
    quickWaitlistForm.addEventListener('submit', async function(e) {
        e.preventDefault();

        const name = document.getElementById('quick-name').value.trim();
        const email = document.getElementById('quick-email').value.trim();

        // Basic validation
        if (!name || name.length < 2) {
            showMessage(quickWaitlistMessage, 'Please enter a valid name (at least 2 characters)', 'error');
            return;
        }

        if (!email || !isValidEmail(email)) {
            showMessage(quickWaitlistMessage, 'Please enter a valid email address', 'error');
            return;
        }

        // Show loading state
        const submitBtn = quickWaitlistForm.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;
        submitBtn.textContent = 'Joining...';
        submitBtn.disabled = true;

        try {
            const response = await fetch('/api/waitlist', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ name, email })
            });

            const data = await response.json();

            if (data.success) {
                showMessage(quickWaitlistMessage, data.message, 'success');
                quickWaitlistForm.reset();
            } else {
                showMessage(quickWaitlistMessage, data.message, 'error');
            }
        } catch (error) {
            showMessage(quickWaitlistMessage, 'An error occurred. Please try again later.', 'error');
        } finally {
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        }
    });
}

// ===================================
// Helper Functions
// ===================================

// Email validation
function isValidEmail(email) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
}

// Show message helper
function showMessage(element, message, type) {
    if (!element) return;

    element.textContent = message;
    element.className = `form-message ${type}`;
    element.style.display = 'block';

    // Auto-hide error messages after 5 seconds
    if (type === 'error') {
        setTimeout(() => {
            element.style.display = 'none';
        }, 5000);
    }
}

// ===================================
// Smooth Scrolling for Anchor Links
// ===================================
document.querySelectorAll('a[href^="#"]:not([href="#waitlist"])').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            const offset = 80; // Account for fixed navbar
            const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - offset;
            window.scrollTo({
                top: targetPosition,
                behavior: 'smooth'
            });
        }
    });
});

// ===================================
// Navbar Scroll Effect
// ===================================
let lastScroll = 0;
const navbar = document.querySelector('.navbar');

window.addEventListener('scroll', function() {
    const currentScroll = window.pageYOffset;

    if (currentScroll > 100) {
        navbar.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.1)';
    } else {
        navbar.style.boxShadow = 'none';
    }

    lastScroll = currentScroll;
});

// ===================================
// Animate elements on scroll
// ===================================
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver(function(entries) {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe elements that should animate
document.addEventListener('DOMContentLoaded', function() {
    const animatedElements = document.querySelectorAll(
        '.feature-card, .stat-item, .problem-card, .solution-item, ' +
        '.metric-card, .testimonial-card, .product-card, .value-card, ' +
        '.advantage-card, .faq-item'
    );

    animatedElements.forEach((el, index) => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = `all 0.6s ease ${index * 0.1}s`;
        observer.observe(el);
    });
});

// ===================================
// Form Input Animations
// ===================================
document.querySelectorAll('input, textarea').forEach(input => {
    input.addEventListener('focus', function() {
        this.parentElement.classList.add('focused');
    });

    input.addEventListener('blur', function() {
        if (this.value === '') {
            this.parentElement.classList.remove('focused');
        }
    });
});

// ===================================
// Loading State for Page Transitions
// ===================================
window.addEventListener('beforeunload', function() {
    document.body.style.opacity = '0.7';
});

// ===================================
// Console Easter Egg
// ===================================
console.log('%c👋 Hey there, curious developer!', 'font-size: 20px; font-weight: bold; color: #FF6B35;');
console.log('%cWe love people who look under the hood. Want to join our team? Email us at careers@nexuslab.com', 'font-size: 14px; color: #4A4A68;');