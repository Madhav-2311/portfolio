/* =========================================================
   MADHAVAN S — PORTFOLIO JAVASCRIPT
   Features:
   - Vast Cosmic Starfield Canvas with Deep Scroll Parallax & Inertial Mouse Physics
   - Dynamic Typewriter Effect
   - Interactive Terminal Tabs
   - Project Category Filtering
   - 3D Card Tilt Effects
   - Ambient Background Music Controller with Live Visualizer
   - Dark / Light Mode Switching & LocalStorage Persistence
   - Scroll-Triggered Reveal Animations
   - Ajax Contact Form & Toast Alerts
   ========================================================= */

(function () {
  'use strict';

  // ============================================
  // 1. VAST SPACE & CURSOR PARALLAX CANVAS
  // ============================================
  const canvas = document.getElementById('spaceCanvas');
  if (!canvas) return;

  const glowWrapper = document.querySelector('.glow-wrapper');
  const ctx = canvas.getContext('2d');
  let canvasW = 0, canvasH = 0;

  // Mouse state for cursor-only parallax
  let mouseX = 0.5, mouseY = 0.5;
  let targetMouseX = 0.5, targetMouseY = 0.5;

  function resizeCanvas() {
    canvasW = canvas.width = window.innerWidth;
    canvasH = canvas.height = window.innerHeight;
  }

  // Generate Multi-Layered Stars
  const STAR_COUNT = 460;
  const stars = [];
  for (let i = 0; i < STAR_COUNT; i++) {
    stars.push({
      x: Math.random() * 1.8 - 0.4, // Span wider than viewport for deep cursor pan
      y: Math.random() * 1.8 - 0.4, // Span taller than viewport for deep cursor pan
      r: Math.random() * 1.6 + 0.3,
      depth: Math.random() * 0.9 + 0.1, // 0.1 far, 1.0 near
      twinkleSpeed: Math.random() * 0.03 + 0.008,
      twinkleOffset: Math.random() * Math.PI * 2,
      baseAlpha: Math.random() * 0.5 + 0.4,
      hue: Math.random() > 0.7 ? (Math.random() > 0.5 ? 260 : 190) : 220 // Subtle cosmic purple/cyan/blue tints
    });
  }

  // Generate Cosmic Dust Clouds / Nebulae
  const nebulae = [
    { x: 0.2, y: 0.25, r: 380, color: 'rgba(139, 92, 246, 0.06)', depth: 0.25 },
    { x: 0.85, y: 0.7, r: 420, color: 'rgba(6, 182, 212, 0.05)', depth: 0.35 },
    { x: 0.45, y: 0.55, r: 350, color: 'rgba(217, 70, 239, 0.04)', depth: 0.2 },
    { x: 0.75, y: 0.2, r: 400, color: 'rgba(59, 130, 246, 0.05)', depth: 0.3 },
    { x: 0.25, y: 0.85, r: 450, color: 'rgba(139, 92, 246, 0.05)', depth: 0.22 }
  ];

  // Planets / Celestial Spheres
  const celestialBodies = [
    { x: 0.82, y: 0.28, r: 32, color: '#7c3aed', ring: true, depth: 0.45 },
    { x: 0.12, y: 0.72, r: 24, color: '#0284c7', ring: false, depth: 0.35 },
    { x: 0.88, y: 0.8, r: 30, color: '#9333ea', ring: true, depth: 0.5 },
    { x: 0.18, y: 0.2, r: 20, color: '#0d9488', ring: false, depth: 0.3 }
  ];

  // Shooting Stars / Meteors
  const shootingStars = [];
  const meteorColors = [
    '255, 255, 255', // crisp white
    '165, 243, 252', // soft cyan
    '216, 180, 254', // soft violet
    '191, 219, 254'  // soft blue
  ];

  function spawnShootingStar() {
    if (shootingStars.length >= 7) return;
    const maxLife = 40 + Math.floor(Math.random() * 35);
    shootingStars.push({
      x: Math.random() * canvasW * 1.2 - canvasW * 0.2,
      y: Math.random() * (canvasH * 0.65) - 40,
      len: 80 + Math.random() * 120,
      speed: 10 + Math.random() * 12,
      angle: Math.PI / 4 + (Math.random() - 0.5) * 0.4,
      width: 1.2 + Math.random() * 1.4,
      color: meteorColors[Math.floor(Math.random() * meteorColors.length)],
      life: 0,
      maxLife
    });
  }

  let time = 0;

  function renderSpace() {
    ctx.clearRect(0, 0, canvasW, canvasH);

    // Smooth inertia interpolation for cursor movement (stays still when cursor stops)
    mouseX += (targetMouseX - mouseX) * 0.14;
    mouseY += (targetMouseY - mouseY) * 0.14;

    const panX = (mouseX - 0.5) * 380;
    const panY = (mouseY - 0.5) * 280;

    // Move ambient glow orbs along with cursor too
    if (glowWrapper) {
      const gx = (mouseX - 0.5) * 140;
      const gy = (mouseY - 0.5) * 110;
      glowWrapper.style.transform = `translate3d(${gx}px, ${gy}px, 0)`;
    }

    // 1. Draw Nebulae
    for (let i = 0; i < nebulae.length; i++) {
      const neb = nebulae[i];
      const nx = neb.x * canvasW + panX * neb.depth;
      const ny = neb.y * canvasH + panY * neb.depth;

      // Only draw if visible in viewport
      if (ny > -neb.r && ny < canvasH + neb.r) {
        const grad = ctx.createRadialGradient(nx, ny, 0, nx, ny, neb.r);
        grad.addColorStop(0, neb.color);
        grad.addColorStop(1, 'transparent');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(nx, ny, neb.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 2. Draw Stars
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      const sx = s.x * canvasW + panX * s.depth;
      const sy = s.y * canvasH + panY * s.depth;

      if (sx >= -10 && sx <= canvasW + 10 && sy >= -10 && sy <= canvasH + 10) {
        const twinkle = Math.sin(time * s.twinkleSpeed + s.twinkleOffset) * 0.35 + 0.65;
        const alpha = s.baseAlpha * twinkle * (0.4 + s.depth * 0.6);

        // Proximity glow to cursor
        const dx = sx - mouseX * canvasW;
        const dy = sy - mouseY * canvasH;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const mouseBoost = dist < 120 ? (1 - dist / 120) * 0.5 : 0;

        ctx.beginPath();
        ctx.arc(sx, sy, s.r + mouseBoost, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${s.hue}, 90%, 85%, ${Math.min(alpha + mouseBoost, 1)})`;
        ctx.fill();

        // Extra glow for brighter stars
        if (s.r > 1.2) {
          ctx.beginPath();
          ctx.arc(sx, sy, s.r * 2.8, 0, Math.PI * 2);
          ctx.fillStyle = `hsla(${s.hue}, 100%, 75%, ${alpha * 0.18})`;
          ctx.fill();
        }
      }
    }

    // 3. Draw Celestial Bodies & Orbit Rings
    for (let i = 0; i < celestialBodies.length; i++) {
      const planet = celestialBodies[i];
      const px = planet.x * canvasW + panX * planet.depth;
      const py = planet.y * canvasH + panY * planet.depth;

      if (py > -planet.r * 3 && py < canvasH + planet.r * 3) {
        // Outer Atmosphere Glow
        const glowGrad = ctx.createRadialGradient(px, py, planet.r * 0.8, px, py, planet.r * 2.5);
        glowGrad.addColorStop(0, planet.color + '40');
        glowGrad.addColorStop(1, 'transparent');
        ctx.fillStyle = glowGrad;
        ctx.beginPath();
        ctx.arc(px, py, planet.r * 2.5, 0, Math.PI * 2);
        ctx.fill();

        // Planet Sphere
        const bodyGrad = ctx.createRadialGradient(px - planet.r * 0.35, py - planet.r * 0.35, 0, px, py, planet.r);
        bodyGrad.addColorStop(0, planet.color);
        bodyGrad.addColorStop(0.8, '#0b0f24');
        bodyGrad.addColorStop(1, '#050713');
        ctx.fillStyle = bodyGrad;
        ctx.beginPath();
        ctx.arc(px, py, planet.r, 0, Math.PI * 2);
        ctx.fill();

        // Planetary Ring
        if (planet.ring) {
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(-0.35);
          ctx.scale(1, 0.3);

          ctx.strokeStyle = planet.color + '70';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(0, 0, planet.r * 1.85, 0, Math.PI * 2);
          ctx.stroke();

          ctx.strokeStyle = planet.color + '30';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(0, 0, planet.r * 2.2, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      }
    }

    // 4. Update & Draw Shooting Stars / Meteors
    for (let i = shootingStars.length - 1; i >= 0; i--) {
      const ss = shootingStars[i];
      ss.x += Math.cos(ss.angle) * ss.speed;
      ss.y += Math.sin(ss.angle) * ss.speed;
      ss.life++;

      if (ss.life > ss.maxLife || ss.x > canvasW + 150 || ss.y > canvasH + 150) {
        shootingStars.splice(i, 1);
        continue;
      }

      const progress = ss.life / ss.maxLife;
      const alpha = progress < 0.15 ? progress / 0.15 : 1 - (progress - 0.15) / 0.85;

      const tailX = ss.x - Math.cos(ss.angle) * ss.len;
      const tailY = ss.y - Math.sin(ss.angle) * ss.len;

      const grad = ctx.createLinearGradient(tailX, tailY, ss.x, ss.y);
      grad.addColorStop(0, `rgba(${ss.color}, 0)`);
      grad.addColorStop(0.65, `rgba(${ss.color}, ${alpha * 0.45})`);
      grad.addColorStop(1, `rgba(${ss.color}, ${alpha * 0.95})`);

      ctx.strokeStyle = grad;
      ctx.lineWidth = ss.width;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(tailX, tailY);
      ctx.lineTo(ss.x, ss.y);
      ctx.stroke();

      // Glowing meteor head
      ctx.beginPath();
      ctx.arc(ss.x, ss.y, ss.width * 1.15, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${ss.color}, ${alpha})`;
      ctx.fill();
    }

    // Frequent Meteor arrivals
    if (Math.random() < 0.045) {
      spawnShootingStar();
    }

    time++;
    requestAnimationFrame(renderSpace);
  }

  resizeCanvas();
  renderSpace();

  // Resize handler
  let resizeTimeout;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(resizeCanvas, 150);
  });

  // Track Mouse movement
  window.addEventListener('mousemove', (e) => {
    targetMouseX = e.clientX / window.innerWidth;
    targetMouseY = e.clientY / window.innerHeight;
  }, { passive: true });

  // Track Touch movement lightly for mobile/tablet
  window.addEventListener('touchmove', (e) => {
    if (e.touches && e.touches.length > 0) {
      targetMouseX = e.touches[0].clientX / window.innerWidth;
      targetMouseY = e.touches[0].clientY / window.innerHeight;
    }
  }, { passive: true });


  // ============================================
  // 2. TYPEWRITER ANIMATION EFFECT
  // ============================================
  const typewriterText = document.getElementById('typewriter-text');
  if (typewriterText) {
    const words = [
      "intelligent AI systems.",
      "smart IoT & embedded devices.",
      "computer vision solutions.",
      "full-stack web applications.",
      "hackathon-winning prototypes."
    ];
    let wordIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let typeSpeed = 90;

    function handleTypewriter() {
      const currentWord = words[wordIndex];

      if (isDeleting) {
        typewriterText.textContent = currentWord.substring(0, charIndex - 1);
        charIndex--;
        typeSpeed = 40;
      } else {
        typewriterText.textContent = currentWord.substring(0, charIndex + 1);
        charIndex++;
        typeSpeed = 80;
      }

      if (!isDeleting && charIndex === currentWord.length) {
        typeSpeed = 2200; // Pause when word is completely typed
        isDeleting = true;
      } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        wordIndex = (wordIndex + 1) % words.length;
        typeSpeed = 450; // Pause before typing next word
      }

      setTimeout(handleTypewriter, typeSpeed);
    }

    handleTypewriter();
  }


  // ============================================
  // 3. INTERACTIVE TERMINAL TABS
  // ============================================
  const terminalTabs = document.querySelectorAll('.terminal-tab');
  const terminalPanes = document.querySelectorAll('.terminal-pane');

  terminalTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      terminalTabs.forEach(t => t.classList.remove('active'));
      terminalPanes.forEach(p => p.classList.remove('active'));

      tab.classList.add('active');
      const targetId = `tab-${tab.getAttribute('data-tab')}`;
      const targetPane = document.getElementById(targetId);
      if (targetPane) {
        targetPane.classList.add('active');
      }
    });
  });


  // ============================================
  // 4. THEME SWITCHING (DARK / LIGHT)
  // ============================================
  const themeToggle = document.getElementById('theme-toggle');
  const savedTheme = localStorage.getItem('theme') || 'dark';

  function applyTheme(theme) {
    if (theme === 'light') {
      document.documentElement.setAttribute('data-theme', 'light');
      localStorage.setItem('theme', 'light');
    } else {
      document.documentElement.removeAttribute('data-theme');
      localStorage.setItem('theme', 'dark');
    }
  }

  applyTheme(savedTheme);

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const isLight = document.documentElement.getAttribute('data-theme') === 'light';
      applyTheme(isLight ? 'dark' : 'light');
    });
  }


  // ============================================
  // 5. STICKY NAVBAR & ACTIVE LINK HIGHLIGHTING
  // ============================================
  const header = document.getElementById('header');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section[id]');
  const menuToggle = document.getElementById('menu-toggle');
  const navMenu = document.getElementById('nav-menu');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }

    // Active Section Detection
    const scrollPos = window.scrollY + 220;
    sections.forEach(sec => {
      const top = sec.offsetTop;
      const height = sec.offsetHeight;
      const id = sec.getAttribute('id');

      if (scrollPos >= top && scrollPos < top + height) {
        navLinks.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${id}`) {
            link.classList.add('active');
          }
        });
      }
    });
  }, { passive: true });

  // Mobile menu toggle
  if (menuToggle && navMenu) {
    menuToggle.addEventListener('click', () => {
      menuToggle.classList.toggle('active');
      navMenu.classList.toggle('active');
    });

    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        menuToggle.classList.remove('active');
        navMenu.classList.remove('active');
      });
    });
  }


  // ============================================
  // 6. PROJECT CATEGORY FILTERING
  // ============================================
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.getAttribute('data-filter');

      projectCards.forEach(card => {
        const category = card.getAttribute('data-category');
        const matches = filter === 'all' || category === filter;

        if (matches) {
          card.style.display = 'flex';
          requestAnimationFrame(() => {
            card.style.opacity = '1';
            card.style.transform = 'scale(1)';
          });
        } else {
          card.style.opacity = '0';
          card.style.transform = 'scale(0.92)';
          setTimeout(() => {
            if (card.style.opacity === '0') {
              card.style.display = 'none';
            }
          }, 300);
        }
      });
    });
  });


  // ============================================
  // 7. 3D PERSPECTIVE TILT ON HOVER
  // ============================================
  const tiltElements = document.querySelectorAll('[data-tilt]');
  tiltElements.forEach(el => {
    el.addEventListener('mousemove', (e) => {
      const rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      const rotateX = ((y - centerY) / centerY) * -8;
      const rotateY = ((x - centerX) / centerX) * 8;

      el.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
    });

    el.addEventListener('mouseleave', () => {
      el.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0)';
    });
  });

  // Profile image tilt
  const profileWrapper = document.getElementById('profileImageWrapper');
  const profileImg = document.getElementById('profileImage');
  if (profileWrapper && profileImg) {
    profileWrapper.addEventListener('mousemove', (e) => {
      const rect = profileWrapper.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      const rotX = ((y - centerY) / centerY) * -16;
      const rotY = ((x - centerX) / centerX) * 16;
      profileImg.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg) scale(1.06)`;
    });

    profileWrapper.addEventListener('mouseleave', () => {
      profileImg.style.transform = 'rotateX(0deg) rotateY(0deg) scale(1)';
    });
  }


  // ============================================
  // 8. SCROLL REVEAL (INTERSECTION OBSERVER)
  // ============================================
  const revealElements = document.querySelectorAll('.scroll-reveal');
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry, idx) => {
      if (entry.isIntersecting) {
        // Subtle staggered entrance
        setTimeout(() => {
          entry.target.classList.add('active');
        }, idx * 40);
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px'
  });

  revealElements.forEach(el => revealObserver.observe(el));


  // ============================================
  // 9. BACKGROUND MUSIC CONTROLLER
  // ============================================
  const bgMusic = document.getElementById('bgMusic');
  const musicToggle = document.getElementById('musicToggle');
  let isPlaying = false;

  if (bgMusic && musicToggle) {
    bgMusic.volume = 0.18;

    musicToggle.addEventListener('click', () => {
      if (isPlaying) {
        bgMusic.pause();
        musicToggle.classList.add('muted');
        isPlaying = false;
      } else {
        bgMusic.play().then(() => {
          musicToggle.classList.remove('muted');
          isPlaying = true;
          showToast('Ambient background music playing 🎵');
        }).catch(() => {
          showToast('Click again to allow audio playback', true);
        });
      }
    });
  }


  // ============================================
  // 10. RESUME MODAL HANDLER
  // ============================================
  const viewResumeBtn = document.getElementById('viewResumeBtn');
  const navResumeBtn = document.getElementById('navResumeBtn');
  const resumeModal = document.getElementById('resumeModal');
  const resumeModalClose = document.getElementById('resumeModalClose');
  const resumeIframe = document.getElementById('resumeIframe');
  const RESUME_FILE = 'Madhavan_Resume.pdf';

  function openResume() {
    if (resumeIframe && !resumeIframe.src.endsWith(RESUME_FILE)) {
      resumeIframe.src = RESUME_FILE;
    }
    resumeModal.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeResume() {
    resumeModal.classList.remove('open');
    document.body.style.overflow = '';
  }

  if (viewResumeBtn) viewResumeBtn.addEventListener('click', openResume);
  if (navResumeBtn) navResumeBtn.addEventListener('click', openResume);
  if (resumeModalClose) resumeModalClose.addEventListener('click', closeResume);

  if (resumeModal) {
    resumeModal.addEventListener('click', (e) => {
      if (e.target === resumeModal) closeResume();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && resumeModal && resumeModal.classList.contains('open')) {
      closeResume();
    }
  });


  // ============================================
  // 11. CONTACT FORM & TOAST NOTIFICATION
  // ============================================
  const contactForm = document.getElementById('contactForm');
  const submitBtn = document.getElementById('submitBtn');
  const formStatus = document.getElementById('form-status');
  const toast = document.getElementById('toast');
  const toastMessage = document.getElementById('toastMessage');

  function showToast(msg, isError = false) {
    if (!toast || !toastMessage) return;
    toastMessage.textContent = msg;
    toast.classList.add('show');

    const icon = toast.querySelector('.toast-icon');
    if (icon) icon.style.color = isError ? '#ef4444' : '#10b981';

    setTimeout(() => {
      toast.classList.remove('show');
    }, 4500);
  }

  function setFormStatus(msg, type, mailtoUrl = null) {
    if (!formStatus) return;
    formStatus.textContent = '';
    formStatus.className = 'form-status';
    if (!msg) return;

    const text = document.createElement('span');
    text.textContent = msg;
    formStatus.appendChild(text);

    if (mailtoUrl) {
      const sep = document.createTextNode(' ');
      const link = document.createElement('a');
      link.href = mailtoUrl;
      link.className = 'form-status-link';
      link.textContent = 'Open in email app';
      formStatus.appendChild(sep);
      formStatus.appendChild(link);
    }

    if (type) formStatus.classList.add(type);
  }

  function buildMailtoUrl(name, email, message) {
    const subject = encodeURIComponent(`Portfolio Message from ${name}`);
    const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`);
    return `mailto:madhavans2305@gmail.com?subject=${subject}&body=${body}`;
  }

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      if (!contactForm.checkValidity()) {
        contactForm.reportValidity();
        return;
      }

      const name = (contactForm.querySelector('#name')?.value || '').trim();
      const email = (contactForm.querySelector('#email')?.value || '').trim();
      const message = (contactForm.querySelector('#message')?.value || '').trim();

      if (!name || !email || !message) {
        const msg = 'Please fill in your name, email address, and message.';
        setFormStatus(msg, 'error');
        showToast(msg, true);
        return;
      }

      const mailtoUrl = buildMailtoUrl(name, email, message);

      // FormSubmit AJAX requires http/https; fall back to mailto when opened directly from disk
      if (window.location.protocol === 'file:') {
        window.location.href = mailtoUrl;
        const msg = 'Opening your email app with the message pre-filled (direct sending requires HTTP/HTTPS hosting).';
        setFormStatus(msg, 'success', mailtoUrl);
        showToast(msg);
        return;
      }

      setFormStatus('', '');

      if (submitBtn) {
        submitBtn.classList.add('loading');
        submitBtn.disabled = true;
      }

      const payload = {
        name,
        email,
        message,
        _subject: contactForm.querySelector('input[name="_subject"]')?.value || 'New Portfolio Message for Madhavan S',
        _captcha: contactForm.querySelector('input[name="_captcha"]')?.value || 'false',
        _template: contactForm.querySelector('input[name="_template"]')?.value || 'table'
      };

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 12000);

      fetch(contactForm.action, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(payload),
        signal: controller.signal
      })
      .then(async (res) => {
        let data = {};
        try {
          data = await res.json();
        } catch (_) {
          data = {};
        }

        const isSuccess = res.ok && (data.success === true || data.success === 'true');
        if (isSuccess) {
          const msg = 'Thank you! Your message has been sent successfully.';
          setFormStatus(msg, 'success');
          showToast(msg);
          contactForm.reset();
        } else {
          const serverMsg = data.message || '';
          const msg = serverMsg
            ? `Could not send message: ${serverMsg}`
            : 'Failed to send. Please email madhavans2305@gmail.com directly.';
          setFormStatus(msg, 'error', mailtoUrl);
          showToast(msg, true);
        }
      })
      .catch((err) => {
        const msg = err && err.name === 'AbortError'
          ? 'Mail server timed out. Please email madhavans2305@gmail.com directly.'
          : 'Could not reach the mail server. Please email madhavans2305@gmail.com directly.';
        setFormStatus(msg, 'error', mailtoUrl);
        showToast(msg, true);
      })
      .finally(() => {
        clearTimeout(timeoutId);
        if (submitBtn) {
          submitBtn.classList.remove('loading');
          submitBtn.disabled = false;
        }
      });
    });
  }

})();
