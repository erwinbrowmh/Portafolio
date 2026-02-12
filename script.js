/**
 * Portfolio Engine v2.0
 * Advanced Frontend Architecture
 * Author: Erwin Brow Martínez Herrera
 */

class PortfolioEngine {
    constructor() {
        gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);
        this.initPreloader();
        this.initHorizontalScroll();
        this.initThreeJS();
        this.initAOS();
        this.initCursor();
        this.initTilt();
        this.initCharts();
        this.initEventListeners();
        this.initParallax();
        this.initTerminalEffect();
        this.initMagneticElements();
        this.initTextAnimations();
    }

    // New: System Preloader Logic
    initPreloader() {
        const tl = gsap.timeline();
        
        tl.to(".loader-bar", {
            width: "100%",
            duration: 2,
            ease: "power4.inOut"
        })
        .to(".log-line", {
            opacity: 1,
            stagger: 0.2,
            duration: 0.5
        }, "-=1.5")
        .to("#preloader", {
            yPercent: -100,
            duration: 1,
            ease: "expo.inOut"
        })
        .from(".horizontal-container", {
            scale: 1.1,
            duration: 1.5,
            ease: "expo.out"
        }, "-=0.5");
    }

    // 0. Horizontal Scroll with GSAP
    initHorizontalScroll() {
        const sections = gsap.utils.toArray(".horizontal-section");
        const wrapper = document.querySelector(".horizontal-wrapper");
        
        wrapper.style.width = `${sections.length * 100}vw`;

        let scrollTween = gsap.to(wrapper, {
            x: () => -(wrapper.offsetWidth - window.innerWidth),
            ease: "none",
            scrollTrigger: {
                trigger: ".horizontal-container",
                pin: true,
                scrub: 1,
                snap: 1 / (sections.length - 1),
                end: () => "+=" + (wrapper.offsetWidth - window.innerWidth),
                id: "horizontalScroll"
            }
        });

        // Advanced: Skew effect on scroll
        let proxy = { skew: 0 },
            skewSetter = gsap.quickSetter(".horizontal-wrapper", "skewX", "deg"),
            clamp = gsap.utils.clamp(-10, 10);

        ScrollTrigger.create({
            onUpdate: (self) => {
                let skew = clamp(self.getVelocity() / -300);
                if (Math.abs(skew) > Math.abs(proxy.skew)) {
                    proxy.skew = skew;
                    gsap.to(proxy, {
                        skew: 0,
                        duration: 0.8,
                        ease: "power3",
                        overwrite: true,
                        onUpdate: () => skewSetter(proxy.skew)
                    });
                }
            }
        });

        // Scroll Progress Bar
        gsap.to(".scroll-progress", {
            width: "100%",
            ease: "none",
            scrollTrigger: {
                trigger: ".horizontal-container",
                start: "top top",
                end: () => "+=" + wrapper.offsetWidth,
                scrub: 0.3
            }
        });
    }

    // 1. Advanced 3D Background with Three.js
    initThreeJS() {
        const script = document.createElement('script');
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
        script.onload = () => {
            const canvas = document.querySelector('#canvas-3d');
            const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
            const scene = new THREE.Scene();
            const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
            
            camera.position.z = 3;

            const particlesGeometry = new THREE.BufferGeometry();
            const particlesCount = 4000;
            const posArray = new Float32Array(particlesCount * 3);
            const colorArray = new Float32Array(particlesCount * 3);

            for(let i = 0; i < particlesCount * 3; i++) {
                posArray[i] = (Math.random() - 0.5) * 10;
                colorArray[i] = Math.random();
            }

            particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
            particlesGeometry.setAttribute('color', new THREE.BufferAttribute(colorArray, 3));
            
            const material = new THREE.PointsMaterial({
                size: 0.005,
                vertexColors: true,
                transparent: true,
                blending: THREE.AdditiveBlending,
                opacity: 0.8
            });

            const particlesMesh = new THREE.Points(particlesGeometry, material);
            scene.add(particlesMesh);

            const animate = () => {
                requestAnimationFrame(animate);
                particlesMesh.rotation.y += 0.0005;
                particlesMesh.rotation.x += 0.0002;
                
                if (this.mouseX) {
                    gsap.to(particlesMesh.rotation, {
                        y: this.mouseX * 0.5,
                        x: -this.mouseY * 0.5,
                        duration: 2,
                        ease: "power2.out"
                    });
                }

                renderer.render(scene, camera);
            };

            window.addEventListener('resize', () => {
                camera.aspect = window.innerWidth / window.innerHeight;
                camera.updateProjectionMatrix();
                renderer.setSize(window.innerWidth, window.innerHeight);
            });

            renderer.setSize(window.innerWidth, window.innerHeight);
            animate();
        };
        document.head.appendChild(script);
    }

    // 2. Custom Cursor with Physics
    initCursor() {
        const cursor = document.querySelector('.custom-cursor');
        const cursorDot = document.querySelector('.custom-cursor-dot');
        
        this.cursorPos = { x: 0, y: 0 };
        this.cursorTarget = { x: 0, y: 0 };

        document.addEventListener('mousemove', (e) => {
            this.cursorTarget.x = e.clientX;
            this.cursorTarget.y = e.clientY;
            
            // For Three.js interaction
            this.mouseX = (e.clientX / window.innerWidth) - 0.5;
            this.mouseY = (e.clientY / window.innerHeight) - 0.5;

            cursorDot.style.left = e.clientX + 'px';
            cursorDot.style.top = e.clientY + 'px';
        });

        const renderCursor = () => {
            this.cursorPos.x += (this.cursorTarget.x - this.cursorPos.x) * 0.15;
            this.cursorPos.y += (this.cursorTarget.y - this.cursorPos.y) * 0.15;
            
            cursor.style.left = this.cursorPos.x + 'px';
            cursor.style.top = this.cursorPos.y + 'px';
            
            requestAnimationFrame(renderCursor);
        };
        renderCursor();

        // Hover states
        const interactives = document.querySelectorAll('a, button, .glass-card, .skill-tag');
        interactives.forEach(el => {
            el.addEventListener('mouseenter', () => cursor.classList.add('cursor-hover'));
            el.addEventListener('mouseleave', () => cursor.classList.remove('cursor-hover'));
        });
    }

    // 3. Advanced Tilt & Shine
    initTilt() {
        if (window.VanillaTilt) {
            VanillaTilt.init(document.querySelectorAll(".glass-card"), {
                max: 15,
                speed: 400,
                glare: true,
                "max-glare": 0.3,
                perspective: 1000,
                scale: 1.05
            });
        }

        document.querySelectorAll('.glass-card').forEach(card => {
            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
                card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
            });
        });
    }

    // 4. Data Visualization
    initCharts() {
        const ctx = document.getElementById('skillsChart').getContext('2d');
        const gradient = ctx.createRadialGradient(200, 200, 0, 200, 200, 200);
        gradient.addColorStop(0, 'rgba(0, 210, 255, 0.4)');
        gradient.addColorStop(1, 'rgba(58, 123, 213, 0.1)');

        new Chart(ctx, {
            type: 'radar',
            data: {
                labels: ['Angular/Frontend', 'Java/Spring', 'C#/C++', 'Bases de Datos', 'Cloud/Git', 'Ciberseguridad'],
                datasets: [{
                    label: 'Nivel de Habilidad',
                    data: [95, 90, 85, 88, 80, 85],
                    backgroundColor: gradient,
                    borderColor: '#00d2ff',
                    borderWidth: 3,
                    pointBackgroundColor: '#00d2ff',
                    pointBorderColor: '#fff',
                    pointHoverBackgroundColor: '#fff',
                    pointHoverBorderColor: '#00d2ff',
                    pointRadius: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    r: {
                        angleLines: { color: 'rgba(255, 255, 255, 0.1)' },
                        grid: { color: 'rgba(255, 255, 255, 0.1)' },
                        pointLabels: {
                            color: '#f8fafc',
                            font: { size: 12, family: 'Outfit', weight: '600' }
                        },
                        ticks: { display: false },
                        suggestedMin: 0,
                        suggestedMax: 100
                    }
                },
                plugins: { legend: { display: false } }
            }
        });
    }

    // 5. Scroll & Event Listeners
    initEventListeners() {
        $(window).scroll(() => {
            $('.glass-nav').toggleClass('navbar-scrolled', $(window).scrollTop() > 50);
        });

        $('a.nav-link, .btn-modern').on('click', (e) => {
            const targetId = e.currentTarget.getAttribute('href');
            if (targetId && targetId.startsWith('#') && targetId !== '#') {
                e.preventDefault();
                const targetSection = document.querySelector(targetId);
                if (targetSection) {
                    const sections = gsap.utils.toArray(".horizontal-section");
                    const index = sections.indexOf(targetSection);
                    const totalScroll = ScrollTrigger.getById("horizontalScroll")?.end - ScrollTrigger.getById("horizontalScroll")?.start;
                    const targetScroll = (index / (sections.length - 1)) * totalScroll + ScrollTrigger.getById("horizontalScroll")?.start;
                    
                    gsap.to(window, {
                        scrollTo: targetScroll,
                        duration: 1.5,
                        ease: "power2.inOut"
                    });
                }
            }
        });

        // Project Modal Logic
        $('#projectModal').on('show.bs.modal', function (e) {
            const card = $(e.relatedTarget);
            const name = card.data('name');
            const desc = card.data('desc');
            const tags = card.data('tags').split(',');
            const img = card.find('img').attr('src');

            const modal = $(this);
            modal.find('#modalName').text(name);
            modal.find('#modalDesc').text(desc);
            modal.find('#modalImg').attr('src', img);
            
            const tagsContainer = modal.find('#modalTags');
            tagsContainer.empty();
            tags.forEach(tag => {
                tagsContainer.append(`<span class="skill-tag">${tag}</span>`);
            });
        });

        $('#contactForm').on('submit', function(e) {
            e.preventDefault();
            const btn = $(this).find('button');
            const originalText = btn.text();
            btn.prop('disabled', true).html('<i class="fas fa-sync fa-spin"></i> Procesando...');
            setTimeout(() => {
                btn.html('<i class="fas fa-check"></i> ¡Enviado con éxito!');
                btn.addClass('btn-success');
                this.reset();
                setTimeout(() => {
                    btn.prop('disabled', false).text(originalText).removeClass('btn-success');
                }, 3000);
            }, 2000);
        });
    }

    initAOS() {
        const sections = gsap.utils.toArray(".horizontal-section");
        sections.forEach((section, index) => {
            const elements = section.querySelectorAll("[data-aos]");
            if (elements.length === 0) return;

            // Ensure elements are visible if they were previously hidden
            gsap.set(elements, { opacity: 1, y: 0 });

            if (index === 0) {
                gsap.from(elements, {
                    y: 30,
                    opacity: 0,
                    duration: 0.8,
                    stagger: 0.1,
                    delay: 0.2
                });
            } else {
                gsap.from(elements, {
                    y: 30,
                    opacity: 0,
                    duration: 0.8,
                    stagger: 0.1,
                    scrollTrigger: {
                        trigger: section,
                        containerAnimation: ScrollTrigger.getById("horizontalScroll")?.animation,
                        start: "left 100%", // Trigger as soon as it enters from the right
                        toggleActions: "play none none reverse"
                    }
                });
            }
        });
    }

    initParallax() {
        // Parallax for bg-glow based on horizontal scroll
        const wrapper = document.querySelector(".horizontal-wrapper");
        gsap.to(".bg-glow", {
            x: (i) => (i % 2 === 0 ? 150 : -150),
            scrollTrigger: {
                trigger: ".horizontal-container",
                scrub: true,
                end: () => "+=" + wrapper.offsetWidth
            }
        });

        // Internal Parallax for section elements
        const sections = gsap.utils.toArray(".horizontal-section");
        sections.forEach(section => {
            const elements = section.querySelectorAll(".glass-card, .hero-image-wrapper, .terminal-window");
            elements.forEach((el, i) => {
                gsap.to(el, {
                    x: (i + 1) * 30,
                    ease: "none",
                    scrollTrigger: {
                        trigger: section,
                        containerAnimation: ScrollTrigger.getById("horizontalScroll")?.animation,
                        scrub: true,
                        start: "left right",
                        end: "right left"
                    }
                });
            });
        });
    }

    // 6. Terminal Typing Effect for Hero
    initTerminalEffect() {
        const body = document.getElementById('terminal-body');
        if (!body) return;

        const commands = [
            { cmd: "whoami", output: "Erwin Brow Martínez Herrera - Ingeniero en Sistemas Computacionales" },
            { cmd: "ls skills/", output: "frontend/ backend/ infrastructure/ security/ cloud/" },
            { cmd: "cat status.log", output: "Current Position: Subcoordinador de Sistemas y TI. Status: Optimizing critical systems..." },
            { cmd: "ping -c 3 success", output: "64 bytes from success: icmp_seq=1 ttl=64 time=0.042 ms" }
        ];

        let cmdIndex = 0;
        const typeCommand = () => {
            if (cmdIndex >= commands.length) return;

            const { cmd, output } = commands[cmdIndex];
            const line = document.createElement('div');
            line.className = 'terminal-line';
            line.innerHTML = `<span class="prompt">erwin@ebmh-dev:~$</span> <span class="command"></span>`;
            body.insertBefore(line, body.lastElementChild);

            const cmdSpan = line.querySelector('.command');
            let charIndex = 0;

            const interval = setInterval(() => {
                cmdSpan.textContent += cmd[charIndex];
                charIndex++;
                if (charIndex === cmd.length) {
                    clearInterval(interval);
                    setTimeout(() => {
                        const outDiv = document.createElement('div');
                        outDiv.className = 'terminal-output';
                        outDiv.textContent = output;
                        body.insertBefore(outDiv, body.lastElementChild);
                        cmdIndex++;
                        setTimeout(typeCommand, 1000);
                    }, 500);
                }
            }, 100);
        };

        // Start when section is visible
        ScrollTrigger.create({
            trigger: "#terminal",
            containerAnimation: ScrollTrigger.getById("horizontalScroll")?.animation,
            start: "left center",
            onEnter: () => typeCommand(),
            once: true
        });

        // Hero title typing (separate)
        const heroText = "Ingeniero en Sistemas Computacionales";
        const heroTarget = document.querySelector('.horizontal-section .h4');
        if (heroTarget) {
            heroTarget.textContent = "";
            let i = 0;
            const typeHero = () => {
                if (i < heroText.length) {
                    heroTarget.textContent += heroText.charAt(i);
                    i++;
                    setTimeout(typeHero, 100);
                }
            };
            setTimeout(typeHero, 1500);
        }
    }

    // 7. Magnetic Elements Effect
    initMagneticElements() {
        const magneticEls = document.querySelectorAll('.btn-modern, .social-icon, .navbar-brand, .nav-link');
        magneticEls.forEach(el => {
            el.addEventListener('mousemove', (e) => {
                const rect = el.getBoundingClientRect();
                const x = e.clientX - rect.left - rect.width / 2;
                const y = e.clientY - rect.top - rect.height / 2;
                
                gsap.to(el, {
                    x: x * 0.3,
                    y: y * 0.3,
                    duration: 0.3,
                    ease: "power2.out"
                });
            });
            
            el.addEventListener('mouseleave', () => {
                gsap.to(el, {
                    x: 0,
                    y: 0,
                    duration: 0.5,
                    ease: "elastic.out(1, 0.3)"
                });
            });
        });
    }

    // 8. Text Splitting & Reveal Animation
    initTextAnimations() {
        const title = document.querySelector('.hero-content h1.display-3');
        if (!title) return;

        const text = title.textContent;
        title.innerHTML = text.split('').map(char => 
            `<span class="char" style="display: inline-block;">${char === ' ' ? '&nbsp;' : char}</span>`
        ).join('');

        gsap.from('.char', {
            opacity: 0,
            y: 20,
            rotateX: -90,
            stagger: 0.05,
            duration: 1,
            ease: "back.out(1.7)",
            delay: 0.5
        });
    }
}

// Initialize Engine
document.addEventListener('DOMContentLoaded', () => {
    window.App = new PortfolioEngine();
});
