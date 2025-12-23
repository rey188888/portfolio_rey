document.addEventListener('DOMContentLoaded', () => {
    gsap.registerPlugin(ScrollTrigger);

    // --- Custom Cursor ---
    const cursor = document.querySelector('#cursor');
    const cursorDot = document.querySelector('#cursor-dot');
    const magneticElements = document.querySelectorAll('.hover-magnetic');

    let mouseX = 0;
    let mouseY = 0;
    let cursorX = 0;
    let cursorY = 0;
    let dotX = 0;
    let dotY = 0;

    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    });

    // Smooth cursor animation Loop
    function animateCursor() {
        // Main cursor (laggy)
        let distX = mouseX - cursorX;
        let distY = mouseY - cursorY;
        
        cursorX += distX * 0.1;
        cursorY += distY * 0.1;
        
        cursor.style.transform = `translate3d(${cursorX - 16}px, ${cursorY - 16}px, 0)`;
        
        // Dot cursor (fast)
        let dotDistX = mouseX - dotX;
        let dotDistY = mouseY - dotY;
        dotX += dotDistX * 0.5;
        dotY += dotDistY * 0.5;
        
        cursorDot.style.transform = `translate3d(${dotX - 4}px, ${dotY - 4}px, 0)`;
        
        requestAnimationFrame(animateCursor);
    }
    animateCursor();

    // Magnetic Effect
    magneticElements.forEach(el => {
        el.addEventListener('mouseenter', () => {
            cursor.classList.add('scale-150', 'bg-white/10', 'backdrop-blur-sm');
            cursorDot.classList.add('opacity-0');
        });
        
        el.addEventListener('mouseleave', () => {
            cursor.classList.remove('scale-150', 'bg-white/10', 'backdrop-blur-sm');
            cursorDot.classList.remove('opacity-0');
            gsap.to(el, { x: 0, y: 0, duration: 0.3 });
        });

        el.addEventListener('mousemove', (e) => {
            const rect = el.getBoundingClientRect();
            const strength = el.getAttribute('data-strength') || 40;
            const relX = e.clientX - rect.left - rect.width / 2;
            const relY = e.clientY - rect.top - rect.height / 2;

            gsap.to(el, {
                x: relX / (100 / strength), 
                y: relY / (100 / strength),
                duration: 0.3
            });
        });
    });


    // --- Typing Effect ---
    const typeSpan = document.querySelector('.txt-type');
    const toRotate = JSON.parse(typeSpan.getAttribute('data-words'));
    const wait = typeSpan.getAttribute('data-wait');
    
    class TypeWriter {
        constructor(el, toRotate, period) {
            this.toRotate = toRotate;
            this.el = el;
            this.loopNum = 0;
            this.period = parseInt(period, 10) || 2000;
            this.txt = '';
            this.isDeleting = false;
            this.tick();
        }
        
        tick() {
            let i = this.loopNum % this.toRotate.length;
            let fullTxt = this.toRotate[i];

            if (this.isDeleting) {
                this.txt = fullTxt.substring(0, this.txt.length - 1);
            } else {
                this.txt = fullTxt.substring(0, this.txt.length + 1);
            }

            this.el.innerHTML = '<span class="wrap">'+this.txt+'</span>';

            let delta = 200 - Math.random() * 100;

            if (this.isDeleting) { delta /= 2; }

            if (!this.isDeleting && this.txt === fullTxt) {
                delta = this.period;
                this.isDeleting = true;
            } else if (this.isDeleting && this.txt === '') {
                this.isDeleting = false;
                this.loopNum++;
                delta = 500;
            }

            setTimeout(() => {
                this.tick();
            }, delta);
        }
    }

    new TypeWriter(typeSpan, toRotate, wait);


    // --- Particle System ---
    const canvas = document.getElementById('particles-canvas');
    const ctx = canvas.getContext('2d');
    
    let width, height;
    let particles = [];

    function resizeCanvas() {
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = width;
        canvas.height = height;
    }
    
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    class Particle {
        constructor() {
            this.x = Math.random() * width;
            this.y = Math.random() * height;
            this.vx = Math.random() * 0.5 - 0.25; // Slow movement
            this.vy = Math.random() * 0.5 - 0.25;
            this.size = Math.random() * 2;
            this.alpha = Math.random() * 0.5;
        }

        update() {
            this.x += this.vx;
            this.y += this.vy;

            // Wrap around screen
            if (this.x < 0) this.x = width;
            if (this.x > width) this.x = 0;
            if (this.y < 0) this.y = height;
            if (this.y > height) this.y = 0;
        }

        draw() {
            ctx.fillStyle = `rgba(255, 255, 255, ${this.alpha})`;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    // Create particles
    for (let i = 0; i < 50; i++) {
        particles.push(new Particle());
    }

    function animateParticles() {
        ctx.clearRect(0, 0, width, height);
        particles.forEach(p => {
            p.update();
            p.draw();
        });
        
        // Draw connections if close
        particles.forEach((p1, i) => {
            particles.slice(i + 1).forEach(p2 => {
                const dx = p1.x - p2.x;
                const dy = p1.y - p2.y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < 100) {
                    ctx.beginPath();
                    ctx.strokeStyle = `rgba(255, 255, 255, ${0.1 * (1 - dist / 100)})`;
                    ctx.lineWidth = 0.5;
                    ctx.moveTo(p1.x, p1.y);
                    ctx.lineTo(p2.x, p2.y);
                    ctx.stroke();
                }
            });
        });

        requestAnimationFrame(animateParticles);
    }
    animateParticles();


    // --- GSAP Scroll Animations ---
    
    // Fade Up Elements
    gsap.utils.toArray('.reveal-on-scroll').forEach((elem) => {
        gsap.fromTo(elem, 
            { 
                y: 50, 
                opacity: 0 
            },
            {
                y: 0, 
                opacity: 1, 
                duration: 1,
                ease: "power3.out",
                scrollTrigger: {
                    trigger: elem,
                    start: "top 85%",
                    toggleActions: "play none none reverse"
                }
            }
        );
    });

    // Staggered reveal for hero
    gsap.from('.fade-in-up', {
        y: 30,
        opacity: 0,
        duration: 1,
        stagger: 0.2,
        ease: "power3.out",
        delay: 0.5
    });

    // --- Navbar & Back to Top ---
    const navbar = document.getElementById('navbar');
    const backToTop = document.getElementById('back-to-top');

    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('backdrop-blur-lg', 'bg-black/30', 'shadow-lg', 'py-4');
            navbar.classList.remove('py-6');
        } else {
            navbar.classList.remove('backdrop-blur-lg', 'bg-black/30', 'shadow-lg', 'py-4');
            navbar.classList.add('py-6');
        }

        if (window.scrollY > window.innerHeight) {
            backToTop.classList.remove('opacity-0', 'translate-y-10');
        } else {
            backToTop.classList.add('opacity-0', 'translate-y-10');
        }
    });

    backToTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
});
