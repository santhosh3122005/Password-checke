document.addEventListener('DOMContentLoaded', () => {
    // ======== Canvas Particles Setup ========
    const canvas = document.getElementById('particles-canvas');
    const ctx = canvas.getContext('2d');
    
    let particles = [];
    const particleCount = 100;

    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 2 + 0.5;
            this.speedY = Math.random() * -0.6 - 0.2; // Move up (antigravity)
            this.speedX = Math.random() * 0.4 - 0.2;
            this.opacity = Math.random() * 0.5 + 0.1;
            this.glow = Math.random() * 10 + 5;
            // Mixed neon colors
            const colors = ['#00f2fe', '#4facfe', '#a29bfe', '#fd79a8'];
            this.color = colors[Math.floor(Math.random() * colors.length)];
        }

        update() {
            this.x += this.speedX;
            this.y += this.speedY;

            // Reset when reaching top
            if (this.y < -10) {
                this.y = canvas.height + 10;
                this.x = Math.random() * canvas.width;
            }
            if (this.x < -10) this.x = canvas.width + 10;
            if (this.x > canvas.width + 10) this.x = -10;
        }

        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = this.color;
            ctx.globalAlpha = this.opacity;
            ctx.shadowBlur = this.glow;
            ctx.shadowColor = this.color;
            ctx.fill();
        }
    }

    function initParticles() {
        particles = [];
        for (let i = 0; i < particleCount; i++) {
            particles.push(new Particle());
        }
    }

    function animateParticles() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(p => {
            p.update();
            p.draw();
        });
        requestAnimationFrame(animateParticles);
    }

    initParticles();
    animateParticles();

    // ======== Password Checker Logic ========
    const passwordInput = document.getElementById('password');
    const toggleBtn = document.getElementById('toggle-password');
    const eyeIcon = document.getElementById('eye-icon');
    const eyeOffIcon = document.getElementById('eye-off-icon');
    
    const card = document.getElementById('password-card');
    const strengthContainer = document.getElementById('strength-container');
    const strengthText = document.getElementById('strength-text');

    const requirements = {
        length: document.getElementById('req-length'),
        number: document.getElementById('req-number'),
        upper: document.getElementById('req-upper'),
        special: document.getElementById('req-special')
    };

    // Toggle password visibility with animation
    toggleBtn.addEventListener('click', () => {
        const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
        passwordInput.setAttribute('type', type);
        
        toggleBtn.style.transform = 'translateY(-50%) scale(0.6)';
        toggleBtn.style.opacity = '0';
        
        setTimeout(() => {
            if (type === 'text') {
                eyeIcon.style.display = 'none';
                eyeOffIcon.style.display = 'block';
                toggleBtn.style.color = '#00f2fe';
            } else {
                eyeIcon.style.display = 'block';
                eyeOffIcon.style.display = 'none';
                toggleBtn.style.color = '';
            }
            toggleBtn.style.transform = '';
            toggleBtn.style.opacity = '1';
        }, 150);
    });

    // Replace icon svg with a checkmark when valid
    const crossPath = '<line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line>';
    const checkPath = '<polyline points="20 6 9 17 4 12"></polyline>';

    function updateRequirement(element, isValid) {
        const svg = element.querySelector('.req-icon');
        if (isValid) {
            element.classList.add('valid');
            if (svg.innerHTML !== checkPath) {
                svg.innerHTML = checkPath;
            }
        } else {
            element.classList.remove('valid');
            if (svg.innerHTML !== crossPath) {
                svg.innerHTML = crossPath;
            }
        }
    }

    passwordInput.addEventListener('input', () => {
        const val = passwordInput.value;
        
        if (val.length > 0) {
            strengthContainer.classList.add('visible');
        } else {
            strengthContainer.classList.remove('visible');
            strengthContainer.className = 'strength-container';
            card.className = 'card floating'; // reset card glow
            
            // Reset checklist
            Object.values(requirements).forEach(req => updateRequirement(req, false));
            return;
        }

        const hasLower = /[a-z]/.test(val);
        const hasUpper = /[A-Z]/.test(val);
        const hasNumber = /[0-9]/.test(val);
        const hasSpecial = /[^A-Za-z0-9]/.test(val);
        const isLongEnough = val.length >= 6;

        updateRequirement(requirements.length, isLongEnough);
        updateRequirement(requirements.number, (hasLower || hasUpper) && hasNumber);
        updateRequirement(requirements.upper, hasUpper && hasLower);
        updateRequirement(requirements.special, hasSpecial);

        let strength = 0;
        if (val.length < 6) {
            strength = 1; // Weak
        } else if (hasLower && hasUpper && hasNumber && hasSpecial) {
            strength = 3; // Strong
        } else if ((hasLower || hasUpper) && hasNumber) {
            strength = 2; // Medium
        } else {
            strength = 1; // Weak
        }

        strengthContainer.className = 'strength-container visible level-' + strength;
        
        // Base classes for card
        card.className = 'card floating';

        if (strength === 1) {
            strengthText.textContent = 'Weak';
            card.classList.add('glow-weak');
        } else if (strength === 2) {
            strengthText.textContent = 'Medium';
            card.classList.add('glow-medium');
        } else if (strength === 3) {
            strengthText.textContent = 'Strong';
            card.classList.add('glow-strong', 'pulse');
        }
    });

    // Shake animation on blur if password is weak
    passwordInput.addEventListener('blur', () => {
        const val = passwordInput.value;
        if (val.length > 0 && val.length < 6) {
            card.classList.add('shake');
            setTimeout(() => {
                card.classList.remove('shake');
            }, 400); // matches the animation duration
        }
    });
});
