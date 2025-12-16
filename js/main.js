/**
 * Dan Mahara Portfolio - Main JavaScript
 * Handles theme toggle, mobile menu, and Three.js hero animation
 */

(function () {
    'use strict';

    // ===========================================
    // Theme Toggle (Dark/Light Mode)
    // ===========================================

    const themeToggle = document.getElementById('theme-toggle');
    const htmlElement = document.documentElement;

    // Get saved theme or system preference
    function getPreferredTheme() {
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme) {
            return savedTheme;
        }
        return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }

    // Apply theme
    function applyTheme(theme) {
        if (theme === 'dark') {
            htmlElement.classList.add('dark');
        } else {
            htmlElement.classList.remove('dark');
        }
        localStorage.setItem('theme', theme);
    }


    function copyright() {
        // Get the current year
        const currentYear = new Date().getFullYear();
        // Set the year inside the span
        document.getElementById("year").textContent = currentYear;
    }


    // Initialize theme
    applyTheme(getPreferredTheme());

    copyright()

    // Theme toggle click handler
    if (themeToggle) {
        themeToggle.addEventListener('click', function () {
            const currentTheme = htmlElement.classList.contains('dark') ? 'dark' : 'light';
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            applyTheme(newTheme);
        });
    }

    // Listen for system theme changes
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function (e) {
        if (!localStorage.getItem('theme')) {
            applyTheme(e.matches ? 'dark' : 'light');
        }
    });

    // ===========================================
    // Mobile Menu Toggle
    // ===========================================

    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');

    if (mobileMenuBtn && mobileMenu) {
        mobileMenuBtn.addEventListener('click', function () {
            mobileMenu.classList.toggle('open');

            // Update aria-expanded
            const isOpen = mobileMenu.classList.contains('open');
            mobileMenuBtn.setAttribute('aria-expanded', isOpen);
        });

        // Close menu when clicking outside
        document.addEventListener('click', function (e) {
            if (!mobileMenu.contains(e.target) && !mobileMenuBtn.contains(e.target)) {
                mobileMenu.classList.remove('open');
                mobileMenuBtn.setAttribute('aria-expanded', 'false');
            }
        });

        // Close menu on window resize (if switching to desktop)
        window.addEventListener('resize', function () {
            if (window.innerWidth >= 768) {
                mobileMenu.classList.remove('open');
                mobileMenuBtn.setAttribute('aria-expanded', 'false');
            }
        });
    }

    // ===========================================
    // Three.js Hero Animation (Particles)
    // ===========================================

    const heroCanvas = document.getElementById('hero-canvas');

    if (heroCanvas && typeof THREE !== 'undefined') {
        initThreeJS();
    }

    function initThreeJS() {
        // Scene setup
        const scene = new THREE.Scene();

        // Camera setup
        const camera = new THREE.PerspectiveCamera(
            75,
            window.innerWidth / window.innerHeight,
            0.1,
            1000
        );
        camera.position.z = 50;

        // Renderer setup
        const renderer = new THREE.WebGLRenderer({
            canvas: heroCanvas,
            alpha: true,
            antialias: true,
            powerPreference: 'low-power' // Optimize for battery
        });
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // Limit pixel ratio for performance

        // Particles
        const particlesGeometry = new THREE.BufferGeometry();
        const particleCount = getParticleCount();

        const positions = new Float32Array(particleCount * 3);
        const colors = new Float32Array(particleCount * 3);

        const colorPrimary = new THREE.Color(0x0ea5e9); // Primary blue
        const colorAccent = new THREE.Color(0x10b981); // Accent green

        for (let i = 0; i < particleCount; i++) {
            const i3 = i * 3;

            // Random positions in a sphere
            const radius = 50 + Math.random() * 50;
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);

            positions[i3] = radius * Math.sin(phi) * Math.cos(theta);
            positions[i3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
            positions[i3 + 2] = radius * Math.cos(phi);

            // Interpolate between colors
            const mixRatio = Math.random();
            const color = colorPrimary.clone().lerp(colorAccent, mixRatio);

            colors[i3] = color.r;
            colors[i3 + 1] = color.g;
            colors[i3 + 2] = color.b;
        }

        particlesGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        particlesGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

        // Particle material
        const particlesMaterial = new THREE.PointsMaterial({
            size: 0.5,
            sizeAttenuation: true,
            vertexColors: true,
            transparent: true,
            opacity: 0.6,
            blending: THREE.AdditiveBlending
        });

        // Create points
        const particles = new THREE.Points(particlesGeometry, particlesMaterial);
        scene.add(particles);

        // Add connecting lines (sparse for performance)
        const linesGeometry = new THREE.BufferGeometry();
        const linePositions = [];
        const lineColors = [];

        const lineCount = Math.min(particleCount / 10, 50); // Limit line count

        for (let i = 0; i < lineCount; i++) {
            const idx1 = Math.floor(Math.random() * particleCount) * 3;
            const idx2 = Math.floor(Math.random() * particleCount) * 3;

            linePositions.push(
                positions[idx1], positions[idx1 + 1], positions[idx1 + 2],
                positions[idx2], positions[idx2 + 1], positions[idx2 + 2]
            );

            // Line colors (faded)
            const lineOpacity = 0.1;
            lineColors.push(
                colors[idx1] * lineOpacity, colors[idx1 + 1] * lineOpacity, colors[idx1 + 2] * lineOpacity,
                colors[idx2] * lineOpacity, colors[idx2 + 1] * lineOpacity, colors[idx2 + 2] * lineOpacity
            );
        }

        linesGeometry.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
        linesGeometry.setAttribute('color', new THREE.Float32BufferAttribute(lineColors, 3));

        const linesMaterial = new THREE.LineBasicMaterial({
            vertexColors: true,
            transparent: true,
            opacity: 0.3,
            blending: THREE.AdditiveBlending
        });

        const lines = new THREE.LineSegments(linesGeometry, linesMaterial);
        scene.add(lines);

        // Mouse interaction
        let mouseX = 0;
        let mouseY = 0;
        let targetMouseX = 0;
        let targetMouseY = 0;

        document.addEventListener('mousemove', function (e) {
            targetMouseX = (e.clientX / window.innerWidth - 0.5) * 2;
            targetMouseY = (e.clientY / window.innerHeight - 0.5) * 2;
        });

        // Animation loop
        let animationId;
        let lastTime = 0;
        const targetFPS = 30; // Limit FPS for performance
        const frameInterval = 1000 / targetFPS;

        function animate(currentTime) {
            animationId = requestAnimationFrame(animate);

            // Throttle frame rate
            const deltaTime = currentTime - lastTime;
            if (deltaTime < frameInterval) return;
            lastTime = currentTime - (deltaTime % frameInterval);

            // Smooth mouse movement
            mouseX += (targetMouseX - mouseX) * 0.05;
            mouseY += (targetMouseY - mouseY) * 0.05;

            // Rotate particles
            particles.rotation.x += 0.0005;
            particles.rotation.y += 0.001;

            // Mouse influence on rotation
            particles.rotation.x += mouseY * 0.001;
            particles.rotation.y += mouseX * 0.001;

            // Sync lines rotation
            lines.rotation.copy(particles.rotation);

            renderer.render(scene, camera);
        }

        animate(0);

        // Handle resize
        function handleResize() {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
        }

        // Debounced resize handler
        let resizeTimeout;
        window.addEventListener('resize', function () {
            clearTimeout(resizeTimeout);
            resizeTimeout = setTimeout(handleResize, 100);
        });

        // Pause animation when not visible
        document.addEventListener('visibilitychange', function () {
            if (document.hidden) {
                cancelAnimationFrame(animationId);
            } else {
                animate(0);
            }
        });

        // Get particle count based on device capability
        function getParticleCount() {
            const isMobile = window.innerWidth < 768;
            const isLowPower = navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4;

            if (isMobile || isLowPower) {
                return 200;
            }
            return 500;
        }
    }

    // ===========================================
    // Smooth scroll for anchor links
    // ===========================================

    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (href === '#') return;

            const target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // ===========================================
    // Intersection Observer for fade-in animations
    // ===========================================

    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    };

    const fadeObserver = new IntersectionObserver(function (entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.animationPlayState = 'running';
                fadeObserver.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Observe fade-in elements that might be added dynamically
    document.querySelectorAll('.fade-in').forEach(el => {
        el.style.animationPlayState = 'paused';
        fadeObserver.observe(el);
    });

    // ===========================================
    // Initialize Lucide icons if available
    // ===========================================

    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }

})();