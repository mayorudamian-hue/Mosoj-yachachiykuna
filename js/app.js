/* js/app.js */
document.addEventListener('DOMContentLoaded', () => {
    // Timer Logic
    let isTabActive = true;
    document.addEventListener("visibilitychange", () => {
        isTabActive = !document.hidden;
    });

    setInterval(() => {
        if (isTabActive && typeof STATE !== 'undefined') {
            STATE.updateStudyTime(1);
        }
    }, 1000);

    // Auto-save time on exit
    window.addEventListener('beforeunload', () => {
        if (typeof STATE !== 'undefined') STATE.saveTimeOnly();
    });

    // Nav Logic
    const navBtns = document.querySelectorAll('.nav-btn');
    const sections = document.querySelectorAll('.view-section');

    navBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetId = btn.getAttribute('data-target');
            const targetSection = document.getElementById(targetId);
            const currentSection = document.querySelector('.view-section.active');

            if (targetSection === currentSection) return;

            // Actualizar botones de navegación inmediatamente
            navBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            // Efecto de desvanecimiento coordinado
            if (currentSection) {
                currentSection.style.opacity = '0';
                setTimeout(() => {
                    sections.forEach(s => s.classList.remove('active'));
                    targetSection.classList.add('active');
                    targetSection.style.opacity = '0';
                    targetSection.offsetHeight; // Forzar reflujo para disparar la animación de entrada
                    targetSection.style.opacity = '1';
                }, 250); // Debe coincidir con --transition-speed (0.3s) aproximadamente
            } else {
                targetSection.classList.add('active');
            }
        });
    });

    // Stars Canvas Animation
    const canvas = document.getElementById('starsCanvas');
    const ctx = canvas.getContext('2d');
    
    function resizeCanvas() {
        canvas.width = canvas.parentElement.offsetWidth;
        canvas.height = canvas.parentElement.offsetHeight;
    }
    
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    const stars = [];
    for(let i=0; i<50; i++) {
        stars.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            size: Math.random() * 2,
            speed: Math.random() * 0.5 + 0.1
        });
    }

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
        
        stars.forEach(star => {
            ctx.beginPath();
            ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
            ctx.fill();
            
            star.y -= star.speed;
            if(star.y < 0) {
                star.y = canvas.height;
                star.x = Math.random() * canvas.width;
            }
        });
        
        requestAnimationFrame(animate);
    }
    animate();
});
