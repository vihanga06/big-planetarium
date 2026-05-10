(function starfield() {
    const canvas = document.createElement('canvas');
    canvas.id = 'star-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.insertBefore(canvas, document.body.firstChild);

    const ctx = canvas.getContext('2d');
    let stars = [];
    let frame = 0;

    function resize() {
        canvas.width  = window.innerWidth;
        canvas.height = window.innerHeight;
    }

    function createStars() {
        stars = Array.from({ length: 220 }, () => ({
            x:     Math.random() * canvas.width,
            y:     Math.random() * canvas.height,
            r:     Math.random() * 1.4 + 0.2,
            alpha: Math.random() * 0.8 + 0.1,
            speed: Math.random() * 0.015 + 0.003,
            phase: Math.random() * Math.PI * 2,
        }));
    }

    function draw() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        frame++;

        for (const s of stars) {
            const a = s.alpha * (0.5 + 0.5 * Math.sin(frame * s.speed + s.phase));
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(200, 232, 255, ${a})`;
            ctx.fill();
        }

        requestAnimationFrame(draw);
    }

    resize();
    createStars();
    draw();

    window.addEventListener('resize', () => { resize(); createStars(); });
}());

(function navScroll() {
    const header = document.querySelector('.top-header');
    if (!header) return;

    function toggle() {
        header.classList.toggle('scrolled', window.scrollY > 30);
    }

    toggle();
    window.addEventListener('scroll', toggle, { passive: true });
}());

(function scrollReveal() {
    const targets = document.querySelectorAll('.reveal');
    if (!targets.length) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    targets.forEach(el => observer.observe(el));
}());
